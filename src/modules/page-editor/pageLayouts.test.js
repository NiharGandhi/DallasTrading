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
