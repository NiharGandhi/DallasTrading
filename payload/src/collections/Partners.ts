import type { CollectionConfig } from 'payload'

export const Partners: CollectionConfig = {
  slug: 'partners',
  admin: {
    useAsTitle: 'name',
    group: 'Company',
    defaultColumns: ['name', 'order', 'updatedAt'],
    description: 'Partner and supplier brands shown on the Our Companies / Partners section.',
  },
  access: { read: () => true },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: { description: 'Brand or partner name (e.g. "ABB", "Schneider Electric").' },
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      label: 'Brand Logo',
      admin: { description: 'The partner\'s logo image. Use a PNG with transparent background if possible.' },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description: 'Display order — lower numbers appear first.',
      },
    },
  ],
}
