import { seoFields } from '../seoFields'
import { productContent } from './productContent'
import { randomUUID } from 'node:crypto'
import type { CollectionConfig } from 'payload'

// Repeated sections are edited directly in ImportedSections to retain their grouping.
const singleDescription = (data: Record<string, any>) => !(data?.originalData?.description?.length > 1)

export const Products: CollectionConfig = {
  slug: 'products',
  defaultSort: 'catalogueOrder',
  hooks: {
    beforeValidate: [async ({ data, operation, req }) => {
      if (operation === 'create' && data) data.useBuilder = true
      if (operation !== 'create' || !data?.name || data.slug) return data
      const base = data.name.normalize('NFKD').toLowerCase().replace(/&/g, ' and ')
        .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'product'
      const match = await req.payload.count({ collection: 'products', req, where: { slug: { equals: base } } })
      data.slug = match.totalDocs ? base + '_' + randomUUID().slice(0, 8) : base
      return data
    }],
  },
  admin: {
    useAsTitle: 'name',
    group: 'Products',
    defaultColumns: ['image', 'name', 'category', 'company.name', 'archived', 'catalogueOrder'],
    description: 'Manage individual products shown on the Products page.',
  },
  access: { read: ({ req }) => req.user ? true : { archived: { equals: false } } },
  fields: [
    seoFields(),
    { name: 'preview', type: 'ui', admin: { position: 'sidebar', components: {
      Field: { path: '/components/ProductEditor#Preview', clientProps: { website: process.env.PAYLOAD_PUBLIC_FRONTEND_URL || 'https://dallastrading.net' } },
    } } },
    { name: 'archived', label: 'Hide from website', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'catalogueOrder', label: 'Display order', type: 'number', defaultValue: 1000, admin: { position: 'sidebar', description: 'Smaller numbers appear first in this category.' } },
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
      admin: { hidden: true, disableBulkEdit: true },
    },
    {
      name: 'category', type: 'relationship', relationTo: 'product-categories',
      validate: (value: unknown, { data }: { data: Record<string, any> }) => value || data?.archived ? true : 'Choose a category before publishing.',
      admin: { components: { Field: '/components/ProductEditor#CategoryPicker' } },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { mimeType: { like: 'image/' } },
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
      filterOptions: { mimeType: { equals: 'application/pdf' } },
      label: 'Product Datasheet (PDF)',
      admin: { description: 'Upload a PDF datasheet that visitors can download.' },
    },
    { name: 'useBuilder', type: 'checkbox', admin: { hidden: true } },
    { name: 'summary', type: 'textarea', label: 'Short description', admin: { rows: 3 } },
    productContent,
    // Keep the source fields for migration and rollback without exposing two editors.
    { type: 'collapsible', label: 'Previous catalogue content', admin: {
      condition: data => !data?.useBuilder && !!data?.id, initCollapsed: true,
    }, fields: [
    { name: 'originalData', type: 'json', admin: { components: { Field: '/components/ProductEditor#ImportedSections' } } },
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
      admin: { condition: singleDescription, description: 'Describes where / how the product is used.' },
    },
    {
      name: 'constructionDetails',
      type: 'array',
      label: 'Construction Details',
      admin: { condition: singleDescription, description: 'Key-value rows for the Construction section (e.g. Conductor → Annealed copper…).' },
      fields: [
        { name: 'key', type: 'text', label: 'Property' },
        { name: 'value', type: 'textarea', label: 'Description' },
      ],
    },
    {
      name: 'technicalData',
      type: 'array',
      label: 'Technical Data',
      admin: { condition: singleDescription, description: 'Key-value rows for the Technical Data section (e.g. Working Voltage → 600/1000 V).' },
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
      admin: { description: 'Add a property and value per row. For imported tables, keep the first row in place and duplicate an existing data row to add one.' },
      fields: [
        { name: 'label', type: 'text', admin: { components: { Field: '/components/ProductEditor#TableCell' } }, label: 'Row Label' },
        { name: 'value', type: 'text', admin: { components: { Field: '/components/ProductEditor#TableCell' } }, label: 'Value' },
      ],
    },
    {
      name: 'detailDescriptionAfterTable',
      type: 'richText',
      label: 'Description After Table',
      admin: { description: 'Text displayed below the specification table.' },
    },
    ] },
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
