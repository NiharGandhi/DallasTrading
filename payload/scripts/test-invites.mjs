import assert from 'node:assert/strict'
import {getPayload,createLocalReq} from 'payload'
import config from '../src/.check.mjs'
assert.match(process.env.DATABASE_URI, /^postgres:\/\/localhost\/postgres\?host=\/tmp\//)
const p = await getPayload({config})
const user = await p.create({collection:'users',data:{email:'admin@example.org',password:'test-admin-password'}})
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
console.log('Invite, resend, reset, replay and activation passed')
await p.destroy()
process.exit(0)
