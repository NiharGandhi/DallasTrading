// Nginx resolves existing asset directories before the SPA fallback.
const { copyFileSync, mkdirSync, readdirSync } = require('node:fs')
const { resolve, join } = require('node:path')
const root = resolve(process.env.BUILD_PATH || 'build')
const news = join(root, 'news')
mkdirSync(news, { recursive: true })
const dirs = readdirSync(news, { withFileTypes: true }).filter(d => d.isDirectory())
for (const dir of [news, ...dirs.map(d => join(news, d.name))]) {
  copyFileSync(join(root, 'index.html'), join(dir, 'index.html'))
}
