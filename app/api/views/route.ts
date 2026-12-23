import {domain} from '@/lib/site'
import type {Bindings} from '../../../worker/db'
import schema from '../../../migrations/0002_page_views.sql'

const headers={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex'}
const missing=(error:unknown)=>/no such table: (?:main\.)?page_views\b/i.test(String(error))

export async function views(req:Request,env:Bindings){
 const {hostname,origin}=new URL(req.url)
 // A Pages preview may share the production binding. Leave it out of the count.
 if(![domain,'localhost','127.0.0.1','[::1]'].includes(hostname))return new Response(null,{status:404,headers})
 if(req.method==='GET'){
  const total=await env.DB.prepare('SELECT total FROM page_views WHERE id=1').first<number>('total')
   .catch(error=>{if(!missing(error))throw error;return null})
  return Response.json({total:total??0},{headers})
 }
 if(req.method!=='POST')return new Response(null,{status:405,headers:{...headers,Allow:'GET, POST'}})
 if(req.headers.get('origin')!==origin||req.headers.get('x-page-view')!=='1'){
  return new Response(null,{status:403,headers})
 }
 if(/prefetch|prerender/i.test([req.headers.get('sec-purpose'),req.headers.get('purpose')].join(' '))){
  return new Response(null,{status:204,headers})
 }
 // A single write returns its own total, even when several pages open together.
 const increment=()=>env.DB.prepare(
  'INSERT INTO page_views(id,total) VALUES (1,1) ON CONFLICT(id) DO UPDATE SET total=total+1 RETURNING total'
 ).first<number>('total')
 // Git deployments can precede D1 migrations. Only a missing table is safe
 // to retry, because that statement cannot have incremented the count.
 const total=await increment().catch(async error=>{
  if(!missing(error))throw error
  await env.DB.prepare(schema).run()
  return increment()
 })
 return Response.json({total},{headers})
}
