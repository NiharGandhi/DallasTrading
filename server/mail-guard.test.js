const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');

test('public mail endpoints share limits, validate requests and encode HTML', async t => {
  process.env.NODE_ENV = 'production';
  const sent = [];
  const provider = require.resolve('resend');
  require.cache[provider] = { loaded: true, exports: { Resend: class {
    emails = { send: async mail => {
      sent.push(mail);
      return sent.length === 4 ? {error:{message:'private provider details'}} : {data:{id:'private'}};
    }};
  }}};
  const app = require('./index');
  const server = app.listen(0,'127.0.0.1');
  t.after(()=>server.close());
  await once(server,'listening');
  const post = (route,body,origin='https://dallastrading.net') =>
    fetch('http://127.0.0.1:'+server.address().port+'/api/send-'+route,{
      method:'POST', headers:{origin,'Content-Type':'application/json'}, body:JSON.stringify(body)
    });
  const name='<b>Test & Co</b>', email='test@example.org';
  const user={userName:name,userEmail:email,userCountry:'Oman'};
  const form={name,email,message:'<b>hello</b>\nnext'};
  assert.equal((await post('contact-form',form,'http://localhost:3000')).status,403);
  for (const [path,body] of [['contact-form',form],['user-registration',user],['inquiry',{...user,inquiryMessage:form.message}]]) {
    const r=await post(path,body);
    assert.deepEqual(await r.json(),{success:true});
    assert.match(sent.at(-1).html,/&lt;b&gt;Test &amp; Co&lt;\/b&gt;/);
    assert.ok(!sent.at(-1).html.includes('<b>hello'));
  }
  const failure=await post('contact-form',form);
  assert.equal(failure.status,502);
  assert.ok(!(await failure.text()).includes('private'));
  for (const change of [{message:[]},{email:'invalid'},{name:'a\nb'},{message:' '},{message:'x'.repeat(5001)},{to:email}]) {
    assert.equal((await post('contact-form',{...form,...change})).status,400);
  }
  assert.equal((await post('user-registration',user)).status,429);
  assert.equal(sent.length,4);
});
