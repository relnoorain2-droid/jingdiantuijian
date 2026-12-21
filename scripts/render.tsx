import {renderToString} from 'react-dom/server'
import {mkdir,writeFile,appendFile} from 'node:fs/promises'
import {dirname,join} from 'node:path'
import {brand,canonicalOrigin,itineraryFile,paths,searchText} from '@/lib/site'
import {GET as itinerary} from '@/app/api/plan/route'
import {library} from '@/lib/catalog'
import {meta,sitePage} from '@/app/render'
import {GET as sitemap} from '@/app/sitemap.xml/route'
import {GET as robots} from '@/app/robots.txt/route'
import Public from '@/app/public'
import Missing from '@/app/not-found'

const json=(value:unknown)=>JSON.stringify(value).replace(/</g,'\\u003c')
export async function render(out:string,{style,script,font}:{style:string,script:string,font:string},writeAsset:(ext:string,content:string)=>Promise<string>){
 const guides=library()
 const searchURL=await writeAsset('json',json(Object.fromEntries(guides.map(g=>[g.slug,searchText(g)]))))
 const pages=[...paths,'saved','search',...guides.map(g=>'guide/'+g.slug),'404']
 for(const key of pages){
  const path=key?key.split('/'):[]
  const page=key==='404'?null:await sitePage(path)
  const m=await meta(path)
  const img=m.openGraph.images[0]
  const data=page?{s:page.s,path,photos:page.photos,intro:page.intro,guides:page.guides,guide:page.guide,searchURL}:null
  const content=data?<Public {...data}/>:<Missing/>
  const title=m.title,description=m.description
  const doc=<html lang="zh-Hant"><head>
   <meta charSet="utf-8"/>
   <meta name="viewport" content="width=device-width,initial-scale=1"/>
   <title>{title}</title>
   <meta name="description" content={description}/>
   <meta name="robots" content={m.robots.index?'index,follow,max-image-preview:large':'noindex,follow'}/>
   <meta name="theme-color" content="#144941"/>
   <meta name="application-name" content={brand}/>
   <link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48"/>
   <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png"/>
   <link rel="icon" type="image/svg+xml" href="/favicon.svg" sizes="any"/>
   <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"/>
   <link rel="manifest" href="/site.webmanifest"/>
   {page&&<link rel="canonical" href={m.alternates.canonical}/>}
   <meta property="og:site_name" content={brand}/>
   <meta property="og:title" content={title}/>
   <meta property="og:description" content={description}/>
   <meta property="og:type" content={m.openGraph.type}/>
   <meta property="og:locale" content="zh_TW"/>
   <meta property="og:locale:alternate" content="zh_HK"/>
   <meta property="og:url" content={canonicalOrigin+'/'+key}/>
   <meta property="og:image" content={img.url}/>
   <meta property="og:image:width" content="1200"/>
   <meta property="og:image:height" content="630"/>
   <meta property="og:image:alt" content={img.alt}/>
   <meta name="twitter:card" content="summary_large_image"/>
   <meta name="twitter:title" content={title}/>
   <meta name="twitter:description" content={description}/>
   <meta name="twitter:image" content={img.url}/>
   <link rel="stylesheet" href={style}/>
   <link rel="preload" href={font} as="font" type="font/woff2" crossOrigin="anonymous"/>
   {key===''&&<><link rel="preload" href="/photos/kyoto6-wide.webp" as="image" media="(min-width:681px)" fetchPriority="high"/><link rel="preload" href="/photos/kyoto6-phone.webp" as="image" media="(max-width:680px)" fetchPriority="high"/></>}
   {page&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:json(page.schema)}}/>}
   {page?.s.ads&&page.s.adsense&&<script async crossOrigin="anonymous" src={'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+page.s.adsense}/>}
  </head><body>
   <div id="publication">{content}</div>
   {data&&<><script type="application/json" id="page-data" dangerouslySetInnerHTML={{__html:json(data)}}/><script type="module" src={script}/></>}
  </body></html>
  const file=join(out,(key||'index')+'.html')
  await mkdir(dirname(file),{recursive:true})
  await writeFile(file,'<!doctype html>'+renderToString(doc))
 }
 const warmup=pages.filter(key=>key!=='404'&&!key.startsWith('guide/')).concat('guide/*')
 const hints=warmup.map(key=>'/'+key+'\n  Link: <'+style+'>; rel=preload; as=style, <'+font+'>; rel=preload; as=font; type="font/woff2"; crossorigin').join('\n')
 await appendFile(join(out,'_headers'),'\n'+hints+'\n')
 await writeFile(join(out,'sitemap.xml'),await (await sitemap()).text())
 await writeFile(join(out,'robots.txt'),await (await robots()).text())
 await mkdir(join(out,'itineraries'),{recursive:true})
 for(const guide of guides){
  const csv=await itinerary(new Request(canonicalOrigin+'/api/plan?guide='+guide.slug))
  if(!csv.ok)throw Error('No itinerary for '+guide.slug)
  await writeFile(join(out,itineraryFile(guide.slug)),new Uint8Array(await csv.arrayBuffer()))
 }
 console.log('Built '+pages.length+' pages including the error page, sitemap and robots file.')
}
