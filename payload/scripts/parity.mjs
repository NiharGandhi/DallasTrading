import { createLocalReq } from 'payload'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { extname } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import mapping from './migrate-product-details.js'

const read = file => readFileSync(new URL('../../' + file, import.meta.url))
const json = file => JSON.parse(read(file))
const items = json('public/data/products.json')
const details = json('public/data/product-details.json')
const categories = json('public/data/products-category.json')
const extras = json('payload/scripts/seeded-extras.json')
const check = (ok, message) => { if (!ok) throw Error(message) }

function artwork(folder, module) {
  const dir = 'src/store/' + folder + '/' + module + '/'
  const imports = read(dir + module + '.ts').toString()
  const files = new Map([...imports.matchAll(/import (\w+) from ["']\.\/(.*?)["']/g)]
    .map(([,key,file]) => [key, dir + file]))
  return key => files.get(key)
}
const photo = artwork('products','productsImages')
const cover = artwork('products-category','productsCategoryImages')

function asset(file, alt) {
  const data = read(file)
  const ext = extname(file).toLowerCase()
  const mimetype = {'.pdf':'application/pdf','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png'}[ext]
  check(mimetype, 'Unknown media type ' + file)
  const name = 'original-' + createHash('sha256').update(data).digest('hex').slice(0,24) + ext
  return {alt, file:{data,name,mimetype,size:data.length}}
}

export function audit(products, groups) {
  check(products.length===109 && groups.length===19, 'Expected exactly 109 records and 19 categories. Review changes first.')
  const originals = items.map((item,index)=>{
    const product = products.find(p=>p.originalData?.id===item.id)
    const detail = details.find(d=>d.id===item.id)
    check(product && detail && product.category.slug===item.productCategoryId, 'Missing or misplaced '+item.id)
    const {application,construction,technical}=mapping.mapDescription(detail.description)
    return {product, item, index, image:asset(photo(item.image),item.title),
      pdf:detail.downloadFile && asset('public/uploads/'+detail.downloadFile,item.title+' catalogue'),
      data:{
        archived:false, catalogueOrder:index+1, slug:item.id, name:item.title, company:{name:item.company},
        specifications:mapping.mapSpecifications(detail.Specification),
        applicationDescription:application, constructionDetails:construction, technicalData:technical,
        productDetailTableData:mapping.mapTableData(detail.productDetailTableData),
        originalData:{...product.originalData, description:detail.description,
          specificationTitles:detail.Specification.map(s=>s.extraSpecTitle ?? ''),
          listingBrand:item.company, company:detail.company, parityVersion:1},
      }}
  })
  const archive = products.filter(p=>!p.originalData)
  const slugs = archive.map(p=>p.slug.replace(/^archived--/,'')).sort()
  check(isDeepStrictEqual(slugs,extras) && new Set(originals.map(r=>r.product.id)).size===54,
    'Seeded extras or original IDs differ from audit. No changes made.')
  const covers = categories.map((c,index)=>{
    const group=groups.find(g=>g.slug===c.id)
    check(group,'Missing category '+c.id)
    return {group, image:asset(cover(c.image),c.title), data:{title:c.title,info:c.info,order:index+1}}
  })
  return {originals,archive,covers}
}

export async function parity(payload,apply) {
  const all = async (collection,req) => (await payload.find({collection,req,pagination:false,depth:1})).docs
  const {originals,archive,covers}=audit(await all('products'),await all('product-categories'))
  const done=originals.filter(r=>r.product.originalData.parityVersion===1).length
  console.log('54 originals, 19 categories, 55 seeded extras,',done,'already aligned')
  if (done===54 && archive.every(p=>p.archived)) return
  check(!done && !archive.some(p=>p.archived),'Unexpected partial state')
  if (!apply) return

  // Prepare content-addressed files before taking database locks. Retries reuse these uploads.
  async function upload({alt,file}) {
    const found=await payload.find({collection:'media',where:{filename:{equals:file.name}},limit:1})
    return found.docs[0]?.id ?? (await payload.create({collection:'media',file,data:{alt}})).id
  }
  for (const row of [...covers,...originals]) {
    row.data.image=await upload(row.image)
    if (row.product) row.data.downloadFile=row.pdf ? await upload(row.pdf) : null
  }

  const req=await createLocalReq({},payload)
  const tx=await payload.db.beginTransaction()
  check(tx,'PostgreSQL transaction required')
  req.transactionID=tx
  try {
    const latest=await all('products',req)
    const groups=await all('product-categories',req)
    audit(latest,groups)
    for (const row of [...archive,...originals.map(r=>r.product),...covers.map(r=>r.group)]) {
      const records=row.category ? latest : groups
      check(records.find(p=>p.id===row.id)?.updatedAt===row.updatedAt,'Concurrent edit: '+row.slug)
    }
    for (const p of archive) {
      await payload.update({collection:'products',id:p.id,req,data:{archived:true,slug:'archived--'+p.slug}})
    }
    for (const {product,data} of originals) await payload.update({collection:'products',id:product.id,data,req})
    for (const {group,data} of covers) await payload.update({collection:'product-categories',id:group.id,data,req})
    const visible=async collection=>(await payload.find({collection,req,overrideAccess:false,depth:0,
      pagination:false,sort:collection==='products'?'catalogueOrder':'order'})).docs
    const active=await visible('products')
    const publicGroups=await visible('product-categories')
    check(active.length===54 && publicGroups.length===19,'Public count mismatch')
    originals.forEach(({data},i)=>{
      const p=active[i]
      check(p.slug===data.slug && p.name===data.name && p.company.name===data.company.name &&
        p.image===data.image && p.downloadFile===data.downloadFile &&
        isDeepStrictEqual(p.originalData.description,data.originalData.description),'Product mismatch '+data.slug)
    })
    covers.forEach(({data,group},i)=>{
      const c=publicGroups[i]
      check(c.id===group.id && c.title===data.title && c.info===data.info && c.image===data.image,'Category mismatch '+group.slug)
    })
    await payload.db.commitTransaction(tx)
    console.log('Verified and committed 54 public products, 19 categories and 55 archived records.')
  } catch(error) {
    await payload.db.rollbackTransaction(tx)
    throw error
  }
}
