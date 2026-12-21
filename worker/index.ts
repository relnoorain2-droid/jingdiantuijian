import {GET as go} from '../app/api/go/route'
import {GET as plan} from '../app/api/plan/route'
import {POST as mail} from '../app/api/mail/route'
import {canonicalOrigin, domain} from '../lib/site'

interface Bindings { DB:D1Database, ASSETS:Fetcher }

export default {
 async fetch(req:Request, env:Bindings):Promise<Response> {
  const {pathname,search,hostname,protocol}=new URL(req.url)
  if(hostname==='www.'+domain||(hostname===domain&&protocol==='http:')){
   return Response.redirect(canonicalOrigin+pathname+search,308)
  }
  if(!pathname.startsWith('/api/'))return env.ASSETS.fetch(req)
  const fail=(status:number)=>new Response(null,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}})
  try{
   if(pathname==='/api/mail')return req.method==='POST'?await mail(req):fail(405)
   if(pathname!=='/api/plan'&&pathname!=='/api/go')return fail(404)
   if(!['GET','HEAD'].includes(req.method))return fail(405)
   if(pathname==='/api/plan')return plan(req)
   if(pathname==='/api/go')return go(req)
   return fail(404)
  }catch{
   return fail(503)
  }
 }
} satisfies ExportedHandler<Bindings>
