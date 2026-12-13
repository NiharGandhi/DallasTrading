import type { CollectionConfig } from 'payload'

export const News: CollectionConfig = {
  slug: 'news-articles',
  admin: { useAsTitle: 'title' },
  access: { read: () => true },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: { position: 'sidebar' },
    },
    { name: 'tagline', type: 'textarea' },
    { name: 'date', type: 'date', admin: { position: 'sidebar' } },
    { name: 'content', type: 'textarea' },
    { name: 'mainImage', type: 'upload', relationTo: 'media' },
    {
      name: 'images',
      type: 'array',
      fields: [{ name: 'image', type: 'upload', relationTo: 'media' }],
    },
  ],
}
