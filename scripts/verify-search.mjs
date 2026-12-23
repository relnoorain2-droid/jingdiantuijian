import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import sharp from 'sharp'

const origin='https://jingdiantuijian.com'
const local=file=>readFile(new URL('../dist/'+file,import.meta.url),'utf8')
const field=(html,match,where)=>{
 const values=[...html.matchAll(match)]
 assert.equal(values.length,1,where+' needs one '+match)
 return values[0][1]
}

export async function verifySearch(base){
 const checked=new Set()
 const checkImage=async(url,format,w,h)=>{
  const path=new URL(url,origin)
  assert.equal(path.origin,origin)
  if(checked.has(path.href))return
  const res=await fetch(base+path.pathname,{redirect:'manual',signal:AbortSignal.timeout(20000)})
  assert.equal(res.status,200,url)
  assert.equal(res.headers.get('content-type')?.split(';')[0],'image/'+format,url)
  assert.doesNotMatch(res.headers.get('x-robots-tag')||'',/noindex|noimageindex|none/i,url)
  const {width,height,format:actual}=await sharp(Buffer.from(await res.arrayBuffer())).metadata()
  assert.equal(actual,format,url)
  assert.equal(width*h,height*w,url+' ratio')
  if(format==='png')assert.equal(width,192)
  else assert(width*height>=50000&&(w!==16||width===1200),url)
  checked.add(path.href)
 }
 const fetchText=async path=>{
  const res=await fetch(base+path,{redirect:'manual',signal:AbortSignal.timeout(15000)})
  assert.equal(res.status,200,path)
  return res.text()
 }
 const sitemap=await fetchText('/sitemap.xml')
 const paths=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>{
  const url=new URL(m[1])
  assert.equal(url.origin,origin)
  return url.pathname
 })
 const titles=new Set(),descriptions=new Set(),searchFiles=new Set()
 const bodies=new Map(),destinations=new Map()
 const builtPaths=[...(await local('sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname)
 assert.deepEqual([...paths].sort(),builtPaths.sort(),'Deployed sitemap differs from the build')
 let illustrated=0
 assert(paths.includes('/')&&paths.includes('/guides')&&paths.includes('/experiences'))
 for(const path of paths){
  const html=await fetchText(path)
  assert.doesNotMatch(html,/href="\/(?:book|api)\/|\.csv\b|<a [^>]*\bdownload\b|下載行程|下載轉車/i,path)
  if(!path.startsWith('/guide/'))assert.doesNotMatch(html,/getyourguide\.com|\.tpx\.lt\/|partner_id=|utm_medium=|data-booking=/i,path)
  bodies.set(path,field(html,/<main>([\s\S]+?)<\/main>/g,path))
  const title=field(html,/<title>([^<]+)<\/title>/g,path)
  const desc=field(html,/<meta name="description" content="([^"]+)"/g,path)
  const expected=await local((path.slice(1)||'index')+'.html')
  assert(expected.includes('<title>'+title+'</title>')&&expected.includes('name="description" content="'+desc+'"'),path+' differs from build')
  assert(!titles.has(title)&&!descriptions.has(desc),path+' repeats a title or summary')
  titles.add(title)
  descriptions.add(desc)
  assert(title.endsWith('｜景點推薦')&&desc.trim()&&html.includes('name="robots" content="index,follow'),path)
  for(const name of ['og','twitter']){
   for(const [fieldName,val] of [['title',title],['description',desc]])assert(html.includes(name+':'+fieldName+'" content="'+val+'"'),path)
  }
  assert.equal(field(html,/<link rel="canonical" href="([^"]+)"/g,path),origin+path)
  assert((html.match(/<h1[ >]/g)||[]).length===1,path)
  const structured=JSON.parse(field(html,/<script type="application\/ld\+json">([\s\S]+?)<\/script>/g,path))
  assert(structured['@graph'].some(e=>e.description===desc&&e.url===origin+path),path)
  const favicon=field(html,/<link rel="icon"[^>]*href="([^"]+)"/g,path)
  assert.equal(favicon,'/brand/icon-192.png')
  await checkImage(favicon,'png',1,1)
  assert(html.includes('max-image-preview:large')&&!html.includes('noimageindex'),path)
  const page=structured['@graph'].find(node=>node['@id']===origin+path+'#webpage')
  assert(page,path)
  if(!['/privacy','/disclosure'].includes(path)){
   const photo=field(html,/<meta property="og:image" content="([^"]+)"/g,path)
   const lead=page.primaryImageOfPage
   assert.equal(lead.url,photo,path)
   assert.deepEqual([lead.width,lead.height],[1200,675])
   assert.equal(lead.caption,field(html,/<meta property="og:image:alt" content="([^"]+)"/g,path))
   const source=new URL(photo).pathname.replace(/-16x9\.jpg$/,'')
   const visible=[...html.matchAll(/<img\b[^>]+>/g)].some(([tag])=>tag.includes('alt="'+lead.caption+'"')&&
    (tag.includes('src="'+source+'-')||tag.includes('src="'+source+'.webp"')))
   assert(visible,path+' needs its preview photograph on the page')
   const article=structured['@graph'].find(node=>node['@type']==='BlogPosting')
   if(/^\/(guide|destinations)\//.test(path))assert.equal(article.mainEntityOfPage['@id'],page['@id'])
   const variants=(article||page).image
   const entry=sitemap.split('<loc>'+origin+path+'</loc>')[1].split('</url>')[0]
   assert.equal(variants[0],photo)
   await Promise.all([[16,9],[4,3],[1,1]].map(async([w,h],i)=>{
    const file=origin+source+'-'+w+'x'+h+'.jpg'
    assert.equal(variants[i],file,path)
    assert(entry.includes('<image:loc>'+file+'</image:loc>'),path+' missing '+file)
    await checkImage(file,'jpeg',w,h)
   }))
   illustrated++
  }else assert(!page.primaryImageOfPage&&!html.includes('property="og:image"'),path)
  for(const cls of ['wrap mast','tabs','filters','storyBar','switcher','wrap letter']){
   if(html.includes('class="'+cls+'"'))assert(html.includes('class="'+cls+'" data-nosnippet'),path+' UI '+cls)
  }
  const data=JSON.parse(field(html,/<script type="application\/json" id="page-data">([\s\S]+?)<\/script>/g,path))
  assert.match(data.searchURL,/^\/assets\/site-[a-f0-9]+\.json$/)
  searchFiles.add(data.searchURL)
  assert(data.guides.every(g=>!g.intro&&!Array.isArray(g.days)),path+' loaded article text for cards')
  if(path.startsWith('/guide/'))assert.equal(data.guide.slug,path.split('/')[2])
  else assert(!data.guide)
  if(path.startsWith('/destinations/')){
   assert.equal(data.destination.slug,path.split('/')[2])
   assert.equal(data.destination.summary,desc)
   const crumbs=structured['@graph'].find(node=>node['@type']==='BreadcrumbList')
   assert.deepEqual(crumbs.itemListElement.map(i=>i.item),[origin+'/',origin+'/destinations',origin+path])
   assert(html.includes('name="twitter:image" content="'+page.primaryImageOfPage.url+'"'))
   destinations.set(path,data.destination)
  }else assert(!data.destination,path+' has an unrelated article')
  if(path==='/')assert.equal(data.guides.flatMap(g=>g.options).length,3)
 }
 assert.equal(searchFiles.size,1)
 console.log('Verified the favicon and '+(checked.size-1)+' photo files on '+illustrated+' illustrated pages.')
 const index=JSON.parse(await fetchText([...searchFiles][0]))
 const guideKeys=paths.filter(p=>p.startsWith('/guide/')).map(p=>p.split('/')[2])
 assert.deepEqual(Object.keys(index).sort(),[...guideKeys,...destinations.keys()].sort())
 let jumps=0
 for(const [path,d] of destinations){
  const body=bodies.get(path),guide='/guide/'+d.guide
  for(const parent of ['/','/destinations',guide]){
   assert(bodies.get(parent)?.includes('href="'+path+'"'),parent+' should link to '+path)
  }
  assert(index[path].includes(d.name+'自由行'),path+' not searchable by destination')
  assert(body.includes('href="'+guide+'"')&&body.includes('href="'+guide+'#tips"'),path)
  assert(body.includes('href="'+guide+'#tour-')&&!body.includes('href="/book/'),path)
  for(const [,href] of body.matchAll(/<a [^>]*href="([^"]+)"/g)){
   if(!href.startsWith('/')){assert(href.startsWith('https://'),href);continue}
   const [target,fragment]=href.split('#')
   assert(bodies.has(target),path+' links to missing '+href)
   if(fragment){
    assert(bodies.get(target).includes('id="'+fragment+'"'),path+' links to missing '+href)
    jumps++
   }
  }
 }
 console.log('Verified '+destinations.size+' destination pages and '+jumps+' itinerary section links.')
 const count=s=>Array.from(s).length
 const range=set=>[Math.min(...Array.from(set,count)),Math.max(...Array.from(set,count))]
 console.log('Checked search metadata, structured data, visible controls and guide search for '+paths.length+' canonical URLs.',{title:range(titles),description:range(descriptions)})
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await verifySearch(origin)
