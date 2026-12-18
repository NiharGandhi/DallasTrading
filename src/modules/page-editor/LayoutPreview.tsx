import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useGetPuck } from '@measured/puck'
import createCache from '@emotion/cache'
import { CacheProvider } from '@emotion/react'
import PuckRenderer from './PuckRenderer'
import styles from './LayoutPreview.module.css'

export function PreviewButton({ open }: { open: (data: any) => void }) {
  const current = useGetPuck()
  return <button className={styles.trigger} type="button" onClick={() => open(current().appState.data)}>Preview</button>
}

// Render the current unsaved layout in its own viewport while retaining the
// router and Redux providers. The editing canvas stays mounted behind it.
export function LayoutPreview({ data, close }: {data: any; close: () => void}) {
  const [width,setWidth] = useState(1440)
  const [target,setTarget] = useState<HTMLElement>()
  const dialog = useRef<HTMLDialogElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const [available,setAvailable] = useState(window.innerWidth)
  useEffect(() => {
    const node = dialog.current!
    node.showModal()
    const resize = new ResizeObserver(entries => setAvailable(entries[0].contentRect.width))
    resize.observe(host.current!)
    return () => { resize.disconnect(); node.close() }
  },[])
  const zoom = Math.min(1,available/width)
  return <dialog className={styles.dialog} ref={dialog} onCancel={close} aria-label="Preview unsaved layout">
    <header>
      <strong>Page preview</strong>
      {[390,768,1440].map((size,i) => <button type="button" key={size} aria-pressed={width === size}
        onClick={() => setWidth(size)}>{['Mobile','Tablet','Desktop'][i]} · {size}</button>)}
      <button type="button" onClick={close}>Close preview</button>
    </header>
    <div className={styles.host} ref={host}>
      <iframe title="Unsaved page" style={{width,height:100/zoom+'%',transform:'scale('+zoom+')'}}
        onLoad={e => {
          const doc = e.currentTarget.contentDocument!
          if (doc.body === target) return
          copyPreviewStyles(doc)
          setTarget(doc.body)
        }} srcDoc="<!doctype html><html><head></head><body></body></html>" />
    </div>
    {target && createPortal(<PreviewStyles key="layout" body={target}><div onClickCapture={event => {
      if ((event.target as Element).closest('a,button')) { event.stopPropagation(); event.preventDefault() }
    }} onSubmitCapture={event=>event.preventDefault()}><PuckRenderer data={data}/></div></PreviewStyles>,target)}
  </dialog>
}

export function copyPreviewStyles(doc: Document) {
  for (const element of Array.from(document.querySelectorAll('link[rel=stylesheet],style:not(#dt-puck-theme)'))) {
    const copy = element.cloneNode(true) as HTMLElement
    if (element instanceof HTMLStyleElement && element.sheet && !element.textContent) {
      copy.textContent = Array.from(element.sheet.cssRules).map(rule=>rule.cssText).join('\n')
    }
    doc.head.appendChild(copy)
  }
  const style = doc.createElement('style')
  style.textContent = 'body{margin:0} [data-aos]{opacity:1!important;transform:none!important}'
  doc.head.appendChild(style)
}

// MUI inserts rules during rendering, after the initial stylesheet copy.
export function PreviewStyles({ body, children }: React.PropsWithChildren<{ body: HTMLElement }>) {
  const cache = React.useMemo(() => createCache({
    key: 'dt-preview', container: body.ownerDocument.head,
  }), [body])
  return <CacheProvider value={cache}>{children}</CacheProvider>
}
