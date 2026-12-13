import type { CollectionConfig } from 'payload'

export const ProductCategories: CollectionConfig = {
  slug: 'product-categories',
  admin: {
    useAsTitle: 'title',
    group: 'Products',
    defaultColumns: ['title', 'order', 'updatedAt'],
    description: 'Product categories shown on the Products page (e.g. Cable Glands, Cables, etc.).',
  },
  access: { read: () => true },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: { description: 'Category name as shown on the website.' },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
        description: '⚠️ Do not change this. It is part of the category URL.',
      },
    },
    {
      name: 'info',
      type: 'textarea',
      label: 'Category Description',
      admin: { description: 'Short description of this product category shown to visitors.' },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Category image shown on the products listing page.' },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description: 'Display order — lower numbers appear first (e.g. 1 = first, 2 = second).',
      },
    },
  ],
}
