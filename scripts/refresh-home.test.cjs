const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { render, refresh } = require('./refresh-home.cjs')
const cms = 'https://cms.example.org'
const html = `<script src="/home-start.js" data-cms="${cms}"></script>`
const page = imageUrl => ({ puckLayout: { content: [
  { type: 'HeroCarousel', props: { slides: [{ imageUrl }] } }
] } })
test('only CMS media can produce image hints', () => {
  for (const src of [undefined, 'https://other.example.org/photo.jpg', 'javascript:alert(1)']) {
    assert.doesNotMatch(render(html, cms, page(src)), /data-home-hero/)
  }
  assert.doesNotMatch(render(html, cms, page(cms + '/api/media/file/"><script>.jpg')), /<script>/)
})
test('refresh follows publishes and retains the last good entry on errors', async t => {
  const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'home-test-'))
  t.after(() => fs.rmSync(root, {recursive:true}))
  fs.writeFileSync(path.join(root, 'index.html'), html)
  const read = () => fs.readFileSync(path.join(root, 'home-entry.html'), 'utf8')
  for (const file of ['one.jpg','two.jpg']) {
    await refresh(root, async () => Response.json({docs:[page(cms + '/api/media/file/' + file)]}))
    assert.ok(read().includes(file + '&amp;w=828'))
    assert.equal(read().split('data-home-hero').length, 2)
  }
  await assert.rejects(refresh(root, async () => new Response(null, {status:503})))
  assert.match(read(), /two.jpg/)
  await refresh(root, async () => Response.json({docs:[]}))
  assert.doesNotMatch(read(), /data-home-hero/)
})
