'use client'

import { useField, useFormFields } from '@payloadcms/ui'
import { reduceFieldsToValues } from 'payload/shared'
import { useResource } from './CategoryEditor'
import logo from '../../../src/images/Dallas_logo_2.png'
import css from './SiteChrome.module.css'

type Props = {path:string; readOnly?:boolean}
function useSettings() {
  const fields = useFormFields(([fields])=>fields)
  return reduceFieldsToValues(fields,true)
}

export function OfficePicker({path,readOnly}:Props) {
  const {value,setValue} = useField<string>({path})
  const offices = useSettings().phoneNumbers || []
  return <label className={css.field}>{path==='headerOffice'?'Call button office':'Footer office'}
    <select value={value||''} disabled={readOnly} onChange={e=>setValue(e.target.value)}>
      <option value="">Dubai or first available office</option>
      {offices.map((o:any)=>o.id && <option key={o.id} value={o.id}>{o.officeName} · {o.phoneNumber}</option>)}
    </select>
    {value && !offices.some((o:any)=>o.id===value) && <small>Office removed. Choose a replacement or use the default.</small>}
  </label>
}

export function PagePicker({path,readOnly}:Props) {
  const {value,setValue,showError,errorMessage} = useField<string>({path})
  const {data} = useResource<{docs:{title:string;slug:string}[]}>('pages?limit=200&depth=0&sort=title&select[title]=true&select[slug]=true')
  return <div className={css.field}>
    <label>Website page
      <select disabled={readOnly} value={data?.docs.some(p=>'/'+p.slug===value)?value:''}
        onChange={e=>setValue(e.target.value)}>
        <option value="">Custom destination</option>
        {data?.docs.map(p=><option key={p.slug} value={'/'+p.slug}>{p.title}</option>)}
      </select>
    </label>
    <label>Link address<input disabled={readOnly} value={value||''} onChange={e=>setValue(e.target.value)} placeholder="/our-products or https://…"/></label>
    {showError && <span role="alert">{errorMessage}</span>}
  </div>
}

function useMedia(value:any) {
  return useResource<{url:string;filename:string}>(value?'media/'+(value.id??value)+'?depth=0':'').data
}

export function SitePreview() {
  const s = useSettings()
  const photo = useMedia(s.headerLogo)
  const pdf = useMedia(s.brochure)
  const rows = s.phoneNumbers || []
  const office = (id:string)=>rows.find((o:any)=>o.id===id)||rows.find((o:any)=>/\bdubai\b/i.test(o.officeName))||rows[0]
  const branch = office(s.footerOffice)
  return <aside className={css.preview}>
    <strong>Header preview</strong>
    <div className={css.header}>
      <img src={photo?.url||logo.src} alt="Logo"/>
      <b>{s.callLabel||'Call Us'}</b>
      <span>{office(s.headerOffice)?.phoneNumber}</span>
      <nav>{s.navigationLinks?.map((item:any,i:number)=><span key={i}>{item.label}</span>)}</nav>
    </div>
    <p>{s.brochureLabel || 'Download Brochure'} · {pdf?.filename||'Original PDF'}</p>
    <strong>Footer preview</strong>
    <div className={css.footer}>
      <b>{s.contactsHeading||'Contacts'}</b>
      <p>{branch?.address}</p>
      {branch?.phoneNumber}{branch?.fax && <div>Fax {branch.fax}</div>}
      <p>{branch?.officeEmail||s.email}</p>
      {Object.values(s.socialLinks||{}).some(Boolean) && <><b>{s.socialsHeading||'Socials'}</b>
        <p>{Object.keys(s.socialLinks).filter(k=>s.socialLinks[k]).join(' · ')}</p></>}
      {(branch?.mapUrl||branch?.address) && <p>{s.mapHeading||'Locate Us'} · {branch.officeName}</p>}
      <small>© {new Date().getFullYear()} {s.copyrightText||'All Rights Reserved.'}</small>
    </div>
  </aside>
}
