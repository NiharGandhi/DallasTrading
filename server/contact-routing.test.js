const test = require('node:test')
const assert = require('node:assert/strict')
const { contactRecipient } = require('./contact-routing')
const env = { DALLAS_DUBAI_EMAIL: 'dubai@example.org', DALLAS_OMAN_EMAIL: 'oman@example.org', DALLAS_SAUDI_EMAIL: 'saudi@example.org' }
test('full office names and previous form labels resolve to the correct mailbox', () => {
  for (const [name,expected] of [
    ['Muscat - Sultanate of Oman','oman'], ['Oman (Muscat Office)','oman'],
    ['Khobar - Kingdom of Saudi Arabia','saudi'], ['Saudi Arabia (through an associated company)','saudi'],
    ['Hidd - Kingdom of Bahrain','dubai'], ['Dubai - United Arab Emirates','dubai'],
  ]) assert.equal(contactRecipient(undefined,name,env),expected+'@example.org')
})
test('office renames preserve routing and form submissions cannot specify an arbitrary recipient', () => {
  assert.equal(contactRecipient('oman','New office',env),env.DALLAS_OMAN_EMAIL)
  assert.equal(contactRecipient('bahrain','Hidd',{...env,DALLAS_BAHRAIN_EMAIL:'bh@example.org'}),'bh@example.org')
  assert.equal(contactRecipient('other@example.org','Dubai',env),null)
})
