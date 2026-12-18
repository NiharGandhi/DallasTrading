const test = require('node:test')
const assert = require('node:assert/strict')
const {metadata,inject,site} = require('./seo.cjs')
const {generate} = require('./refresh-seo.cjs')
const fs = require('node:fs')
const path = require('node:path')
test('product inherits company format, brand, photo and description',()=>{
  const m = metadata('Product',{name:'Cable',company:{name:'Alpha'},category:{title:'Cables'},summary:'Flexible',image:{url:'/photo'}},'/our-products/cables/cable',{companyName:'Dallas',seoTitleTemplate:'{company} • {title}'},site)
  assert.equal(m.title,'Dallas • Cable – Alpha')
  assert.equal(m.tags.description,'Flexible')
  assert.equal(m.tags['og:image'],site+'/photo')
  assert.equal(m.schema['@graph'][2].itemListElement.length,4)
})
test('manual social settings, safe HTML, canonical fallback and schema controls',()=>{
  const doc = {title:'</script><img>',seoTitle:'Test & <title>',seoCanonical:'javascript:alert(1)',seoSocialTitle:'Share',seoNoindex:true,seoNofollow:true}
  const m = metadata('NewsArticle',doc,'/news/x',{},site)
  assert.equal(m.canonical,site+'/news/x')
  assert.equal(m.tags.robots,'noindex, nofollow')
  assert.equal(m.tags['twitter:title'],'Share')
  const html = inject('<head><title>old</title></head>',m,'/news/x')
  assert.doesNotMatch(html,/<img>|old/)
  assert.match(html,/Test &amp; &lt;title&gt;/)
  assert.equal(metadata('WebPage',{seoDisableSchema:true},'/',{},site).schema,null)
})
test('sitemap excludes hidden and alternate URLs and keeps last good copy on outage',async t=>{
  const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'seo-test-'))
  t.after(()=>fs.rmSync(root,{recursive:true}))
  fs.writeFileSync(path.join(root,'index.html'),'<head><script data-cms="https://cms.example.org"></script></head>')
  const request=async url=>Response.json({docs:url.includes('/pages?')?[{slug:'home'},{slug:'secret',seoNoindex:true},{slug:'other',seoCanonical:site+'/'}]:[]})
  await generate(root,request)
  await generate(root,request)
  await assert.rejects(generate(root,async()=>new Response(null,{status:500})))
  const xml=fs.readFileSync(path.join(root,'seo-current/sitemap.xml'),'utf8')
  assert.equal(xml.match(/<loc>/g).length,1)
  assert.doesNotMatch(xml,/secret|other/)
})

test('clearing manual overrides restores automatic metadata',()=>{
  const doc={title:'Story',tagline:'Summary',mainImage:{url:'/photo'}}
  const overrides={seoTitle:'Custom',seoDescription:'Edited',seoCanonical:site+'/other',seoImage:{url:'/share'},seoSocialTitle:'Sharing',seoSocialDescription:'Social',seoKeywords:'sample',seoNoindex:true,seoNofollow:true,seoDisableSchema:true}
  const get=fields=>metadata('NewsArticle',{...doc,...fields},'/news/item',{},site)
  const cleared=Object.fromEntries(Object.entries(overrides).map(([k,v])=>[k,typeof v==='boolean'?false:k==='seoImage'?null:'']))
  assert.notDeepEqual(get(overrides),get({}))
  assert.deepEqual(get({...overrides,...cleared}),get({}))
})

test('public links, escaping and body-only edits survive generation',async t=>{
  const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'seo-body-'))
  t.after(()=>fs.rmSync(root,{recursive:true}))
  fs.writeFileSync(path.join(root,'index.html'),'<head><script data-cms="https://cms.example.org"></script></head><div id="root"></div>')
  let body='First'
  const request=async url=>Response.json({docs:url.includes('/pages?')?[{slug:'home'},{slug:'news',title:'News'},{slug:'hidden',seoNoindex:true}]:
    url.includes('/news-articles?')?[{slug:'item',title:'News & events',tagline:'Summary',content:{root:{children:[{type:'paragraph',children:[{type:'text',text:body}]}]}}}]:[]})
  const read=file=>fs.readFileSync(path.join(root,'seo-current',file+'.html'),'utf8')
  await generate(root,request)
  assert.match(read('home'),/href="\/news"/)
  assert.doesNotMatch(read('home'),/hidden/)
  assert.match(read('news'),/href="\/news\/item">News &amp; events/)
  assert.match(read('news/item'),/<p>First<\/p>/)
  body='Second </noscript><script>alert(1)</script>'
  await generate(root,request)
  assert.match(read('news/item'),/<p>Second &lt;\/noscript&gt;/)
  assert.doesNotMatch(read('news/item'),/<script>alert/)
})
