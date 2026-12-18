// Inline the small entry stylesheet before generating the news entry points.
// Leave lazy chunks and builds with relative asset URLs untouched.
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(process.env.BUILD_PATH || 'build')
const index = path.join(root, 'index.html')
const html = fs.readFileSync(index, 'utf8')
const output = html.replace(/<link href="\/(static\/css\/main\.[a-f0-9]+\.css)" rel="stylesheet"\s*\/?>/, (tag, file) => {
  const css = fs.readFileSync(path.join(root, file), 'utf8').replace(/\/\*# sourceMappingURL=.*?\*\//g, '')
  if (css.length > 48000 || /<\/style|url\((?!\/|data:)/i.test(css)) return tag
  const font = css.match(/url\((\/static\/media\/lato-400\.[a-f0-9]+\.woff2)\)/)
  const preload = font ? `<link rel="preload" href="${font[1]}" as="font" type="font/woff2" crossorigin>` : ''
  return preload + '<style>' + css + '</style>'
})
if (output !== html) fs.writeFileSync(index, output)
