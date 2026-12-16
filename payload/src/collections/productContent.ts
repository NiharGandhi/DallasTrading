import type { Block, Field } from 'payload'
import { lexicalEditor } from '@payloadcms/richtext-lexical'

const title: Field = { name: 'heading', type: 'text' }
const photo: Field = { name: 'photo', type: 'upload', relationTo: 'media', required: true,
  filterOptions: { mimeType: { like: 'image/' } } }
const caption: Field = { name: 'caption', type: 'text' }
const body: Field = {
  name: 'body', type: 'richText',
  editor: lexicalEditor({ features: ({ defaultFeatures }) => defaultFeatures.filter(f =>
    ['paragraph','bold','italic','underline','strikethrough','heading','orderedList','unorderedList','link','inlineToolbar','fixedToolbar'].includes(f.key)) }),
}
const sheet: Field = {
  name: 'sheet', type: 'json', required: true,
  defaultValue: { headers: ['Property','Value'], rows: [['','']] },
  admin: { components: { Field: '/components/ProductSheet#ProductSheet' } },
  validate: (v: unknown) => {
    const grid = v as { headers?: string[]; rows?: string[][]; groups?: {label: string; span: number}[] }
    return Array.isArray(grid?.headers) && grid.headers.length > 0 && grid.headers.every(h => typeof h === 'string')
      && (!grid.groups || (Array.isArray(grid.groups) && grid.groups.every(g =>
        typeof g.label === 'string' && Number.isInteger(g.span) && g.span > 0)))
      && Array.isArray(grid.rows) && grid.rows.every(r => Array.isArray(r) && r.length === grid.headers!.length && r.every(c => typeof c === 'string'))
      || 'Every row needs one cell per column.'
  },
}
function section(slug: string, name: string, fields: Field[]): Block {
  return { slug, labels: { singular: name, plural: name }, fields }
}
export const productContent: Field = {
  name: 'content', type: 'blocks', label: 'Product content',
  labels: { singular: 'Section', plural: 'Sections' },
  admin: { initCollapsed: true, description: 'Drag sections into order. Add a full-width break before large tables or galleries. Save publishes visible products immediately.' },
  blocks: [
    section('heading', 'Heading', [{ ...title, required: true }]),
    section('prose', 'Rich text', [title, body]),
    section('bullets', 'Bullet points', [title, { name: 'lines', type: 'textarea', required: true, admin: { description: 'One bullet per line.' } }]),
    section('diagram', 'Image or diagram', [photo, caption]),
    section('gallery', 'Image gallery', [title, { name: 'photos', type: 'array', required: true, minRows: 1, fields: [photo, caption] }]),
    section('specs', 'Specifications', [title, sheet]),
    section('grid', 'Technical table', [title, sheet]),
    section('expand', 'Expandable section', [{ ...title, required: true }, body,
      { ...photo, required: false }]),
    section('brand', 'Manufacturer logo', [photo, { ...caption, label: 'Manufacturer name' }]),
    section('document', 'Download or catalogue link', [
      { name: 'label', type: 'text', required: true, defaultValue: 'Download catalogue' },
      { name: 'file', type: 'upload', relationTo: 'media', filterOptions: { mimeType: { equals: 'application/pdf' } } },
      { name: 'url', type: 'text', label: 'Or link to a catalogue (https://)',
        validate: (value: unknown, { siblingData }: { siblingData: any }) =>
          siblingData.file || (typeof value === 'string' && /^https:\/\/[^\s/]+/i.test(value)) ? true : 'Choose a PDF or enter an HTTPS link.' },
    ]),
    section('wide', 'Full-width break', [{ name: 'note', type: 'text', label: 'Editor note (optional)', admin: {
      description: 'Everything below this break appears under the product photo and summary.' } }]),
  ],
}
