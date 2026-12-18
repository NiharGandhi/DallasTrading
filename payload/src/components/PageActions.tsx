'use client'

import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { useEffect, useRef, useState } from 'react'
import css from './PageActions.module.css'

export function PageActions({ website }: { website: string }) {
  const { id } = useDocumentInfo()
  const slug = useFormFields(([fields]) => fields.slug?.value)
  const changed = useFormFields(([fields]) => fields.slug?.initialValue !== fields.slug?.value)
  const host = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [revision, setRevision] = useState(0)
  const ready = Boolean(id && typeof slug === 'string' && slug && !changed)

  useEffect(() => {
    if (!host.current) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(host.current)
    return () => observer.disconnect()
  }, [ready])

  if (!ready) return <p>Save the page and its address to open the visual editor.</p>
  const base = website.replace(/\/+$/, '')
  const path = encodeURIComponent(String(slug))
  return <section className={css.panel}>
    <h2>Page content</h2>
    <p>Use Puck to edit text, images and layout. Publish in Puck to update the website.</p>
    <div className={css.links}>
      <a href={base + '/editor/' + path} target="_blank" rel="noopener noreferrer">Edit in Visual Editor ↗</a>
      <a href={base + '/' + path} target="_blank" rel="noopener noreferrer">View Live Page ↗</a>
    </div>
    <div className={css.caption}>
      <strong>Live page preview</strong>
      <button type="button" onClick={() => setRevision(n => n + 1)}>Refresh preview</button>
    </div>
    <div className={css.preview} ref={host}>
      {width > 0 && <iframe key={revision} title="Published website" tabIndex={-1}
        src={base + '/' + path} style={{ transform: 'scale(' + width / 1440 + ')' }} />}
    </div>
  </section>
}
