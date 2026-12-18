'use client'

import { useAuth } from '@payloadcms/ui'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function InviteUser() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const router = useRouter()
  const { user } = useAuth()
  if (!user || !['admin', 'super-admin'].includes(user.role)) return null
  return <section style={{ padding: '1rem', background: 'var(--theme-elevation-50)', marginBottom: '1rem' }}>
    <h3>Invite user</h3>
    <p>New users join as Editors. A Super Admin can change their role after activation. To resend, enter the pending user’s email.</p>
    <form style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}
      onSubmit={async event => {
        event.preventDefault()
        const form = event.currentTarget
        const resend = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'resend'
        setBusy(true)
        setMessage('')
        try {
          const response = await fetch('/api/users/invite', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), resend }),
          })
          const result = await response.json()
          setMessage(result.message || result.errors?.[0]?.message || 'Invitation failed.')
          if (response.ok) form.reset()
          router.refresh()
        } catch {
          setMessage('Could not confirm delivery. Check the user list before retrying.')
        } finally {
          setBusy(false)
        }
      }}>
      <input name="name" aria-label="Name" placeholder="Name (optional)" style={{ padding: 10 }} />
      <input name="email" aria-label="Email" placeholder="Email address" type="email" required style={{ padding: 10 }} />
      <button disabled={busy} className="btn btn--style-primary btn--size-medium">Save &amp; send invitation</button>
      <button disabled={busy} value="resend" className="btn btn--style-secondary btn--size-medium">Resend invitation</button>
    </form>
    <div role="status">{busy ? 'Sending…' : message}</div>
  </section>
}
