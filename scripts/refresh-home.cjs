// Run against the active build. Only public resource hints are cached.
const fs = require('node:fs')
const path = require('node:path')
const { imageOptions, homeUrl } = require('../public/home-start.js')
const escapeAttr = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;')

function render(html, cms, page) {
  const first = page?.puckLayout?.content?.[0]
  const src = first?.type === 'HeroCarousel' && first.props?.slides?.[0]?.imageUrl
  const image = imageOptions(cms, src, true)
  const hints = [`<link rel="preload" as="fetch" crossorigin href="${escapeAttr(homeUrl(cms))}" fetchpriority="high">`]
  if (image.srcSet) {
    hints.push(`<link data-home-hero rel="preload" as="image" imagesrcset="${escapeAttr(image.srcSet)}" imagesizes="${image.sizes}" fetchpriority="high">`)
  }
  // Place hints after viewport metadata for correct mobile candidate selection.
  return html.replace(/<script\b[^>]*home-start\.js[^>]*>/, tag => hints.join('') + tag)
}

async function refresh(root, request = fetch) {
  const optimized = path.join(root, 'seo-current/home.html')
  const index = fs.existsSync(optimized) ? optimized : path.join(root, 'index.html')
  const target = path.join(root, 'home-entry.html')
  const html = fs.readFileSync(index, 'utf8')
  const cms = html.match(/data-cms="(https:\/\/[^"]+)"/)?.[1]
  if (!cms || new URL(cms).origin !== cms) throw Error('Expected HTTPS CMS origin')
  const response = await request(homeUrl(cms), { signal: AbortSignal.timeout(8000), redirect: 'error' })
  if (!response.ok) throw Error('Homepage request failed: ' + response.status)
  const { docs } = await response.json()
  if (!Array.isArray(docs)) throw Error('Invalid homepage response')
  const output = render(html, cms, docs[0])
  if (fs.existsSync(target) && fs.readFileSync(target, 'utf8') === output) return
  const tmp = target + '.' + process.pid
  fs.writeFileSync(tmp, output, { flag: 'wx', mode: 0o644 })
  try {
    if (fs.readFileSync(index, 'utf8') !== html) throw Error('Build changed during refresh')
    fs.renameSync(tmp, target)
  } finally {
    fs.rmSync(tmp, { force: true })
  }
}
module.exports = { render, refresh }
if (require.main === module) refresh(path.resolve(process.argv[2] || 'build')).catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
