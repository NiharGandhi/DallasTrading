import type { CollectionConfig } from 'payload'

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'name',
    group: 'Products',
    defaultColumns: ['name', 'category', 'company', 'archived', 'catalogueOrder'],
    description: 'Manage individual products shown on the Products page.',
  },
  access: { read: ({ req }) => req.user ? true : { archived: { equals: false } } },
  fields: [
    { name: 'archived', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar', description: 'Hide from public listings, search and product pages.' } },
    { name: 'catalogueOrder', type: 'number', defaultValue: 1000, admin: { position: 'sidebar' } },
    { name: 'originalData', type: 'json', label: 'Original catalogue supplements', admin: { position: 'sidebar', description: 'Original description sections, diagrams, manufacturer names and catalogue links. Multi-section descriptions are edited here.' } },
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
    // ── Product Detail Page Content ──────────────────────────────────────────
    {
      name: 'specifications',
      type: 'array',
      label: 'Specifications',
      admin: { description: 'Product standard / spec references (e.g. "IEC 60502, BS-5467").' },
      fields: [
        {
          name: 'extraSpec',
          type: 'array',
          label: 'Header Lines',
          admin: { description: 'Bold header lines above the spec list.' },
          fields: [{ name: 'text', type: 'text', label: 'Header Text' }],
        },
        {
          name: 'specification',
          type: 'array',
          label: 'Spec Lines',
          fields: [{ name: 'text', type: 'text', label: 'Spec Line' }],
        },
      ],
    },
    {
      name: 'applicationDescription',
      type: 'textarea',
      label: 'Application',
      admin: { description: 'Describes where / how the product is used.' },
    },
    {
      name: 'constructionDetails',
      type: 'array',
      label: 'Construction Details',
      admin: { description: 'Key-value rows for the Construction section (e.g. Conductor → Annealed copper…).' },
      fields: [
        { name: 'key', type: 'text', label: 'Property' },
        { name: 'value', type: 'textarea', label: 'Description' },
      ],
    },
    {
      name: 'technicalData',
      type: 'array',
      label: 'Technical Data',
      admin: { description: 'Key-value rows for the Technical Data section (e.g. Working Voltage → 600/1000 V).' },
      fields: [
        { name: 'key', type: 'text', label: 'Property' },
        { name: 'value', type: 'text', label: 'Value' },
      ],
    },
    {
      name: 'detailDescription',
      type: 'richText',
      label: 'Additional Detail Description',
      admin: { description: 'Extra descriptive text shown on the product detail page.' },
    },
    {
      name: 'productDetailTableData',
      type: 'array',
      label: 'Specification Table',
      admin: { description: 'Rows for the comparison / spec table on the product detail page.' },
      fields: [
        { name: 'label', type: 'text', label: 'Row Label' },
        { name: 'value', type: 'text', label: 'Value' },
      ],
    },
    {
      name: 'detailDescriptionAfterTable',
      type: 'richText',
      label: 'Description After Table',
      admin: { description: 'Text displayed below the specification table.' },
    },
    {
      name: 'customerReviews',
      type: 'array',
      label: 'Customer Reviews',
      fields: [
        { name: 'author', type: 'text', label: 'Customer Name' },
        { name: 'rating', type: 'number', label: 'Rating (1–5)', min: 1, max: 5 } as any,
        { name: 'comment', type: 'textarea', label: 'Review' },
      ],
    },
  ],
}
