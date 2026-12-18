import { seoFields } from '../seoFields'
import { APIError, type CollectionConfig } from 'payload'
import { randomUUID } from 'node:crypto'

export const ProductCategories: CollectionConfig = {
  slug: 'product-categories',
  defaultSort: 'order',
  admin: {
    useAsTitle: 'title',
    group: 'Products',
    defaultColumns: ['image', 'title', 'info', 'updatedAt'],
    description: 'Choose a category to edit its card, change its position or manage its products.',
  },
  access: { read: () => true },
  hooks: {
    beforeValidate: [async ({ data, originalDoc, operation, req }) => {
      if (!data) return data
      if (operation === 'update') {
        // Published links and existing bookmarks must survive a name change.
        data.slug = originalDoc.slug
        return data
      }
      if (!data.slug && data.title) {
        const base = data.title.normalize('NFKD').toLowerCase().replace(/&/g, ' and ')
          .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
          || 'category_' + randomUUID().slice(0, 8)
        const match = await req.payload.count({
          collection: 'product-categories', req, where: { slug: { equals: base } },
        })
        data.slug = match.totalDocs ? base + '_' + randomUUID().slice(0, 8) : base
      }
      if (data.order == null) {
        const { docs } = await req.payload.find({
          collection: 'product-categories', req, depth: 0, limit: 1, sort: '-order',
        })
        data.order = (docs[0]?.order ?? 0) + 1
      }
      return data
    }],
    beforeDelete: [async ({ id, req }) => {
      const { totalDocs } = await req.payload.count({
        collection: 'products', req, where: { category: { equals: id } },
      })
      if (totalDocs) throw new APIError('Move all products, including archived ones, to another category before deleting this one.', 400)
    }],
  },
  fields: [
    seoFields(),
    { name: 'title', type: 'text', required: true, label: 'Category name',
      admin: { placeholder: 'e.g. Industrial Plugs & Sockets' } },
    { name: 'slug', type: 'text', required: true, unique: true,
      admin: { hidden: true, disableBulkEdit: true, disableListColumn: true } },
    { name: 'info', type: 'textarea', label: 'Description',
      admin: { rows: 4, description: 'A short introduction shown below the name on the Products page.' } },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Category photo',
      filterOptions: { mimeType: { like: 'image/' } },
      admin: { description: 'Upload a photo or choose an image from Media. The full image fits inside the card.' } },
    { name: 'cardPreview', type: 'ui', admin: { position: 'sidebar', components: {
      Field: { path: '/components/CategoryEditor#CardPreview', clientProps: { website: process.env.PAYLOAD_PUBLIC_FRONTEND_URL || 'https://dallastrading.net' } },
    } } },
    { name: 'order', type: 'number', label: 'Position on the Products page',
      admin: { components: { Field: '/components/CategoryEditor#CategoryPosition' } } },
    { name: 'categoryProducts', type: 'ui', admin: { components: { Field: '/components/CategoryEditor#CategoryProducts' } } },
  ],
}
