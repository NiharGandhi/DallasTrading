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
