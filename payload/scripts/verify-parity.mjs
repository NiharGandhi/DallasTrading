import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const source = file => JSON.parse(readFileSync(new URL('../../public/data/'+file+'.json',import.meta.url)))
const base = process.env.PAYLOAD_PUBLIC_SERVER_URL || 'https://cms.dallastrading.net'
async function get(collection,sort) {
  const response=await fetch(base+'/api/'+collection+'?limit=200&depth=1&sort='+sort, {cache:'no-store'})
  assert(response.ok,collection+' HTTP '+response.status)
  const result=await response.json()
  assert.equal(result.docs.length,result.totalDocs)
  return result.docs
}
const groups=await get('product-categories','order')
const rows=await get('products','catalogueOrder')
const items=source('products')
const details=source('product-details')
assert.equal(rows.length,54)
assert.equal(groups.length,19)
assert.deepEqual(groups.map(c=>[c.slug,c.title,c.info]),source('products-category').map(c=>[c.id,c.title,c.info]))
assert.deepEqual(rows.map(p=>[p.slug,p.category.slug,p.name,p.company.name]),items.map(x=>[x.id,x.productCategoryId,x.title,x.company]))
for (const c of groups) assert(c.image?.url,c.slug)
for (const p of rows) {
  const d=details.find(x=>x.id===p.slug)
  assert(!p.archived && p.image?.url,p.slug)
  assert.deepEqual(p.originalData.description,d.description,p.slug)
  assert.deepEqual(p.specifications.map((s,i)=>[p.originalData.specificationTitles[i],s.extraSpec.map(x=>x.text),s.specification.map(x=>x.text)]),
    d.Specification.map(s=>[s.extraSpecTitle??'',s.extraSpec??[],s.specification??[]]),p.slug)
  if (d.downloadFile) assert(p.downloadFile?.url,p.slug)
}
console.log('Verified public catalogue metadata, descriptions, specifications and media references for 54 products across 19 categories.')
