// Only server-configured mailboxes can receive enquiries.
function contactRecipient(team, country, env = process.env) {
  const dubai = env.DALLAS_DUBAI_EMAIL || 'info@dallastrading.net'
  if (!team) {
    if (/\b(oman|muscat)\b/i.test(country)) team = 'oman'
    else if (/\b(saudi|khobar)\b/i.test(country)) team = 'saudi'
    else if (/\b(bahrain|hidd)\b/i.test(country)) team = 'bahrain'
    else team = 'dubai'
  }
  switch (team) {
    case 'dubai': return dubai
    case 'bahrain': return env.DALLAS_BAHRAIN_EMAIL || dubai
    case 'oman': return env.DALLAS_OMAN_EMAIL || 'vijay@dallastrading.net'
    case 'saudi': return env.DALLAS_SAUDI_EMAIL || 'jay@pesgulf.com'
    default: return null
  }
}
module.exports = { contactRecipient }
