import type { CollectionConfig } from 'payload'

export const TeamMembers: CollectionConfig = {
  slug: 'team-members',
  admin: {
    useAsTitle: 'name',
    group: 'Company',
    defaultColumns: ['name', 'position', 'order', 'updatedAt'],
    description: 'Management team members shown on the Our Team page.',
  },
  access: { read: () => true },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: { description: 'Full name of the team member.' },
    },
    {
      name: 'position',
      type: 'text',
      label: 'Job Title',
      admin: { description: 'Their role or title (e.g. "Managing Director", "Sales Manager").' },
    },
    {
      name: 'bio',
      type: 'textarea',
      label: 'Biography',
      admin: { description: 'A short bio or description shown on their profile card.' },
    },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      label: 'Profile Photo',
      admin: { description: 'Professional headshot or portrait photo.' },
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
