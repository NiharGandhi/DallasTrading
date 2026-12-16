import type { EmailAdapter } from 'payload'

export function mailReady() {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL &&
    /^https:\/\/[^/]+\/?$/.test(process.env.PAYLOAD_PUBLIC_SERVER_URL || ''))
}

export const resend: EmailAdapter = () => ({
  name: 'resend',
  defaultFromAddress: process.env.RESEND_FROM_EMAIL || '',
  defaultFromName: 'Dallas Trading',
  async sendEmail({ to, subject, html, text }) {
    if (!mailReady()) throw new Error('CMS email configuration missing')
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + process.env.RESEND_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from: process.env.RESEND_FROM_EMAIL, to, subject, html, text }),
      signal: AbortSignal.timeout(15000),
    })
    if (!response.ok) throw new Error('Resend rejected email, HTTP ' + response.status)
    return response.json()
  },
})

export function passwordEmail(token: string, pending: boolean) {
  const link = new URL('/admin/reset/' + encodeURIComponent(token), process.env.PAYLOAD_PUBLIC_SERVER_URL)
  return `<div style="font:16px/1.6 Arial;color:#162d50;max-width:540px;margin:auto;padding:32px">
    <strong>DALLAS TRADING CO. LLC</strong>
    <h2>${pending ? 'Welcome to Dallas Trading CMS' : 'Reset your password'}</h2>
    <p>${pending ? 'You’ve been invited to manage the Dallas Trading website. Choose your password to get started.' : 'We received a request to reset your CMS password.'}</p>
    <p><a style="display:inline-block;background:#174990;color:white;padding:12px 20px;border-radius:6px" href="${link}">${pending ? 'Set up my password' : 'Reset my password'}</a></p>
    <p>This link expires in ${pending ? '24 hours' : 'one hour'}. If you didn’t expect this email, you can ignore it.</p></div>`
}
