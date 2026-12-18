// Run against a local production build started with npm run start:local.
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const port = Number(process.argv[2] || 3002)
async function loginNonce() {
  const response = await fetch(`http://127.0.0.1:${port}/admin/login`, {
    redirect: 'manual',
    headers: { 'Content-Security-Policy': "script-src 'nonce-client-supplied'" },
  })
  assert.equal(response.status, 200)
  assert.match(response.headers.get('cache-control') || '', /no-store/)
  const policy = response.headers.get('content-security-policy') || ''
  const scripts = policy.split(';').find(part => part.trim().startsWith('script-src '))
  assert.ok(scripts)
  assert.doesNotMatch(scripts, /unsafe-inline|unsafe-eval|client-supplied/)
  const nonce = scripts.match(/'nonce-([A-Za-z0-9+/]{24})'/)?.[1]
  assert.ok(nonce, 'Missing generated nonce')
  const tags = (await response.text()).matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)
  let nonced = 0
  for (const [, attrs, code] of tags) {
    if (/\bsrc=|type="application\/(ld\+)?json"/i.test(attrs)) continue
    if (attrs.includes(`nonce="${nonce}"`)) {
      nonced++
    } else {
      const digest = createHash('sha256').update(code).digest('base64')
      assert.ok(scripts.includes(`'sha256-${digest}'`), 'Unapproved inline script')
    }
  }
  assert.ok(nonced > 0)
  return nonce
}
assert.notEqual(await loginNonce(), await loginNonce(), 'Nonce reused across responses')
console.log('Admin login CSP passed')
