import type { CollectionConfig } from 'payload'

export const News: CollectionConfig = {
  slug: 'news-articles',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'date', 'updatedAt'],
    description: 'News articles and announcements shown on the News page.',
  },
  access: { read: () => true },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: { description: 'The headline of the news article.' },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
        description: '⚠️ Do not change this after publishing. It is part of the article URL.',
      },
    },
    {
      name: 'date',
      type: 'date',
      admin: {
        position: 'sidebar',
        description: 'Publication date shown on the article.',
        date: { pickerAppearance: 'dayOnly', displayFormat: 'MMM d, yyyy' },
      },
    },
    {
      name: 'tagline',
      type: 'textarea',
      label: 'Summary / Tagline',
      admin: { description: 'A short one or two sentence summary shown on the news listing card.' },
    },
    {
      name: 'content',
      type: 'textarea',
      label: 'Full Article Content',
      admin: { description: 'The full text of the article. Each paragraph on a new line.' },
    },
    {
      name: 'mainImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Main / Cover Image',
      admin: { description: 'The primary image shown at the top of the article and on the news listing card.' },
    },
    {
      name: 'images',
      type: 'array',
      label: 'Additional Images',
      admin: { description: 'Extra photos shown in the article gallery. Click "Add" to upload more.' },
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Photo',
        },
      ],
    },
  ],
}
