type Trip={title:string,detail:string}
const hosts:Record<string,string>={
 'klook.tpx.lt':'Klook','airalo.tpx.lt':'Airalo','www.getyourguide.com':'GetYourGuide'
}

// Observe native navigation. Don't intercept it, and don't start a second request.
export function watchNavigation(show:(trip:Trip|null)=>void,cities:Record<string,string>){
 let start:number|undefined,expiry:number|undefined
 function reset(){
  window.clearTimeout(start)
  window.clearTimeout(expiry)
  show(null)
 }
 function schedule(trip:Trip){
  reset()
  start=window.setTimeout(()=>{
   show(trip)
   // Also release the page after a browser cancellation or a stalled connection.
   expiry=window.setTimeout(reset,10000)
  },350)
 }
 function follow(event:MouseEvent){
  if(event.defaultPrevented||event.button!==0||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return
  const link=event.target instanceof Element&&event.target.closest<HTMLAnchorElement>('a[href]')
  if(!link||link.hasAttribute('download')||(link.target&&link.target!=='_self')||!/^https?:$/.test(link.protocol))return
  if(link.origin===location.origin){
   if(link.pathname===location.pathname&&link.search===location.search)return
   const city=cities[link.pathname]
   schedule(city?{title:'下一站，'+city,detail:'正在開啟旅行攻略'}:{title:'正在開啟下一頁',detail:''})
  }else if(link.hasAttribute('data-booking')){
   const name=hosts[link.hostname]||link.hostname
   const card=link.closest('article[id^="tour-"]')
   schedule({title:'正在前往 '+name,detail:card?.getAttribute('aria-label')||card?.querySelector('h3')?.textContent||''})
  }else{
   const map=link.hostname==='www.google.com'&&link.pathname.startsWith('/maps/')
   schedule({title:map?'正在開啟 Google 地圖':'正在開啟外部網站',detail:link.textContent?.trim()||''})
  }
 }
 function search(event:SubmitEvent){
  if(!event.defaultPrevented&&event.target instanceof HTMLFormElement&&event.target.matches('form.query')){
   schedule({title:'正在搜尋行程',detail:''})
  }
 }
 function escape(event:KeyboardEvent){if(event.key==='Escape')reset()}
 document.addEventListener('click',follow)
 document.addEventListener('submit',search)
 document.addEventListener('keydown',escape)
 const ends=['pageshow','pagehide','popstate','hashchange']
 for(const type of ends)window.addEventListener(type,reset)
 return ()=>{
  reset()
  document.removeEventListener('click',follow)
  document.removeEventListener('submit',search)
  document.removeEventListener('keydown',escape)
  for(const type of ends)window.removeEventListener(type,reset)
 }
}
