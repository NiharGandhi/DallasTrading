import assert from 'node:assert/strict'
import {getPayload,createLocalReq} from 'payload'
import config from '../src/.check.mjs'
assert.match(process.env.DATABASE_URI, /^postgres:\/\/localhost\/postgres\?host=\/tmp\//)
const p = await getPayload({config})
const user = await p.create({collection:'users',data:{role:'super-admin',email:'admin@example.org',password:'test-admin-password'}})
const req = await createLocalReq({user:{...user,collection:'users'}},p)
const invite = p.collections.users.config.endpoints.find(e=>e.path==='/invite').handler
const email='test@example.org'
req.headers.set('content-type','application/json')
let token
global.fetch=async (_,opts)=>{
  token=JSON.parse(opts.body).html.match(/reset\/([a-f0-9]+)/)[1]
  return Response.json({})
}
req.json=async()=>({email})
assert.equal((await invite(req)).status,200)
const original=token
req.json=async()=>({email,resend:true})
assert.equal((await invite(req)).status,200)
assert.notEqual(original,token)
const reset=t=>p.resetPassword({collection:'users',data:{token:t,password:'test-password-123'}})
await assert.rejects(reset(original))
await reset(token)
await assert.rejects(reset(token))
assert.equal((await p.find({collection:'users',where:{email:{equals:email}}})).docs[0].invitationStatus,'Active')
const editor=(await p.find({collection:'users',where:{email:{equals:email}}})).docs[0]
assert.equal(editor.role,'editor')
const as = actor => ({overrideAccess:false,user:{...actor,collection:'users'}})
const update = (actor,id,data)=>p.update({collection:'users',id,data,...as(actor)})
const editorReq=await createLocalReq(as(editor),p)
assert.equal((await invite(editorReq)).status,403)
await update(editor,editor.id,{name:'Editor',role:'super-admin'})
assert.equal((await p.findByID({collection:'users',id:editor.id})).role,'editor')
await assert.rejects(update(editor,user.id,{name:'Other'}))
await assert.rejects(p.delete({collection:'users',id:user.id,...as(user)}))
await update(user,user.id,{role:'editor'})
assert.equal((await p.findByID({collection:'users',id:user.id})).role,'super-admin')
await assert.rejects(p.updateGlobal({slug:'site-settings',data:{chatbotConfig:{}},...as(editor)}))
const page=await p.create({collection:'pages',data:{title:'Test',slug:'test'},...as(editor)})
await p.update({collection:'pages',id:page.id,data:{title:'Updated'},...as(editor)})
await assert.rejects(p.delete({collection:'pages',id:page.id,...as(editor)}))
const admin=await update(user,editor.id,{role:'admin'})
assert.equal(admin.role,'admin')
await assert.rejects(update(admin,user.id,{role:'editor'}))
await p.delete({collection:'pages',id:page.id,...as(admin)})
const builtIn=await p.create({collection:'pages',data:{title:'Home',slug:'home'},...as(admin)})
await assert.rejects(p.delete({collection:'pages',id:builtIn.id,...as(user)}))
console.log('Role checks passed')
console.log('Invite, resend, reset, replay and activation passed')
await p.destroy()
process.exit(0)
