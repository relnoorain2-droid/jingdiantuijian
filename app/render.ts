import {base,library,settings} from '@/lib/store'
import {brand,domain,shareCard,paths,toUrl,img,slots,Guide} from '@/lib/site'
import credits from '@/lib/credits.json'
const pages:Record<string,[string,string]>={
 '':['日本、歐洲與紐西蘭自由行攻略','在京都留四天，或從東京經河口湖去京都？按城市與天數找自由行路線，查交通、地圖和門票，也能下載逐日行程表。'],
 destinations:['探索旅行目的地','從京都巷弄、富士山湖岸到瑞士山城與紐西蘭南島，按地區找景點、交通方式和適合的停留天數。'],
 experiences:['在地體驗、導覽與門票','按城市和活動種類比較茶道、美食散步、遊船、登山鐵路與博物館門票，查看行程長度、預約重點與出發地。'],
 guides:['自由行行程攻略與旅遊地圖','從兩天一夜到七天六夜，依地點、天數和旅行主題挑選行程，參考逐日地圖、住宿區域與交通規劃。'],
 saved:['我的收藏','檢視在這台裝置上收藏的行程。'],
 about:['關於本站','了解「景點推薦」的資料來源、編輯方法、勘誤方式與旅行攝影出處。'],
 collaborate:['合作邀約','提供目的地專題、旅宿、交通或在地體驗的合作提案，與「景點推薦」聯絡。'],
 privacy:['隱私政策','了解本站如何處理收藏、網站點擊、訂閱資料及合作訊息，以及如何提出刪除要求。'],
 disclosure:['合作聲明','了解「景點推薦」的聯盟連結、商業贊助標示、編輯方針與預訂服務責任。'],
 search:['搜尋行程','按城市、地區及體驗查找自由行攻略。']
}
const matchGuide=(path:string[],gs:Guide[])=>path.length===2&&path[0]==='guide'?gs.find(g=>g.slug===path[1]):undefined
export async function meta(path:string[]){
 const g=matchGuide(path,library()),key=path.join('/'),origin=await base()
 const info=Object.hasOwn(pages,key)?pages[key]:null
 const title=(g?.title||info?.[0]||'找不到頁面')+'｜'+brand
 const canonical=origin+'/'+key,description=g?.summary||info?.[1]||''
 const image={url:origin+shareCard(g?.slug),width:1200,height:630,alt:g?.title||brand+'｜自由行路線與景點地圖'}
 return {title,description,alternates:{canonical},openGraph:{title,description,siteName:brand,locale:'zh_TW',alternateLocale:['zh_HK'],type:g?'article':'website',url:canonical,images:[image]},twitter:{card:'summary_large_image',title,description,images:[image.url]},robots:{index:!!g||paths.includes(key),follow:true,'max-image-preview':'large'}}
}
export async function sitePage(path:string[]){
 const guides=library(),prefs=settings(),origin=await base()
 const guide=matchGuide(path,guides),key=path.join('/'),url=origin+'/'+key
 if(!guide&&!Object.hasOwn(pages,key))throw new Error('Unknown page '+key)
 // Only expose the labels and identifiers the current page needs.
 const visible=guide?[guide]:key===''||key==='experiences'?guides:[]
 prefs.rules=prefs.rules.filter(r=>r.enabled&&visible.some(g=>
  ((!!guide&&Object.hasOwn(slots,r.slot))||g.options.some(o=>o.id===r.slot))&&
  ["*",g.slug,"country:"+g.country,"city:"+g.city].includes(r.scope)
 )).map(({id,slot,scope,caption})=>({id,slot,scope,caption,enabled:true,network:'',url:''}))
 if(!guide||prefs.sponsor.guide!==guide.slug)prefs.sponsor={guide:"",url:"",brand:"",copy:"",until:""}
 else if(prefs.sponsor.url)prefs.sponsor.url="active"
 const publisher={'@type':'Organization','@id':origin+'/#publisher',name:brand,url:origin+'/',logo:{'@type':'ImageObject',url:origin+'/brand/icon-512.png',width:512,height:512}}
 const site={'@type':'WebSite','@id':origin+'/#website',name:brand,alternateName:domain,url:origin+'/',inLanguage:'zh-Hant',publisher:{'@id':publisher['@id']}}
 const doc=guide?{'@type':'BlogPosting',headline:guide.title,image:[...new Set([guide.cover,...guide.days.map(d=>d.photo)])].map(id=>origin+img(id)),description:guide.summary,inLanguage:'zh-Hant',dateModified:guide.date,author:{'@id':publisher['@id']},publisher:{'@id':publisher['@id']},mainEntityOfPage:url,url,isPartOf:{'@id':site['@id']}}:
 {'@type':['destinations','guides','experiences'].includes(key)?'CollectionPage':key==='about'?'AboutPage':key==='collaborate'?'ContactPage':'WebPage',name:pages[key][0],description:pages[key][1],url,isPartOf:{'@id':site['@id']},inLanguage:'zh-Hant'}
 const graph:object[]=[site,publisher,doc]
 if(guide){
 const crumbs=[['首頁',origin+'/'],['行程攻略',origin+'/guides'],[guide.country+'・'+guide.city,url]]
 graph.push({'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))})
 }else if(key==='guides'||key==='destinations'){
 graph.push({'@type':'ItemList',itemListElement:guides.map((g,i)=>({'@type':'ListItem',position:i+1,url:origin+toUrl(g.slug),name:key==='guides'?g.title:g.city}))})
 }
 const schema={'@context':'https://schema.org','@graph':graph}
 const photos=path[0]==='about'?Object.values(credits).map(r=>[String(r[1]),String(r[2])]):[]
 return {schema,photos,s:prefs,guides,path}
}
