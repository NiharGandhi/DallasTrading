'use client'
import { useField } from '@payloadcms/ui'
import css from './ProductEditor.module.css'

type Grid = { headers: string[]; rows: string[][]; groups?: { label: string; span: number }[] }
export function ProductSheet({ path, readOnly }: { path: string; readOnly?: boolean }) {
  const { value, setValue, errorMessage, showError } = useField<Grid>({ path })
  const grid = value || { headers: ['Property','Value'], rows: [['','']] }
  const { headers, rows, groups } = grid
  function edit(r: number, c: number, text: string) {
    const lines = text.replace(/\r/g,'').replace(/\n$/,'').split('\n').map(line => line.split('\t'))
    const matrix = [headers, ...rows].map(row => [...row])
    const width = Math.max(headers.length, ...lines.map(line => c + line.length))
    lines.forEach((line,i) => {
      const row = matrix[r+i] ||= []
      line.forEach((item,j) => { row[c+j] = item })
    })
    const [head, ...body] = matrix.map(row => Array.from({length: width}, (_,i) => row[i] ?? ''))
    setValue({ ...grid, headers: head, rows: body })
  }
  function removeColumn(c: number) {
    if (!window.confirm('Remove this column and its values?')) return
    const drop = (row: string[]) => row.filter((_,i) => i !== c)
    let offset = 0
    const nextGroups = groups?.map(g => {
      const contains = c >= offset && c < offset + g.span
      offset += g.span
      return { ...g, span: g.span - Number(contains) }
    }).filter(g => g.span)
    setValue({ headers: drop(headers), rows: rows.map(drop), groups: nextGroups })
  }
  return <fieldset className={css.sheet} disabled={readOnly}>
    <legend>Table · Paste cells from a spreadsheet or type below</legend>
    <div><table><thead>
      {groups?.length ? <tr>{groups.map((g,i) => <th key={i} colSpan={g.span}>
        <input aria-label={'Group '+(i+1)} value={g.label} onChange={e => setValue({...grid,
          groups: groups.map((v,j) => j === i ? {...v,label:e.target.value} : v)})} /></th>)}</tr> : null}
    </thead><tbody>
      {[headers,...rows].map((row,r) => <tr key={r}>{row.map((cell,c) => <td key={c}>
        <input aria-label={r ? 'Row '+r+' column '+(c+1) : 'Column '+(c+1)+' heading'}
          value={cell} onChange={e => edit(r,c,e.target.value)}
          onPaste={e => {
            const text = e.clipboardData.getData('text/plain')
            if (/[\t\n]/.test(text)) { e.preventDefault(); edit(r,c,text) }
          }} />
        {!r && headers.length > 1 && <button type="button" onClick={() => removeColumn(c)}>Remove column</button>}
      </td>)}<td>{r > 0 && <button type="button" onClick={() => setValue({...grid,rows:rows.filter((_,i) => i !== r-1)})}>Remove row</button>}</td></tr>)}
    </tbody></table></div>
    <button type="button" onClick={() => edit(rows.length+1,0,'')}>+ Add row</button>
    <button type="button" onClick={() => edit(0,headers.length,'Column '+(headers.length+1))}>+ Add column</button>
    {showError && <p role="alert">{errorMessage}</p>}
  </fieldset>
}
