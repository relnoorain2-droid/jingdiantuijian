import {env} from 'cloudflare:workers'
import {brand} from '@/lib/site'
import {db} from '../../../worker/db'
import {z} from 'zod'

const entry=z.object({
 kind:z.enum(['Partner','Subscriber']),
 email:z.string().trim().email().max(254).toLowerCase(),
 name:z.string().trim().max(120),note:z.string().trim().max(2500),
 consent:z.literal('yes'),trap:z.literal('').optional()
})
// Only a publisher-supplied destination can receive a notification.
async function notify(m:z.infer<typeof entry>){
 const {RESEND_API_KEY,CONTACT_FROM,CONTACT_TO}=env as unknown as Record<string,string>
 if(m.kind!=='Partner'||!RESEND_API_KEY||!CONTACT_TO||!CONTACT_FROM)return
 try{
 const result=await fetch('https://api.resend.com/emails',{method:'POST',headers:{
  'Content-Type':'application/json',Authorization:'Bearer '+RESEND_API_KEY
 },signal:AbortSignal.timeout(5000),body:JSON.stringify({
  from:CONTACT_FROM,to:[CONTACT_TO],reply_to:m.email,subject:brand+' · 合作邀約',
  text:[m.name,m.email,'',m.note].join('\n')
 })})
 if(!result.ok)console.warn('Contact notification failed. Message stored.',result.status)
 }catch{console.warn('Contact notification unavailable. Message stored.')}
}
export async function POST(req:Request){
 const bad=()=>new Response(null,{status:400})
 if(req.headers.get('origin')!==new URL(req.url).origin||!req.headers.get('content-type')?.includes('application/json')||Number(req.headers.get('content-length'))>18000)return bad()
 const parsed=entry.safeParse(await req.json().catch(()=>null))
 if(!parsed.success)return bad()
 const m=parsed.data,now=new Date().toISOString()
 if(m.kind==='Partner'&&(!m.name||!m.note))return bad()
 const result=await db().prepare("INSERT INTO mail(kind,name,email,note,time,status) SELECT ?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM mail WHERE email=? AND kind=? AND (kind='Subscriber' OR time>?))").bind(m.kind,m.name,m.email,m.note,now,'New',m.email,m.kind,new Date(Date.now()-60000).toISOString()).run()
 if(result.meta.changes>0)await notify(m)
 return Response.json({ok:true},{headers:{'Cache-Control':'no-store'}})
}
