import { isManager, isSuper } from '../roles'
import { randomBytes } from 'node:crypto'
import type { CollectionConfig, Where } from 'payload'
import { mailReady, passwordEmail } from '../email'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    forgotPassword: {
      generateEmailSubject: () => 'Reset your Dallas Trading CMS password',
      generateEmailHTML: args => passwordEmail(args!.token!, false),
    },
  },
  // First-user registration and the invite endpoint use the trusted local API.
  access: {
    create: () => false,
    read: ({ req: { user } }): boolean | Where => {
      if (!user) return false
      if (isSuper(user)) return true
      if (isManager(user)) return { or: [{ id: { equals: user.id } }, { role: { equals: 'editor' } }] }
      return { id: { equals: user.id } }
    },
    update: ({ req: { user } }) => isSuper(user) || (user ? { id: { equals: user.id } } : false),
    delete: ({ req: { user } }) => user && isSuper(user) ? { id: { not_equals: user.id } } : false,
  },
  admin: {
    hidden: ({ user }) => !isManager(user),
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role', 'invitationStatus'],
    components: { beforeListTable: ['/components/InviteUser#InviteUser'] },
  },
  fields: [
    {
      name: 'role', type: 'select', required: true, defaultValue: 'editor',
      options: [
        { value: 'editor', label: 'Editor' },
        { value: 'admin', label: 'Admin' },
        { value: 'super-admin', label: 'Super Admin' },
      ],
      access: {
        update: ({ req, id, doc }) => isSuper(req.user) &&
          String(id ?? doc?.id) !== String(req.user?.id) && doc?.invitationStatus !== 'Pending',
      },
      admin: { description: 'Only a Super Admin can change another active user’s role.' },
    },
    { name: 'name', type: 'text' },
    {
      name: 'invitationStatus', type: 'text', defaultValue: 'Active',
      admin: { readOnly: true },
      access: { update: () => false },
    },
  ],
  hooks: {
    afterLogin: [async ({ req, user }) => {
      if (user.invitationStatus === 'Pending') {
        await req.payload.update({
          collection: 'users', id: user.id, req,
          data: { invitationStatus: 'Active' }, overrideAccess: true,
        })
        user.invitationStatus = 'Active'
      }
      return user
    }],
  },
  endpoints: [{
    path: '/invite', method: 'post',
    handler: async req => {
      const reply = (message: string, status: number) => Response.json({ message }, { status })
      if (!isManager(req.user)) return reply('Sign in to invite users.', 403)
      if (!mailReady()) return reply('Configure Resend and the HTTPS CMS URL first.', 503)
      if (!req.headers.get('content-type')?.startsWith('application/json')) return reply('Expected JSON.', 415)
      const body = await req.json?.()
      const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
      if (!/^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(email)) return reply('Enter a valid email.', 400)
      const { docs: [existing] } = await req.payload.find({
        collection: 'users', where: { email: { equals: email } }, limit: 1, depth: 0, req,
      })
      if (body.role && body.role !== 'editor') return reply('Invitations are for editors only.', 403)
      if (existing && existing.role !== 'editor' && !isSuper(req.user)) return reply('Access denied.', 403)
      if (body.resend === true) {
        if (existing?.invitationStatus !== 'Pending') return reply('No pending invitation for this email.', 409)
      } else {
        if (existing) return reply('User exists. Use Resend for pending accounts.', 409)
        await req.payload.create({
          collection: 'users', req, overrideAccess: true,
          data: {
            email, role: 'editor', name: typeof body.name === 'string' ? body.name.trim() : '',
            password: randomBytes(32).toString('hex'), invitationStatus: 'Pending',
          },
        })
      }
      try {
        const token = await req.payload.forgotPassword({
          collection: 'users', data: { email }, disableEmail: true, expiration: 86400000, req,
        })
        if (!token) throw new Error('Missing token')
        await req.payload.sendEmail({
          to: email, subject: 'You’re invited to Dallas Trading CMS', html: passwordEmail(token, true),
        })
        return reply('Invitation sent.', 200)
      } catch {
        return reply('Account pending. Check Resend and retry with Resend invitation.', 502)
      }
    },
  }],
}
