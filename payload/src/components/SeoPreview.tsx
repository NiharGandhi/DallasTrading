'use client'
import { useFormFields } from '@payloadcms/ui'

export function SeoPreview() {
  const text = useFormFields(([fields]) => {
    const get = (key: string) => String(fields[key]?.value || '').trim()
    return JSON.stringify([
      get('seoTitle') || get('title') || get('name'),
      get('seoDescription') || get('tagline') || get('summary') || get('info'),
      get('seoCanonical') || get('slug'),
    ])
  })
  const [title, description, address] = JSON.parse(text)
  const warning = useFormFields(([fields]) => [
    fields.seoNoindex?.value && 'Excluded from search and the sitemap.',
    fields.seoCanonical?.value && 'A different canonical URL removes this address from the sitemap.',
    fields.seoNofollow?.value && 'Crawlers will be asked not to follow links.',
  ].filter(Boolean).join(' '))
  return <section style={{overflowWrap:'anywhere',marginBottom:24, border:'1px solid var(--theme-elevation-150)',padding:16}}>
    {warning && <p role="status"><strong>{warning}</strong></p>}
    <small>Search preview · approximate · automatic site defaults apply on publish</small>
    <div>{address}</div>
    <strong style={{fontSize:20}}>{title}</strong>
    <p>{description || 'Uses the page introduction or site description.'}</p>
    <small>Title {title.length}/60 · Description {description.length}/160</small>
  </section>
}
