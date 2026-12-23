// Run only against an isolated local preview. No requests to the live counter.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {trackPageViews,readViews} from '../app/page-views.ts'

const base='http://127.0.0.1:'+Number(process.argv[2]||8595)
const request=globalThis.fetch
const url=base+'/api/views'
const getTotal=async()=>{
 const res=await request(url,{redirect:'error'})
 assert.equal(res.status,200)
 assert.match(res.headers.get('cache-control'),/no-store/)
 return (await res.json()).total
}
const post=headers=>request(url,{method:'POST',headers,redirect:'error'})
const valid={origin:base,'X-Page-View':'1'}
const initial=await getTotal()
assert.equal((await post({origin:base})).status,403)
assert.equal((await post({...valid,origin:'https://other.invalid'})).status,403)
assert.equal((await post({...valid,'sec-purpose':'prefetch'})).status,204)
assert.equal((await request(url,{method:'PUT'})).status,405)
const routes=[...readFileSync('dist/sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname)
for(const route of [...routes,'/search','/saved']){
 const html=await (await request(base+route,{redirect:'error'})).text()
 assert.equal((html.match(/class="viewCount"/g)||[]).length,route==='/'?1:0,route)
 assert.match(html,/<script type="module"/)
}
assert.equal(await getTotal(),initial,'Just fetching HTML must not record an impression')
const increments=await Promise.all(Array.from({length:10},async()=>{
 const response=await post(valid)
 assert.equal(response.status,200)
 assert.match(response.headers.get('cache-control'),/no-store/)
 return (await response.json()).total
}))
assert.deepEqual(increments.sort((a,b)=>a-b),Array.from({length:10},(_,i)=>initial+i+1))
assert.equal(await getTotal(),initial+10)

// Exercise the actual client code with document lifecycle events.
const calls=[]
globalThis.window=new EventTarget()
globalThis.document=Object.assign(new EventTarget(),{readyState:'interactive',prerendering:false})
globalThis.fetch=async(path,options)=>{
 calls.push({path,...options})
 return new Response(JSON.stringify({total:42}))
}
const event=(name,persisted=false)=>window.dispatchEvent(Object.assign(new Event(name),{persisted}))
const unload=trackPageViews()
assert.equal(calls.length,0,'the page must load first')
event('pageshow')
event('pageshow')
event('visibilitychange')
event('hashchange')
event('pagehide',true)
assert.equal(calls.length,1)
event('pageshow',true)
event('pagehide')
assert.equal(calls.length,2)
unload()
const leaveEarly=trackPageViews()
event('pagehide')
leaveEarly()
assert.equal(calls.length,3)
document.readyState='complete'
document.prerendering=true
const activate=trackPageViews()
event('pageshow')
assert.equal(calls.length,3)
document.prerendering=false
document.dispatchEvent(new Event('prerenderingchange'))
event('pageshow')
activate()
assert.equal(calls.length,4)
for(let i=0;i<10;i++){
 const stop=trackPageViews()
 event('pageshow')
 event('pagehide')
 stop()
}
assert.equal(calls.length,14)
for(const c of calls){
 assert.equal(c.path,'/api/views')
 assert.equal(c.method,'POST')
 assert.equal(c.credentials,'omit')
 assert.equal(c.keepalive,true)
 assert.equal(c.priority,'low')
}
let displayed
await readViews('GET',n=>{displayed=n})
assert.equal(displayed,42)
assert.equal(calls.at(-1).method,'GET')
for(const failure of [async()=>{throw new Error('offline')},async()=>new Response(null,{status:503}),async()=>new Response('invalid')]){
 let attempts=0
 globalThis.fetch=(...args)=>{attempts++;return failure(...args)}
 await readViews('POST',n=>{displayed=n})
 assert.equal(attempts,1)
 assert.equal(displayed,42)
}
console.log('Homepage-only counter, deferred loading, early exits, 10 refreshes, back/forward, prerender, failures and 10 concurrent D1 increments passed.')
