import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

const data=file=>JSON.parse(readFileSync(new URL('../lib/'+file+'.json',import.meta.url),'utf8'))
export async function verifyPartners(base){
 assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(base)||base==='https://jingdiantuijian.com')
 const guides=data('seed').filter(g=>g.published)
 const {placements,tours}=data('partners')
 const products=new Map(guides.flatMap(g=>g.options.map(o=>[o.id,o])))
 for(const guide of guides){
  const paths=guide.options.map(o=>o.path)
  assert.equal(new Set(paths).size,paths.length)
  assert(paths.every(value=>/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)))
 }
 const pages=['/','/experiences',...guides.map(g=>'/guide/'+g.slug)]
 const check=new Map(),paid=new Set(),ids=new Set()
 let num=0,buttons=0
 for(const path of pages){
  const page=await fetch(base+path,{redirect:'manual',signal:AbortSignal.timeout(20000)})
  assert.equal(page.status,200,path)
  const html=await page.text()
  const body=html.split('<main>').at(-1).split('</main>')[0]
  assert(!body.includes('href="/api/'),path)
  const links=Array.from(body.matchAll(/<a [^>]*?href="(\/book\/[^"]*)"[^>]*?>/g))
  assert(links.length>0,path)
  let ads=0
  for(const [anchor,href] of links){
   const target=new URL(href.replaceAll('&amp;','&'),base)
   const [,,slug,product]=target.pathname.split('/')
   assert.equal(target.href,base+'/book/'+slug+'/'+product)
   const key=product==='hotels'?'hotel':product
   if(key==='sponsor')continue
   const guide=guides.find(g=>g.slug===slug)
   assert(guide,href)
   if(path.startsWith('/guide/'))assert.equal(slug,path.split('/').at(-1))
   const local=guide.options.find(o=>o.path===product)
   const offer=local||(slug==='japan-7-days'&&[...products.values()].find(o=>o.path===product))
   const tour=offer?tours[offer.id]:null
   const service=[''+slug,'city:'+guide.city,'country:'+guide.country,'*']
    .map(scope=>placements.find(r=>r.enabled&&r.scope===scope&&r.slot===key)).find(Boolean)
   assert(tour||service,href)
   const link=tour?.affiliate||service?.url
   const dest=link||tour.original
   if(link){
    ads++
    paid.add(link)
    ids.add((tour||service).subId)
    if(service)assert(body.includes(service.caption),service.caption)
   }
   assert.equal(anchor.includes('sponsored'),!!link,anchor)
   assert(anchor.includes('noopener')&&anchor.includes('target="_blank"'),anchor)
   assert.equal(new URL(dest).protocol,'https:')
   check.set(target.href,new URL(dest).href)
  }
  if(path==='/experiences'){
   for(const o of products.values()){
    const card=body.split('<article id="tour-'+o.id+'"').at(1)?.split('</article>')[0]
    assert(card?.includes('/'+o.path+'"')&&card.includes(o.cta),o.id)
   }
  }
  if(ads){
   assert(body.includes('佣金')&&body.includes('href="/disclosure"'),path)
   assert((body.match(/合作連結/g)||[]).length>=ads,path)
  }
  buttons+=links.length
  num+=ads
 }
 for(const item of [...Object.values(tours),...placements.filter(r=>r.enabled)]){
  const link=item.affiliate||item.url
  if(!link)continue
  assert(paid.has(link),'Unlinked partner product '+(item.title||item.caption))
  if(item.subId)assert(ids.has(item.subId))
 }
 const routes=Array.from(check)
 for(let i=0;i<routes.length;i+=4){
  await Promise.all(routes.slice(i,i+4).map(async([url,expected])=>{
   const r=await fetch(url,{method:'HEAD',redirect:'manual',signal:AbortSignal.timeout(18000)})
   assert.equal(r.status,302,url)
   assert.equal(r.headers.get('location'),expected,url)
   assert.match(r.headers.get('cache-control'),/no-store/)
   assert.match(r.headers.get('x-robots-tag'),/noindex/)
  }))
 }
 if(base.startsWith('http://127.0.0.1:')){
  for(const name of ['Sec-Purpose','Purpose','X-Purpose']){
   const p=await fetch(routes[0][0],{redirect:'manual',headers:{[name]:'prefetch'}})
   assert.equal(p.status,204)
   assert.equal(p.headers.get('location'),null)
  }
 }
 console.log({pages:pages.length,buttons,sponsoredButtons:num,uniquePartnerLinks:paid.size,redirects:check.size})
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await verifyPartners(process.argv[2])
