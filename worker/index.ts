import {GET as go,POST as click} from '../app/api/go/route'
import {GET as plan} from '../app/api/plan/route'
import {POST as mail} from '../app/api/mail/route'
import {views} from '../app/api/views/route'
import {canonicalOrigin, domain} from '../lib/site'

import type {Bindings} from './db'

export default {
 async fetch(req:Request, env:Bindings, ctx:ExecutionContext):Promise<Response> {
  const {pathname,search,hostname,protocol}=new URL(req.url)
  if(hostname==='www.'+domain||(hostname===domain&&protocol==='http:')){
   return Response.redirect(canonicalOrigin+pathname+search,308)
  }
  const booking=pathname.startsWith('/book/')
  const itinerary=pathname==='/api/plan'||pathname.startsWith('/itineraries/')
  if(!booking&&!itinerary&&!pathname.startsWith('/api/'))return env.ASSETS.fetch(req)
  const empty=(status:number)=>new Response(null,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}})
  try{
   if(pathname==='/api/views')return await views(req,env)
   if(pathname==='/api/click')return req.method==='POST'?await click(req,env):empty(405)
   // Verify form storage without accessing individual messages or sending mail.
   if(pathname==='/api/mail'&&req.method==='HEAD'){
    await env.DB.prepare('SELECT kind, email, name, note, time, status FROM mail LIMIT 0').all()
    return empty(204)
   }
   if(pathname==='/api/mail')return req.method==='POST'?await mail(req,env):empty(405)
   if(!booking&&!itinerary&&pathname!=='/api/go')return empty(404)
   if(!['GET','HEAD'].includes(req.method))return empty(405)
   if(itinerary)return plan(req)
   if(booking||pathname==='/api/go')return await go(req,env,ctx)
   return empty(404)
  }catch{
   return empty(503)
  }
 }
} satisfies ExportedHandler<Bindings>
