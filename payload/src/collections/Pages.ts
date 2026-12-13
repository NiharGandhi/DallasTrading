import type { CollectionConfig } from 'payload'

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    livePreview: {
      url: ({ data }) =>
        `${process.env.PAYLOAD_PUBLIC_FRONTEND_URL || 'https://dallastrading.net'}/${data.slug}?preview=true`,
    },
  },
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
    { name: 'seoTitle', type: 'text', admin: { position: 'sidebar' } },
    { name: 'seoDescription', type: 'textarea', admin: { position: 'sidebar' } },
    {
      name: 'sections',
      type: 'blocks',
      blocks: [
        {
          slug: 'richTextBlock',
          labels: { singular: 'Rich Text', plural: 'Rich Text Blocks' },
          fields: [
            { name: 'heading', type: 'text' },
            {
              name: 'content',
              type: 'textarea',
              admin: { description: 'Supports Markdown' },
            },
          ],
        },
        {
          slug: 'imageBlock',
          labels: { singular: 'Image', plural: 'Images' },
          fields: [
            { name: 'image', type: 'upload', relationTo: 'media', required: true },
            { name: 'caption', type: 'text' },
          ],
        },
        {
          slug: 'cardGridBlock',
          labels: { singular: 'Card Grid', plural: 'Card Grids' },
          fields: [
            { name: 'heading', type: 'text' },
            {
              name: 'cards',
              type: 'array',
              fields: [
                { name: 'title', type: 'text' },
                { name: 'text', type: 'textarea' },
                { name: 'icon', type: 'text', admin: { description: 'Emoji or icon name' } },
              ],
            },
          ],
        },
        {
          slug: 'statsBlock',
          labels: { singular: 'Stats', plural: 'Stats Blocks' },
          fields: [
            { name: 'heading', type: 'text' },
            {
              name: 'stats',
              type: 'array',
              fields: [
                { name: 'number', type: 'text', required: true },
                { name: 'label', type: 'text', required: true },
              ],
            },
          ],
        },
        {
          slug: 'tributeBlock',
          labels: { singular: 'Tribute', plural: 'Tributes' },
          fields: [
            { name: 'heading', type: 'text', required: true },
            { name: 'image', type: 'upload', relationTo: 'media' },
            { name: 'imageAlt', type: 'text' },
            {
              name: 'paragraphs',
              type: 'array',
              fields: [{ name: 'text', type: 'textarea', required: true }],
            },
          ],
        },
        {
          slug: 'officesBlock',
          labels: { singular: 'Offices', plural: 'Offices Blocks' },
          fields: [
            { name: 'heading', type: 'text' },
            {
              name: 'offices',
              type: 'array',
              fields: [
                { name: 'name', type: 'text', required: true },
                { name: 'address', type: 'textarea', required: true },
                { name: 'phone', type: 'text' },
                { name: 'fax', type: 'text' },
                { name: 'email', type: 'email' },
                { name: 'mapUrl', type: 'text', admin: { description: 'Google Maps embed URL' } },
              ],
            },
          ],
        },
        {
          slug: 'introBlock',
          labels: { singular: 'Intro Text', plural: 'Intro Texts' },
          fields: [
            { name: 'heading', type: 'text' },
            { name: 'subheading', type: 'text' },
            { name: 'description', type: 'textarea' },
          ],
        },
      ],
    },
  ],
}
