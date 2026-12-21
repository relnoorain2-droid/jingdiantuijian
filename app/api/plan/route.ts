import {brand,canonicalOrigin,toUrl} from '@/lib/site'
import {library} from '@/lib/store'
export async function GET(req:Request){
const g=(await library()).find(i=>i.slug===new URL(req.url).searchParams.get('guide'))
if(!g)return new Response(null,{status:404})
const rows=[['日期','行程','景點與交通','提醒','預算','備註'],...g.days.map((d,i)=>['第 '+(i+1)+' 天',d.name,d.route,d.tip,'','']),...g.links.map(l=>['參考資料',l.label,l.url,'','','']),[brand,g.title,canonicalOrigin+toUrl(g.slug),'','','']]
const text=rows.map(r=>r.map(c=>'"'+c.replace(/^[\s=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
return new Response('\uFEFF'+text,{headers:{'Content-Type':'text/csv;charset=utf-8','Content-Disposition':'attachment; filename="jingdiantuijian-'+g.slug+'.csv"','X-Robots-Tag':'noindex'}})
}
