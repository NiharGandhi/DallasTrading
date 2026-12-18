const site = 'https://www.dallastrading.net'
const clean = s => typeof s === 'string' ? s.replace(/\s+/g, ' ').trim() : ''
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function https(value, base) {
  if (!clean(value)) return ''
  try {
    const u = new URL(value, base)
    return u.protocol === 'https:' && !u.username && !u.password && !u.hash ? u.href : ''
  } catch { return '' }
}
function text(node) {
  if (typeof node === 'string') return node
  if (Array.isArray(node)) return node.map(n => text(n?.body || n?.lines || n?.content)).join(' ')
  if (node?.root) return text(node.root)
  return node?.text || (Array.isArray(node?.children) ? node.children.map(text).join(' ') : '')
}
function introduction(doc) {
  for (const block of [...(doc.puckLayout?.content || []), ...(doc.sections || [])]) {
    const p = block.props || block
    const snippet = [p.slides?.[0]?.info, p.description, p.subtitle, p.info, p.text, text(p.content)]
      .map(clean).find(s => s && !s.includes('<'))
    if (snippet) return snippet
  }
  return ''
}
function metadata(kind, doc, path, settings, cms) {
  const company = clean(settings.companyName) || 'Dallas Trading Co. LLC'
  const name = clean(doc.title || doc.name) || company
  const brand = clean(doc.company?.name)
  const label = brand && !name.toLowerCase().includes(brand.toLowerCase()) ? name + ' – ' + brand : name
  const template = clean(settings.seoTitleTemplate) || '{title} | {company}'
  const title = clean(doc.seoTitle) || (path === '/' && clean(settings.seoTitle)) ||
    template.replace(/\{(title|company)\}/g, (_, token) => token === 'title' ? label : company)
  const productFallback = kind === 'Product' && [label, doc.category?.title, company].filter(Boolean).join(' | ')
  const summary = [doc.tagline, doc.summary, doc.info, doc.applicationDescription,
    text(doc.content), text(doc.detailDescription), introduction(doc), productFallback,
    settings.seoDescription, settings.tagline].map(clean).find(Boolean)
  const description = clean(doc.seoDescription) || (summary || name + ' at ' + company).slice(0,160).trim()
  const canonical = https(doc.seoCanonical) || site + path
  const image = m => https(m?.url, cms)
  const primary = image(doc.mainImage || doc.image)
  const socialImage = image(doc.seoImage) || primary || image(settings.seoImage) || image(settings.headerLogo) || site + '/Dallas_logo.png'
  const robots = [doc.seoNoindex ? 'noindex' : 'index', doc.seoNofollow ? 'nofollow' : 'follow'].join(', ')
  const org = {'@type':'Organization','@id':site+'/#organization',name:company,url:site+'/',
    logo:image(settings.headerLogo) || site+'/Dallas_logo.png',
    sameAs:Object.values(settings.socialLinks || {}).map(v=>https(v)).filter(Boolean)}
  const entity = {'@type':kind,name,url:canonical,description,image:primary || undefined}
  if (kind === 'NewsArticle') Object.assign(entity,{headline:name,datePublished:doc.date || undefined,
    dateModified:doc.updatedAt,publisher:{'@id':org['@id']}})
  if (kind === 'Product' && brand) entity.brand = {'@type':'Brand',name:brand}
  const trail = [['Home','/']]
  if (kind === 'NewsArticle') trail.push(['News','/news'])
  if (path.startsWith('/our-products/')) trail.push(['Products','/our-products'])
  if (kind === 'Product') trail.push([doc.category.title,path.slice(0,path.lastIndexOf('/'))])
  if (path !== '/') trail.push([name,path])
  const graph = [org,entity]
  if (path === '/') graph.push({'@type':'WebSite',name:company,url:site+'/'})
  else graph.push({'@type':'BreadcrumbList',itemListElement:trail.map(([name,p],i)=>({
    '@type':'ListItem',position:i+1,name,item:site+p
  }))})
  const tags = {description,robots,'og:type':kind==='NewsArticle'?'article':'website','og:site_name':company,
    'twitter:card':'summary_large_image'}
  if (clean(doc.seoKeywords)) tags.keywords = clean(doc.seoKeywords)
  for (const prefix of ['og:', 'twitter:']) {
    tags[prefix+'title'] = clean(doc.seoSocialTitle) || title
    tags[prefix+'description'] = clean(doc.seoSocialDescription) || description
    tags[prefix+'url'] = canonical
    tags[prefix+'image'] = socialImage
  }
  return {title, canonical, tags, schema:doc.seoDisableSchema ? null : {'@context':'https://schema.org','@graph':graph}}
}

function head(meta) {
  const tags = Object.entries(meta.tags).map(([k,v]) =>
    `<meta ${k.startsWith('og:')?'property':'name'}="${k}" content="${escape(v)}">`)
  return [`<title>${escape(meta.title)}</title>`,`<link rel="canonical" href="${escape(meta.canonical)}">`,...tags,
    meta.schema ? '<script type="application/ld+json">'+JSON.stringify(meta.schema).replaceAll('<','\\u003c')+'</script>' : ''].join('')
}
function inject(html, meta, route) {
  return html.replace(/<title>[^<]*<\/title>|<link rel="canonical"[^>]*>|<meta (?:property|name)="(?:description|keywords|robots|og:[^"]+|twitter:[^"]+|article:[^"]+)"[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>/gi,'')
    .replace('</head>', () => `<meta name="seo-route" content="${escape(route)}">`+head(meta)+'</head>')
}
module.exports = {metadata,inject,escape,site}
