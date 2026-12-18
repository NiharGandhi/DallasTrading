import { pageLayout } from './pageLayouts'

test.each(['about','our-projects','certificates','career-opportunities','contact-us','management','news','our-products'])('builds stable editable sections for %s', slug => {
  const page = { slug, title: slug, sections: [] }
  const layout = pageLayout(page)
  expect(layout.content[0].type).toBe('PageIntro')
  expect(layout.content.length).toBeGreaterThan(1)
  expect(pageLayout(page)).toEqual(layout)
  expect(pageLayout({...page,puckLayout:layout})).toBe(layout)
})

test('upgrades the original contact wrapper and respects custom or cleared pages', () => {
  const page = {slug:'contact-us',title:'Contact'}
  const wrapper = {type:'ContactPage', props:{id:'contact'}}
  expect(pageLayout({...page,puckLayout:{content:[wrapper]}}).content[1].type).toBe('Enquiry')
  for (const content of [[],[wrapper,wrapper],[{...wrapper,props:{heading:'Edited'}}]]) {
    const puckLayout = {content}
    expect(pageLayout({...page,puckLayout})).toBe(puckLayout)
  }
})

test('About keeps edited text and places the middle cards side by side', () => {
  const page = {slug:'about',title:'About',sections:[{content:'Welcome\n## A\na\n## B\nb\n## C\nc\n## D\nd'}]}
  const layout = pageLayout(page)
  expect(layout.content.slice(2,6).map(b=>b.props.aboutStyle)).toEqual(['full','half','half','full'])
  layout.content[3].props.body = 'Edited'
  expect(pageLayout({...page,puckLayout:layout}).content[3].props.body).toBe('Edited')
})

test('management starts with full rows and preserves saved profile selections', () => {
  const page = {slug:'management', title:'Team'}
  const layout = pageLayout(page)
  expect(layout.content[1].props.columns).toBe(1)
  const saved = {content:layout.content.map(({type,props}) => ({type,props:{id:props.id}}))}
  Object.assign(saved.content[1].props,{selection:['3'],columns:2})
  const upgraded = pageLayout({...page,puckLayout:saved})
  expect(upgraded.content[1].props).toMatchObject({selection:['3'],columns:2,originalDesign:'management'})
  expect(pageLayout({...page,puckLayout:upgraded})).toBe(upgraded)
})

test('certificate gallery retains CMS descriptions, media and custom PDFs', () => {
  const page = {slug:'certificates',title:'Certificates',sections:[{content:'Intro\n## ISO — Oman\nDescription'}]}
  const layout = pageLayout(page)
  const item = layout.content[1].props.items[0]
  expect(item).toMatchObject({title:'ISO — Oman',description:'Description',image:'original:certificate0'})
  item.pdf='/updated.pdf'
  expect(pageLayout({...page,puckLayout:layout}).content[1].props.items[0].pdf).toBe('/updated.pdf')
})

test('News restores the original heading and keeps saved edits and article selections', () => {
  const page = {slug:'news', title:'News', sections:[{blockType:'introBlock',heading:'News'}]}
  const layout = pageLayout(page)
  expect(layout.content[0].props.title).toBe('Latest News')
  const saved = {content:[
    {type:'PageIntro',props:{id:'PageIntro-news-0',title:'Events',subtitle:'Local events'}},
    {type:'ArticleGrid',props:{id:'ArticleGrid-news-1',selection:['PCE'],columns:1}},
  ]}
  const updated = pageLayout({...page,puckLayout:saved})
  expect(updated.content[0].props).toMatchObject(saved.content[0].props)
  expect(updated.content[1].props).toMatchObject({...saved.content[1].props,originalDesign:'news'})
})

test('Projects starts with the seven original photos and editable captions', () => {
  const layout = pageLayout({slug:'our-projects',title:'Projects',sections:[{content:'Intro\n## Featured Projects\n- **Al Habtoor City** — Dubai'}]})
  const gallery = layout.content[1].props
  expect(gallery.items).toHaveLength(7)
  expect(gallery.items[0]).toMatchObject({description:'Dubai',image:'original:project0'})
  expect(gallery.showDescriptions).toBe('no')
})

test('Careers separates the application address from the repeatable vacancy', () => {
  const page = {slug:'career-opportunities',title:'Careers',sections:[{content:'Sales\n\nResponsibilities\n\n- Plan\n- Sell\n\nApply here\n\nDubai\nEmail: **hr@example.org**\n\nPolicy'}]}
  const layout = pageLayout(page)
  expect(layout.content[1].props).toMatchObject({body:'Sales',lines:'Plan\nSell'})
  expect(layout.content[2].props).toMatchObject({address:'Dubai',email:'hr@example.org',policy:'Policy'})
  layout.content[2].props.email='new@example.org'
  expect(pageLayout({...page,puckLayout:layout}).content[2].props.email).toBe('new@example.org')
})

test('catalogue layout keeps custom headings and selected categories', () => {
  const page = {slug:'our-products',title:'Our Products'}
  const layout = pageLayout(page)
  expect(layout.content[1].type).toBe('CatalogueGrid')
  expect(layout.root.props.originalDesign).toBe('our-products')
  const saved = {content:[
    {type:'PageIntro',props:{id:'PageIntro-our-products-0',title:'Stock',subtitle:'New range'}},
    {type:'CatalogueGrid',props:{id:'CatalogueGrid-our-products-1',selection:['cables'],columns:2}},
  ]}
  const upgraded = pageLayout({...page,puckLayout:saved})
  expect(upgraded.content[0].props).toMatchObject(saved.content[0].props)
  expect(upgraded.content[1].props).toMatchObject(saved.content[1].props)
})

test('Contact Us keeps saved form labels and map settings when restoring the original design', () => {
  const page = {slug:'contact-us',title:'Contact Us'}
  const saved = {content:[
    {type:'PageIntro',props:{id:'PageIntro-contact-us-0',title:'Visit us'}},
    {type:'Enquiry',props:{id:'Enquiry-contact-us-1',button:'Send',showMap:'no',layout:'stack'}},
  ]}
  const layout = pageLayout({...page,puckLayout:saved})
  expect(layout.root.props.originalDesign).toBe(page.slug)
  expect(layout.content[1].props).toMatchObject({...saved.content[1].props,originalDesign:page.slug})
})

test('About layout preserves legacy Markdown when Payload returns Lexical', () => {
  const content = 'Welcome to **Dallas**\n\n## Our Story\n\nSince 1995'
  const build = section => pageLayout({slug: 'about', title: 'About', sections: [section]})
  const layout = build({content: {root: {children: []}}, contentMarkdown: content})
  expect(layout).toEqual(build({content}))
  expect(JSON.stringify(layout)).toContain('Since 1995')
})
