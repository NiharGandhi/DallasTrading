const { test } = require('node:test')
const assert = require('node:assert/strict')
const { createEditor, $getRoot } = require('lexical')
const { newsContent } = require('../src/collections/newsContent.ts')
test('legacy articles round-trip through Lexical without losing paragraphs', () => {
  const input = 'First line\nSecond line\n\nLast paragraph – Dallas'
  const doc = newsContent(input)
  assert.equal(newsContent(doc),doc)
  assert.equal(newsContent(null),null)
  const editor = createEditor({onError(error){throw error}})
  editor.parseEditorState(JSON.stringify(doc)).read(()=>assert.equal($getRoot().getTextContent(),input))
})
