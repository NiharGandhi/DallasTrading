import { managerOnly } from '../roles'
import type { CollectionConfig } from 'payload'

export const Media: CollectionConfig = {
  slug: 'media',
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'],
  },
  access: { read: () => true, delete: managerOnly },
  fields: [
    { name: 'alt', type: 'text', label: 'Image alternative text',
      admin: { description: 'Describe what the picture shows for people who cannot see it. This description can be reused wherever the image appears.' } },
  ],
}
