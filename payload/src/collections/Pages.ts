import { builtIns, isManager } from '../roles'
import type { CollectionConfig } from 'payload'
import { convertLexicalToMarkdown, convertMarkdownToLexical, editorConfigFactory, lexicalEditor } from '@payloadcms/richtext-lexical'

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'slug', 'updatedAt'],
    description: 'Manage page titles, addresses and search previews here. Open the visual editor to change content and layout.',
    livePreview: {
      url: ({ data }) =>
        `${process.env.PAYLOAD_PUBLIC_FRONTEND_URL || 'https://dallastrading.net'}/${data.slug}?preview=true`,
    },
  },
  access: {
    read: () => true,
    delete: ({ req }) => isManager(req.user) ? { slug: { not_in: builtIns } } : false,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: { description: 'Page name shown in the browser tab and admin list.' },
    },
    {
      name: 'slug',
      access: { update: ({ doc, req }) => isManager(req.user) && !builtIns.includes(doc?.slug) },
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
        description: '⚠️ Do not change this. It determines the page URL (e.g. "contact-us" → /contact-us).',
      },
    },
    {
      name: 'seoTitle',
      type: 'text',
      label: 'SEO Title',
      admin: {
        position: 'sidebar',
        description: 'Title shown in Google search results. Keep under 60 characters. Leave blank to use the page title.',
      },
    },
    {
      name: 'seoDescription',
      type: 'textarea',
      label: 'SEO Description',
      admin: {
        position: 'sidebar',
        description: 'Short description shown under the page title in Google search results. Keep under 160 characters.',
      },
    },
    {
      name: 'pageActions',
      type: 'ui',
      admin: {
        components: {
          Field: {
            path: '/components/PageActions#PageActions',
            clientProps: { website: process.env.PAYLOAD_PUBLIC_FRONTEND_URL || 'https://dallastrading.net' },
          },
        },
      },
    },
    {
      name: 'puckLayout',
      type: 'json',
      admin: { hidden: true },
    },
    {
      name: 'sections',
      type: 'blocks',
      label: 'Legacy page sections',
      admin: {
        condition: data => !data?.puckLayout && Boolean(data?.sections?.length),
        initCollapsed: true,
        description: 'These sections supply content until you publish a visual layout in Puck.',
      },
      blocks: [
        {
          slug: 'richTextBlock',
          labels: { singular: 'Text Section', plural: 'Text Sections' },
          fields: [
            {
              name: 'heading',
              type: 'text',
              label: 'Section Heading',
              admin: { description: 'Optional heading shown above the text.' },
            },
            {
              name: 'content',
              type: 'richText',
              label: 'Text Content',
              editor: lexicalEditor({}),
              hooks: {
                afterRead: [({ value, field, siblingData }) => {
                  if (field.type !== 'richText' || value == null) return value
                  const editorConfig = editorConfigFactory.fromField({ field })
                  // Keep the original Markdown for layout generation. Only an explicit save persists Lexical.
                  if (typeof value === 'string') {
                    siblingData.contentMarkdown = value
                    return convertMarkdownToLexical({ editorConfig, markdown: value })
                  }
                  if (value.root) siblingData.contentMarkdown = convertLexicalToMarkdown({ editorConfig, data: value })
                  return value
                }],
                beforeValidate: [({ value, field }) =>
                  field.type === 'richText' && typeof value === 'string'
                    ? convertMarkdownToLexical({ editorConfig: editorConfigFactory.fromField({ field }), markdown: value })
                    : value],
              },
              admin: { description: 'Use the toolbar to add bold, italic, headings, bullet lists, and links.' },
            },
          ],
        },
        {
          slug: 'imageBlock',
          labels: { singular: 'Image', plural: 'Images' },
          fields: [
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              required: true,
              label: 'Image',
              admin: { description: 'Upload or choose an image to display.' },
            },
            {
              name: 'caption',
              type: 'text',
              label: 'Caption (optional)',
              admin: { description: 'Short description shown below the image.' },
            },
          ],
        },
        {
          slug: 'cardGridBlock',
          labels: { singular: 'Card Grid', plural: 'Card Grids' },
          fields: [
            {
              name: 'heading',
              type: 'text',
              label: 'Section Heading',
              admin: { description: 'Heading shown above the grid of cards.' },
            },
            {
              name: 'cards',
              type: 'array',
              label: 'Cards',
              admin: {
                description: 'Each card shows a title, text, and optional icon. Click "Add" to add more.',
                components: { RowLabel: '/components/RowLabels#CardRowLabel' },
              },
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'Card Title',
                },
                {
                  name: 'text',
                  type: 'textarea',
                  label: 'Card Text',
                },
                {
                  name: 'icon',
                  type: 'text',
                  label: 'Icon (optional)',
                  admin: { description: 'An emoji works great here (e.g. ⚡, 🔧, ✅).' },
                },
              ],
            },
          ],
        },
        {
          slug: 'statsBlock',
          labels: { singular: 'Statistics', plural: 'Statistics Sections' },
          fields: [
            {
              name: 'heading',
              type: 'text',
              label: 'Section Heading',
              admin: { description: 'Heading above the statistics (e.g. "About Us").' },
            },
            {
              name: 'stats',
              type: 'array',
              label: 'Statistics',
              admin: {
                description: 'Each stat shows a big number and a label beneath it (e.g. "35+" and "Years of Experience").',
                components: { RowLabel: '/components/RowLabels#StatRowLabel' },
              },
              fields: [
                {
                  name: 'number',
                  type: 'text',
                  required: true,
                  label: 'Number / Value',
                  admin: { description: 'The big number or figure (e.g. "35+", "5000", "4").' },
                },
                {
                  name: 'label',
                  type: 'text',
                  required: true,
                  label: 'Label',
                  admin: { description: 'Description of the number (e.g. "Years of Experience").' },
                },
              ],
            },
          ],
        },
        {
          slug: 'tributeBlock',
          labels: { singular: 'Person Tribute / Profile', plural: 'Person Tributes' },
          fields: [
            {
              name: 'heading',
              type: 'text',
              required: true,
              label: 'Person\'s Name or Heading',
              admin: { description: 'The name or title shown at the top (e.g. "Dr. Robert Ehrlich").' },
            },
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              label: 'Photo',
              admin: { description: 'Portrait or profile photo of the person.' },
            },
            {
              name: 'imageAlt',
              type: 'text',
              label: 'Photo Description (for accessibility)',
              admin: { description: 'Describe the photo for screen readers (e.g. "Dr. Robert Ehrlich portrait").' },
            },
            {
              name: 'paragraphs',
              type: 'array',
              label: 'Paragraphs',
              admin: {
                description: 'The tribute text, split into paragraphs. Click "Add" to add another paragraph.',
                components: { RowLabel: '/components/RowLabels#ParagraphRowLabel' },
              },
              fields: [
                {
                  name: 'text',
                  type: 'textarea',
                  required: true,
                  label: 'Paragraph Text',
                },
              ],
            },
          ],
        },
        {
          slug: 'officesBlock',
          labels: { singular: 'Office Locations', plural: 'Office Locations' },
          fields: [
            {
              name: 'heading',
              type: 'text',
              label: 'Section Heading',
              admin: { description: 'Heading above the office listings (e.g. "Our Offices").' },
            },
            {
              name: 'offices',
              type: 'array',
              label: 'Offices',
              admin: {
                description: 'Each office shows its name, address, phone, fax, email, and a map link.',
                components: { RowLabel: '/components/RowLabels#OfficeRowLabel' },
              },
              fields: [
                {
                  name: 'name',
                  type: 'text',
                  required: true,
                  label: 'Office Name',
                  admin: { description: 'e.g. "Dubai", "Muscat, Oman"' },
                },
                {
                  name: 'address',
                  type: 'textarea',
                  required: true,
                  label: 'Full Address',
                },
                {
                  name: 'phone',
                  type: 'text',
                  label: 'Phone Number',
                  admin: { placeholder: '+971 4 XXX XXXX' },
                },
                {
                  name: 'fax',
                  type: 'text',
                  label: 'Fax Number',
                  admin: { placeholder: '+971 4 XXX XXXX' },
                },
                {
                  name: 'email',
                  type: 'email',
                  label: 'Email Address',
                },
                {
                  name: 'mapUrl',
                  type: 'text',
                  label: 'Google Maps Link',
                  admin: { description: 'Paste the Google Maps embed URL for this office. Ask your developer if unsure.' },
                },
              ],
            },
          ],
        },
        {
          slug: 'introBlock',
          labels: { singular: 'Intro Text', plural: 'Intro Texts' },
          fields: [
            {
              name: 'heading',
              type: 'text',
              label: 'Main Heading',
              admin: { description: 'Large heading shown at the top of the section.' },
            },
            {
              name: 'subheading',
              type: 'text',
              label: 'Sub-heading',
              admin: { description: 'Smaller text shown below the main heading.' },
            },
            {
              name: 'description',
              type: 'textarea',
              label: 'Description Text',
              admin: { description: 'Body text paragraph shown below the headings.' },
            },
          ],
        },
      ],
    },
  ],
}
