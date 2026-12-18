// Shared by browser search and the server. The server always derives its own
// candidates from public CMS records, never from client-supplied instructions.
function words(text) {
  return String(text || '').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '')
    .match(/[\p{L}\p{N}]+/gu)?.map(w => w.length > 3 ? w.replace(/ies$/, 'y').replace(/([^s])s$/, '$1') : w) || [];
}

function search(rows, query) {
  const terms = [...new Set(words(query))];
  if (!terms.length) return [];
  return rows.map(row => {
    const title = words(row.title).join(' ');
    const fields = [title, ...[row.company, row.productCategory, row.id, row.info].map(x => words(x).join(' '))];
    let score = title === terms.join(' ') ? 1000 : 0;
    for (const term of terms) {
      const field = fields.findIndex(value => value.includes(term));
      if (field < 0) return {row, score: 0};
      score += 6 - field;
    }
    return {row, score};
  }).filter(item => item.score).sort((a,b) => b.score - a.score).map(item => item.row);
}

const filler = new Set(words('a an the i we me my do does you your please hi hello need want have sell supply offer find show looking for can could would like which what where how is are of with in from to and or on about tell recommend suggest suitable best buy get available product category range use used help choose select there any list type'));
const uses = new Set(words('outdoor indoor waterproof weatherproof marine industrial residential commercial underground flexible heavy duty low high medium voltage power solar water heat resistant fire cable wiring panel installation armoured armored protection copper aluminium aluminum electrical insulation exterior interior'));
function plan(rows, question) {
  const terms = [...new Set(words(question).filter(w => !filler.has(w)))];
  const products = rows.filter(r => !r.isCategory);
  const names = new Set(rows.flatMap(r => words([r.title,r.company,r.productCategory].join(' '))));
  const keys = terms.filter(w => names.has(w) && w.length >= 2);
  if (!keys.length || terms.length > 10) return {matches: []};
  const exact = search(rows, terms.join(' '));
  const allowed = terms.every(w => names.has(w) || uses.has(w));
  if (!exact.length && !allowed) return {matches: []};
  const matches = exact.length ? exact : search(rows, keys.join(' '));
  const choices = matches.filter(r => !r.isCategory).slice(0,4);
  const ambiguous = choices.length > 1 && terms.length >= 2 &&
    terms.some(w => uses.has(w) && !['cable','electrical','industrial','power'].includes(w)) &&
    allowed &&
    !products.some(r => words(r.title).join(' ') === terms.join(' ')) &&
    !matches.some(r => r.isCategory && words(r.title).join(' ') === terms.join(' '));
  return {matches, choices, query: ambiguous ? terms.join(' ') : undefined};
}
module.exports = {words, search, plan};
