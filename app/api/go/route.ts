import type {Bindings} from "../../../worker/db"
import {library,settings} from "@/lib/store"
import {go,tourRule,bookingSlots,toUrl} from "@/lib/site"
const headers={'Cache-Control':'private,no-store','X-Robots-Tag':'noindex'}
const empty=(status:number)=>new Response(null,{status,headers})

// Resolve both the old paths and the new background reports against the
// same approved catalogue. The client cannot supply a destination or provider.
function resolveBooking(slug:string,k:string,pathname?:string){
 const g=library(true).find(x=>x.slug===slug)
 if(!g)return
 const s=settings()
 const offer=g.options.find(o=>pathname?go(g,o)===pathname:k==='tour-'+o.id)
 const item=offer?tourRule(s,g,offer):bookingSlots(s,g).find(r=>pathname?go(g,r.slot)===pathname:r.slot===k)
 const ad=s.sponsor.guide===g.slug&&(pathname?pathname===go(g,'sponsor'):k==='sponsor')
 const target=ad?s.sponsor.url:item?.url
 if(offer&&!item)return {target:toUrl(slug)+'#experiences',click:null}
 if(!target?.startsWith('https://'))return
 return {target,click:{slug,label:ad?s.sponsor.brand:offer?.name||item!.slot,provider:ad?'Sponsor':item!.network}}
}

async function record(env:Bindings,click:{slug:string,label:string,provider:string}){
 await env.DB.prepare('INSERT INTO clicks(slug,label,provider,time) VALUES(?,?,?,?)')
  .bind(click.slug,click.label,click.provider,new Date().toISOString()).run()
}
const speculative=(req:Request)=>['sec-purpose','purpose','x-purpose'].some(k=>/prefetch|prerender/i.test(req.headers.get(k)||''))

export async function POST(req:Request,env:Bindings){
 if(req.headers.get('origin')!==new URL(req.url).origin)return empty(403)
 if(!req.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')||
    Number(req.headers.get('content-length'))>256)return empty(400)
 if(speculative(req))return empty(204)
 const p=new URLSearchParams(await req.text())
 const booking=resolveBooking(p.get('g')||'',p.get('k')||'')
 if(!booking?.click)return empty(404)
 await record(env,booking.click)
 return empty(204)
}

// Existing bookmarks keep working. New guides link directly to partners.
export async function GET(req:Request,env:Bindings,ctx:ExecutionContext){
 const {pathname,searchParams:p}=new URL(req.url)
 const booking=pathname==='/api/go'
  ?resolveBooking(p.get('g')||'',p.get('k')||'')
  :resolveBooking(pathname.split('/')[2],'',pathname)
 if(!booking)return empty(404)
 if(speculative(req))return empty(204)
 if(req.method==='GET'&&booking.click){
  ctx.waitUntil(record(env,booking.click).catch(()=>console.warn('Could not record outgoing click')))
 }
 return new Response(null,{status:302,headers:{...headers,Location:new URL(booking.target,req.url).href}})
}
