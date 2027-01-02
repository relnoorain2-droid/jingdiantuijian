'use client'
import {useState,useEffect,useRef,createContext,useContext} from 'react'
import {DestinationArticle} from './destination'
import type {Destination} from '@/lib/destinations'
import {Logo} from './logo'
import {Journey} from './journey'
import {trackPageViews,readViews} from './page-views'
import {Eye} from 'lucide-react'
import {photoAlt} from '@/lib/preview'
import {Bookmark,Search,Menu,X,MapPin,ChevronRight,ChevronLeft,ChevronDown,ArrowRight,Map,Clock,Compass,Check,Printer,Share2,TramFront,BedDouble,Utensils,Wallet,Smartphone,ExternalLink,ArrowUpRight} from 'lucide-react'
import {Guide,GuideCard,Settings,Offer,img,brand,domain,dayCount,cardText,toUrl,bookingSlots,tourRule,slots,encode,normalize,dayAnchor} from '@/lib/site'
import {bookingLink} from './booking'
type Props={guides:GuideCard[],guide?:Guide,destination?:Destination,searchURL:string,s:Settings,path:string[],photos:string[][],intro:string}
const Context=createContext({} as Props & {saved:string[],toggle:(s:string)=>void,notify:(s:string)=>void})
const useSite=()=>useContext(Context)
const regions=['全部','亞洲','歐洲','大洋洲','北美洲','南美洲','非洲','南極洲']
const nav=[['','首頁'],['destinations','目的地'],['guides','行程攻略'],['experiences','在地體驗'],['about','關於本站'],['collaborate','合作邀約']]
const cities=(gs:GuideCard[])=>Array.from(new Set(gs.map(g=>g.city)))
function Save({g,show=false}:{g:GuideCard,show?:boolean}){const {saved,toggle}=useSite(),on=saved.includes(g.slug);return <button type="button" className={'save '+(on?'on ':'')+(show?'labeled':'')} aria-label={(on?'取消收藏':'收藏')+g.city} aria-pressed={on} onClick={()=>toggle(g.slug)}><Bookmark size={19} fill={on?'currentColor':'none'}/>{show&&(on?'已收藏':'收藏')}</button>}
type Index=Record<string,string>
let searchFile:Promise<Index>|undefined
function useGuideSearch(q:string,active:boolean){
 const {searchURL}=useSite()
 const [index,update]=useState<Index>()
 const [failed,fail]=useState(false)
 useEffect(()=>{
  if(!active||index)return
  let keep=true
  fail(false)
  searchFile??=fetch(searchURL).then(res=>{
   if(!res.ok)throw Error('Search index unavailable')
   return res.json()
  })
  searchFile.then(data=>{if(keep)update(data)}).catch(()=>{searchFile=undefined;if(keep)fail(true)})
  return ()=>{keep=false}
 },[active,index,searchURL])
 const term=normalize(q)
 const matches=(g:GuideCard)=>!term||(index?.[g.slug]??cardText(g)).includes(term)
 const pending=active&&!!term&&!index&&!failed
 const matchingPlaces=(guides:GuideCard[])=>guides.flatMap(g=>{
  const d=g.destination
  return term&&d&&(index?.[d.url]??normalize(d.title)).includes(term)?[d]:[]
 })
 return {matches,matchingPlaces,pending}
}
function Header(){
 const {guides,path,saved}=useSite(),[menu,M]=useState(false),[drop,D]=useState(false),[q,Q]=useState(''),[search,S]=useState(false)
 const {matches,matchingPlaces,pending}=useGuideSearch(q,search)
 const places=matchingPlaces(guides)
 const input=useRef<HTMLInputElement>(null),dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){D(false);M(false)}};document.addEventListener('keydown',escape);return()=>document.removeEventListener('keydown',escape)},[])
 useEffect(()=>{if(search){dialog.current?.showModal();input.current?.focus()}else dialog.current?.close()},[search])
 return <header><div className="wrap mast" data-nosnippet=""><Logo/><nav className={menu?'open':''}>{nav.map(([k,t])=>k==='destinations'?<div className="dropdown" key={k} onMouseLeave={()=>D(false)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))D(false)}}><button className={path[0]===k?'active':''} onClick={()=>D(!drop)} aria-expanded={drop}>{t}<ChevronDown size={15}/></button>{drop&&<div className="pop"><a href="/destinations">探索所有目的地</a>{guides.map(g=><a href={g.destination?.url||toUrl(g.slug)} key={g.slug}>{g.city}</a>)}</div>}</div>:<a href={'/'+k} key={k} className={k===(path[0]==='guide'?'guides':path[0]||'')?'active':''}>{t}</a>)}</nav>
 <div className="tools"><button onClick={()=>{S(true);M(false)}} aria-label="搜尋"><Search size={23}/></button><span/><a href="/saved" aria-label="我的收藏"><Bookmark fill={saved.length?'currentColor':'none'} size={22}/>{saved.length>0&&<i>{saved.length}</i>}<b>我的收藏</b></a><button className="mobile" onClick={()=>M(!menu)} aria-label="選單" aria-expanded={menu}>{menu?<X/>:<Menu/>}</button></div></div>
 <dialog ref={dialog} className="search" onClose={()=>S(false)} onClick={e=>{if(e.currentTarget===e.target)S(false)}}><div data-nosnippet=""><div className="line"><h2>想去哪裡？</h2><button onClick={()=>S(false)} aria-label="關閉搜尋"><X/></button></div>
 <form action="/search" className="query"><Search/><input ref={input} placeholder="搜尋城市、景點或行程" value={q} onChange={e=>Q(e.target.value)} name="q"/><button>搜尋</button></form>
 <p>{q?'相關攻略':'按目的地找行程'}</p><div className="result">
 {search&&places.map(d=><a key={d.url} href={d.url}><img loading="lazy" src={img(d.photo,true)} alt=""/><span>{d.title}</span><ChevronRight size={18}/></a>)}
 {search&&guides.filter(matches).map(g=><a key={g.slug} href={toUrl(g.slug)}><img loading="lazy" src={img(g.cover,true)} alt=""/><span>{g.title}</span><ChevronRight size={18}/></a>)}{pending?<p role="status">正在查找行程…</p>:!places.length&&!guides.some(matches)&&<p>找不到這段行程。試試城市名，或搜尋附近的車站。</p>}</div></div></dialog></header>
}
function Hero(){
 const {guides}=useSite(),[idx,set]=useState(0),start=useRef(0)
 const slides=[...new Set(['kyoto','swiss-alps','venice',...guides.map(g=>g.slug)])].flatMap(k=>guides.filter(g=>g.slug===k)).slice(0,3)
 if(!slides.length)return null
 const g=slides[idx],cycle=(n:number)=>set((idx+slides.length+n)%slides.length)
 return <section className="hero" aria-label="焦點行程" onTouchStart={e=>start.current=e.touches[0].clientX} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-start.current;if(Math.abs(dx)>60)cycle(dx>0?-1:1)}}>
 <picture key={g.slug}><source media="(min-width: 681px)" srcSet={'/photos/'+g.cover+'-wide.webp'}/><img className={'backdrop '+g.cover} src={'/photos/'+g.cover+'-phone.webp'} fetchPriority="high" alt={photoAlt(g.cover,g.city+'風景')}/></picture>
 <div className="wrap cover"><div key={'copy'+idx} className="heroCopy" aria-live="polite"><div className="location" data-nosnippet=""><MapPin size={18}/>{g.country}・{g.city}<span/>{dayCount(g)}</div>
 <h1>{g.hero}</h1><p>{g.lead}</p>
 <a className="cta" href={toUrl(g.slug)}>看完整行程 <ArrowRight size={19}/></a></div>
 {slides.length>1&&<div className="switcher" data-nosnippet=""><div className="pages">{slides.map((x,i)=><button key={x.slug} aria-label={'顯示'+x.city} aria-current={idx===i} onClick={()=>set(i)}/>)}</div><div className="arcs"><button onClick={()=>cycle(-1)} aria-label="上一則"><ChevronLeft/></button><button onClick={()=>cycle(1)} aria-label="下一則"><ChevronRight/></button></div></div>}</div></section>
}
function Tabs({list,value,on}:{list:string[],value:string,on:(v:string)=>void}){return <div className="tabs" data-nosnippet="">{list.map(r=><button key={r} aria-pressed={value===r} onClick={()=>on(r)}>{r}</button>)}</div>}
function Section({text,children}:{text:string,children?:React.ReactNode}){return <div className="sectionTitle"><h2>{text}</h2>{children}</div>}
function Cards({items}:{items:GuideCard[]}){return <div className="grid">{items.map(g=><article key={g.slug} className="card"><a href={toUrl(g.slug)}><div className="photo"><img src={img(g.cover,true)} loading="lazy" decoding="async" alt={photoAlt(g.cover,g.city)} className={g.cover}/></div><div className="meta" data-nosnippet=""><span>{g.country}・{g.city}</span><span>{dayCount(g)}</span></div><h3>{g.title}</h3></a><Save g={g}/></article>)}</div>}
function Featured(){
 const {guides}=useSite(),[reg,R]=useState('全部')
 const items=['swiss-alps','fuji','paris','japan-7-days','venice','queenstown','tokyo','kyoto']
 const sorted=[...guides].sort((a,b)=>items.indexOf(a.slug)-items.indexOf(b.slug))
 return <section className="wrap featured"><Section text="精選行程"><Tabs list={regions.filter(r=>r==='全部'||guides.some(g=>g.region===r))} value={reg} on={R}/></Section><Cards items={sorted.filter(g=>reg==='全部'||g.region===reg).slice(0,6)}/><div className="center"><a className="borderBtn" href="/guides"><Map size={18}/>瀏覽所有行程</a></div></section>
}
function Tour({g,o,small=false}:{g:GuideCard,o:Offer,small?:boolean}){
 const {s}=useSite()
 const partner=small&&tourRule(s,g,o)
 const route=o.day?dayAnchor(o.day):'#map'
 const preview=toUrl(g.slug)+'#tour-'+o.id
 return <article id={'tour-'+o.id} className={'tour '+(small?'mini':'preview')}>
  <a className="photo" href={small?route:preview} aria-label={small?o.name+'的路線':o.name+'的行程說明'}>
   <img loading="lazy" decoding="async" src={img(o.photo,true)} alt={photoAlt(o.photo,o.name)}/>
  </a>
  <div>
   <div className="meta" data-nosnippet="">
    <span>{g.city}・{o.kind}</span><span><Clock/>{o.length}</span>
    {small&&<a className="routeDay" href={route}>{o.day?'第 '+o.day+' 天':'路線總覽'}</a>}
   </div>
   <h3>{o.name}</h3><p>{o.detail}</p>
   {partner?<div className="tourLinks" data-nosnippet="">
    <a className="textBtn" {...bookingLink(g.slug,'tour-'+o.id,partner.url)} aria-label={o.cta+'，'+o.name+'，'+o.provider+'，合作連結'}>
     {o.cta}<ExternalLink size={15}/>
    </a>
    <small>{o.provider} · 合作連結</small>
   </div>:small?null:<a className="inRoute" href={preview}>
    {o.day?g.city+'第 '+o.day+' 天的安排':'看'+g.city+'的行程建議'}<ArrowRight size={16}/>
   </a>}
  </div>
 </article>
}
function RailNote(){
 return <aside className="wrap railNote" aria-labelledby="transfer-title">
  <div className="noteCopy">
   <div className="noteLabel">轉車筆記</div>
   <h2 id="transfer-title">從河口湖去京都，午餐留在三島吃</h2>
   <p>巴士和新幹線要分開買票。建議在三島至少留一小時，車子準點就能好好吃頓飯。遇上塞車，先確認車票能不能改搭下一班。</p>
   <a className="textBtn" href="/guide/japan-7-days#day-4">看第四天怎麼轉車 <ArrowRight size={17}/></a>
  </div>
  <div className="railArt">
   <svg viewBox="0 0 440 104" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="261" cy="36" r="19" fill="#c34b2c"/>
    <g stroke="currentColor">
     <path d="M34 86q38-10 53-9 18-8 33-10c18-5 36-21 48-35l13-17 8 2 9-3 7 3 7-1 11 14q24 27 51 35l39 13 46 8"/>
     <path d="m155 45 15-5 1 5 10-12-3 17 14-17 5 10 3-12 14 18-3-13 14 13-2-7 17 5M117 78q27-6 52-24m-12 13-9 9m75-21q9 11 22 14m-30-9 8 12"/>
     <path d="M78 92h323M21 92h40m55 7h133m28 0h49M321 53h62m-28-8h57M59 46h66M33 54h54"/>
    </g>
   </svg>
   <ol aria-label="東京到京都的轉乘順序">{['新宿','河口湖','三島','京都'].map(c=><li key={c}>{c}</li>)}</ol>
  </div>
 </aside>
}
function PlaceLinks(){
 const {guides}=useSite()
 return <section className="wrap placeLinks">
  <h2>自由行目的地指南</h2>
  <div>{guides.map(g=>g.destination&&<a href={g.destination.url} key={g.slug}>{g.destination.name}自由行 <ArrowRight size={15}/></a>)}</div>
 </section>
}
function Home(){
 const {guides}=useSite(),tours=['kyoto','venice','swiss-alps'].flatMap(k=>guides.filter(g=>g.slug===k&&g.options.length))
 const picks=tours.map(g=>({g,o:g.options[0]}))
 return <><Hero/><section className="wrap space"><h2>日本、歐洲與紐西蘭自由行攻略</h2><p>「景點推薦」為台灣與香港自由行旅客整理每日行程、地圖、交通轉乘與住宿建議：從東京經河口湖到京都、搭火車進瑞士山谷、在巴黎與威尼斯慢慢走，或在皇后鎮沿湖散步。每一篇都把景點順序、車站與步行時間排好，讓你選一天就能出發。</p></section><Featured/><PlaceLinks/>{guides.some(g=>g.slug==='japan-7-days')&&<RailNote/>}{!!tours.length&&<section className="tint"><div className="wrap"><Section text="在地體驗"><a className="textBtn" href="/experiences">所有體驗</a></Section><div className="grid">{picks.map(({g,o})=><Tour key={g.slug} g={g} o={o}/>)}</div></div></section>}<div className="wrap letter" data-nosnippet=""><div><h2>新行程來信</h2><p>有新路線時，寄一份行程和沿途的交通筆記給你。</p></div><Contact/></div></>
}
function Contact({partner=false}:{partner?:boolean}){
 const [state,S]=useState(''),[busy,B]=useState(false)
 if(state==='ok')return <p role="status" className="ok"><Check/>{partner?'已收到你的合作邀約，謝謝你。':'已收到訂閱申請，謝謝你。'}</p>
 return <form className={partner?'contact':'signup'} onSubmit={async e=>{e.preventDefault();const fields=Object.fromEntries(new FormData(e.currentTarget));B(true);try{let r=await fetch('/api/mail',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:partner?'Partner':'Subscriber',name:'',note:'',...fields})});S(r.ok?'ok':'error')}catch{S('error')}finally{B(false)}}}>
 <input type="text" name="trap" style={{display:"none"}} hidden aria-hidden="true" tabIndex={-1} autoComplete="off"/>
 {partner&&<label>品牌／聯絡人<input name="name" maxLength={120} required placeholder="品牌名稱與聯絡人"/></label>}<label>{partner?'電子信箱':''}<input name="email" type="email" aria-label="電子信箱" placeholder="你的電子信箱" maxLength={254} required/></label>
 {partner&&<label>合作內容<textarea name="note" rows={6} required maxLength={2500} placeholder="想合作的目的地、方式、預算與預計日期"/></label>}
 <button className="cta" disabled={busy}>{busy?'處理中…':partner?'送出邀約':'訂閱電子報'}</button><label className="agree"><input type="checkbox" required name="consent" value="yes"/><span>{partner?'同意使用以上資料聯絡我，並已閱讀':'同意接收旅行電子報，並已閱讀'}<a href="/privacy">隱私政策</a>。</span></label>
 {state==='error'&&<p role="alert">未能送出，請檢查內容並重試。</p>}</form>
}
function Listing({page}:{page:string}){
 const {guides,saved,intro}=useSite(),tour=page==='experiences',savedOnly=page==='saved'
 const [q,Q]=useState(''),[city,C]=useState(''),[reg,R]=useState('全部'),[kind,K]=useState('全部'),[days,N]=useState('')
 useEffect(()=>{const params=new URLSearchParams(location.search);Q(params.get('q')||'');C(params.get('city')||'')},[])
 const {matches,matchingPlaces,pending}=useGuideSearch(q,!tour&&!!q)
 const places=!tour&&!savedOnly&&!days?matchingPlaces(guides.filter(g=>(!city||g.city===city)&&(reg==='全部'||g.region===reg))):[]
 let items=guides.filter(g=>(!tour||g.slug!=='japan-7-days')&&(!savedOnly||saved.includes(g.slug))&&(tour||matches(g))&&(!city||g.city===city)&&(reg==='全部'||g.region===reg)&&(!days||(days==='4'?g.days.length>=4:g.days.length===+days)))
 let activities=items.flatMap(g=>g.options.filter(o=>(kind==='全部'||o.kind===kind)&&(!q||normalize([g.country,g.city,g.en,g.region,o.provider,o.kind,o.name,o.detail].join(' ')).includes(normalize(q)))).map(o=>({g,o})))
 const title=tour?'在地體驗與門票':savedOnly?'我的收藏':page==='search'?'搜尋行程':'自由行行程攻略'
 return <div className="wrap space"><div className="heading"><h1>{title}</h1><p>{intro}</p></div>
 <div className="filters" data-nosnippet=""><label><Search size={19}/><input placeholder="目的地、景點或關鍵字" aria-label="搜尋攻略" value={q} onChange={e=>Q(e.target.value)}/></label><select aria-label="目的地" value={city} onChange={e=>{C(e.target.value);R('全部')}}><option value="">全部目的地</option>{cities(guides.filter(g=>!tour||g.slug!=='japan-7-days')).map(c=><option key={c}>{c}</option>)}</select>
 {!tour&&<select aria-label="天數" value={days} onChange={e=>N(e.target.value)}><option value="">所有天數</option><option value="1">一日遊</option><option value="2">兩天</option><option value="3">三天</option><option value="4">四天以上</option></select>}<button className="textBtn" onClick={()=>{Q('');C('');N('');K('全部');R('全部');window.history.replaceState(null,'',location.pathname)}}>清除篩選</button></div>
 <div className="sectionTitle" data-nosnippet=""><Tabs list={tour?['全部',...new Set(guides.flatMap(g=>g.options.map(o=>o.kind)))]:regions.filter(r=>r==='全部'||guides.some(g=>g.region===r))} value={tour?kind:reg} on={v=>{if(tour)K(v);else{R(v);C('')}}}/><small>共 {!!places.length&&places.length+' 篇指南・'}{tour?activities.length:items.length} {tour?'項體驗':'篇行程'}</small></div>
 {!!places.length&&<div className="placeResults">{places.map(d=><a key={d.url} href={d.url}>{d.title} <ArrowRight size={16}/></a>)}</div>}
 {pending&&!items.length&&!places.length?<p role="status">正在查找行程…</p>:!(tour?activities.length:items.length)?places.length?null:<div className="empty"><Compass/><h3>{savedOnly&&!saved.length?'按一下書籤，就能把行程留在這裡。':'找不到符合條件的結果'}</h3><a className="borderBtn" href={tour?'/experiences':'/guides'}>瀏覽全部{tour?'體驗':'行程'}</a></div>:tour?<div className="grid">{activities.map(({g,o})=><Tour key={g.slug+o.name} g={g} o={o}/>)}</div>:<Cards items={items}/>}</div>
}
function Destinations(){
 const {guides,intro}=useSite()
 return <div className="wrap space"><div className="heading"><h1>探索目的地</h1><p>{intro}</p></div>
  {[...new Set(guides.map(g=>g.region))].map(r=><section key={r} className="continent">
   <Section text={r}/><div className="grid">{guides.filter(g=>g.region===r).map(g=>{
    const d=g.destination,photo=g.cover
    return <div className="placeTile" key={g.slug}>
     <a href={d?.url||toUrl(g.slug)}>
      <div className="dest photo"><img loading="lazy" decoding="async" src={img(photo,true)} alt={photoAlt(photo,g.city)}/><div><span>{g.country}</span><strong>{g.city}</strong></div></div>
      <h3>{d?.title||g.title}</h3>
     </a>
     {d&&<a className="textBtn" href={toUrl(g.slug)}>{dayCount(g)}行程地圖 <ArrowRight size={15}/></a>}
    </div>
   })}</div>
  </section>)}
 </div>
}
function RouteMap({g}:{g:Guide}){
 const [idx,I]=useState(0),[show,T]=useState(false),d=g.days[idx],x=d.lon,y=d.lat
 return <div id="map" className="mapPanel"><div className="mapRows">{g.days.map((day,i)=><button key={i} aria-pressed={idx===i} onClick={()=>I(i)}><b>第 {i+1} 天</b><span>{day.route.replaceAll('｜',' ・ ')}</span></button>)}</div>
 <div className="mapView">{show?<iframe title="景點地圖" loading="lazy" src={'https://www.openstreetmap.org/export/embed.html?bbox='+[x-.012,y-.008,x+.012,y+.008].join('%2C')+'&layer=mapnik&marker='+y+'%2C'+x}/>:<button onClick={()=>T(true)}><img loading="lazy" src={img(d.photo,true)} alt=""/><span><Map/>看這一天的地圖</span></button>}<div className="line"><a className="textBtn" href={dayAnchor(idx+1)}>閱讀第 {idx+1} 天</a><a className="textBtn" href={'https://www.google.com/maps/search/?api=1&query='+y+','+x} rel="noopener">在 Google 地圖查看 <ExternalLink size={15}/></a></div></div></div>
}
function TripDetails({g}:{g:Guide}){
 const {s}=useSite(),services=bookingSlots(s,g)
 const sections=[
  {Icon:TramFront,label:'交通',copy:g.access,slot:'transfer'},
  {Icon:BedDouble,label:'住宿',copy:g.stay,slot:'hotel'},
  {Icon:Utensils,label:'飲食',copy:g.food,slot:''},
  {Icon:Wallet,label:'預算',copy:g.budget,slot:''},
  {Icon:Smartphone,label:'上網',copy:g.connection,slot:'esim'}
 ]
 const booking=(r:typeof services[number])=><a key={r.id} className="textBtn serviceLink" {...bookingLink(g.slug,r.slot,r.url)}><span>{r.caption||slots[r.slot][1]}<small>（合作連結）</small></span><ExternalLink size={15}/></a>
 const other=services.filter(r=>!sections.some(t=>t.slot===r.slot))
 return <>
 {sections.map(({Icon,label,copy,slot})=>{
  const r=slot&&services.find(r=>r.slot===slot)
  if(slot==='esim'&&!r)return null
  return <div className="fact" key={label}><h3><Icon/>{label}</h3><div>{copy}{r&&booking(r)}</div></div>
 })}
 {other.length>0&&<div className="bookings">{other.map(booking)}</div>}
 </>
}
function shareGuide(g:Guide){
 const oldDay=location.hash.match(/^#d(\d+)$/)
 const section=oldDay?dayAnchor(Number(oldDay[1])+1):location.hash
 const hash=section&&document.getElementById(section.slice(1))?section:''
 return 'https://'+domain+toUrl(g.slug)+hash
}
const readingList:Record<string,string[]>={
 kyoto:['fuji','tokyo'],fuji:['tokyo','kyoto'],tokyo:['fuji','kyoto'],
 'swiss-alps':['venice','paris','queenstown'],paris:['venice','swiss-alps'],
 venice:['paris','swiss-alps'],'etias-europe-2027':['paris','venice-access-fee-2027'],queenstown:['swiss-alps','fuji'],
 'japan-7-days':['tokyo','fuji','kyoto']
}
function Schedule({g}:{g:Guide}){
 return <section className="schedule" id="schedule" aria-labelledby="schedule-title">
  <div className="scheduleHeading">
   <h2 id="schedule-title">{g.city} {g.days.length} 天行程表</h2>
   <Save g={g} show/>
  </div>
  <p>點選一天，回到當天的景點、交通和地圖。</p>
  <ol>{g.days.map((day,i)=><li key={i}>
   <a href={dayAnchor(i+1)}>
    <b>第 {i+1} 天</b>
    <span><strong>{day.name}</strong><span>{day.route.replaceAll('｜',' → ')}</span></span>
    <ArrowUpRight aria-hidden="true" size={19}/>
   </a>
  </li>)}</ol>
  <div className="scheduleLinks" data-nosnippet="">
   <a href="#map"><Map size={17}/>路線地圖</a>
   <a href="#tips">交通與住宿</a>
   {g.options.length>0&&<a href="#experiences">門票與體驗預訂 <ArrowUpRight size={16}/></a>}
  </div>
 </section>
}
function MishimaTransfer(){
 const [bus,setBus]=useState(''),[train,setTrain]=useState('')
 const minutes=(time:string)=>{const [hour,min]=time.split(':').map(Number);return hour*60+min}
 const gap=minutes(train)-minutes(bus)
 const result=!bus||!train?'輸入同一天的兩個時間，就能算出轉車空檔。':
  gap<=0?'巴士到站後沒有轉車時間，請查下一班車。':
  gap<=30?'只有 '+gap+' 分鐘。巴士若晚到半小時，就趕不上這班車。':
  '原本有 '+gap+' 分鐘。巴士若晚到半小時，還剩 '+(gap-30)+' 分鐘取行李、找月台。'
 return <div className="transfer" id="mishima">
  <h3>三島轉車，來得及吃午餐嗎？</h3>
  <p>時刻表上有三島站北口與南口兩行，請用自己下車的站口來算。兩段車程都填日本當地時間。</p>
  <div className="transferTimes" data-nosnippet="">
   <label>巴士預計到站<input type="time" value={bus} onChange={e=>setBus(e.target.value)}/></label>
   <label>新幹線開車<input type="time" value={train} onChange={e=>setTrain(e.target.value)}/></label>
  </div>
  <div className="transferReply" data-nosnippet=""><output aria-live="polite">{result}</output></div>
  <details className="stationHelp">
   <summary>三島轉車提醒與問路日語</summary>
   <p>巴士和新幹線要分開買票。記下河口湖的上車站牌、三島站下車的出口，再核對車次、座位和大件行李規定。若巴士晚到，先確認能否改票，再查下一班往京都的車和旅館最晚入住時間。</p>
   <h4>在車站可以直接把日文給站務人員看</h4>
   <dl>
    <dt>這班巴士會停三島站北口嗎？</dt><dd lang="ja">このバスは三島駅北口に停まりますか。</dd>
    <dt>請問新幹線的驗票口在哪裡？</dt><dd lang="ja">新幹線の改札はどこですか。</dd>
    <dt>這班車不用換車就能到京都嗎？</dt><dd lang="ja">この列車で京都まで乗り換えなしで行けますか。</dd>
    <dt>這張票可以改搭下一班嗎？</dt><dd lang="ja">この切符で次の列車に変更できますか。</dd>
   </dl>
  </details>
 </div>
}
// Each activity has one home in a guide. The opening choice answers a timing
// question, and a few activities fit better next to the walk that leads there.
const routeChoices:Record<string,{first:string,lead:string,onRoute:string[]}>={
 kyoto:{first:'hozugawa-boat',lead:'想坐船進嵐山，第二天就得先去龜岡。保津川遊船從那裡出發，下船後再慢慢走到渡月橋。',onRoute:['gion-tea','arashiyama-walk','fushimi-walk']},
 'swiss-alps':{first:'first-cable-car',lead:'打算去費爾斯特走懸崖步道，查票時先選手上的交通通票，再看來回纜車還要付多少。',onRoute:['lucerne-yacht']},
 fuji:{first:'kawaguchiko-bus',lead:'在新宿搭高速巴士，先把回程時間也查好。隔天想上忠靈塔拍五重塔，別訂太早回東京的車。',onRoute:['kawaguchi-cruise','kawaguchiko-return']},
 paris:{first:'orsay',lead:'第二天的散步從奧賽美術館開始。先選好入館時間，再決定午餐要留在館內，還是往藝術橋走。',onRoute:['louvre','seine-cruise']},
 tokyo:{first:'tokyo-skytree',lead:'想換個角度俯瞰東京？晴空塔有 350 公尺的天望甲板，也有加上 450 公尺天望迴廊的票種。',onRoute:['asakusa-ueno']},
 'etias-europe-2027':{first:'seine-cruise',lead:'許可還沒開放，巴黎行程不用等。先把塞納河遊船的時間定下來，再決定奧賽美術館留哪一個半天。',onRoute:['orsay']},
 'venice-access-fee-2027':{first:'venice-walk',lead:'日期對好之後，剩下的就是把街區走順。第一次來威尼斯，跟著導覽從里亞托橋走到聖馬可，傍晚再自己繞小運河。',onRoute:['venice-gondola']},
 venice:{first:'doges-palace',lead:'想從嘆息橋裡面往外看，得先進總督宮。把入場時間記下來，再倒推幾點從里亞托橋出發。',onRoute:['venice-gondola']},
 queenstown:{first:'shotover',lead:'想在湖邊散步之外加一趟沙特歐瓦河快艇，記得把來回接駁也算進去。先核對集合地點與乘客限制。',onRoute:['earnslaw','arrowtown-wanaka']},
 'japan-7-days':{first:'kawaguchiko-bus',lead:'第三天從新宿出發。先查抵達河口湖的時間，扣掉寄放行李和轉車的空檔，再決定能不能趕到大石公園看日落。',onRoute:['tokyo-skytree','gion-tea','arashiyama-walk']}
}
function RouteChoice({g,o,lead}:{g:Guide,o:Offer,lead?:string}){
 const {s}=useSite()
 const partner=tourRule(s,g,o)
 return <article id={'tour-'+o.id} className={'routeChoice'+(lead?' openingChoice':'')} aria-label={o.name}>
  <p>{lead||o.detail}{' '}
   {partner&&<><a {...bookingLink(g.slug,'tour-'+o.id,partner.url)} aria-label={o.name+'，'+o.cta+'，'+o.provider+'，合作連結'}>
    {o.cta}<ExternalLink size={14}/>
   </a>{' '}
   <span className="sourceTag" data-nosnippet="">{o.provider} · 合作連結</span></>}
  </p>
 </article>
}
function Article({g}:{g:Guide}){
 const {s,guides,notify}=useSite(),bookings=bookingSlots(s,g),ad=s.sponsor.guide===g.slug&&s.sponsor.url?s.sponsor:null
 const place=guides.find(card=>card.slug===g.slug)?.destination
 const choice=routeChoices[g.slug]
 const first=g.options.find(o=>o.id===choice?.first)
 const onRoute=g.options.filter(o=>o!==first&&o.day>0&&o.day<=g.days.length&&choice?.onRoute.includes(o.id))
 const otherOptions=g.options.filter(o=>o!==first&&!onRoute.includes(o)).sort((a,b)=>(a.day||Infinity)-(b.day||Infinity))
 const next=readingList[g.slug]||[]
 const related=next.flatMap(slug=>guides.filter(x=>x.slug===slug))
 return <><article className="story"><div className="wrap"><div className="printName" data-nosnippet=""><Logo/><span>{domain+toUrl(g.slug)}</span></div><div className="crumb" data-nosnippet=""><a href="/">首頁</a> / <a href="/guides">行程攻略</a> / <span>{g.country}・{g.city}</span></div>
 <h1>{g.title}</h1><div className="storyBar" data-nosnippet=""><span>{brand}　·　更新於 {g.date.replaceAll('-','.')}　·　{dayCount(g)}</span><div><Save g={g} show/><button onClick={()=>window.print()}><Printer/>列印行程</button><button onClick={async()=>{const url=shareGuide(g);try{await navigator.clipboard.writeText(url);notify('已複製行程連結')}catch{window.prompt('複製行程連結',url)}}}><Share2/>分享</button></div></div>
 <img className={'wide '+g.cover} src={img(g.cover)} srcSet={img(g.cover,true)+' 600w, '+img(g.cover)+' 1600w'} sizes="90vw" fetchPriority="high" alt={photoAlt(g.cover,g.city)}/></div>
 <div className="reading">
 {ad&&<div className="notice">本篇包含與 {ad.brand} 的贊助合作。<a {...bookingLink(g.slug,'sponsor',ad.url)}>{ad.copy}</a></div>}
 <p className="intro">{g.intro}</p>
 <div className="anchorbar" data-nosnippet=""><a href="#map">路線總覽</a><a href="#day-1">每日行程</a>{g.options.length>0&&<a href="#experiences">門票與體驗預訂</a>}<a href="#tips">住宿與交通</a><a href="#sources">實用連結</a><a href="#schedule">行程表</a></div>
 {(bookings.length>0||g.options.some(o=>tourRule(s,g,o)))&&<div className="linkNotice" data-nosnippet="">透過下方標有「合作連結」的網址預訂，本站可能獲得佣金。<a href="/disclosure">合作聲明</a></div>}
 {first&&<RouteChoice g={g} o={first} lead={choice.lead}/>}
 <h2><Map/>路線總覽</h2><RouteMap g={g}/>
 {g.days.map((d,i)=><section key={i} className="day" id={'day-'+(i+1)}><div className="label" id={'d'+i}>第 {i+1} 天</div><h2>{d.name}</h2><img loading="lazy" decoding="async" className="wide" src={img(d.photo)} srcSet={img(d.photo,true)+' 600w, '+img(d.photo)+' 1600w'} sizes="(max-width: 680px) 89vw, 790px" alt={photoAlt(d.photo,d.name)}/>
  <div className="stops">{d.route.split('｜').map((v,k)=><a key={k} href={'https://www.google.com/maps/search/?api=1&query='+encode(d.mapQueries[k])} rel="noopener"><MapPin size={16}/>{v}</a>)}</div>
 {d.body.split('\n').map((p,n)=><p key={n}>{p}</p>)}{d.tip&&<aside><b>{d.tipTitle}</b>{d.tip}</aside>}
 {onRoute.filter(o=>o.day===i+1).map(o=><RouteChoice key={o.id} g={g} o={o}/>)}
 {g.slug==='japan-7-days'&&i===3&&<MishimaTransfer/>}
 </section>)}
 <section id="tips"><h2>交通、住宿與花費</h2>
 <TripDetails g={g}/>
 {place&&<p className="backToPlace"><a href={place.url}>{place.title} <ArrowRight size={16}/></a></p>}
 </section>
 {g.options.length>0&&<section id="experiences"><h2>{g.optionsTitle}</h2><p className="sub">{g.optionsNote}</p>{first&&<div className="jumpChoices" data-nosnippet=""><span>回看沿途提過的安排</span>{[first,...onRoute].map(o=><a key={o.id} href={'#tour-'+o.id}>{o.name}</a>)}</div>}{otherOptions.map(o=><Tour key={o.id} g={g} o={o} small/>)}</section>}
 <section id="reader-question"><h2>常見問題</h2><h3>{g.question}</h3><p>{g.answer}</p><h3>{g.city}住哪一區比較方便？</h3><p>{g.stay}</p><h3>{g.city}自由行預算怎麼抓？</h3><p>{g.budget}</p></section>
 {g.country==='日本'&&g.slug!=='japan-7-days'&&guides.some(x=>x.slug==='japan-7-days')&&<a className="tripNext" href="/guide/japan-7-days"><img src={img('kawaguchi-lake1',true)} alt={photoAlt('kawaguchi-lake1','遠方的富士山')} loading="lazy"/><div><small>延伸閱讀</small><h3>日本自由行七天六夜，東京、河口湖和京都怎麼串在一起？</h3></div></a>}
 <section id="sources"><h2>{g.sourceTitle}</h2><p>{g.sourceNote}</p><div className="sources">{g.links.map((a,i)=><a key={i} className="textBtn" href={a.url} rel="noopener">{a.label}<ExternalLink size={15}/></a>)}</div></section>
 <Schedule g={g}/></div></article>
 {!!related.length&&<section className={'wrap space'+(related.length===2?' readingPair':'')}><Section text={g.slug==='japan-7-days'?'分段看東京、河口湖和京都':'延伸行程'}/><Cards items={related}/></section>}</>
}
function Extra({page}:{page:string}){
 const {photos}=useSite()
 if(page==='collaborate')return <div className="wrap space partner"><div>
  <h1>旅遊品牌合作邀約</h1>
  <p>如果你經營旅宿、帶人走讀街區，或負責推廣一座城市，歡迎把合作想法寄給「{brand}」。</p>
  <img className="wide" loading="lazy" src={img('kyoto0',true)} alt={photoAlt('kyoto0','黃昏的京都')}/>
  <h3>想介紹哪一段旅程？</h3>
  <p>一條從車站就能出發的步道、一間適合早班車旅客的旅店，或一趟有人帶路才能參加的導覽，都可以寫進提案。請附上地點、活動網址、預計日期與預算。</p>
  <p>可洽談目的地專題、行程贊助或體驗邀約。付費合作與招待內容會在文中標示。<a className="textBtn" href="/disclosure">閱讀合作聲明</a></p>
 </div><Contact partner/></div>
 return <article className="reading space">{page==='about'?<>
  <h1>關於「{brand}」</h1>
  <p className="intro">排完一整張「想去的地方」，往往還有個問題。這些地方，一天真的走得完嗎？</p>
  <p>例如從東京玩到京都，中途在河口湖住一晚，地圖上看來很順。可是巴士要開到三島，還得換月台、取票、找午餐。於是<a href="/guide/japan-7-days#day-4">第四天的行程</a>只寫了三個車站，沒再塞進一座寺院。</p>
  <img className="wide" src={img('kawaguchi-lake1')} alt={photoAlt('kawaguchi-lake1','街道盡頭的富士山')}/>
  <h2>一份能自己改的行程</h2>
  <p>「{brand}」整理給台灣與香港讀者的自由行路線。每天列出沿途停靠的地方、移動方式和需要預約的活動。從行程表點進想看的那一天，就能查沿途的景點和地圖。喜歡的路線可以收藏在這個瀏覽器，下次再接著看。</p>
  <h2>資料從哪裡來？</h2>
  <p>行程根據觀光局、交通業者、景點和訂票平台的公開資料整理，並非親身遊記。文中時間是規劃建議，實際班次、票價和休館日請以文末的官方公告為準。</p>
  <p>發現車站改名、路線停駛或連結失效，請在<a href="/collaborate">聯絡表單</a>貼上文章網址和需要修正的段落。</p>
  <h2>影像出處</h2>
  <p>感謝攝影師在 <a href="https://unsplash.com/license">Unsplash</a> 分享作品。部分照片呈現當地風景，實際體驗內容請參閱各活動說明。</p>
  <details className="creditList"><summary>攝影師與作品連結（{photos.length} 張）</summary><div className="sources" data-nosnippet="">{photos.map(([url,a],i)=><a key={url+i} href={url} rel="noopener">{a}</a>)}</div></details>
 </>:page==='privacy'?<>
  <h1>隱私政策</h1>
  <h2>收藏與聯絡資料</h2>
  <p>行程收藏只儲存在目前的瀏覽器，隨時可以取消。訂閱電子報時，本站會儲存你的電子信箱，用來寄送旅行消息。</p>
  <p>聯絡表單中的姓名、信箱和訊息只用於回覆及跟進。啟用郵件通知時，郵件服務商會代為轉交訊息。資料保留至聯絡或訂閱用途結束，或收到刪除要求為止。</p>
  <h2>全站瀏覽次數</h2>
  <p>首頁下方的數字是全站累計的瀏覽次數。每開啟或重新整理一頁，就計算一次。計數器只儲存總數，不使用 Cookie，也不記錄個人的瀏覽歷程。</p>
  <h2>外部平台</h2>
  <p>本站會記錄你點選的行程、體驗、連結來源和時間，作為編輯參考。點選合作連結後，GetYourGuide、Travelpayouts 及相關預訂平台可能透過 Cookie 或連結中的識別碼，確認訂單來自哪個網站。外部地圖及訂票服務各有自己的隱私政策。</p>
  <h2>查詢、更正及取消訂閱</h2>
  <p>請透過<a href="/collaborate">聯絡表單</a>提出要求，填寫相同的電子信箱，在內容註明「取消訂閱」或「刪除資料」。</p>
 </>:<>
  <h1>聯盟行銷與贊助聲明</h1>
  <p>本站與 GetYourGuide 直接合作，也透過 Travelpayouts 與 Klook、Airalo 合作。透過標有「合作連結」的網址預訂行程、住宿或購買上網方案，若訂單符合平台條件，「{brand}」可能獲得佣金。</p>
  <h2>編輯與贊助</h2>
  <p>贊助內容及獲邀體驗會在文章中標示。你可以比較不同選項，向營運單位查詢，或自行安排行程。</p>
  <h2>預訂與退款</h2>
  <p>本站不代收款項。訂單、取消或退款請直接聯絡原預訂平台。</p>
  <a href="/collaborate" className="textBtn">洽談合作</a>
 </>}</article>
}
function ViewCount({home}:{home:boolean}){
 const {notify}=useSite()
 const [total,setTotal]=useState<number>()
 function show(n:number){setTotal(previous=>Math.max(previous??0,n))}
 useEffect(()=>trackPageViews(home?show:undefined),[home])
 if(!home)return null
 return <button className="viewCount" type="button" disabled={total===undefined}
  title="更新全站瀏覽次數" onClick={()=>{void readViews('GET',show);notify('每開啟或重新整理一頁，計一次。')}}>
  <Eye size={15} aria-hidden="true"/>全站瀏覽次數 <b>{total?.toLocaleString('zh-TW')}</b>
 </button>
}
export default function Public(props:Props){
 const [saved,A]=useState<string[]>([]),[toast,T]=useState(''),{guides,path}=props,page=path[0]||''
 useEffect(()=>{try{const list=JSON.parse(localStorage.getItem(domain+':saved')||'[]');if(Array.isArray(list))A(list.filter(k=>guides.some(g=>g.slug===k)))}catch{}},[guides])
 useEffect(()=>{if(toast){const id=setTimeout(()=>T(''),2000);return()=>clearTimeout(id)}},[toast])
 function toggle(k:string){const has=saved.includes(k),a=has?saved.filter(x=>x!==k):[...saved,k];A(a);try{localStorage.setItem(domain+':saved',JSON.stringify(a));T(has?'已取消收藏':'已加入我的收藏')}catch{T('目前僅能暫存於此頁面')}}
 const destination=props.destination
 const itinerary=destination&&guides.find(g=>g.slug===destination.guide)
 return <Context.Provider value={{...props,saved,toggle,notify:T}}><Header/><main>{destination&&itinerary?<DestinationArticle d={destination} g={itinerary}/>:props.guide?<Article g={props.guide}/>:page==='destinations'?<Destinations/>:['guides','experiences','saved','search'].includes(page)?<Listing page={page}/>:page?<Extra page={page}/>:<Home/>}</main>
 <footer><div className="wrap" data-nosnippet=""><Logo/><div>{[['about','關於本站'],['collaborate','合作邀約'],['disclosure','合作聲明'],['privacy','隱私政策']].map(([k,t])=><a key={k} href={'/'+k}>{t}</a>)}</div>
  <small className="footerMeta">© {new Date().getFullYear()} {brand}<ViewCount home={!page}/></small>
 </div></footer>{toast&&<div role="status" className="toast">{toast}</div>}<Journey guides={guides}/></Context.Provider>
}
