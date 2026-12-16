import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mapping from './migrate-product-details.js'
const root = fileURLToPath(new URL('../../',import.meta.url))
const read = f => fs.readFileSync(path.join(root,f),'utf8')
const products = JSON.parse(read('public/data/products.json'))
const details = JSON.parse(read('public/data/product-details.json'))
const dir = 'src/store/products/productsImages/'
const images = Object.fromEntries([...read(dir+'productsImages.ts').matchAll(/import (\w+) from ["']\.\/(.*?)["']/g)].map(([,key,file])=>[key,path.join(root,dir,file)]))
const norm = s => s?.trim().toLowerCase()
export function plan(current,categories) {
  return products.map(item=>{
    const category = categories.find(c=>c.slug===item.productCategoryId)
    const detail = details.find(d=>d.id===item.id)
    const image = images[item.image]
    if (!category || !detail || !image || !fs.existsSync(image)) throw Error('Missing source: '+item.id)
    const same = p => p.category?.slug===category.slug && norm(p.company?.name)===norm(item.company)
    const collision = current.find(p=>p.slug===item.id)
    const slug = collision && !same(collision) ? item.id+'_'+item.company.replace(/\W+/g,'_') : item.id
    const existing = current.find(p=>p.slug===slug) || current.find(p=>same(p)&&norm(p.name)===norm(item.title))
    if (existing && !same(existing)) throw Error('Conflicting variant: '+slug)
    const {application,construction,technical}=mapping.mapDescription(detail.description)
    const data = {
      slug, name:item.title, company:{name:item.company}, category:category.id,
      specifications:mapping.mapSpecifications(detail.Specification),
      applicationDescription:application, constructionDetails:construction, technicalData:technical,
      productDetailTableData:mapping.mapTableData(detail.productDetailTableData),
      originalData:{id:item.id,detail:detail.detail,detailDescription:detail.detailDescription,
        detailDescriptionAfterTable:detail.detailDescriptionAfterTable,downloadFiles:detail.downloadFiles,
        viewManufacturersCatalogue:detail.viewManufacturersCatalogue,company:detail.company},
    }
    return {existing,data,image,pdf:detail.downloadFile && path.join(root,'public/uploads',detail.downloadFile)}
  })
}
export async function restore(payload,apply) {
  const all = async collection => (await payload.find({collection,pagination:false,depth:1})).docs
  const categories=await all('product-categories')
  const rows=plan(await all('products'),categories)
  const pending=rows.filter(r=>!r.existing?.originalData)
  console.log(rows.length,'originals,',rows.filter(r=>!r.existing).length,'new,',pending.length,'pending')
  if (!apply) return
  async function upload(file,alt) {
    const found=await payload.find({collection:'media',where:{filename:{equals:path.basename(file)}},limit:1})
    return found.docs[0]?.id ?? (await payload.create({collection:'media',filePath:file,data:{alt}})).id
  }
  for (const {existing,data,image,pdf} of pending) {
    console.log(existing?'Supplement':'Create',existing?.slug||data.slug)
    const patch={originalData:data.originalData}
    if (!existing?.image) patch.image=await upload(image,data.name)
    if (pdf && !existing?.downloadFile) patch.downloadFile=await upload(pdf,data.name+' catalogue')
    if (!existing) await payload.create({collection:'products',data:{...data,...patch}})
    else {
      for (const key of ['specifications','applicationDescription','constructionDetails','technicalData','productDetailTableData'])
        if (!existing[key]?.length && data[key]?.length) patch[key]=data[key]
      await payload.update({collection:'products',id:existing.id,data:patch})
    }
  }
  const checked=plan(await all('products'),categories)
  if (checked.some(r=>r.existing?.originalData?.id!==r.data.originalData.id || !r.existing.image || (r.pdf&&!r.existing.downloadFile))) throw Error('Incomplete catalogue')
  console.log('Verified all',checked.length,'original products')
}
