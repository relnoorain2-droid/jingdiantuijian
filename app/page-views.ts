// Each document counts once, including when restored from the back/forward cache.
// Do not make drawing the page, loading images, or following a link wait for D1.
export function trackPageViews(show?:(n:number)=>void){
 let counted=false
 function record(){
  if(counted||(document as Document & {prerendering?:boolean}).prerendering)return
  counted=true
  void readViews('POST',show)
 }
 function visible(event:PageTransitionEvent){
  if(event.persisted)counted=false
  record()
 }
 window.addEventListener('pageshow',visible)
 window.addEventListener('pagehide',record)
 document.addEventListener('prerenderingchange',record)
 if(document.readyState==='complete')record()
 return ()=>{
  window.removeEventListener('pageshow',visible)
  window.removeEventListener('pagehide',record)
  document.removeEventListener('prerenderingchange',record)
 }
}

export async function readViews(method:'GET'|'POST',show?:(n:number)=>void){
 try{
  const response=await fetch('/api/views',{
   method,mode:'same-origin',credentials:'omit',referrerPolicy:'origin',
   cache:'no-store',keepalive:true,priority:'low',
   headers:method==='POST'?{'X-Page-View':'1'}:{}
  })
  if(show&&response.ok){
   const {total}=await response.json() as {total:number}
   if(Number.isSafeInteger(total)&&total>=0)show(total)
  }
 }catch{
  // A failed response may still have committed its increment. Never retry it.
 }
}
