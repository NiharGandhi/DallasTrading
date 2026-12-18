import type { Field } from 'payload'

const image: Field = {
  name: 'seoImage', label: 'Social sharing image', type: 'upload', relationTo: 'media',
  filterOptions: { mimeType: { like: 'image/' } },
  admin: { description: 'Optional. Falls back to the cover or product image, then the site default.' },
}
export function seoFields(): Field {
  return {
    type: 'collapsible', label: 'SEO and social sharing', admin: { initCollapsed: true },
    fields: [
      { name: 'seoTitle', label: 'SEO title', type: 'text', admin: { description: 'Leave empty for the automatic title. Aim for 60 characters.' } },
      { name: 'seoDescription', label: 'Meta description', type: 'textarea', admin: { description: 'Leave empty to use the content summary. Aim for 160 characters.' } },
      { name: 'seoPreview', type: 'ui', admin: { components: { Field: '/components/SeoPreview#SeoPreview' } } },
      { name: 'seoKeywords', type: 'text', label: 'Keywords (optional, comma separated)' },
      { name: 'seoCanonical', type: 'text', label: 'Canonical URL override', admin: { description: 'Normally automatic. Enter an absolute HTTPS URL only for duplicate content.' },
        validate: (value: string | null | undefined) => {
          if (!value?.trim()) return true
          if (!/^https:\/\/[^/]/i.test(value) || /[\s\\#]/.test(value)) return 'Enter a complete HTTPS address without spaces or fragments.'
          try {
            const url = new URL(value)
            if (url.protocol === 'https:' && !url.username && !url.password && !url.hash) return true
          } catch {}
          return 'Use an HTTPS URL without credentials or a fragment.'
        } },
      { name: 'seoSocialTitle', type: 'text', label: 'Sharing title (defaults to SEO title)' },
      { name: 'seoSocialDescription', type: 'textarea', label: 'Sharing description (defaults to meta description)' },
      { ...image },
      { name: 'seoNoindex', type: 'checkbox', admin: { description: 'Leave unchecked for public pages. This does not make content private.' }, label: 'Exclude from search results and sitemap', defaultValue: false },
      { name: 'seoNofollow', type: 'checkbox', admin: { description: 'Normally leave unchecked so crawlers can follow links on this page.' }, label: 'Ask crawlers not to follow links on this page', defaultValue: false },
      { name: 'seoDisableSchema', type: 'checkbox', admin: { description: 'Normally leave unchecked to keep the automatic machine-readable page details.' }, label: 'Disable automatic structured data on this page', defaultValue: false },
    ],
  }
}

export const siteSeo: Field = {
  type: 'collapsible', label: 'Website SEO defaults', admin: { initCollapsed: true },
  fields: [
    { name: 'seoTitle', type: 'text', label: 'Default website title' },
    { name: 'seoDescription', type: 'textarea', label: 'Default meta description' },
    { name: 'seoTitleTemplate', type: 'text', label: 'Page title format', defaultValue: '{title} | {company}',
      validate: (value: string | null | undefined) => !value || value.includes('{title}') || 'Include {title} in the format.',
      admin: { description: 'Use {title} and {company}. Individual SEO titles take precedence.' } },
    { ...image },
  ],
}
