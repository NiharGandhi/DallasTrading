const fs = require('node:fs')
const path = require('node:path')
const {metadata,inject,escape,site} = require('./seo.cjs')


const {content,renderPages} = require('./public-content.cjs')

async function generate(root, request = fetch) {
  const html = fs.readFileSync(path.join(root,'index.html'),'utf8')
  const cms = html.match(/data-cms="(https:\/\/[^"]+)"/)?.[1]
  if (!cms || new URL(cms).origin !== cms) throw Error('Invalid CMS origin')
  async function read(endpoint) {
    const res = await request(cms+'/api/'+endpoint,{signal:AbortSignal.timeout(15000),redirect:'error'})
    if (!res.ok) throw Error(endpoint+' failed: '+res.status)
    return res.json()
  }
  async function all(collection) {
    const docs = []
    for (let page=1; ; page++) {
      const result = await read(collection+'?limit=50&depth=1&sort=id&page='+page)
      if (!Array.isArray(result.docs)) throw Error('Invalid response for '+collection)
      docs.push(...result.docs)
      if (!result.hasNextPage) return docs
      if (result.nextPage !== page+1) throw Error('Invalid pagination')
    }
  }
  const settings = await read('globals/site-settings?depth=1')
  const pages = await all('pages')
  if (!pages.some(p=>p.slug==='home')) throw Error('Missing homepage')
  const entries = new Map()
  const urls = []
  function segment(s) {
    if (typeof s !== 'string' || !s || /[\/\\?#\x00-\x1f]/.test(s) || /^\.{1,2}$/.test(s)) throw Error('Invalid slug: '+s)
    return encodeURIComponent(s)
  }
  function add(kind, doc, route) {
    if (entries.has(route)) throw Error('Duplicate route: '+route)
    const meta = metadata(kind,doc,route,settings,cms)
    const listed = !doc.seoNoindex && meta.canonical === site+route
    entries.set(route,{meta,listed,...content(kind,doc,route,settings)})
    if (listed)
      urls.push('<url><loc>'+escape(site+route)+'</loc></url>')
  }
  for (const p of pages) if (p.slug !== 'editor') add('WebPage',p,p.slug==='home'?'/':'/'+segment(p.slug))
  for (const c of await all('product-categories')) add('CollectionPage',c,'/our-products/'+segment(c.slug))
  for (const p of await all('products')) if (!p.archived && p.category?.slug)
    add('Product',p,'/our-products/'+segment(p.category.slug)+'/'+segment(p.slug))
  for (const n of await all('news-articles')) add('NewsArticle',n,'/news/'+segment(n.slug))
  renderPages(entries)
  // Stage only derived public HTML. Never write raw CMS records to the web root.
  const link = path.join(root,'seo-current')
  const fingerprint = require('node:crypto').createHash('sha256')
    .update(html).update(JSON.stringify([...entries].map(([route,{meta,html}])=>[route,meta,html])))
    .update(JSON.stringify(urls)).digest('hex')
  const stamp = path.join(link,'.fingerprint')
  if (fs.existsSync(stamp) && fs.readFileSync(stamp,'utf8') === fingerprint) return
  const staging = fs.mkdtempSync(path.join(root,'.seo-'))
  try {
    for (const [route,{meta,html:body}] of entries) {
      const filename = path.join(staging,route==='/'?'home.html':decodeURIComponent(route)+'.html')
      fs.mkdirSync(path.dirname(filename),{recursive:true})
      fs.writeFileSync(filename,inject(html,meta,route).replace('<div id="root"></div>', () =>
        '<div id="root"><noscript>'+body+'</noscript></div>'))
      fs.writeFileSync(filename.slice(0,-5)+'.json',JSON.stringify({route,...meta}))
    }
    fs.writeFileSync(path.join(staging,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.join('')+'</urlset>')
    fs.chmodSync(staging,0o755)
    fs.writeFileSync(path.join(staging,'.fingerprint'),fingerprint)
    const previous = fs.existsSync(link) ? fs.readlinkSync(link) : ''
    const temp = staging+'-link'
    fs.symlinkSync(path.basename(staging),temp)
    fs.renameSync(temp,link)
    if (/^\.seo-[a-zA-Z0-9]{6}$/.test(previous)) fs.rmSync(path.join(root,previous),{recursive:true,force:true})
    console.log('Generated',entries.size,'pages and',urls.length,'sitemap entries')
  } catch (error) {
    if (!fs.existsSync(path.join(root,'seo-current')) || fs.readlinkSync(path.join(root,'seo-current')) !== path.basename(staging))
      fs.rmSync(staging,{recursive:true,force:true})
    throw error
  }
}
module.exports = {generate}
if(require.main===module) generate(path.resolve(process.argv[2] || 'build')).catch(e=>{console.error(e.message);process.exitCode=1})
