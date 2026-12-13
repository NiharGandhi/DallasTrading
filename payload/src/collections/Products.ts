import type { CollectionConfig } from 'payload'

export const Products: CollectionConfig = {
  slug: 'products',
  admin: { useAsTitle: 'name' },
  access: { read: () => true },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'product-categories',
      admin: { position: 'sidebar' },
    },
    { name: 'image', type: 'upload', relationTo: 'media' },
    {
      name: 'company',
      type: 'group',
      fields: [{ name: 'name', type: 'text' }],
    },
    { name: 'specifications', type: 'json', admin: { description: 'Array of specification objects' } },
    { name: 'description', type: 'json' },
    { name: 'detailDescription', type: 'json' },
    { name: 'detailDescriptionAfterTable', type: 'json' },
    { name: 'productDetailTableData', type: 'json' },
    { name: 'customerReviews', type: 'json' },
    { name: 'downloadFile', type: 'upload', relationTo: 'media' },
  ],
}
