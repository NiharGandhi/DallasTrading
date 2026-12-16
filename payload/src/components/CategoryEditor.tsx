'use client'

import { useEffect, useRef, useState } from 'react'
import { useDocumentInfo, useDocumentEvents, useField, useForm, useFormFields } from '@payloadcms/ui'
import styles from './CategoryEditor.module.css'

type Photo = { id: number; filename: string; url: string; alt?: string; updatedAt?: string }
type Category = { id: number; title: string; order: number }
type Product = { id: number; name: string; image?: Photo; archived: boolean; company?: { name?: string } }

export function useResource<T>(path: string): {data?: T; failed?: boolean} {
  const [state, setState] = useState<{ path: string; data?: T; failed?: boolean }>({ path: '' })
  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    fetch('/api/' + path, { cache: 'no-store', signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error()
        return response.json()
      })
      .then(data => setState({ path, data }))
      .catch(() => { if (!controller.signal.aborted) setState({ path, failed: true }) })
    return () => controller.abort()
  }, [path])
  return state.path === path ? state : {}
}

export function CardPreview({ website }: { website: string }) {
  const { id, initialData } = useDocumentInfo()
  const title = useFormFields(([fields]) => fields.title?.value) as string
  const info = useFormFields(([fields]) => fields.info?.value) as string
  const media = useFormFields(([fields]) => fields.image?.value) as number | Photo | null
  const { mostRecentUpdate } = useDocumentEvents()
  const { dispatchFields, setModified } = useForm()
  const [open, setOpen] = useState(false)
  const mediaID = typeof media === 'object' ? media?.id : media
  const version = mostRecentUpdate?.entitySlug === 'media' ? mostRecentUpdate.updatedAt : ''
  const { data: image, failed } = useResource<Photo>(mediaID ?
    'media/' + mediaID + '?depth=0&v=' + encodeURIComponent(version) : '')
  const src = image?.url ? new URL(image.url, window.location.origin) : null
  if (src && image?.updatedAt) src.searchParams.set('v', image.updatedAt)
  return <aside className={styles.preview}>
    <h3>Live card preview</h3>
    <div className={styles.card}>
      {src ? <img key={src.href} src={src.href} alt={image?.alt || title || ''} /> :
        <div className={styles.empty}>{failed ? 'Photo unavailable' : media ? 'Loading photo…' : 'Choose a photo to preview it here'}</div>}
      <strong>{title || 'Category name'}</strong>
      {info && <p>{info}</p>}
    </div>
    <button type="button" className={styles.library} onClick={() => setOpen(true)}>Choose from Media Library</button>
    {open && <PhotoLibrary onClose={() => setOpen(false)} choose={photo => {
      dispatchFields({ type: 'UPDATE', path: 'image', value: photo.id })
      setModified(true)
      setOpen(false)
    }} />}
    <small>Save to update the website. Changing the name keeps the same link.</small>
    {id && initialData?.slug && <a target="_blank" rel="noopener noreferrer"
      href={new URL('/our-products/' + encodeURIComponent(initialData.slug), website).href}>
      View saved category ↗
    </a>}
  </aside>
}

export function CategoryPosition({ path, readOnly }: { path: string; readOnly?: boolean }) {
  const { id } = useDocumentInfo()
  const { value, setValue } = useField<number>({ path })
  const { data, failed } = useResource<{ docs: Category[] }>('product-categories?limit=0&pagination=false&depth=0&sort=order')
  const others = (data?.docs || []).filter(c => String(c.id) !== String(id))
  const next = others.findIndex(c => c.order > value)
  const position = value == null || next < 0 ? others.length : next
  function move(index: number) {
    const before = others[index-1]?.order
    const after = others[index]?.order
    // Leave neighboring records untouched until this form is saved.
    setValue(before == null ? (after ?? 1) - 1 : after == null ? before + 1 : (before + after) / 2)
  }
  return <div className={styles.position}>
    <label htmlFor="category-position">Position on the Products page</label>
    <select id="category-position" disabled={!data || readOnly} value={position}
      onChange={e => move(Number(e.target.value))}>
      <option value={0}>First category</option>
      {others.map((c,i) => <option key={c.id} value={i+1}>{i+2}. After {c.title}</option>)}
    </select>
    <small>{failed ? 'Could not load categories. Reload to change position.' : data ?
      'Position ' + (position + 1) + ' of ' + (others.length + 1) : 'Loading positions…'}</small>
  </div>
}

export function CategoryProducts() {
  const { id } = useDocumentInfo()
  const [showArchived, toggle] = useState(false)
  const filter = 'where[category][equals]=' + id
  const { data, failed } = useResource<{docs: Product[]}>(id ?
    'products?' + filter + '&depth=1&pagination=false&limit=0&sort=catalogueOrder' : '')
  if (!id) return <p>Save this category first, then select it when editing a product.</p>
  if (!data) return <p>{failed ? 'Could not load products.' : 'Loading products…'}</p>
  const active = data.docs.filter(p => !p.archived)
  const archived = data.docs.length - active.length
  return <section className={styles.products}>
    <h3>Products in this category ({active.length} visible)</h3>
    <p>Open a product in a new tab to edit it or move it to another category.</p>
    {archived > 0 && <label><input type="checkbox" checked={showArchived}
      onChange={e => toggle(e.target.checked)} /> Show archived products ({archived})</label>}
    <div className={styles.grid}>
      {(showArchived ? data.docs : active).map(product =>
        <a key={product.id} href={'/admin/collections/products/' + product.id} target="_blank" rel="noopener noreferrer">
          {product.image?.url && <img alt="" loading="lazy" src={product.image.url} />}
          <span>{product.name}<small>{product.company?.name}{product.archived ? ' · Archived' : ''}</small></span>
        </a>)}
    </div>
    <a href="/admin/collections/products/create" target="_blank" rel="noopener noreferrer">Add a product ↗</a>
    <small>Choose this category in the new product form.</small>
  </section>
}

export function PhotoLibrary({ choose, onClose }: { choose: (photo: Photo) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const query = new URLSearchParams({
    'where[mimeType][like]': 'image/', limit: '24', sort: '-createdAt', page: String(page), depth: '0',
  })
  if (search.trim()) {
    query.set('where[or][0][filename][like]', search.trim())
    query.set('where[or][1][alt][like]', search.trim())
  }
  const { data, failed } = useResource<{docs: Photo[]; totalPages: number}>('media?' + query)
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  return <dialog ref={dialog} className={styles.dialog} onCancel={onClose} aria-label="Media Library"
    onKeyDown={event => { if (event.key === 'Enter' && event.target instanceof HTMLInputElement) event.preventDefault() }}>
    <header><h2>Media Library</h2><button type="button" onClick={onClose}>Close</button></header>
    <input type="search" aria-label="Search images" placeholder="Search by filename or description"
      value={search} onChange={event => { setSearch(event.target.value); setPage(1) }} />
    {!data ? <p>{failed ? 'Unable to load images. Please retry.' : 'Loading images…'}</p> :
      !data.docs.length ? <p>No matching photos.</p> :
      <div className={styles.photos}>{data.docs.map(photo =>
        <button type="button" key={photo.id} onClick={() => choose(photo)} title={photo.filename}>
          <img src={photo.url} alt="" loading="lazy" />
          <span>{photo.alt || photo.filename}</span>
        </button>)}</div>}
    <footer>
      <button type="button" disabled={page === 1 || !data} onClick={() => setPage(page-1)}>Previous</button>
      <span>Page {page} of {data?.totalPages || 1}</span>
      <button type="button" disabled={!data || page >= data.totalPages} onClick={() => setPage(page+1)}>Next</button>
    </footer>
  </dialog>
}
