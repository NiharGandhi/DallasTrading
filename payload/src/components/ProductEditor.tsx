'use client'

import SharedProductContent, { mediaIds } from '../../../src/modules/product-details/ProductContent'
import { useRef, useState } from 'react'
import { useDocumentEvents, useField, useForm, useFormFields } from '@payloadcms/ui'
import { reduceFieldsToValues } from 'payload/shared'
import { PhotoLibrary, useResource } from './CategoryEditor'
import styles from './CategoryEditor.module.css'
import css from './ProductEditor.module.css'

// Next compiles the shared source with its own React runtime (19 vs 18 on the site).
const ProductContent = SharedProductContent as unknown as React.ComponentType<Parameters<typeof SharedProductContent>[0]>

type Props = { path: string; readOnly?: boolean }
type Photo = { id: number; url: string; updatedAt: string }
type Category = { id: number; title: string; slug: string; image?: Photo }
const idOf = (v: any) => v?.id ?? v

export function CategoryPicker({ path, readOnly }: Props) {
  const { value, setValue, showError, errorMessage } = useField<number>({ path })
  const { data, failed } = useResource<{docs: Category[]}>('product-categories?pagination=false&depth=1&sort=order')
  const selected = data?.docs.find(c => c.id === idOf(value))
  return <details className={css.panel} open={!value || showError}>
    <summary>Category · {selected?.title || (failed ? 'Unable to load categories' : 'Choose a category')}</summary>
    {showError && <p role="alert">{errorMessage}</p>}
    <div className={css.choices}>
      {data?.docs.map(c => <button key={c.id} type="button" disabled={readOnly}
        aria-pressed={selected === c} onClick={() => setValue(c.id)}>
        {c.image?.url && <img src={c.image.url} alt="" />}{c.title}
      </button>)}
    </div>
  </details>
}

function text(node: any): string {
  return node?.text ?? node?.children?.map(text).join(node.type === 'root' ? '\n' : '') ?? ''
}

export function Preview({ website }: {website: string}) {
  const fields = useFormFields(([fields]) => fields)
  const p = reduceFieldsToValues(fields, true)
  const { dispatchFields, setModified } = useForm()
  const { mostRecentUpdate } = useDocumentEvents()
  const [open, show] = useState(false)
  const version = mostRecentUpdate?.entitySlug === 'media' ? mostRecentUpdate.updatedAt : ''
  const { data: photo } = useResource<Photo>(p.image ? 'media/' + idOf(p.image) + '?depth=0&v=' + encodeURIComponent(version) : '')
  const { data: category } = useResource<Category>(p.category ? 'product-categories/' + idOf(p.category) + '?depth=0' : '')
  const dialog = useRef<HTMLDialogElement>(null)
  const ids = mediaIds({ ...p, name: p.name })
  const { data: files } = useResource<{docs: Photo[]}>(ids.length ?
    'media?pagination=false&depth=0&where[id][in]=' + ids.join(',') + '&v=' + encodeURIComponent(version) : '')
  const multi = p.originalData?.description?.length > 1
  const specs = (p.specifications || []).flatMap((s: any) => [...(s.extraSpec || []), ...(s.specification || [])])
  const src = photo?.url ? new URL(photo.url, window.location.origin) : null
  if (src) src.searchParams.set('v', photo!.updatedAt)
  return <aside className={styles.preview}>
    <h3>Live product preview</h3>
    <small>{p.archived ? 'Hidden' : 'Public on save'} · {category?.title || 'Choose a category'}</small>
    <div className={styles.card}>
      {src ? <img src={src.href} alt="" /> : <div className={styles.empty}>Choose a product photo</div>}
      <strong>{p.name || 'Product name'}</strong>
      <p>{p.company?.name}</p>
      <p>{p.summary}</p>
      {!p.useBuilder && <>
      {specs.map((line: any, i: number) => <p key={i}>{line.text}</p>)}
      {!multi && <p>{p.applicationDescription}</p>}
      {multi && p.originalData.description.map((section: any, i: number) =>
        <p key={i}>{section['*Application']}</p>)}
      <p>{text(p.detailDescription?.root)}</p>
      {!multi && [...(p.constructionDetails || []), ...(p.technicalData || [])].map((row,i) =>
        <p key={i}><b>{row.key}</b> {row.value}</p>)}
      <p>{text(p.detailDescriptionAfterTable?.root)}</p>
      </>}
      {p.downloadFile && <p>↓ PDF datasheet</p>}
    </div>
    <button className={styles.library} type="button" onClick={() => dialog.current?.showModal()}>Preview product page</button>
    <small>{p.content?.length || 0} sections · Preview includes unsaved changes</small>
    <dialog ref={dialog} className={css.full} aria-label="Product page preview">
      <button type="button" onClick={() => dialog.current?.close()}>Close preview</button>
      <ProductContent product={{ ...p, name: p.name, category }} base={typeof window === 'undefined' ? '' : window.location.origin} media={files?.docs} />
    </dialog>
    <button className={styles.library} type="button" onClick={() => show(true)}>Choose from Media Library</button>
    {open && <PhotoLibrary onClose={() => show(false)} choose={photo => {
      dispatchFields({ type: 'UPDATE', path: 'image', value: photo.id })
      setModified(true)
      show(false)
    }} />}
    <small>Save to update the website. Renaming keeps the product link.</small>
    {category && p.slug && !p.archived && <a target="_blank" rel="noopener noreferrer"
      href={new URL('/our-products/' + encodeURIComponent(category.slug) + '/' + encodeURIComponent(p.slug), website).href}>View product ↗</a>}
  </aside>
}

const label = (s: string) => s.replace(/^[*^%-]+/, '').replace(/([a-z])([A-Z])/g, '$1 $2').trim() || 'Content'

// Preserve imported table objects and section keys while editing their values.
function Content({ name, value, change, disabled, columns }: {
  name: string; value: any; change: (v: any) => void; disabled?: boolean; columns?: string[]
}) {
  if (value == null || typeof value === 'boolean') return null
  if (typeof value !== 'object') return <label>{label(name)}
    <textarea rows={String(value).length > 80 ? 4 : 1} disabled={disabled} value={value}
      onChange={e => change(e.target.value)} /></label>
  return <div className={css.cells}>{Object.entries(value).map(([key, item]) => {
    const title = Array.isArray(value) ? columns?.[+key] || name + ' ' + (+key + 1) : key
    const field = <Content name={title} value={item} disabled={disabled} change={next => {
      const copy = Array.isArray(value) ? [...value] : {...value}
      copy[key] = next
      change(copy)
    }} />
    return item && typeof item === 'object' ? <details key={key}><summary>{label(title)}</summary>{field}</details> :
      <div key={key}>{field}</div>
  })}</div>
}

export function ImportedSections({ path, readOnly }: Props) {
  const { value, setValue } = useField<Record<string, any>>({ path })
  if (!value) return null
  const sections = ['detail','description','detailDescription','detailDescriptionAfterTable','specificationTitles']
    .filter(k => Array.isArray(value[k]) && value[k].length)
  if (!sections.length) return null
  return <div className={css.panel}><h3>Imported product content</h3>
    {value.description?.length > 1 && <p>Open description to edit each application, construction and technical section separately.</p>}
    {sections.map(k => {
      const single = k === 'description' && value[k].length === 1
      const data = single ? Object.fromEntries(Object.entries(value[k][0]).filter(([key]) =>
        !['*Application','*Construction','*TechnicalData'].includes(key))) : value[k]
      if (!Object.keys(data).length) return null
      return <details key={k}><summary>{label(k)}</summary>
        <Content name="Section" disabled={readOnly} value={data}
          change={next => setValue({...value, [k]: single ? [{...value[k][0], ...next}] : next})} />
      </details>
    })}
  </div>
}

export function TableCell({ path, readOnly }: Props) {
  const { value, setValue } = useField<string>({ path })
  const fields = useFormFields(([fields]) => fields)
  const rows = reduceFieldsToValues(fields, true).productDetailTableData || []
  const header = rows.find((r: any) => r.label === '__headers__')
  const isLabel = path.endsWith('.label')
  let columns: string[] | undefined
  let data = value ?? ''
  if (header) {
    if (isLabel) return null
    if (rows[Number(path.split('.')[1])] === header) return <p>Column layout · Keep this row first</p>
    try {
      columns = JSON.parse(header.value)
      data = value ? JSON.parse(value) : Array(columns!.length).fill('')
    } catch { return <p>Unable to read this imported table row.</p> }
  }
  return <div className={css.panel}><Content name={isLabel ? 'Property' : 'Value'} value={data}
    columns={columns} disabled={readOnly} change={next => setValue(header ? JSON.stringify(next) : next)} /></div>
}
