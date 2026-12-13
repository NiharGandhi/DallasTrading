import type { CollectionConfig } from 'payload'

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'name',
    group: 'Products',
    defaultColumns: ['name', 'category', 'company', 'updatedAt'],
    description: 'Manage individual products shown on the Products page.',
  },
  access: { read: () => true },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: { description: 'The full product name as it appears on the website.' },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
        description: '⚠️ Do not change this. It is part of the product URL.',
      },
    },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'product-categories',
      admin: {
        position: 'sidebar',
        description: 'Which category this product belongs to.',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Main product photo shown on the product listing.' },
    },
    {
      name: 'company',
      type: 'group',
      label: 'Brand / Manufacturer',
      admin: { description: 'The brand or manufacturer of this product.' },
      fields: [
        {
          name: 'name',
          type: 'text',
          label: 'Brand Name',
        },
      ],
    },
    {
      name: 'downloadFile',
      type: 'upload',
      relationTo: 'media',
      label: 'Product Datasheet (PDF)',
      admin: { description: 'Upload a PDF datasheet that visitors can download.' },
    },
    {
      name: 'specifications',
      type: 'json',
      label: 'Specifications (Advanced)',
      admin: { description: 'Technical specifications — only edit if you know JSON format. Ask your developer for help.' },
    },
    {
      name: 'description',
      type: 'json',
      label: 'Short Description (Advanced)',
      admin: { description: 'Short description shown on the product card — JSON format. Ask your developer.' },
    },
    {
      name: 'detailDescription',
      type: 'json',
      label: 'Detail Page Description (Advanced)',
      admin: { description: 'Longer description shown on the product detail page — JSON format.' },
    },
    {
      name: 'detailDescriptionAfterTable',
      type: 'json',
      label: 'Description After Table (Advanced)',
      admin: { description: 'Text shown below the specification table — JSON format.' },
    },
    {
      name: 'productDetailTableData',
      type: 'json',
      label: 'Specification Table Data (Advanced)',
      admin: { description: 'Data for the spec comparison table — JSON format.' },
    },
    {
      name: 'customerReviews',
      type: 'json',
      label: 'Customer Reviews (Advanced)',
      admin: { description: 'Customer review data — JSON format.' },
    },
  ],
}
