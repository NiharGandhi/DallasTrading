import { siteSeo } from '../seoFields'
import { isManager } from '../roles'
import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: {
    hidden: ({ user }) => !isManager(user),
    group: 'Company',
    description: 'Global settings for the website — company info, phone numbers, and social links.',
  },
  access: { read: () => true, update: ({ req }) => isManager(req.user) },
  fields: [
    siteSeo,
    { name: 'chatbotConfig', type: 'json', admin: { hidden: true } },
    { name: 'sitePreview', type: 'ui', admin: { position: 'sidebar', components: { Field: '/components/SiteChrome#SitePreview' } } },
    {
      name: 'companyName',
      type: 'text',
      label: 'Company Name',
      admin: { description: 'Your company name as shown in the header and footer.' },
    },
    {
      name: 'tagline',
      type: 'text',
      label: 'Tagline / Slogan',
      admin: { description: 'A short slogan shown below the company name.' },
    },
    {
      name: 'phoneNumbers',
      type: 'array',
      label: 'Offices & phone numbers',
      admin: {
        description: 'Add or reorder branches here. The first branch opens by default on Contact Us.',
        components: { RowLabel: '/components/RowLabels#OfficeRowLabel' },
      },
      fields: [
        {
          name: 'officeName',
          type: 'text',
          required: true,
          label: 'Office / Location Name',
          admin: { placeholder: 'e.g. Dubai, Oman, Saudi Arabia' },
        },
        {
          name: 'phoneNumber',
          type: 'text',
          required: true,
          label: 'Phone Number',
          admin: { placeholder: '+971 4 363 5500' },
        },
        {
          name: 'fax',
          type: 'text',
          label: 'Fax Number (optional)',
        },
        { name: 'address', type: 'textarea', label: 'Office address' },
        { name: 'officeEmail', type: 'email', label: 'Public office email',
          admin: { description: 'Leave blank to use the main contact email.' } },
        { name: 'mapUrl', type: 'text', label: 'Google Maps embed URL',
          admin: { description: 'Optional. Paste the https://www.google.com/maps/embed URL or leave blank to map the office address.' },
          validate: (value: string | null | undefined) => !value || /^https:\/\/(www\.)?google\.com\/maps\/embed[?/]/i.test(value)
            || 'Use the Google Maps embed URL or leave blank to use the address.' },
        { name: 'enquiryTeam', type: 'select', label: 'Send contact form enquiries to', defaultValue: 'dubai', required: true,
          options: [
            { label: 'Dubai', value: 'dubai' }, { label: 'Oman', value: 'oman' },
            { label: 'Bahrain', value: 'bahrain' }, { label: 'Saudi Arabia', value: 'saudi' },
          ], admin: { description: 'Select the receiving team. The public office email is displayed separately.' } },
      ],
    },
    {
      name: 'email',
      type: 'email',
      label: 'Main Contact Email',
      admin: { description: 'Primary email address displayed on the website.' },
    },
    {
      type: 'collapsible', label: 'Header & brochure', fields: [
        { name: 'headerLogo', label: 'Website logo', type: 'upload', relationTo: 'media',
          filterOptions: { mimeType: { like: 'image/' } }, admin: { description: 'Used on desktop and mobile. Leave empty for the original logo.' } },
        { name: 'brochure', label: 'Company brochure (PDF)', type: 'upload', relationTo: 'media',
          filterOptions: { mimeType: { equals: 'application/pdf' } }, admin: { description: 'Also used by the homepage catalogue buttons. Leave empty for the original PDF.' } },
        { name: 'brochureLabel', type: 'text', defaultValue: 'Download Brochure', label: 'Side button label' },
        { name: 'callLabel', type: 'text', defaultValue: 'Call Us', label: 'Call button label', maxLength: 25 },
        { name: 'headerOffice', type: 'text', admin: { components: { Field: '/components/SiteChrome#OfficePicker' } } },
      ],
    },
    {
      type: 'collapsible', label: 'Footer', fields: [
        { name: 'footerOffice', type: 'text', admin: { components: { Field: '/components/SiteChrome#OfficePicker' } } },
        { name: 'contactsHeading', type: 'text', defaultValue: 'Contacts' },
        { name: 'socialsHeading', type: 'text', defaultValue: 'Socials' },
        { name: 'mapHeading', type: 'text', defaultValue: 'Locate Us' },
        { name: 'copyrightText', type: 'text', defaultValue: 'All Rights Reserved.',
          admin: { description: 'The copyright symbol and current year appear automatically.' } },
      ],
    },
    {
      name: 'socialLinks',
      type: 'group',
      label: 'Social Media Links',
      admin: { description: 'Add a profile URL to display its icon. Clear a URL to hide it.' },
      fields: [
        {
          name: 'linkedin',
          type: 'text',
          label: 'LinkedIn URL',
          admin: { placeholder: 'https://www.linkedin.com/company/...' },
        },
        {
          name: 'instagram',
          type: 'text',
          label: 'Instagram URL',
          admin: { placeholder: 'https://www.instagram.com/...' },
        },
        { name: 'facebook', type: 'text', label: 'Facebook URL' },
        { name: 'youtube', type: 'text', label: 'YouTube URL' },
      ],
    },
    {
      type: 'collapsible',
      label: 'WhatsApp Widget',
      admin: { description: 'Floating WhatsApp chat button shown on every page.' },
      fields: [
        {
          name: 'whatsappEnabled',
          type: 'checkbox',
          label: 'Enable WhatsApp Widget',
          defaultValue: true,
        },
        {
          name: 'whatsappNumber',
          type: 'text',
          label: 'WhatsApp Number',
          admin: {
            placeholder: '971XXXXXXXXX',
            description: 'Phone number with country code, no + or spaces (e.g. 971501234567).',
          },
        },
        {
          name: 'whatsappMessage',
          type: 'text',
          label: 'Default Message',
          admin: {
            placeholder: 'Hello! I\'m interested in your products.',
            description: 'Pre-filled message when user opens the chat.',
          },
        },
      ],
    },
    {
      name: 'navigationLinks',
      type: 'array',
      label: 'Navigation Menu Links',
      admin: {
        description: 'Links shown in the main navigation menu. Order matters — drag to reorder.',
        components: { RowLabel: '/components/RowLabels#NavLinkRowLabel' },
      },
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          label: 'Menu Label',
          admin: { description: 'Text shown in the menu (e.g. "Products", "About Us").' },
        },
        {
          name: 'path',
          type: 'text',
          required: true,
          label: 'URL Path',
          validate: (value: string | null | undefined) => !!value && /^(?:\/(?!\/)|https:\/\/[^/])/i.test(value) && !/[\\\s]/.test(value) || 'Choose a page or enter a valid path or HTTPS link.',
          admin: { components: { Field: '/components/SiteChrome#PagePicker' } },
        },
      ],
    },
  ],
}
