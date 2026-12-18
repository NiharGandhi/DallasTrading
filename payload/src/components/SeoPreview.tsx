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
  return <section style={{overflowWrap:'anywhere',marginBottom:24, border:'1px solid var(--theme-elevation-150)',padding:16}}>
    <small>Search preview · approximate · automatic site defaults apply on publish</small>
    <div>{address}</div>
    <strong style={{fontSize:20}}>{title}</strong>
    <p>{description || 'Uses the page introduction or site description.'}</p>
    <small>Title {title.length}/60 · Description {description.length}/160</small>
  </section>
}
