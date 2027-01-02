import {base,library,settings} from '@/lib/store'
import {brand,domain,shareCard,paths,toUrl,slots,Guide} from '@/lib/site'
import {photoAlt,primaryPhoto,previewFiles} from '@/lib/preview'
import {destinations,destinationFor,destinationPath} from '@/lib/destinations'
import {approvedTour} from '@/lib/approved'
import credits from '@/lib/credits.json'
const pages:Record<string,[string,string]>={
 '':['日本、歐洲與紐西蘭自由行攻略','從東京經河口湖到京都、搭火車進瑞士山谷，或在皇后鎮沿湖散步。規劃日本、歐洲與紐西蘭自由行，從行程表選一天，查看景點地圖、交通和住宿建議。'],
 'guides':['自由行攻略與地圖，兩天到七天的行程表','只有兩天，可以從淺草逛到上野。有一週，就在東京和京都之間加住一晚河口湖。按城市和天數挑選自由行路線，從行程表查看每天的景點、車站和步行順序。'],
 'destinations':['日本、歐洲與紐西蘭旅遊目的地指南','想看富士山、逛巴黎美術館，還是搭船去威尼斯彩色島？按地區挑選目的地，看看當地適合留幾天、住哪一區，以及每天從哪一站出發。'],
 'experiences':['景點門票、遊船與在地導覽怎麼選？','京都保津川遊船結束後，還來得及逛嵐山嗎？按城市查找景點門票、遊船和步行導覽，比較活動時間與出發地，再對照每日路線，決定排在哪一天。'],
 'collaborate':['旅遊品牌合作、行程贊助與體驗邀約','歡迎旅宿、在地導覽團隊與觀光單位洽談目的地專題、行程贊助或體驗邀約。請在合作表單留下地點、活動網址、預計日期、預算與聯絡方式。'],
 'about':['關於本站與自由行路線的編輯方式','一張想去的景點清單，怎麼排成一天走得完的路線？以河口湖到京都的轉車為例，看看編輯如何安排時間、查核交通資料，並查看照片出處與勘誤方式。'],
 'privacy':['隱私政策與電子報取消訂閱方式','行程收藏存在哪裡？這裡說明本站如何使用訂閱信箱、合作表單和預訂連結的點擊紀錄，以及如何查詢、更正或刪除個人資料與取消訂閱。'],
 'disclosure':['聯盟行銷與旅遊贊助聲明','行程中的「合作連結」代表什麼？了解本站何時可能收到預訂佣金、如何標示贊助與受邀體驗，以及更改訂單、取消預訂或申請退款時該聯絡誰。'],
 'saved':['我的收藏','收藏的行程會留在這個瀏覽器，換裝置後需要重新收藏。'],
 'search':['搜尋行程','輸入城市、景點或車站名稱，查找適合的行程。']
}
const matchGuide=(path:string[],gs:Guide[])=>path.length===2&&path[0]==='guide'?gs.find(g=>g.slug===path[1]):undefined
export async function meta(path:string[]){
 const g=matchGuide(path,library()),key=path.join('/'),origin=await base()
 const info=Object.hasOwn(pages,key)?pages[key]:null
 const destination=destinationFor(key),article=g||destination
 const title=(g?.searchTitle||article?.title||info?.[0]||'找不到頁面')+'｜'+brand
 const canonical=origin+'/'+key,description=article?.summary||info?.[1]||''
 const photo=destination?.photo||primaryPhoto(key,g)
 const image=photo?{url:origin+previewFiles(photo)[0],width:1200,height:675,alt:photoAlt(photo,title)}:undefined
 return {title,description,photo,alternates:{canonical},
  openGraph:{title,description,siteName:brand,locale:'zh_TW',alternateLocale:['zh_HK'],type:article?'article':'website',url:canonical,images:image?[image]:[]},
  twitter:{card:'summary_large_image',title,description,images:[destination&&image?image.url:origin+shareCard(g?.slug)]},
  robots:{index:!!article||paths.includes(key),follow:true,'max-image-preview':'large'}}
}
export async function sitePage(path:string[],metadata:Awaited<ReturnType<typeof meta>>){
 const guides=library(),prefs=settings(),origin=await base()
 const guide=matchGuide(path,guides),key=path.join('/'),url=origin+'/'+key
 const destination=destinationFor(key),article=guide||destination
 if(!article&&!Object.hasOwn(pages,key))throw new Error('Unknown page '+key)
 // Send the browser only the stories and offers it can display on this page.
 const cards=guides.map(({slug,city,country,en,region,aliases,title,cover,hero,lead,days,options})=>{
  const featured=key===''&&slug!=='japan-7-days'&&slug!=='venice-access-fee-2027'&&slug!=='etias-europe-2027'
   ?options.filter(o=>approvedTour(o.id)&&['hozugawa-boat','first-cable-car','venice-gondola'].includes(o.id)):[]
  const d=destinations.find(d=>d.guide===slug)
  return {slug,city,country,en,region,aliases,title,cover,hero,lead,days:{length:days.length},
   destination:d?{url:'/'+destinationPath(d),name:d.name,title:d.title,photo:d.photo}:undefined,
   options:key==='experiences'&&slug!=='japan-7-days'&&slug!=='venice-access-fee-2027'&&slug!=='etias-europe-2027'?options.filter(o=>approvedTour(o.id)):featured}
 })
 const visible=guide?[guide]:[]
 prefs.rules=prefs.rules.filter(r=>r.enabled&&visible.some(g=>
  ((!!guide&&Object.hasOwn(slots,r.slot))||g.options.some(o=>o.id===r.slot))&&
  ["*",g.slug,"country:"+g.country,"city:"+g.city].includes(r.scope)
 )).map(({id,slot,scope,caption,url})=>({id,slot,scope,caption,url,enabled:true,network:''}))
 if(!guide||prefs.sponsor.guide!==guide.slug)prefs.sponsor={guide:"",url:"",brand:"",copy:"",until:""}
 const publisher={'@type':'Organization','@id':origin+'/#publisher',name:brand,url:origin+'/',logo:{'@type':'ImageObject',url:origin+'/brand/icon-512.png',width:512,height:512}}
 const site={'@type':'WebSite','@id':origin+'/#website',name:brand,alternateName:domain,url:origin+'/',inLanguage:'zh-Hant',publisher:{'@id':publisher['@id']}}
 const lead=metadata.openGraph.images[0]
 const primaryImageOfPage=lead?{'@type':'ImageObject',url:lead.url,contentUrl:lead.url,
  width:lead.width,height:lead.height,caption:lead.alt,representativeOfPage:true}:undefined
 const images=metadata.photo?previewFiles(metadata.photo).map(file=>origin+file):undefined
 const doc={
  '@type':['destinations','guides','experiences'].includes(key)?'CollectionPage':key==='about'?'AboutPage':key==='collaborate'?'ContactPage':'WebPage',
  '@id':url+'#webpage',url,name:article?.title||pages[key][0],description:metadata.description,
  isPartOf:{'@id':site['@id']},inLanguage:'zh-Hant',primaryImageOfPage,image:article?undefined:images,
  mainEntity:article?{'@id':url+'#article'}:undefined
 }
 const graph:object[]=[site,publisher,doc]
 if(article){
 graph.push({'@type':'BlogPosting','@id':url+'#article',headline:article.title,image:images,
  description:article.summary,inLanguage:'zh-Hant',datePublished:article.date,dateModified:article.date,author:{'@id':publisher['@id']},
  publisher:{'@id':publisher['@id']},mainEntityOfPage:{'@id':doc['@id']},url,isPartOf:{'@id':site['@id']}})
 if(guide){
  graph.push({'@type':'TouristTrip',name:guide.title,description:guide.summary,url,inLanguage:'zh-Hant',touristType:'Independent travellers',itinerary:{'@type':'ItemList',itemListElement:guide.days.map((d,i)=>({'@type':'ListItem',position:i+1,name:d.name}))}})
  if(guide.question&&guide.answer)graph.push({'@type':'FAQPage','@id':url+'#faq',mainEntity:[{name:guide.question,text:guide.answer},{name:guide.city+'住哪一區比較方便？',text:guide.stay},{name:guide.city+'自由行預算怎麼抓？',text:guide.budget}].map(q=>({'@type':'Question',name:q.name,acceptedAnswer:{'@type':'Answer',text:q.text}}))})
 }
 const crumbs=guide?[['首頁',origin+'/'],['行程攻略',origin+'/guides'],[guide.country+'・'+guide.city,url]]
  :[['首頁',origin+'/'],['目的地',origin+'/destinations'],[destination!.name,url]]
 graph.push({'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))})
 }else if(key==='guides'||key==='destinations'){
 graph.push({'@type':'ItemList',itemListElement:cards.map((g,i)=>{
  const d=key==='destinations'?g.destination:undefined
  return {'@type':'ListItem',position:i+1,url:origin+(d?.url||toUrl(g.slug)),name:d?.title||g.title}
 })})
 }
 const schema={'@context':'https://schema.org','@graph':graph}
 const photos=path[0]==='about'?Object.values(credits).map(r=>[String(r[1]),String(r[2])]):[]
 const intro=['destinations','guides','experiences','saved','search'].includes(key)?pages[key][1]:''
 return {schema,photos,s:prefs,guides:cards,guide,destination,path,intro}
}
