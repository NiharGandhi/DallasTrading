import React from 'react'
import styles from './ProductContent.module.css'

type Media = number | { url?: string; alt?: string; id?: number }
type Picture = { photo?: Media; caption?: string }
type Section = Picture & {
  blockType: string; id?: string; heading?: string; lines?: string; photos?: Picture[]
  body?: { root?: RichNode }; label?: string; file?: Media; url?: string
  sheet?: { headers: string[]; rows: string[][]; groups?: { label: string; span: number }[] }
}
type RichNode = { type: string; text?: string; format?: number; tag?: string; children?: RichNode[]; fields?: { url?: string } }
export type ProductPage = {
  name: string; summary?: string; image?: Media; company?: { name?: string }; category?: { title?: string }
  content?: Section[]; downloadFile?: Media
}

function webLink(value?: string) {
  return value && /^https?:\/\//i.test(value) ? value : undefined
}
function rich(node?: RichNode): React.ReactNode {
  if (!node) return null
  const children = node.children?.map((child,i) => <React.Fragment key={i}>{rich(child)}</React.Fragment>)
  switch (node.type) {
    case 'text': {
      let result: React.ReactNode = node.text
      const format = Number(node.format)
      if (format & 1) result = <strong>{result}</strong>
      if (format & 2) result = <em>{result}</em>
      if (format & 4) result = <s>{result}</s>
      if (format & 8) result = <u>{result}</u>
      return result
    }
    case 'paragraph': return <p>{children}</p>
    case 'heading': return React.createElement(/^h[1-6]$/.test(node.tag || '') ? node.tag! : 'h3', null, children)
    case 'list': return node.tag === 'ol' ? <ol>{children}</ol> : <ul>{children}</ul>
    case 'listitem': return <li>{children}</li>
    case 'linebreak': return <br />
    case 'link':
    case 'autolink': return <a href={webLink(node.fields?.url)}>{children}</a>
    default: return children
  }
}

export function mediaIds(p: ProductPage) {
  const refs = [p.image, p.downloadFile, ...(p.content || []).flatMap(s =>
    [s.photo, s.file, ...(s.photos || []).map(item => item.photo)])]
  return Array.from(new Set(refs.filter((v): v is number => typeof v === 'number')))
}

export default function ProductContent({ product: p, base, media = [] }: {
  product: ProductPage; base: string; media?: Exclude<Media,number>[]
}) {
  const sections = p.content || []
  const split = sections.findIndex(s => s.blockType === 'wide')
  function source(value?: Media) {
    const file = typeof value === 'number' ? media.find(m => m.id === value) : value
    const path = file?.url
    return path?.startsWith('/') ? base + path : webLink(path)
  }
  const picture = ({photo,caption}: Picture, showCaption = true) => source(photo) && <figure>
    <img src={source(photo)} alt={(typeof photo === 'object' && photo?.alt) || caption || p.name} />
    {showCaption && caption && <figcaption>{caption}</figcaption>}
  </figure>
  const download = (url?: string, label?: string) => url && <a className={styles.download}
    href={url} target="_blank" rel="noopener noreferrer">{label}</a>
  function render(s: Section, index: number) {
    const sheet = s.sheet
    if (s.blockType === 'wide') return null
    return <div key={s.id || index} data-block={s.blockType} className={s.blockType === 'brand' ? styles.logo : styles.section}>
      {s.heading && s.blockType !== 'expand' && <h3>{s.heading}</h3>}
      {s.blockType === 'prose' && rich(s.body?.root)}
      {s.blockType === 'bullets' && <ul>{s.lines?.split('\n').filter(Boolean).map((line,i) => <li key={i}>{line}</li>)}</ul>}
      {s.blockType === 'diagram' && picture(s)}
      {s.blockType === 'brand' && <div className={styles.brand}>{picture(s, false)}</div>}
      {s.blockType === 'gallery' && <div className={styles.gallery}>{s.photos?.map((item,i) =>
        <div key={i}>{picture(item)}</div>)}</div>}
      {s.blockType === 'expand' && <details><summary>{s.heading}</summary>{rich(s.body?.root)}{picture(s)}</details>}
      {sheet && <div className={styles.scroll}><table>
        <thead>{sheet.groups?.length ? <tr>{sheet.groups.map((g,i) => <th key={i} colSpan={g.span}>{g.label}</th>)}</tr> : null}
          <tr>{sheet.headers.map((h,i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>{sheet.rows.map((row,i) => <tr key={i}>{row.map((v,j) => <td key={j}>{v}</td>)}</tr>)}</tbody>
      </table></div>}
      {s.blockType === 'document' && download(source(s.file) || webLink(s.url), s.label)}
    </div>
  }
  return <article className={styles.page}>
    <div className={styles.top}>
      {source(p.image) && <img className={styles.main} src={source(p.image)} alt={(typeof p.image === 'object' && p.image?.alt) || p.name} />}
      <div className={styles.intro}>
        <h2>{p.name || 'Product name'}</h2>
        {p.category?.title && <small>{p.category.title}</small>}
        {p.company?.name && !sections.some(s=>s.blockType==='brand' && source(s.photo)) && <p>{p.company.name}</p>}
        {p.summary && <p>{p.summary}</p>}
        {sections.slice(0,split < 0 ? undefined : split).map(render)}
        {download(source(p.downloadFile),'Download Datasheet')}
      </div>
    </div>
    {split >= 0 && sections.slice(split+1).map(render)}
  </article>
}
