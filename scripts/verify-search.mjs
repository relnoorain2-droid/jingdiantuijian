import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'

const origin='https://jingdiantuijian.com'
const local=file=>readFile(new URL('../dist/'+file,import.meta.url),'utf8')
const field=(html,match,where)=>{
 const values=[...html.matchAll(match)]
 assert.equal(values.length,1,where+' needs one '+match)
 return values[0][1]
}

export async function verifySearch(base){
 const fetchText=async path=>{
  const res=await fetch(base+path,{redirect:'manual',signal:AbortSignal.timeout(15000)})
  assert.equal(res.status,200,path)
  return res.text()
 }
 const paths=[...(await fetchText('/sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>{
  const url=new URL(m[1])
  assert.equal(url.origin,origin)
  return url.pathname
 })
 const titles=new Set(),descriptions=new Set(),searchFiles=new Set()
 assert(paths.includes('/')&&paths.includes('/guides')&&paths.includes('/experiences'))
 for(const path of paths){
  const html=await fetchText(path)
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
  for(const cls of ['wrap mast','tabs','filters','storyBar','switcher','wrap letter']){
   if(html.includes('class="'+cls+'"'))assert(html.includes('class="'+cls+'" data-nosnippet'),path+' UI '+cls)
  }
  const data=JSON.parse(field(html,/<script type="application\/json" id="page-data">([\s\S]+?)<\/script>/g,path))
  assert.match(data.searchURL,/^\/assets\/site-[a-f0-9]+\.json$/)
  searchFiles.add(data.searchURL)
  assert(data.guides.every(g=>!g.intro&&!Array.isArray(g.days)),path+' loaded article text for cards')
  if(path.startsWith('/guide/'))assert.equal(data.guide.slug,path.split('/')[2])
  else assert(!data.guide)
  if(path==='/')assert.equal(data.guides.flatMap(g=>g.options).length,3)
 }
 assert.equal(searchFiles.size,1)
 const index=JSON.parse(await fetchText([...searchFiles][0]))
 assert.deepEqual(Object.keys(index).sort(),paths.filter(p=>p.startsWith('/guide/')).map(p=>p.split('/')[2]).sort())
 const count=s=>Array.from(s).length
 const range=set=>[Math.min(...Array.from(set,count)),Math.max(...Array.from(set,count))]
 console.log('Checked search metadata, structured data, visible controls and guide search for '+paths.length+' canonical URLs.',{title:range(titles),description:range(descriptions)})
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await verifySearch(origin)
