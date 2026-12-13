import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: { read: () => true },
  fields: [
    { name: 'companyName', type: 'text' },
    { name: 'tagline', type: 'text' },
    { name: 'dubaiPhone', type: 'text' },
    { name: 'omanPhone', type: 'text' },
    { name: 'bahrainPhone', type: 'text' },
    { name: 'email', type: 'email' },
    {
      name: 'navigationLinks',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'path', type: 'text', required: true },
      ],
    },
    {
      name: 'socialLinks',
      type: 'group',
      fields: [
        { name: 'linkedin', type: 'text' },
        { name: 'instagram', type: 'text' },
      ],
    },
  ],
}
