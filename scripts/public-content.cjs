const {escape} = require('./seo.cjs')

const plain = value => typeof value === 'string' && !/<\/?[a-z][^>]*>/i.test(value) ? value.trim() : ''
function paragraph(value) {
  return plain(value) ? '<p>'+escape(value).replace(/\r?\n/g,'<br>')+'</p>' : ''
}

function article(node) {
  if (typeof node === 'string') return node.split(/\r?\n\r?\n/).map(paragraph).join('')
  if (node?.root) return article(node.root)
  if (node?.type === 'text') return escape(node.text || '')
  if (node?.type === 'linebreak') return '<br>'
  const body = (node?.children || []).map(article).join('')
  const tag = {paragraph:'p',heading:'h2',quote:'blockquote',list:node?.tag==='ol'?'ol':'ul',listitem:'li'}[node?.type]
  if (typeof tag === 'string') return '<'+tag+'>'+body+'</'+tag+'>'
  const href = node?.fields?.url
  if (['link','autolink'].includes(node?.type) && typeof href==='string' && /^(https?:\/\/|\/(?![\/\\]))/i.test(href) && !/[\s\\]/.test(href))
    return '<a href="'+escape(href)+'">'+body+'</a>'
  return body
}

function content(kind, doc, route, settings) {
  const blocks = (doc.puckLayout?.content || []).map(b=>b.props || {})
  const slide = blocks[0]?.slides?.[0]
  const name = (kind==='WebPage' && (plain(slide?.company) || plain(blocks[0]?.title))) ||
    (route==='/' && settings.companyName) || doc.title || doc.name || settings.companyName || 'Dallas Trading Co. LLC'
  let body = ''
  if (kind==='NewsArticle') body = paragraph(doc.tagline)+article(doc.content)
  if (kind==='CollectionPage') body = paragraph(doc.info)
  if (kind==='Product') {
    body = paragraph(doc.summary)
    if (doc.useBuilder) {
      for (const block of doc.content || []) {
        if (block.heading) body += '<h2>'+escape(block.heading)+'</h2>'
        body += article(block.body)+paragraph(block.lines)
      }
    } else body += paragraph(doc.applicationDescription)
  }
  if (kind==='WebPage') {
    body = paragraph(slide?.info)+paragraph(slide?.extraText)
    if (route==='/contact-us') {
      body += paragraph(settings.email)
      for (const office of settings.phoneNumbers || []) {
        body += '<h2>'+escape(office.officeName)+'</h2>'+paragraph(office.address)+
          paragraph(office.phoneNumber)+paragraph(office.officeEmail)
      }
    }
    for (const block of blocks) {
      const heading = plain(block.title) || plain(block.heading)
      if (heading && heading!==name) body += '<h2>'+escape(heading)+'</h2>'
      for (const field of [block.subtitle,block.description,block.info,block.text,block.body])
        body += paragraph(field)
    }
  }
  return {name,body}
}

function renderPages(entries) {
  const lists = new Map()
  for (const [route,entry] of entries) {
    if (!entry.listed || route==='/') continue
    const parent = route.slice(0,route.lastIndexOf('/')) || '/'
    if (!lists.has(parent)) lists.set(parent,[])
    lists.get(parent).push('<li><a href="'+escape(route)+'">'+escape(entry.name)+'</a></li>')
  }
  for (const [route,entry] of entries) {
    const links = lists.get(route) || []
    const parent = route.slice(0,route.lastIndexOf('/')) || '/'
    const back = route!=='/' && entries.get(parent)?.listed
      ? '<a href="'+escape(parent)+'">'+escape(entries.get(parent).name)+'</a>' : ''
    entry.html = '<main>'+back+'<h1>'+escape(entry.name)+'</h1>'+entry.body+
      (links.length ? '<nav><ul>'+links.join('')+'</ul></nav>' : '')+'</main>'
  }
}
module.exports = {content,renderPages}
