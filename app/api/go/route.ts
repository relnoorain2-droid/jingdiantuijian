import type {Bindings} from "../../../worker/db"
import {library,settings,original} from "@/lib/store"
import {tourRule,bookingSlots} from "@/lib/site"
export async function GET(req:Request,env:Bindings,ctx:ExecutionContext){
 const p=new URL(req.url).searchParams
 const g=(await library()).find(x=>x.slug===p.get('g'))
 if(!g)return new Response(null,{status:404})
 const s=await settings(), k=p.get('k')||''
 const offer=g.options.find(o=>k==='tour-'+o.id)
 const item=offer?tourRule(s,g,offer):bookingSlots(s,g).find(r=>r.slot===k)
 const ad=k==='sponsor'&&s.sponsor.guide===g.slug
 const target=ad?s.sponsor.url:item?.url||(offer&&original(offer))
 if(!target||!target.startsWith('https://'))return new Response(null,{status:404})
 const purpose=[req.headers.get('sec-purpose'),req.headers.get('purpose'),req.headers.get('x-purpose')].join(' ')
 if(/prefetch|prerender/i.test(purpose))return new Response(null,{status:204,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}})
 if(req.method==='GET'){
 // Let the browser reach the provider without waiting for a database write.
 ctx.waitUntil((async()=>{
  try{
   await env.DB.prepare("INSERT INTO clicks(slug,label,provider,time) VALUES(?,?,?,?)")
    .bind(g.slug,ad?s.sponsor.brand:offer?.name||k,ad?'Sponsor':item?.network||'Direct (untracked)',new Date().toISOString()).run()
  }catch{console.warn("Could not record outgoing click")}
 })())
 }
 return new Response(null,{status:302,headers:{Location:new URL(target).href,'Cache-Control':'private,no-store','X-Robots-Tag':'noindex'}})
}
