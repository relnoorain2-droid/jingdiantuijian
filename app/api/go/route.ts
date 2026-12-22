import type {Bindings} from "../../../worker/db"
import {library,settings} from "@/lib/store"
import {go,tourRule,bookingSlots,toUrl} from "@/lib/site"
export async function GET(req:Request,env:Bindings,ctx:ExecutionContext){
 const {pathname,searchParams:p}=new URL(req.url)
 const legacy=pathname==='/api/go'
 const slug=legacy?p.get('g'):pathname.split('/')[2]
 const g=library(true).find(x=>x.slug===slug)
 if(!g)return new Response(null,{status:404})
 const s=settings(), k=p.get('k')||''
 // Resolve only products listed for this guide. Keep bookmarked API links working.
 const offer=g.options.find(o=>legacy?k==='tour-'+o.id:go(g,o)===pathname)
 const item=offer?tourRule(s,g,offer):bookingSlots(s,g).find(r=>legacy?r.slot===k:go(g,r.slot)===pathname)
 const ad=s.sponsor.guide===g.slug&&(legacy?k==='sponsor':pathname===go(g,'sponsor'))
 const target=ad?s.sponsor.url:item?.url
 // Old bookmarks for paused products return to the guide without recording a sale click.
 if(offer&&!item)return new Response(null,{status:302,headers:{
  Location:new URL(toUrl(g.slug)+'#experiences',req.url).href,
  'Cache-Control':'private,no-store','X-Robots-Tag':'noindex'
 }})
 if(!target||!target.startsWith('https://'))return new Response(null,{status:404})
 const purpose=[req.headers.get('sec-purpose'),req.headers.get('purpose'),req.headers.get('x-purpose')].join(' ')
 if(/prefetch|prerender/i.test(purpose))return new Response(null,{status:204,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}})
 if(req.method==='GET'){
 // Let the browser reach the provider without waiting for a database write.
 ctx.waitUntil((async()=>{
  try{
   await env.DB.prepare("INSERT INTO clicks(slug,label,provider,time) VALUES(?,?,?,?)")
    .bind(g.slug,ad?s.sponsor.brand:offer?.name||item?.slot||k,ad?'Sponsor':item!.network,new Date().toISOString()).run()
  }catch{console.warn("Could not record outgoing click")}
 })())
 }
 return new Response(null,{status:302,headers:{Location:new URL(target).href,'Cache-Control':'private,no-store','X-Robots-Tag':'noindex'}})
}
