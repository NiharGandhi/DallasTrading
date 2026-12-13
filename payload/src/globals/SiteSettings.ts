import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: {
    group: 'Company',
    description: 'Global settings for the website — company info, phone numbers, and social links.',
  },
  access: { read: () => true },
  fields: [
    {
      name: 'companyName',
      type: 'text',
      label: 'Company Name',
      admin: { description: 'Your company name as shown in the header and footer.' },
    },
    {
      name: 'tagline',
      type: 'text',
      label: 'Tagline / Slogan',
      admin: { description: 'A short slogan shown below the company name.' },
    },
    {
      type: 'collapsible',
      label: 'Phone Numbers',
      admin: { description: 'Contact phone numbers for each office.' },
      fields: [
        {
          name: 'dubaiPhone',
          type: 'text',
          label: 'Dubai Phone Number',
          admin: { placeholder: '+971 4 XXX XXXX' },
        },
        {
          name: 'omanPhone',
          type: 'text',
          label: 'Oman Phone Number',
          admin: { placeholder: '+968 XXXX XXXX' },
        },
        {
          name: 'bahrainPhone',
          type: 'text',
          label: 'Bahrain Phone Number',
          admin: { placeholder: '+973 XXXX XXXX' },
        },
      ],
    },
    {
      name: 'email',
      type: 'email',
      label: 'Main Contact Email',
      admin: { description: 'Primary email address displayed on the website.' },
    },
    {
      name: 'socialLinks',
      type: 'group',
      label: 'Social Media Links',
      admin: { description: 'Full URLs to your social media profiles.' },
      fields: [
        {
          name: 'linkedin',
          type: 'text',
          label: 'LinkedIn URL',
          admin: { placeholder: 'https://www.linkedin.com/company/...' },
        },
        {
          name: 'instagram',
          type: 'text',
          label: 'Instagram URL',
          admin: { placeholder: 'https://www.instagram.com/...' },
        },
      ],
    },
    {
      name: 'navigationLinks',
      type: 'array',
      label: 'Navigation Menu Links',
      admin: {
        description: 'Links shown in the main navigation menu. Order matters — drag to reorder.',
        components: { RowLabel: '/components/RowLabels#NavLinkRowLabel' },
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          label: 'Menu Label',
          admin: { description: 'Text shown in the menu (e.g. "Products", "About Us").' },
        },
        {
          name: 'path',
          type: 'text',
          required: true,
          label: 'URL Path',
          admin: { description: 'Page path starting with / (e.g. /products, /about-us). Do not include the domain.' },
        },
      ],
    },
  ],
}
