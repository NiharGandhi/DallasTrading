import contact from '../../contact-us/contact-us.module.scss'
import products from '../../products-category-list/products-category-list.module.scss'
import projects from '../../our-projects/our-projects.module.scss'
import careers from '../../career-opportunities/career-opportunities.module.scss'
import news from '../../news/news.module.scss'
import React from 'react'
import { VerifiedUserRounded, WorkspacePremiumRounded } from '@mui/icons-material'
import BreadCrumb from '../../../components/common/breadCrumb/breadCrumb'
import ShadowHeading from '../../../components/common/headings/shadowHeading/shadowHeading'
import SideImageCard from '../../../components/common/cards/sideImageCard/sideImageCard'
import team from '../../our-team-page/our-team.module.scss'
import cert from '../../certificates/centificates.module.scss'
import { imageSource } from './websiteImages'
import css from './OriginalPage.module.css'

export function OriginalPage({design,title,children}:any) {
  if (design==='contact-us') return <div data-page-title={title} className={css.page+' '+contact.contactUsContainer}>{children}</div>
  if (design==='our-products') return <div data-page-title={title} className={css.page+' '+products.productsPage}>{children}</div>
  if (design==='our-projects' || design==='career-opportunities') return <div data-page-title={title}
    className={css.page+' '+(design==='our-projects'?projects.ourProjectsContainer:careers.careerOpportunitiesContainer)}>{children}</div>
  if (design==='news') return <section data-page-title={title} className={news.newsContainer+' '+news.editable}>{children}</section>
  const people = design==='management'
  const s = people ? team : cert
  return <div data-page-title={title} className={css.page+' '+(people?team.ourTeamPageContainer:cert.certificatesContainer)}>
    <div className={s.backgroundAccent}/>
    <div className={s.contentWrapper}>{children}</div>
  </div>
}

export function OriginalIntro({design,title='',subtitle,breadcrumb,image,align}:any) {
  const people = design==='management'
  const s = people ? team : cert
  const [first,...rest] = title.split(' ')
  if (design==='our-projects' || design==='career-opportunities' || design==='our-products' || design==='contact-us') {
    const gallery = design==='our-projects'
    return <div>
      {breadcrumb && <BreadCrumb items={[{moduleName:'Home',link:'/home'},{moduleName:breadcrumb,link:''}]}/>}
      <div className={gallery?projects.container:undefined}>
        <div className={gallery?projects.header:undefined} style={{textAlign:align}}>
          <ShadowHeading headingText1={first} headingText2={rest.join(' ')} backShadowHeading={false}/>
          {image && <img src={image} alt="" style={{maxWidth:'100%'}}/>}
          {subtitle && <p className={gallery?projects.subtitle:undefined}>{subtitle}</p>}
        </div>
      </div>
    </div>
  }
  if (design==='news') return <div>
    {breadcrumb && <BreadCrumb items={[{moduleName:'Home',link:'/home'},{moduleName:breadcrumb,link:''}]}/>}
    <div className={news.container+' '+news.headingBlock}>
      <div className={news.header} style={{textAlign:align}}>
        <ShadowHeading headingText1={first} headingText2={rest.join(' ')} backShadowHeading={false}/>
        {image && <img src={image} alt="" style={{maxWidth:'100%'}}/>}
        {subtitle && <p className={news.subtitle}>{subtitle}</p>}
      </div>
    </div>
  </div>
  return <>
    {breadcrumb && <BreadCrumb items={[{moduleName:'Home',link:'/home'},{moduleName:breadcrumb,link:''}]}/>}
    <div className={s.headerSection} style={{textAlign:align}}>
      <div className={people?team.headerContent:undefined}>
        <ShadowHeading headingText1={first} headingText2={rest.join(' ')} backShadowHeading={false}/>
        {image && <img src={image} alt="" style={{maxWidth:'100%'}}/>}
        {subtitle && <p className={people?team.description:cert.headerDescription}>{subtitle}</p>}
      </div>
    </div>
  </>
}

export function Profiles({rows,heading}:any) {
  return <div className={team.teamSection}>
    {heading && <h2>{heading}</h2>}
    <div className={team.teamGrid}>{rows.map((person:any)=>
      <div key={person.id} className={team.cardWrapper}>
        <SideImageCard image={person.image} altTextImg={person.name} details={person}/>
      </div>)}</div>
  </div>
}

export function Documents({heading,columns,style,items=[],puck,link}:any) {
  return <section>
    {heading && <h2>{heading}</h2>}
    {!items.length && puck?.isEditing && <p>Add a certificate.</p>}
    <div className={cert.certificatesGrid+' '+css.documents} style={{'--count':Number(columns)||2} as React.CSSProperties}>
      {items.map((item:any,index:number)=>{
        const [title,...location] = (item.title||'').split(' — ')
        const src = imageSource(item.image)
        const href = link(item.pdf)||link(item.link)||src
        const Wrapper = href && !puck?.isEditing ? 'a' : 'div'
        return <article key={index} className={cert.certificateCard}>
          <div className={cert.certificateBadge}><WorkspacePremiumRounded className={cert.badgeIcon}/></div>
          <Wrapper className={cert.certificateImageWrapper} style={{display:'block'}}
            {...(Wrapper==='a'?{href,target:'_blank',rel:'noopener noreferrer','aria-label':item.title}:{})}>
            {src && <img className={cert.certificateImage} src={src} alt={item.title} style={{objectFit:style,aspectRatio:style==='cover'?'4/5':undefined}}/>}
            {!src && href && 'View document'}
            {href && <div className={cert.certificateOverlay}><VerifiedUserRounded className={cert.overlayIcon}/><span className={cert.overlayText}>Click to view</span></div>}
          </Wrapper>
          <div className={cert.certificateInfo}>
            <h3 className={cert.certificateTitle}>{title}</h3>
            {location.length>0 && <p className={cert.certificateLocation}>{location.join(' — ')}</p>}
            {item.description && <details><summary>Details</summary><p>{item.description}</p></details>}
          </div>
        </article>
      })}
    </div>
  </section>
}

export function Assurance({title,body,badge,tone}:any) {
  return <div className={cert.infoSection}><div className={cert.infoCard} style={tone==='red'?{background:'#bf2034'}:undefined}>
    <VerifiedUserRounded className={cert.infoIcon}/>{badge && <strong>{badge}</strong>}
    <h3 className={cert.infoTitle}>{title}</h3><p className={cert.infoText}>{body}</p>
  </div></div>
}

export function Projects({items=[],columns,style,heading,showDescriptions,puck,link}:any) {
  return <section className={projects.container}>
    {heading && <h2>{heading}</h2>}
    {!items.length && puck?.isEditing && <p>Add a project to the gallery.</p>}
    <div className={projects.projectsGrid+' '+css.projects} data-columns={columns}>
      {items.map((item:any,index:number)=>{
        const src = imageSource(item.image)
        const href = link(item.pdf)||link(item.link)||src
        const card = <>
          {src && <div className={projects.imageContainer}>
            <img className={projects.projectImage} src={src} alt={item.title} style={{objectFit:style}}/>
          </div>}
          <div className={projects.content}>
            <h3 className={projects.projectTitle}>{item.title}</h3>
            {showDescriptions!=='no' && item.description && <p>{item.description}</p>}
          </div>
        </>
        return href && !puck?.isEditing ?
          <a key={index} href={href} className={projects.projectCard} target="_blank" rel="noopener noreferrer">{card}</a> :
          <article key={index} className={projects.projectCard}>{card}</article>
      })}
    </div>
  </section>
}

function JobList({title,lines}: {title:string;lines:string}) {
  const items = lines?.split('\n').map(line=>line.trim()).filter(Boolean)
  if (!items?.length) return null
  return <>{title && <p className={careers.text}>{title}</p>}
    <ul className={careers.text}>{items.map((line,i)=><li key={i}>{line}</li>)}</ul></>
}

export function JobOpening({title,body,image,requirements,responsibilities,lines}:any) {
  return <section className={careers.careerOpportunitiesContainer+' '+css.job}>
    <div className={careers.infoSection}>
      {image && <img className={careers.img} src={imageSource(image)} alt={title||'Dallas Group'}/>}
      <div className={careers.textCont}>
        {title && <h2>{title}</h2>}
        {body && <p className={careers.text}>{body}</p>}
        <JobList title={responsibilities} lines={lines}/>
        <JobList title="Requirements" lines={requirements}/>
      </div>
    </div>
  </section>
}

export function ApplicationContact({instructions,address,email,policy,puck}:any) {
  return <section className={careers.careerOpportunitiesContainer+' '+css.job}>
    <div className={careers.infoSection+' '+css.contact}>
      <div className={careers.textCont}>
        {instructions && <p className={careers.text}>{instructions}</p>}
        <p className={careers.text}>{address}
          {email && <><br/>Email : <a className={careers.highlight} href={'mailto:'+email.trim()}
            onClick={event=>{if(puck?.isEditing)event.preventDefault()}}>{email}</a></>}
        </p>
        {policy && <p className={careers.text}>{policy}</p>}
      </div>
    </div>
  </section>
}
