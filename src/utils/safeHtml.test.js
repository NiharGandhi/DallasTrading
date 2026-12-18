import { safeHtml } from './safeHtml';
test('rich text preserves links and formatting but strips active content',()=>{
  expect(safeHtml('<p><strong>Hello</strong> <a href="/about">About</a></p>')).toBe('<p><strong>Hello</strong> <a href="/about">About</a></p>');
  const clean=safeHtml('<script>bad()</script><svg></svg><iframe></iframe><a href="javascript:void(0)" onclick="bad()">Text</a><p style="position:fixed">Text</p>');
  expect(clean).toBe('<a>Text</a><p>Text</p>');
  expect(safeHtml(null)).toBe('');
});
