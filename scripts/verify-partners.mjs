import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

const data=file=>JSON.parse(readFileSync(new URL('../lib/'+file+'.json',import.meta.url),'utf8'))
export async function verifyPartners(base){
 const built=base==='build'
 assert(built||/^http:\/\/127\.0\.0\.1:\d+$/.test(base)||base==='https://jingdiantuijian.com')
 const guides=data('seed').filter(g=>g.published)
 const {placements,tours,sponsor}=data('partners')
 const products=new Map(guides.flatMap(g=>g.options.map(o=>[o.id,o])))
 const active=Object.values(tours).filter(t=>t.affiliate)
 const direct=active.filter(t=>t.provider==='GetYourGuide')
 assert.equal(new Set(direct.map(t=>t.subId)).size,direct.length,'Each activity needs a distinct reporting campaign')
 assert.equal(new Set(direct.map(t=>t.original)).size,direct.length,'Repeated GetYourGuide activity')
 for(const guide of guides){
  const paths=guide.options.map(o=>o.path)
  assert.equal(new Set(paths).size,paths.length)
  assert(paths.every(value=>/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)))
 }
 const pages=['/','/experiences',...guides.map(g=>'/guide/'+g.slug)]
 const check=new Map(),paid=new Set(),ids=new Set()
 let num=0,buttons=0
 for(const path of pages){
  let html
  if(built)html=readFileSync(new URL('../dist'+(path==='/'?'/index':path)+'.html',import.meta.url),'utf8')
  else{
   const page=await fetch(base+path,{redirect:'manual',signal:AbortSignal.timeout(20000)})
   assert.equal(page.status,200,path)
   html=await page.text()
  }
  assert.doesNotMatch(html,/href="(?:https?:\/\/jingdiantuijian\.com)?\/(?:book|api)\//i,path)
  const body=html.split('<main>').at(-1).split('</main>')[0]
  const anchors=Array.from(body.matchAll(/<a [^>]*>/g),m=>m[0])
  const links=anchors.filter(a=>a.includes('data-booking=')).map(a=>[
   a,a.match(/data-booking="([^"]+)"/)[1],a.match(/href="([^"]+)"/)[1].replaceAll('&amp;','&')
  ])
  for(const a of anchors){
   if(/\btpx\.lt\/|getyourguide\.com\/|sponsored/i.test(a))assert(a.includes('data-booking='),a)
  }
  if(path==='/'||path==='/experiences'){
   assert.doesNotMatch(html,/getyourguide\.com|\.tpx\.lt\/|partner_id=|utm_medium=/i,path)
   assert.equal(links.length,0,'No direct booking links on '+path)
   assert(!body.includes('rel="sponsored'),path)
   const cards=[...body.matchAll(/<article id="tour-([a-z0-9-]+)"[^>]*>([\s\S]*?)<\/article>/g)]
   assert.equal(cards.length,path==='/'?3:active.length,path)
   for(const [,id,card] of cards){
    assert(tours[id].affiliate,id+' must have an issued link')
    const guide=guides.find(g=>g.options.some(o=>o.id===id))
    assert(guide&&card.includes('href="/guide/'+guide.slug+'#tour-'+id+'"'),id)
    assert(!card.includes('target="_blank"'),id)
   }
  }else{
   assert(links.length>0,path)
   assert.equal(new Set(links.map(m=>m[1])).size,links.length,'Repeated booking call on '+path)
   const byMap=body.split('id="map"')[0]
   const beforeDays=body.split('id="day-1"')[0]
   assert.equal((byMap.match(/data-booking="tour-/g)||[]).length,1,path+' needs one opening recommendation')
   assert(beforeDays.includes('href="#experiences"')&&beforeDays.includes('href="#tips"'))
   assert(byMap.indexOf('佣金')>=0&&byMap.indexOf('佣金')<byMap.indexOf('class="routeChoice'),path+' disclosure precedes the first recommendation')
   const days=body.split('<section class="day"').slice(1).map(s=>s.split('</section>')[0])
   assert(days.some(s=>s.includes('data-booking="tour-')),path+' needs a booking option on the relevant day')
   assert(days.every(s=>(s.match(/data-booking="/g)||[]).length<=1),path+' has a crowded day')
   const details=[...body.matchAll(/<article id="tour-([a-z0-9-]+)"[^>]*>([\s\S]*?)<\/article>/g)]
   const guide=guides.find(g=>path==='/guide/'+g.slug)
   if(guide.options.length)assert.equal(details.length,guide.options.filter(o=>o.provider==='官方網站'||tours[o.id].affiliate).length)
   for(const [,id,card] of details){
    const o=products.get(id)
    if(!tours[id].affiliate){
     assert(!card.includes('data-booking=')&&!card.includes('target="_blank"'),id)
     continue
    }
    assert(o&&card.includes('data-booking="tour-'+id+'"')&&card.includes(o.cta),id)
    assert.equal((card.match(/data-booking="/g)||[]).length,1,id)
   }
  }
  let ads=0
  for(const [anchor,key,href] of links){
   assert(!anchor.includes('target=')&&!anchor.includes('onclick='),anchor)
   assert(anchor.includes('rel="sponsored nofollow noopener"'),anchor)
   const slug=path.split('/')[2]
   const guide=guides.find(g=>g.slug===slug)
   assert(guide,href)
   if(key==='sponsor'){
    assert.equal(slug,sponsor.guide)
    assert.equal(href,sponsor.url)
    continue
   }
   const offer=key.startsWith('tour-')?products.get(key.slice(5)):null
   if(offer&&slug!=='japan-7-days')assert(guide.options.some(o=>o.id===offer.id),key)
   const tour=offer?tours[offer.id]:null
   const service=[''+slug,'city:'+guide.city,'country:'+guide.country,'*']
    .map(scope=>placements.find(r=>r.enabled&&r.scope===scope&&r.slot===key)).find(Boolean)
   assert(tour||service,href)
   const link=tour?.affiliate||service?.url
   assert(link,'Booking route without an affiliate link '+href)
   assert.equal(href,link,path+' '+key+' must use the exact issued link with no intermediary')
   if(tour?.provider==='GetYourGuide'){
    assert.equal(offer.provider,tour.provider)
    assert.equal(tour.network,'GetYourGuide')
    assert.match(tour.subId,/^jdtj_[a-z0-9_]+$/)
    const u=new URL(link)
    assert.equal(u.origin,'https://www.getyourguide.com')
    assert.match(u.pathname,/^\/[a-z0-9-]+-l\d+\/[a-z0-9-]+-t\d+\/$/)
    assert.equal(u.origin+u.pathname,tour.original)
    assert.deepEqual([...u.searchParams],[['partner_id','MR1046J'],['utm_medium','online_publisher'],['cmp',tour.subId]])
    assert(!u.username&&!u.password&&!u.hash)
    assert(anchor.includes('GetYourGuide，合作連結'),href)
   }else{
    assert.equal((tour||service).network,'Travelpayouts')
    assert.match(link,/^https:\/\/(klook|airalo)\.tpx\.lt\/[a-zA-Z0-9_-]+$/)
    assert.equal(new URL(link).hostname,(tour||service).provider.toLowerCase()+'.tpx.lt')
   }
   assert((tour||service).subId)
   const dest=link
   if(link){
    ads++
    paid.add(link)
    ids.add((tour||service).subId)
    if(service)assert(body.includes(service.caption),service.caption)
   }
   assert.equal(anchor.includes('sponsored'),!!link,anchor)
   assert.equal(new URL(dest).protocol,'https:')
   const product=offer?offer.path:key==='hotel'?'hotels':key
   check.set(base+'/book/'+slug+'/'+product,new URL(dest).href)
  }
  if(ads){
   assert(body.includes('佣金')&&body.includes('href="/disclosure"'),path)
   assert(ads>=2,path+' needs multiple relevant partner links')
   assert((body.match(/合作連結/g)||[]).length>=ads,path)
  }
  buttons+=links.filter(([,key])=>key!=='sponsor').length
  num+=ads
 }
 for(const item of [...Object.values(tours),...placements.filter(r=>r.enabled)]){
  const link=item.affiliate||item.url
  if(!link)continue
  assert(paid.has(link),'Unlinked partner product '+(item.title||item.caption))
  if(item.subId)assert(ids.has(item.subId))
 }
 const routes=Array.from(check)
 assert.equal(buttons,num)
 assert.equal(routes.length,buttons)
 if(built){
  console.log('Checked '+buttons+' same-tab booking links against '+paid.size+' issued URLs without contacting any partner.')
  return
 }
 for(const g of guides)for(const o of g.options.filter(o=>!tours[o.id].affiliate)){
  for(const old of ['/book/'+g.slug+'/'+o.path,'/api/go?g='+g.slug+'&k=tour-'+o.id]){
   const r=await fetch(base+old,{method:'HEAD',redirect:'manual',signal:AbortSignal.timeout(18000)})
   assert.equal(r.status,302,old)
   assert.equal(r.headers.get('location'),base+'/guide/'+g.slug+'#experiences',old)
  }
 }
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
 console.log({pages:pages.length,buttons,sponsoredButtons:num,uniquePartnerLinks:paid.size,directProducts:direct.length,redirects:check.size})
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await verifyPartners(process.argv[2])
