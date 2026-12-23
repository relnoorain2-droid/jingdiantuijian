// Run after starting the site on a local loopback port.
import assert from "node:assert/strict"
import {readFileSync,existsSync} from "node:fs"
const data=file=>JSON.parse(readFileSync(new URL('../lib/'+file+'.json',import.meta.url),'utf8'))
import {update} from './partner-link.mjs'
import {verifyPartners} from './verify-partners.mjs'
import {verifySearch} from './verify-search.mjs'
import {parisPlan} from '../lib/paris.ts'
for(let firstDay=0;firstDay<7;firstDay++){
 const plan=parisPlan(firstDay)
 assert.equal(new Set(plan.map(d=>d.route)).size,3)
 assert.equal(plan[0].weekday,'週'+'一二三四五六日'[firstDay])
 for(const {weekday,route} of plan){
  if(weekday==='週一')assert(!route.includes('奧賽'))
  if(weekday==='週二')assert(!route.includes('羅浮宮'))
 }
}
const posts=data('seed').filter(g=>g.published)
const config=data('partners')
const origin='https://jingdiantuijian.com'
const name='景點推薦'
const base='http://127.0.0.1:'+Number(process.argv[2]||8595)
const fetchPage=async(path,init={},status=200)=>{
 const r=await fetch(base+path,{redirect:'manual',...init})
 assert.equal(r.status,status,path+' '+r.status)
 return r
}
const check=(str,value)=>assert(str.includes(value),'missing '+value.slice(0,90))
const map=await (await fetchPage('/sitemap.xml')).text()
const robots=await (await fetchPage('/robots.txt')).text()
check(robots,'User-agent: *\nAllow: /')
check(robots,'Sitemap: '+origin+'/sitemap.xml')
const urls=Array.from(map.matchAll(/<(?:image:)?loc>([^<]+)<\//g),m=>m[1])
assert(urls.length>=posts.length+8&&urls.every(u=>u.startsWith(origin+'/')))
for(const item of ['/brand/logo.svg','/favicon.svg','/favicon.ico','/favicon-32.png','/apple-touch-icon.png','/brand/icon-192.png','/brand/icon-512.png','/brand/share/index.jpg']){
 const resource=await fetchPage(item)
 assert(resource.headers.get('content-type').startsWith('image/'),item)
 assert((await resource.arrayBuffer()).byteLength>80)
}
const manifest=await (await fetchPage('/site.webmanifest')).json()
assert.equal(manifest.name,name)
function checkBrand(content,slug='index'){
 check(content,name)
 check(content,'src="/brand/logo.svg"')
 check(content,'rel="icon" type="image/png" sizes="192x192" href="/brand/icon-192.png"')
 check(content,'/apple-touch-icon.png')
 check(content,'property="og:site_name" content="'+name+'"')
 check(content,origin+'/brand/share/'+slug+'.jpg')
 assert(!/<meta [^>]*name="generator"/i.test(content))
}
const testData=structuredClone(config)
const [sample,control]=Object.keys(testData.tours)
update(testData,sample,'https://example.invalid/verified-test')
assert.equal(testData.tours[sample].history.length,config.tours[sample].history.length+1)
assert.deepEqual(testData.tours[control],config.tours[control])
assert.equal(testData.tours[sample].subId,'')
assert.equal(testData.tours[sample].history.at(-1).subId,config.tours[sample].subId||'')
assert.throws(()=>update(testData,sample,'https://example.invalid/verified-test','Travelpayouts',undefined,'invalid id'))
assert.throws(()=>update(testData,sample,'javascript:void(0)'))
let count=0
check(map,'<image:loc>')
const home=await fetchPage('/')
const doc=await home.text()
const versionedFont=doc.match(/href="(\/assets\/site-[a-f0-9]+\.woff2)"/)?.[1]
assert(versionedFont)
check(home.headers.get('link')||'',versionedFont)
const style=doc.match(/href="(\/assets\/site-[a-f0-9]+\.css)"/)?.[1]
assert(style)
check(await (await fetchPage(style)).text(),versionedFont)
const font=await fetchPage(versionedFont)
check(font.headers.get('cache-control')||'','immutable')
assert((await font.arrayBuffer()).byteLength>50000)
assert(!doc.includes('as="image" href="/photos/kyoto6-sm.webp"'))
const storage=await fetchPage('/api/mail',{method:'HEAD'},204)
check(storage.headers.get('cache-control')||'','no-store')
await fetchPage('/api/mail',{},405)
const index=await (await fetchPage('/experiences')).text()
const active=Object.keys(config.tours).filter(id=>config.tours[id].affiliate)
assert.equal((index.match(/<article id="tour-/g)||[]).length,active.length)
for(const id of active)check(index,'id="tour-'+id+'"')
for(const page of ['','guides','experiences','destinations','collaborate','privacy','disclosure','about','saved','search']){
 const content=await (await fetchPage('/'+page)).text()
 check(content,'lang="zh-Hant"')
 checkBrand(content)
 if(page==='')check(content,'/guide/japan-7-days#day-4')
 if(page==='search'||page==='saved')check(content,'name="robots" content="noindex')
 else check(content,'rel="canonical" href="'+origin+'/'+page+'"')
 assert(!content.includes('href="/admin"'))
 assert(!content.includes('/api/manage'))
 if(!config.ads)assert(!content.includes('pagead2.googlesyndication.com/'))
}
for(const g of posts){
 const path='/guide/'+g.slug
 check(map,path+'</loc>')
 const content=await (await fetchPage(path)).text()
 checkBrand(content,g.slug)
 await fetchPage('/brand/share/'+g.slug+'.jpg')
 check(content,g.title);check(content,'BlogPosting')
 check(content,g.summary);check(content,g.answer)
 check(content,'rel="canonical" href="'+origin+path+'"')
 const structured=JSON.parse(content.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
 assert(structured['@graph'].some(x=>x['@type']==='BreadcrumbList'))
 if(g.slug==='japan-7-days'){
 check(content,'id="mishima"')
 check(content,'新幹線の改札はどこですか。')
 assert.equal((content.match(/<dd lang="ja">/g)||[]).length,4)
 const note=await fetchPage('/itineraries/mishima-transfer.csv',{},302)
 assert.equal(note.headers.get('location'),base+path+'#mishima')
 const ids=[...content.matchAll(/<article id="tour-([a-z0-9-]+)"/g)].map(m=>m[1])
 assert.deepEqual(ids.sort(),['arashiyama-walk','gion-tea','hozugawa-boat','kawaguchi-cruise','kawaguchiko-bus','nishiki-tasting','tokyo-private','tokyo-skytree'])
 for(const id of ids){
 const r=await fetchPage('/api/go?g='+g.slug+'&k=tour-'+id,{method:'HEAD'},302)
 const t=config.tours[id]
 assert.equal(r.headers.get('location'),new URL(t.affiliate).href)
 }
 }
 check(content,g.days[0].name)
 check(content,'href="#schedule"')
 const schedule=content.split('id="schedule"')[1].split('</section>')[0]
 assert.equal((schedule.match(/<li>/g)||[]).length,g.days.length)
 for(const old of ['/api/plan?guide='+g.slug,'/itineraries/'+g.slug+'.csv']){
  const redirect=await fetchPage(old,{},302)
  assert.equal(redirect.headers.get('location'),base+path+'#schedule')
  assert(!redirect.headers.has('content-disposition'))
 }
 check(content,g.optionsTitle)
 check(content,g.sourceTitle)
 for(const [i,d] of g.days.entries()){
  check(content,'id="day-'+(i+1)+'"')
  check(schedule,'href="#day-'+(i+1)+'"')
  check(schedule,d.name)
  check(schedule,d.route.replaceAll('｜',' → '))
  check(content,'id="d'+i+'"')
  assert.equal(d.mapQueries.length,d.route.split('｜').length)
  for(const term of d.mapQueries)check(content,encodeURIComponent(term).replaceAll("'","&#x27;"))
 }
 for (let id of [g.cover,...g.days.map(d=>d.photo),...g.options.map(o=>o.photo)]) for(const size of ['','-sm']){
  const name=id+size+'.webp'
  assert(existsSync(new URL('../public/photos/'+name,import.meta.url)),name)
 }
 for(const offer of g.options){
  const item=config.tours[offer.id]
  assert.equal(offer.provider,item.provider)
  const target=item.affiliate||base+'/guide/'+g.slug+'#experiences'
  const path='/api/go?g='+g.slug+'&k=tour-'+offer.id
  if(item.affiliate)check(content,'tour-'+offer.id)
  const out=await fetchPage(path,{method:'HEAD'},302)
  assert.equal(out.headers.get('location'),new URL(target).href,path)
  count++
 }
}
for(const path of ['/admin','/admin/login','/api/manage','/api/go?g=kyoto&k=unknown','/book/kyoto/unknown','/book/paris/gion-walk','/book/venice/hotels/extra','/book/tokyo','/guide/unknown'])await fetchPage(path,{},404)
await fetchPage('/api/manage',{method:'POST'},404)
await fetchPage('/api/click',{},405)
const beacon=(k,origin=base)=>({method:'POST',headers:{origin},body:new URLSearchParams({g:'swiss-alps',k})})
await fetchPage('/api/click',beacon('tour-lucerne-yacht','https://other.invalid'),403)
await fetchPage('/api/click',beacon('tour-lucerne-interlaken'),404)
await fetchPage('/api/click',beacon('tour-unknown'),404)
if(process.argv.includes('--isolated-clicks')){
 const response=await fetchPage('/api/click',beacon('tour-lucerne-yacht'),204)
 assert(!response.headers.has('location'))
 assert.equal(response.headers.get('x-robots-tag'),'noindex')
}
const mail=body=>({method:'POST',headers:{origin:base,'Content-Type':'application/json'},body:JSON.stringify(body)})
await fetchPage('/api/mail',mail({}),400)
assert(!map.includes('/admin'))
await verifySearch(base)
await verifyPartners(base)
console.log('Public routes, crawler rules, retired paths, '+posts.length+' on-page schedules, all images, '+count+' tour routes passed.')
if(process.argv.includes('--isolated-forms')&&base.endsWith(':8595')){
 for(const kind of ['Partner','Subscriber']){
  const record={kind,name:'Test',email:'forms@example.invalid',note:'Isolated check',consent:'yes',trap:''}
  await fetchPage('/api/mail',mail(record))
  await fetchPage('/api/mail',mail(record))
  await fetchPage('/api/mail',mail({...record,consent:'no'}),400)
 }
 console.log('Accepted sample records in the isolated database. Invalid consent rejected.')
}
