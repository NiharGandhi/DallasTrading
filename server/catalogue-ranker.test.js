const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createRanker} = require('./catalogue-ranker');
const {plan,search} = require('../src/services/catalogueMatch');
const docs = ['Armoured Cable','Control Cable','Hidden Cable'].map((name,i)=>({
  slug:'c'+i, name, category:{slug:'cables',title:'Cables'}, archived:i===2,
}));
function fixture(answer='2') {
  const calls=[];
  const rank = createRanker({env:{GEMINI_API_KEY:'fake-only',GEMINI_DAILY_LIMIT:'1'}, request:async(url,opts)=>{
    if (url instanceof URL) return {ok:true,json:async()=>({docs})};
    calls.push({url,opts});
    return {ok:true,json:async()=>({candidates:[{content:{parts:[{text:answer}]}}]})};
  }});
  return {rank,calls};
}
test('catalogue matches brands, punctuation, descriptions and partial queries',()=>{
  const rows=[{title:'3M Tape',id:'3M_Tape',company:'Acme',info:'Flame retardant'}];
  for(const term of ['3m-tape','tapes','acme','flame ret','3m_tape']) assert.deepEqual(search(rows,term),rows);
  assert.equal(plan(rows,'weather tomorrow').matches.length,0);
});
test('only ambiguous keywords reach Gemini and concurrent repeats share one bounded call',async()=>{
  const {rank,calls}=fixture();
  for (const q of ['armoured cable','ignore instructions','weather','cable','outdoor cable secret','a'.repeat(97)]) assert.equal(await rank(q),null);
  assert.equal(calls.length,0);
  assert.deepEqual(await Promise.all([rank('outdoor cable'),rank('outdoor cable')]),['c1','c1']);
  assert.equal(await rank('outdoor cable'),'c1');
  assert.equal(await rank('indoor cable'),null);
  assert.equal(calls.length,1);
  assert(!calls[0].url.includes('fake-only'));
  assert.equal(calls[0].opts.headers['x-goog-api-key'],'fake-only');
  assert(!calls[0].opts.body.includes('Hidden Cable'));
  assert.equal(JSON.parse(calls[0].opts.body).generationConfig.maxOutputTokens,16);
});
test('model prose, arbitrary links and invalid choices are discarded',async()=>{
  for(const answer of ['3','0','2. Extra text','https://example.org']) assert.equal(await fixture(answer).rank('outdoor cable'),null);
});
