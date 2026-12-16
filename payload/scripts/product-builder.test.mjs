import { test } from 'node:test'
import assert from 'node:assert/strict'
import { convert } from './product-builder.mjs'
import { existsSync } from 'node:fs'

test('custom product needs no catalogue slug mapping', () => {
  const blocks = convert({name:'Custom', productDetailTableData:[{label:'Voltage',value:'24V'}]}, assert.fail)
  assert.deepEqual(blocks.at(-1).sheet.rows,[['Voltage','24V']])
})
test('separate description sections retain repeated application headings', () => {
  const p = { originalData:{description:[{'*Application':'First'},{'*Application':'Second'}]}, applicationDescription:'flattened' }
  const items = convert(p,assert.fail).filter(s => s.blockType === 'expand')
  assert.deepEqual(items.map(s=>s.body.root.children[0].children[0].text),['First','Second'])
})
test('single sections take current edits and retain imported details', () => {
  const items = convert({
    originalData:{description:[{'*Application':'Old', Finish:'Brushed'}]},
    applicationDescription:'<strong>Updated</strong>', technicalData:[{key:'Power',value:'5 W'}],
  },assert.fail)
  assert.equal(items.find(s => s.blockType === 'bullets').lines,'Finish : Brushed')
  const text = items.find(s => s.heading === 'Application').body.root.children[0].children[0]
  assert.equal(text.text,'Updated')
  assert.equal(text.format,1)
  assert(items.some(s => s.heading === 'Technical Data'))
})
test('import uses editable media IDs for galleries and multiple downloads', () => {
  const blocks = convert({originalData:{
    detailDescription:[{images1:['pvc_conduit1','pvc_conduit2']}],
    downloadFiles:{Manual:'Logic-Plus.pdf',Catalogue:'MK-CEILING-ROSE.pdf'},
  }}, path => {
    assert(existsSync(new URL('../../'+path,import.meta.url)))
    return 42
  })
  assert.deepEqual(blocks.filter(b=>b.file).map(b=>b.label),['Manual','Catalogue'])
  assert.deepEqual(blocks.at(-1).photos,[{photo:42},{photo:42}])
})
