import {renderToString} from 'react-dom/server'
import {mkdir,writeFile,appendFile} from 'node:fs/promises'
import {dirname,join} from 'node:path'
import {brand,canonicalOrigin,normalize,paths,searchText} from '@/lib/site'
import {destinations,destinationPath} from '@/lib/destinations'
import {library} from '@/lib/catalog'
import {meta,sitePage} from '@/app/render'
import {renderPhotos} from './preview-photos'
import {GET as sitemap} from '@/app/sitemap.xml/route'
import {GET as robots} from '@/app/robots.txt/route'
import Public from '@/app/public'
import Missing from '@/app/not-found'

const json=(value:unknown)=>JSON.stringify(value).replace(/</g,'\\u003c')
export async function render(out:string,{style,script,font}:{style:string,script:string,font:string},writeAsset:(ext:string,content:string)=>Promise<string>){
 const guides=library()
 const index=Object.fromEntries(guides.map(g=>[g.slug,searchText(g)]))
 for(const d of destinations){
  const g=guides.find(g=>g.slug===d.guide)
  if(!g)throw Error('No itinerary for '+d.slug)
  index['/'+destinationPath(d)]=normalize([d.title,d.summary,d.intro,d.comparison,...d.choices.flat(),
   ...d.sections.flatMap(s=>[s.heading,...s.body]),g.country,g.city,g.en,g.aliases,d.itinerary].join(' '))
 }
 const searchURL=await writeAsset('json',json(index))
 const pages=[...paths,'saved','search',...destinations.map(destinationPath),...guides.map(g=>'guide/'+g.slug),'404']
 const photos=new Set<string>()
 for(const key of pages){
  const path=key?key.split('/'):[]
  const m=await meta(path)
  const page=key==='404'?null:await sitePage(path,m)
  if(m.photo)photos.add(m.photo)
  const img=m.openGraph.images[0]
  const data=page?{s:page.s,path,photos:page.photos,intro:page.intro,guides:page.guides,guide:page.guide,destination:page.destination,searchURL}:null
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
   <meta name="shenma-site-verification" content="2382e5c41d94c77ff72fa340ff0ce19b_1798624590"/>
   <link rel="icon" type="image/png" sizes="192x192" href="/brand/icon-192.png"/>
   <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"/>
   <link rel="manifest" href="/site.webmanifest"/>
   <link rel="alternate" type="application/rss+xml" title="景點推薦自由行攻略" href="/feed.xml"/>
   {page&&<link rel="canonical" href={m.alternates.canonical}/>}
   <meta property="og:site_name" content={brand}/>
   <meta property="og:title" content={title}/>
   <meta property="og:description" content={description}/>
   <meta property="og:type" content={m.openGraph.type}/>
   <meta property="og:locale" content="zh_TW"/>
   <meta property="og:locale:alternate" content="zh_HK"/>
   <meta property="og:url" content={canonicalOrigin+'/'+key}/>
   {img&&<>
    <meta property="og:image" content={img.url}/>
    <meta property="og:image:type" content="image/jpeg"/>
    <meta property="og:image:width" content={String(img.width)}/>
    <meta property="og:image:height" content={String(img.height)}/>
    <meta property="og:image:alt" content={img.alt}/>
   </>}
   <meta name="twitter:card" content="summary_large_image"/>
   <meta name="twitter:title" content={title}/>
   <meta name="twitter:description" content={description}/>
   <meta name="twitter:image" content={m.twitter.images[0]}/>
   <meta name="twitter:image:alt" content={title}/>
   <link rel="stylesheet" href={style}/>
   <link rel="preload" href={font} as="font" type="font/woff2" crossOrigin="anonymous"/>
   {key===''&&<><link rel="preload" href="/photos/kyoto6-wide.webp" as="image" media="(min-width:681px)" fetchPriority="high"/><link rel="preload" href="/photos/kyoto6-phone.webp" as="image" media="(max-width:680px)" fetchPriority="high"/></>}
   {page&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:json(page.schema)}}/>}
   {page?.s.ads&&page.s.adsense&&<script async crossOrigin="anonymous" src={'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+page.s.adsense}/>}
   <script dangerouslySetInnerHTML={{__html:`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-N9MBV6HS');`}}/>
   <script async src="https://www.googletagmanager.com/gtag/js?id=G-NRGN201ZE1"/>
   <script dangerouslySetInnerHTML={{__html:`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-NRGN201ZE1');`}}/>
  </head><body>
   <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-N9MBV6HS" height="0" width="0" style={{display:'none',visibility:'hidden'}}/></noscript>
   <div id="publication">{content}</div>
   {data&&<><script type="application/json" id="page-data" dangerouslySetInnerHTML={{__html:json(data)}}/><script type="module" src={script}/></>}
  </body></html>
  const file=join(out,(key||'index')+'.html')
  await mkdir(dirname(file),{recursive:true})
  await writeFile(file,'<!doctype html>'+renderToString(doc))
 }
 await renderPhotos(out,photos)
 const warmup=pages.filter(key=>key!=='404'&&!key.startsWith('guide/')).concat('guide/*')
 const hints=warmup.map(key=>'/'+key+'\n  Link: <'+style+'>; rel=preload; as=style, <'+font+'>; rel=preload; as=font; type="font/woff2"; crossorigin').join('\n')
 await appendFile(join(out,'_headers'),'\n'+hints+'\n')
 await writeFile(join(out,'sitemap.xml'),await (await sitemap()).text())
 await writeFile(join(out,'robots.txt'),await (await robots()).text())
 console.log('Built '+pages.length+' pages including the error page, sitemap and robots file.')
}
