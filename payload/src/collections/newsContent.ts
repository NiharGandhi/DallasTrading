// Preserve legacy content on disk until a user explicitly saves the article.
export function newsContent(value: unknown) {
  if (typeof value !== 'string') return value
  const base = { version: 1, direction: null, format: '', indent: 0 }
  const paragraphs = value.replace(/\r\n?/g, '\n').split('\n\n').map(paragraph => ({
    ...base, type: 'paragraph', textFormat: 0, textStyle: '',
    children: paragraph.split('\n').flatMap((text, i) => [
      ...(i ? [{ type: 'linebreak', version: 1 }] : []),
      ...(text ? [{ type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 }] : []),
    ]),
  }))
  return { root: { ...base, type: 'root', children: paragraphs } }
}
