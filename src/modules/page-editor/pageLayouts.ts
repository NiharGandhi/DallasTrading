// Upgrade only the original empty layouts and single, fieldless page wrappers.
// Published Puck layouts (including deliberately cleared pages) take precedence.
type Page = { slug: string; title: string; puckLayout?: any; sections?: any[] }
const titles: Record<string,string> = {
  about:'About Us', management:'Our Team', certificates:'Certificates', 'our-projects':'Our Projects',
  'our-products':'Our Products', 'career-opportunities':'Career Opportunities', 'contact-us':'Contact Us', news:'Latest News',
}
const originalPages = ['contact-us','our-products','management','certificates','news','our-projects','career-opportunities']
const wrappers: Record<string,string> = {
  about:'AboutPage', management:'TeamPage', certificates:'CertificatesPage', 'our-projects':'ProjectsPage',
  'career-opportunities':'CareersPage', 'contact-us':'ContactPage', news:'NewsPage',
}
const projects = ['Al Habtoor City','Dubai Fountain Project','Future Museum','Jumeirah Park Villas',
  'Jumeirah Park Villas Phase 2','Palm Jumeirah','The Atlantis Royal']
const clean = (s = '') => s.replace(/\*\*/g,'').trim()

export function sectionMarkdown(section: { content?: unknown; contentMarkdown?: string }) {
  return typeof section.content === 'string' ? section.content : section.contentMarkdown || ''
}

export function pageLayout(page: Page) {
  const {slug, puckLayout: saved, sections = []} = page
  const root = saved?.root || { props: { title: page.title } }
  const old = saved?.content?.[0]
  if (!Object.hasOwnProperty.call(titles,slug)) return saved
  // Recognise the first generated About layout by its stable block IDs.
  if (slug === 'about' && !saved?.root?.props?.aboutDesign && saved?.content?.some((b:any) => b.props?.id === 'PageIntro-about-0')) return aboutLayout(saved)
  if (saved && originalPages.includes(slug) && !saved.root?.props?.originalDesign &&
    saved.content?.some((b:any)=>b.props?.id === 'PageIntro-'+slug+'-0')) return originalLayout(saved,slug)
  if (saved && !(saved.content?.length === 1 && old.type === wrappers[slug] &&
    Object.keys(old.props || {}).every(key => key === 'id') && !Object.keys(saved.zones || {}).length)) return saved

  const content: any[] = []
  const add = (type: string, props: Record<string,unknown>) =>
    content.push({type,props:{...props,id: type + '-' + slug + '-' + content.length}})
  const source = sections?.[0] || {}
  const markdown = sectionMarkdown(source).replace(/\r/g,'')
  const [intro,...parts] = markdown.split(/^## +/m)
  const title = source.blockType === 'introBlock' && source.heading ? source.heading : titles[slug]
  const subtitle = ['our-projects','certificates'].includes(slug) ? clean(intro) : source.description || ''
  add('PageIntro',{title,subtitle,breadcrumb:slug === 'news' ? 'News' : title,
    image:slug === 'about' ? 'original:logo' : '', align:['about','our-products','contact-us','career-opportunities'].includes(slug) ? 'left' : 'center'})
  switch (slug) {
    case 'about':
      add('Story',{title:'',body:clean(intro),badge:'',tone:'intro'})
      parts.forEach((part,i) => {
        const [heading,...lines] = part.split('\n')
        const [title,badge = ''] = heading.split(' — ')
        add('Story',{title, badge, body:clean(lines.join('\n')),tone:i%2 ? 'blue' : 'red'})
      })
      add('PartnersSection',{heading1:'Our',heading2:'Partners',subtitle:'Authorized Distributors of Leading Global Brands',backgroundColor:'#ffffff'})
      break
    case 'our-projects': {
      const lines = (parts[0] || '').split('\n')
      const items = projects.map((name,i) => {
        const line = lines.find(l => l.startsWith('- **'+name) && (name !== 'Jumeirah Park Villas' || !l.includes('Phase 2')))
        const [title,description = ''] = line ? clean(line.slice(2)).split(' — ') : [name]
        return {title,description,image:'original:project'+i,link:''}
      })
      add('Portfolio',{heading:lines[0] || '',items,columns:3,style:'cover',showDescriptions:'no'})
      const closing = lines.slice(1).filter(l => l.trim() && !l.startsWith('- ')).join('\n')
      if (closing && closing.trim() !== 'Dallas Group has supplied high-quality electrical products and industrial solutions to some of the most iconic and landmark projects in the UAE.') add('Story',{body:clean(closing),tone:'intro'})
      break
    }
    case 'certificates':
      add('Portfolio',{heading:'',columns:2,style:'contain',items:parts.map((part,i) => {
        const [title,...body] = part.split('\n')
        return {title,description:clean(body.join('\n')),image:i<2 ? 'original:certificate'+i : '',link:''}
      })})
      add('Story',{title:'Quality Assurance',tone:'intro',body:'Our ISO 9001:2015 certifications demonstrate our dedication to maintaining the highest standards in quality management systems across all our regional operations.'})
      break
    case 'career-opportunities': {
      const [role,responsibilities,bullets,...closing] = markdown.split(/\n\n+/)
      add('JobOpening',{image:'original:careers',title:'',body:clean(role),requirements:'',
        responsibilities:clean(responsibilities).replace(/:$/,''),lines:(bullets || '').replace(/^- /gm,'')})
      const text = clean(closing.join('\n\n'))
      const email = text.match(/[\w.+-]+@[\w.-]+/)?.[0] || ''
      const [instructions,address,...policy] = text.split(/\n\n+/)
      add('ApplicationContact',{instructions,address:(address||'').replace(/^Email:.*$/mi,'').trim(),
        email,policy:policy.join('\n\n')})
      break
    }
    case 'contact-us':
      add('Enquiry',{officeTitle:'Contact Information',prompt:'Select the region/branch you want to inquire about:',
        formTitle:'Send us a message',intro:'For general enquiries please contact us using the form below:',button:'Submit',showMap:'yes',layout:'side'})
      break
    default:
      add(slug === 'our-products' ? 'CatalogueGrid' : slug === 'management' ? 'PeopleGrid' : 'ArticleGrid',
        {columns:slug === 'management' ? 1 : 3, selection:[],limit:0,heading:''})
  }
  for (const item of (sections || []).slice(1)) {
    if (item.content || item.heading) add('Story',{title:item.heading || '',body:clean(sectionMarkdown(item)),tone:'blue'})
  }
  if (originalPages.includes(slug)) return originalLayout({root,content},slug)
  return slug === 'about' ? aboutLayout({root,content}) : {root,content}
}

function aboutLayout(layout:any) {
  return {...layout,root:{...layout.root,props:{...layout.root?.props,aboutDesign:true}},
    content:layout.content.map((block:any) => {
      const {id} = block.props
      if (!id?.startsWith(block.type+'-about-')) return block
      const style = block.type === 'Story' ? (id === 'Story-about-1' ? 'intro' :
        ['Story-about-3','Story-about-4'].includes(id) ? 'half' : 'full') : 'about'
      return {...block,props:{aboutStyle:style,...block.props}}
    })}
}

function originalLayout(layout:any,slug:string) {
  // Only replace the original seeded copy. Preserve editor-written headings.
  const defaults = (block:any) => {
    if (slug === 'our-products' && block.type === 'PageIntro' &&
        block.props.subtitle === 'Dallas Trading Co. LLC offers a comprehensive range of electrical products from leading global brands. Browse our catalogue to find the right solution for your project.') return {subtitle:''}
    if (slug === 'our-projects') {
      if (block.type === 'PageIntro' && block.props.subtitle === 'Showcasing our portfolio of successful projects and achievements across the UAE and the wider Middle East region.')
        return {subtitle:'Showcasing our portfolio of successful projects and achievements'}
      if (block.type === 'Portfolio') return {
        items:block.props.items?.map((item:any)=>item.title==='Future Museum (Museum of the Future)'?{...item,title:'Future Museum'}:item),
        ...(block.props.heading==='Featured Projects'?{heading:''}:{}),
        showDescriptions:block.props.showDescriptions || 'yes',
      }
    }
    if (slug !== 'news' || block.type !== 'PageIntro') return {}
    return {
      ...(block.props.title === 'News' ? {title:'Latest News'} : {}),
      ...(block.props.subtitle === 'Stay up to date with the latest news and updates from Dallas Trading Co. LLC.'
        ? {subtitle:'Stay updated with our latest partnerships, achievements, and industry insights'} : {}),
    }
  }
  return {...layout,root:{...layout.root,props:{...layout.root?.props,originalDesign:slug}},
    content:layout.content.map((block:any) => block.props.id?.startsWith(block.type+'-'+slug+'-')
      ? {...block,props:{...block.props,...defaults(block),originalDesign:slug}} : block)}
}
