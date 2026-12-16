import { existsSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { extname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createLocalReq } from 'payload'
import { buildSync } from 'esbuild'
import { parseDocument } from 'htmlparser2'
import assert from 'node:assert/strict'

const root = fileURLToPath(new URL('../../', import.meta.url))
const read = path => readFileSync(root + path)
const original = JSON.parse(read('public/data/products.json'))
const bundled = buildSync({
  entryPoints: [root + 'src/store/product-detail/productDetailColumns/productDetailColumns.ts'],
  bundle: true, write: false, format: 'esm',
})
const { productDetailColumns } = await import('data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].contents).toString('base64'))

function artwork(folder, name) {
  const dir = 'src/store/' + folder + '/' + name + '/'
  const source = read(dir + name + '.ts').toString()
  const files = Object.fromEntries([...source.matchAll(/import (\w+) from ["']\.\/(.*?)["']/g)]
    .map(([,id,file]) => [id, dir + file]))
  const names = Object.fromEntries([...source.matchAll(/^\s*"?([^":\n]+)"?:\s*(\w+),/gm)]
    .map(([,key,id]) => [key.trim(), files[id]]))
  return key => {
    const file = names[key] || files[key]
    assert(file, 'Unknown image ' + key)
    return file
  }
}
const diagram = artwork('product-detail','productDetailImages')
const logo = artwork('our-companies','ourCompaniesImages')
const str = v => String(v ?? '')
const flatten = row => Object.values(row).flatMap(v => v && typeof v === 'object' ? flatten(v) : str(v))

// Convert the catalogue's paragraphs, emphasis and lists to editable Lexical nodes.
function element(type, children, attrs = {}) {
  return { type, version: 1, format: '', direction: 'ltr', indent: 0, children, ...attrs }
}
function rich(lines) {
  const children = []
  function inline(node, format = 0) {
    if (node.type === 'text') return [{ type:'text', version:1, mode:'normal', detail:0, style:'', format, text:node.data }]
    if (node.name === 'br') return [{type:'linebreak',version:1}]
    return (node.children || []).flatMap(c => inline(c, node.name === 'strong' ? 1 : format))
  }
  for (const line of lines) {
    let pending = []
    const flush = () => {
      if (pending.length) children.push(element('paragraph',pending,{textFormat:0,textStyle:''}))
      pending = []
    }
    for (const node of parseDocument(str(line)).children) {
      if (node.name === 'ul') {
        flush()
        const items = node.children.filter(c => c.name === 'li').map((li,i) =>
          element('listitem',inline(li),{value:i+1}))
        if (items.length) children.push(element('list',items,{tag:'ul',listType:'bullet',start:1}))
      } else if (node.name === 'h3') {
        flush()
        children.push(element('heading',inline(node),{tag:'h3'}))
      } else pending.push(...inline(node))
    }
    flush()
  }
  return { root: element('root', children) }
}

function grid(header, rows, groups) {
  const width = Math.max(header.length, ...rows.map(r => r.length))
  const pad = row => Array.from({length:width},(_,i) => str(row[i]))
  const sheet = { headers:pad(header), rows:rows.map(pad) }
  if (groups) sheet.groups = groups.map(c => ({ label:c.name, span:c.colSpan || 1 }))
  return {blockType:'grid',sheet}
}

export function convert(p, asset) {
  const o = p.originalData || {}
  const blocks = []
  const add = (blockType, data) => blocks.push({blockType,...data})
  const prose = (lines, heading) => {
    if (lines?.length || heading) add('prose',{heading,body:rich(lines || [])})
  }
  const pdf = (name, label = 'Download datasheet') => {
    assert.equal(basename(name),name)
    if (name === 'MK-CEILING-ACCESSORIES-Tech.pdf' && !existsSync(root + 'public/uploads/' + name)) {
      console.warn('Skipped missing PDF',name,'on',p.slug)
      return
    }
    add('document',{label,file:asset('public/uploads/'+name,label)})
  }
  const photos = names => {
    if (!names?.length) return
    const items = names.map(name => ({photo:asset(diagram(name),p.name)}))
    if (items.length === 1) add('diagram',items[0])
    else add('gallery',{photos:items})
  }
  for (const [i,s] of (p.specifications || []).entries()) {
    prose(s.extraSpec?.map(r => r.text), o.specificationTitles?.[i])
    if (s.specification?.length) prose(s.specification.map(r => r.text),'Specification')
  }
  if (o.listingBrand === p.company?.name) {
    for (const name of o.company || []) add('brand',{photo:asset(logo(name),name),caption:name})
  }
  prose(o.detail)
  const sections = structuredClone(o.description?.length ? o.description : [{}])
  if (sections.length === 1) {
    const section = sections[0]
    const pairs = rows => rows?.length ? Object.fromEntries(rows.map(r => [r.key,r.value])) : null
    for (const [key,value] of Object.entries({
      '*Application': p.applicationDescription, '*Construction': pairs(p.constructionDetails),
      '*TechnicalData': pairs(p.technicalData),
    })) {
      if (value) section[key] = value
      else delete section[key]
    }
  }
  if (sections.some(s => Object.keys(s).length)) add('heading',{heading:'Description'})
  for (const section of sections) {
    for (const [key,v] of Object.entries(section)) {
      if (key.startsWith('*')) continue
      if (key.startsWith('%')) add('diagram',{photo:asset('src/images/ceiling_rose_table.png',p.name)})
      else if (!v && key.trim()) add('heading',{heading:key})
      else if (key.startsWith('^')) prose(Array.isArray(v) ? v : [v])
      else {
        const line = !key.trim() || key.startsWith('-') ? str(v) : key + ' : ' + str(v)
        if (!line.trim()) continue
        if (blocks.at(-1)?.blockType === 'bullets') blocks.at(-1).lines += '\n' + line
        else add('bullets',{lines:line})
      }
    }
    for (const [key,v] of Object.entries(section)) {
      if (!key.startsWith('*') || !v) continue
      const heading = key.slice(1).replace(/([a-z])([A-Z])/g,'$1 $2')
      const lines = typeof v === 'string' ? [v] : Object.entries(v).map(([k,val]) => '<strong>'+k+'</strong> '+val)
      const data = {heading,body:rich(lines)}
      if (key === '*Characteristics') data.photo = asset('src/images/characteristicsRubberCable.png',heading)
      add('expand',data)
    }
  }
  for (const [label,name] of Object.entries(o.downloadFiles || {})) pdf(name,label)
  if (o.viewManufacturersCatalogue) add('document',{label:'View Manufacturers Catalogue',url:o.viewManufacturersCatalogue})
  const cut = blocks.length
  add('wide',{})
  function details(key) {
    for (const s of o[key] || []) {
      if (s.title) prose([s.title])
      photos(s.images1)
      prose(s.content)
      if (s.table?.length) blocks.push(grid(flatten(s.table[0]),s.table.slice(1).map(flatten)))
      photos(s.images2)
      prose(s.DataAfterTable)
      if (s.downloadFile) pdf(s.downloadFile)
    }
    if (p[key]?.root?.children?.length) add('prose',{body:p[key]})
  }
  details('detailDescriptionAfterTable')
  const table = p.productDetailTableData || []
  if (table.length) {
    const header = table.find(r => r.label === '__headers__')
    if (!header) blocks.push(grid(['Property','Value'],table.map(r => [r.label,r.value])))
    else {
      const cols = productDetailColumns[p.slug]
      const keys = cols?.at(-1).map(c => c.name) || JSON.parse(header.value)
      blocks.push(grid(keys,table.filter(r => r !== header).map(r => flatten(JSON.parse(r.value))),cols?.length > 1 ? cols[0] : null))
    }
  }
  details('detailDescription')
  if (blocks.length === cut+1) blocks.pop()
  return blocks
}

export async function migrate(payload, apply) {
  const files = new Map()
  function asset(path,alt) {
    const data = read(path)
    const ext = extname(path).toLowerCase()
    const mimetype = {'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.pdf':'application/pdf'}[ext]
    assert(mimetype,'Unsupported file: '+path)
    const name = 'product-'+createHash('sha256').update(data).digest('hex').slice(0,24)+ext
    files.set(name,{data,name,mimetype,size:data.length,alt})
    return name
  }
  const all = async req => (await payload.find({collection:'products',depth:0,pagination:false,req})).docs
  const products = await all()
  const pending = []
  for (const item of original) {
    const p = products.find(product => product.originalData?.id === item.id)
    assert(p,'Missing original product '+item.id)
    if (p.useBuilder) continue
    assert(!p.content?.length,'Newer content found on '+p.slug)
    const content = convert(p,asset)
    pending.push({p,content})
  }
  console.log(original.length,'originals,',pending.length,'pending,',files.size,'unique media assets')
  if (!apply || !pending.length) return
  const ids = new Map()
  for (const [name,{alt,...file}] of files) {
    const existing = await payload.find({collection:'media',where:{filename:{equals:name}},limit:1})
    const media = existing.docs[0] || await payload.create({collection:'media',file,data:{alt}})
    ids.set(name,media.id)
  }
  const req = await createLocalReq({},payload)
  const tx = await payload.db.beginTransaction()
  assert(tx,'Transaction required')
  req.transactionID = tx
  try {
    await payload.db.sessions[tx].db.execute('SET LOCAL lock_timeout = \'8s\'')
    await payload.db.sessions[tx].db.execute('LOCK TABLE products IN SHARE ROW EXCLUSIVE MODE')
    const current = await all(req)
    for (const {p,content} of pending) {
      assert.equal(current.find(r => r.id === p.id)?.updatedAt,p.updatedAt,'Concurrent edit: '+p.slug)
      for (const b of content) {
        for (const field of ['file','photo']) if (b[field]) b[field] = ids.get(b[field])
        for (const image of b.photos || []) image.photo = ids.get(image.photo)
      }
      await payload.update({collection:'products',id:p.id,req,data:{useBuilder:true,content}})
    }
    const saved = await all(req)
    for (const {p,content} of pending) {
      const after = saved.find(r => r.id === p.id)
      assert(after.useBuilder && after.slug === p.slug && after.category === p.category && after.image === p.image && after.archived === p.archived)
      assert.equal(after.content.length,content.length)
      const compare = (expected,actual) => {
        if (expected === undefined) return
        if (!expected || typeof expected !== 'object') return assert.equal(actual,expected,p.slug)
        if (Array.isArray(expected)) assert.equal(actual.length,expected.length,p.slug)
        for (const [key,v] of Object.entries(expected)) compare(v,actual[key])
      }
      compare(content,after.content)
    }
    await payload.db.commitTransaction(tx)
    console.log('Verified and committed',pending.length,'products')
  } catch (e) { await payload.db.rollbackTransaction(tx); throw e }
}
