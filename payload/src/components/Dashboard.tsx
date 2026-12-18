import type { AdminViewServerProps } from 'payload'
import { Gutter } from '@payloadcms/ui'
import { isManager } from '../roles'
import logo from '../../../src/images/Dallas_logo_2.png'
import city from '../../../src/images/carousel1.jpg'
import styles from './Dashboard.module.css'

export function Icon() {
  return <img src={logo.src} width="26" height="26" alt="Dallas Trading" />
}

export function Logo() {
  return <div className={styles.logo}><Icon />Dallas Trading Co. LLC</div>
}

const groups = [
  ['Website content', [
    ['pages', 'Pages', 'Layouts and search settings', 'M4 3h16v18H4z M4 9h16 M10 9v12'],
    ['news-articles', 'News Articles', 'Stories and photo galleries', 'M3 4h18v16H3z M7 8h4v4H7z M15 8h2 M15 12h2 M7 16h10'],
    ['media', 'Media', 'Images, PDFs and alternative text', 'M3 4h18v16H3z M3 17l6-6 4 4 3-3 5 5 M16 8h.1'],
  ]],
  ['Product catalogue', [
    ['products', 'Products', 'Specifications and datasheets', 'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10'],
    ['product-categories', 'Product Categories', 'Category cards and display order', 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'],
  ]],
  ['Company and access', [
    ['team-members', 'Team Members', 'Profiles and photographs', 'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0 M4 21v-2a8 5 0 0 1 16 0v2'],
    ['partners', 'Partners', 'Brand names and logos', 'M9 15l6-6 M8 10l-3 3a4 4 0 0 0 6 6l3-3 M16 14l3-3a4 4 0 0 0-6-6l-3 3'],
    ['site-settings', 'Site Settings', 'Offices, menus and contact details', 'M3 7h4m4 0h10 M3 17h10m4 0h4 M7 4h4v6H7z M13 14h4v6h-4z'],
    ['users', 'Users', 'Accounts and permissions', 'M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M8 12l3 3 5-6'],
  ]],
] as const

export function Dashboard({initPageResult}: AdminViewServerProps) {
  const {visibleEntities, permissions, req} = initPageResult
  const site = (process.env.PAYLOAD_PUBLIC_FRONTEND_URL || 'https://www.dallastrading.net').replace(/\/$/, '')
  return <Gutter><div className={styles.dashboard}>
    <div className={styles.hero} style={{backgroundImage:
      `linear-gradient(95deg,#002448 5%,#003767ed 40%,#00193440),url("${city.src}")`}}>
      <Logo />
      <h1>Website dashboard</h1>
      <div className={styles.actions}>
        {visibleEntities.collections.includes('pages') && <a href={site+'/editor'}>Page Editor ↗</a>}
        {isManager(req.user) && <a href={site+'/editor/chatbot'}>Chatbot Studio ↗</a>}
        <a href={site}>View website ↗</a>
      </div>
    </div>
    {groups.map(([heading,items])=>{
      const cards = items.filter(([slug])=>slug==='site-settings' ?
        visibleEntities.globals.includes(slug) : visibleEntities.collections.includes(slug))
      return cards.length ? <section key={heading}>
        <h2>{heading}</h2>
        <div className={styles.grid}>{cards.map(([slug,label,description,path])=>{
          const global = slug==='site-settings'
          const href = '/admin/'+(global?'globals/':'collections/')+slug
          const create = !global && permissions.collections?.[slug]?.create
          return <div className={styles.card} key={slug}>
            <a href={href}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round"><path d={path}/></svg>
              <span><strong>{label}</strong><small>{description}</small></span>
            </a>
            {create && <a href={href+'/create'} aria-label={'Create in '+label} title={'Create in '+label}>+</a>}
          </div>
        })}</div>
      </section> : null
    })}
  </div></Gutter>
}
