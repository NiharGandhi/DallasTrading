import catalogue from '../../products-category-list/display-product-categories/display-product-categories.module.scss'
import { NewsGrid } from '../../news/news'
import news from '../../news/news.module.scss'
import { JobOpening, ApplicationContact, Projects, OriginalIntro, Profiles, Documents, Assurance } from './OriginalPage'
import about from '../../about-page/about-page.module.scss'
import ShadowHeading from '../../../components/common/headings/shadowHeading/shadowHeading'
import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getNewsArticles, getTeamMembers, getProductCategories } from '../../../services/strapiService'
import BreadCrumb from '../../../components/common/breadCrumb/breadCrumb'
import ProductCard from '../../../components/common/cards/productCard/productCard'
import ContactUs from '../../contact-us/contact-us'
import { ImageField } from '../custom-fields'
import { imageSource } from './websiteImages'
import css from './WebsiteSections.module.css'

const text = (label: string) => ({type:'text',label})
const area = (label: string) => ({type:'textarea',label})
const choice = (label: string, options: [string,string|number][]) => ({
  type:'select',label,options:options.map(([label,value]) => ({label,value})),
})
const image = {type:'custom',label:'Photo',render:({value,onChange}:any) =>
  <ImageField value={imageSource(value)} onChange={onChange} />}
const columns = choice('Maximum columns',[['One',1],['Two',2],['Three',3],['Four',4]])
const grid = (n: number) => ({'--columns':Number(n)||3} as React.CSSProperties)
const link = (url: string) => /^(https?:\/\/|\/(?!\/))/i.test(url || '') ? url : undefined

const sources = {CatalogueGrid:getProductCategories, PeopleGrid:getTeamMembers, ArticleGrid:getNewsArticles}
type Kind = keyof typeof sources
type RecordItem = {id:string | number; name?:string; title?:string; image?:string; mainImage?:string; position?:string; bio?:string; tagline?:string; info?:string; date?:string}
function useRecords(kind:Kind) {
  const [rows,setRows] = useState<RecordItem[]>()
  const [failed,setFailed] = useState(false)
  useEffect(() => {
    let active = true
    const load = () => sources[kind]().then(data => {
      if (active) { setRows(data); setFailed(false) }
    }).catch(() => { if (active) setFailed(true) })
    load()
    window.addEventListener('focus',load)
    return () => { active = false; window.removeEventListener('focus',load) }
  },[kind])
  return {rows,failed}
}
function Picker({kind,value = [],onChange}:{kind:Kind;value:string[];onChange:(ids:string[])=>void}) {
  const {rows,failed} = useRecords(kind)
  return <div className={css.picker}>
    <p>{failed ? 'Could not load records.' : 'Leave unchecked to show all in CMS order.'}</p>
    {value.length>0 && <button type="button" onClick={()=>onChange([])}>Show all</button>}
    {rows?.map(r => {
      const id = String(r.id)
      return <label key={id}><input type="checkbox" checked={value.includes(id)}
        onChange={e => onChange(e.target.checked ? [...value,id] : value.filter(key => key!==id))}/>
        {(r.image || r.mainImage) && <img alt="" src={r.image || r.mainImage} />}{r.name || r.title}</label>
    })}
  </div>
}
function Records({originalDesign,kind,selection=[],columns,limit,heading,puck}:any) {
  const {rows,failed} = useRecords(kind)
  const navigate = useNavigate()
  const visible = rows?.filter(r => !selection.length || selection.includes(String(r.id))).slice(0,limit>0 ? limit : undefined)
  if (originalDesign==='our-products' && kind==='CatalogueGrid') return <div className={catalogue.displayContainer}>
    {heading && <h2>{heading}</h2>}
    {!visible?.length && <p>{failed ? 'Unable to load categories.' : rows ? 'No matching categories.' : 'Loading categories…'}</p>}
    <div className={catalogue.displayRow} style={grid(columns)}>
      {visible?.map(category => <ProductCard key={category.id} data={category as any}
        handleClick={() => !puck?.isEditing && navigate('/our-products/'+category.id)}/>)}
    </div>
  </div>
  if (originalDesign==='news' && kind==='ArticleGrid') return <div className={news.container+' '+news.articlesBlock}>
    {heading && <h2>{heading}</h2>}
    {visible ? <NewsGrid articles={visible as any} columns={columns} editing={puck?.isEditing}/> :
      <p>{failed ? 'Unable to load news.' : 'Loading news…'}</p>}
  </div>
  if (originalDesign==='management' && visible?.length && Number(columns)===1)
    return <Profiles rows={visible} heading={heading}/>
  return <section className={css.section}>
    {heading && <h2>{heading}</h2>}
    {!visible?.length && <p>{failed ? 'Unable to load content.' : rows ? 'No matching records.' : 'Loading…'}</p>}
    <div className={css.grid} style={grid(columns)}>
      {visible?.map(r => kind === 'CatalogueGrid' ?
        <ProductCard key={r.id} data={r as any} handleClick={() => !puck?.isEditing && navigate('/our-products/'+r.id)} /> :
        kind === 'PeopleGrid' ? <article key={r.id} className={css.person}>
          {r.image && <img src={r.image} alt={r.name} />}
          <div><h3>{r.name}</h3><strong>{r.position}</strong><p>{r.bio}</p></div>
        </article> :
        <Link key={r.id} className={css.card} to={'/news/'+r.id} onClick={e => {if(puck?.isEditing)e.preventDefault()}}>
          {r.mainImage && <img src={r.mainImage} alt="" />}
          <div><h3>{r.title}</h3><p>{r.tagline}</p>{r.date && <small>{new Date(r.date).toLocaleDateString('en-US',{dateStyle:'long'})}</small>}</div>
        </Link>)}
    </div>
  </section>
}
function records(kind:Kind,label:string) {
  return {label, fields:{ heading:text('Section title'),columns,limit:{type:'number',label:'Maximum items (0 shows all)',min:0},
    selection:{type:'custom',label:'Choose CMS records',render:(props:any)=><Picker {...props} kind={kind}/>}},
    defaultProps:{heading:'',columns:kind==='PeopleGrid'?2:3,limit:0,selection:[]},
    render:(props:any)=><Records {...props} kind={kind}/>}
}

export const websiteSections:Record<string,any> = {
  PageIntro:{
    label:'Page heading',fields:{breadcrumb:text('Breadcrumb'),title:text('Heading'),subtitle:area('Introduction'),image,align:choice('Alignment',[['Left','left'],['Centre','center']])},
    defaultProps:{title:'Page heading',subtitle:'',image:'',breadcrumb:'',align:'center'},
    render:({title,subtitle,breadcrumb,image,align,aboutStyle,originalDesign}:any) => originalDesign ?
      <OriginalIntro {...{title,subtitle,breadcrumb,align,design:originalDesign,image:imageSource(image)}}/> : aboutStyle ? <div>
      {breadcrumb && <BreadCrumb items={[{moduleName:'Home',link:'/home'},{moduleName:breadcrumb,link:''}]}/>}
      <div className={about.heroSection} style={align==='center'?{justifyContent:'center'}:undefined}>
        <div className={about.heading}><ShadowHeading headingText1={title.split(' ')[0]} headingText2={title.split(' ').slice(1).join(' ')} backShadowHeading={false}/></div>
        {image && <div className={about.logoContainer}><img className={about.logo} src={imageSource(image)} alt="Company logo"/></div>}
      </div>{subtitle && <p>{subtitle}</p>}</div> : <section className={css.section}>
      {breadcrumb && <BreadCrumb items={[{moduleName:'Home',link:'/home'},{moduleName:breadcrumb,link:''}]} />}
      <header className={css.intro} style={{textAlign:align}}>
        <div><h1><span>{title?.split(' ')[0]}</span> {title?.split(' ').slice(1).join(' ')}</h1>{subtitle && <p>{subtitle}</p>}</div>
        {image && <img alt="" src={imageSource(image)}/>}
      </header></section>,
  },
  Story:{
    label:'Information card',fields:{title:text('Title'),badge:text('Badge'),body:area('Description'),tone:choice('Style',[['Introduction','intro'],['Red accent','red'],['Blue accent','blue']])},
    defaultProps:{title:'Our story',body:'Enter your description.',badge:'',tone:'red'},
    render:({title,body,badge,tone,aboutStyle,originalDesign}:any)=>originalDesign==='certificates' ?
      <Assurance {...{title,body,badge,tone}}/> : aboutStyle === 'intro' ? <div className={about.introCard}>
      {title && <h2>{title}</h2>}{badge && <strong>{badge}</strong>}
      <p className={about.introText}>{body.split(/(Dallas Group of Companies)/g).map((part:string,i:number)=>i%2?<span key={i} className={about.highlight}>{part}</span>:part)}</p>
      </div> : aboutStyle ? <div className={about.contentSection} data-width={aboutStyle}>
        <div className={aboutStyle==='half'?(tone==='blue'?about.valuesCard:about.approachCard):(tone==='blue'?about.commitmentCard:about.storyCard)}>
          {badge ? <div className={about.cardHeader}><h3 className={about.cardTitle}>{title}</h3><div className={about.yearBadge}>{badge}</div></div> :
            <h3 className={about.cardTitle}>{title}</h3>}
          <p className={about.cardText}>{body}</p>
        </div></div> : <section className={css.section}><article className={css.story} data-tone={tone}>
      {badge && <strong>{badge}</strong>}{title && <h2>{title}</h2>}<p>{body}</p></article></section>,
  },
  Feature:{
    label:'Photo and text',fields:{image,title:text('Title'),body:area('Description'),side:choice('Photo position',[['Left','left'],['Right','right']])},
    defaultProps:{title:'Feature',body:'Enter your description.',image:'',side:'left'},
    render:({image,title,body,side}:any)=><section className={css.section}><div className={css.feature} data-side={side}>
      {image && <img src={imageSource(image)} alt={title || ''}/>}<div>{title && <h2>{title}</h2>}<p>{body}</p></div></div></section>,
  },
  Portfolio:{
    label:'Project or certificate gallery',fields:{showDescriptions:choice('Show project descriptions',[['Yes','yes'],['No','no']]),heading:text('Gallery title'),columns,style:choice('Photo sizing',[['Show full image','contain'],['Fill card','cover']]),
      items:{type:'array',label:'Cards',getItemSummary:(item:any)=>item.title||'New card',arrayFields:{title:text('Title'),image,description:area('Description'),pdf:{type:'custom',label:'Optional PDF',render:({value,onChange}:any)=><ImageField pdf value={value} onChange={onChange}/>},link:text('Optional page link')},defaultItemProps:{title:'New card',image:'',description:'',link:''}}},
    defaultProps:{heading:'Gallery',columns:3,style:'cover',items:[]},
    render:({heading,columns,style,items,puck,originalDesign,showDescriptions}:any)=>originalDesign==='our-projects' ?
      <Projects {...{heading,columns,style,items,puck,link,showDescriptions}}/> : originalDesign==='certificates' ?
      <Documents {...{heading,columns,style,items,puck,link}}/> : <section className={css.section}>
      {heading && <h2>{heading}</h2>}
      {!items?.length && puck?.isEditing && <p>Add a card to this gallery.</p>}
      <div className={css.grid} style={grid(columns)}>{items?.map((item:any,i:number)=>{
        const src = imageSource(item.image)
        const href = link(item.pdf) || link(item.link) || src
        const card = <>{src && <img src={src} style={{objectFit:style,height:style==='contain'?390:245}} alt={item.title}/>}
          <div><h3>{item.title}</h3>{showDescriptions!=='no' && <p>{item.description}</p>}</div></>
        return href && !puck?.isEditing ? <a key={i} className={css.card} href={href} target="_blank" rel="noopener noreferrer">{card}</a> :
          <article className={css.card} key={i}>{card}</article>
      })}</div></section>,
  },
  JobOpening:{
    label:'Job opening',fields:{title:text('Position'),image,body:area('Job description'),responsibilities:text('Responsibilities heading'),
      lines:area('Responsibilities, one per line'),requirements:area('Requirements, one per line')},
    defaultProps:{title:'New position',image:'',body:'',responsibilities:'Responsibilities',lines:'',requirements:''},
    render:JobOpening,
  },
  ApplicationContact:{
    label:'Application contact',fields:{instructions:area('Application instructions'),address:area('Postal address'),email:text('Applications email'),policy:area('Employment policy')},
    defaultProps:{instructions:'How to apply',address:'',email:'',policy:''},
    render:ApplicationContact,
  },
  Vacancy:{
    label:'Job responsibilities',fields:{title:text('Heading'),lines:area('One responsibility per line')},
    defaultProps:{title:'Responsibilities',lines:'Add a responsibility'},
    render:({title,lines}:any)=><section className={css.section}><h2>{title}</h2><ul>{lines?.split('\n').filter(Boolean).map((line:string,i:number)=><li key={i}>{line}</li>)}</ul></section>,
  },
  Apply:{
    label:'Job application',fields:{title:text('Heading'),body:area('Instructions'),email:text('Applications email'),button:text('Button label')},
    defaultProps:{title:'How to apply',body:'',email:'',button:'Apply by email'},
    render:({title,body,email,button}:any)=><section className={css.section}><h2>{title}</h2><p>{body}</p>
      {email && <a className={css.apply} href={'mailto:'+email}>{button}</a>}</section>,
  },
  Enquiry:{
    label:'Offices and enquiry form',fields:{officeTitle:text('Office heading'),prompt:text('Office instructions'),formTitle:text('Form heading'),intro:area('Form introduction'),button:text('Submit label'),
      showMap:choice('Show map',[['Yes','yes'],['No','no']]),layout:choice('Layout',[['Side by side','side'],['Stacked','stack']])},
    defaultProps:{officeTitle:'Contact Information',formTitle:'Send us a message',button:'Submit',showMap:'yes',layout:'side'},
    render:({puck,...settings}:any)=><ContactUs settings={settings} editing={puck?.isEditing}/>,
  },
  CatalogueGrid:records('CatalogueGrid','Product categories'),
  PeopleGrid:records('PeopleGrid','Management profiles'),
  ArticleGrid:records('ArticleGrid','News articles'),
}
