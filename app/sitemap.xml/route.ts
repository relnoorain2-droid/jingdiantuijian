import {library,base} from '@/lib/store'
import {paths,toUrl,img} from '@/lib/site'
import {primaryPhoto,previewFiles} from '@/lib/preview'
import {destinations,destinationPath} from '@/lib/destinations'
export const dynamic='force-dynamic'
const escapeXML=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
// Change a date only for a substantive edit. Do not stamp every deployment.
const edited:Record<string,string>={
 '':'2026-12-22',guides:'2026-12-21',destinations:'2026-12-22',experiences:'2026-12-21',
 about:'2026-12-21',collaborate:'2026-12-21',disclosure:'2026-12-21',privacy:'2026-12-21'
}
export async function GET(){
 const origin=escapeXML(await base()),gs=library()
 const imageTags=(id?:string,other:string[]=[])=>{
  const files=new Set([...(id?previewFiles(id):[]),...other.map(photo=>img(photo))])
  return [...files].map(file=>'<image:image><image:loc>'+origin+escapeXML(file)+'</image:loc></image:image>').join('')
 }
 const pages=paths.map(p=>{
  const lastmod=edited[p]?'<lastmod>'+edited[p]+'</lastmod>':''
  return '<url><loc>'+origin+'/'+p+'</loc>'+lastmod+imageTags(primaryPhoto(p))+'</url>'
 })
 for(const d of destinations){
  pages.push('<url><loc>'+origin+'/'+destinationPath(d)+'</loc><lastmod>'+d.date+'</lastmod>'+imageTags(d.photo,[d.photo])+'</url>')
 }
 const articles=gs.map(g=>{
  const photos=[g.cover,...g.days.map(d=>d.photo),...g.options.map(o=>o.photo)]
  return '<url><loc>'+origin+toUrl(g.slug)+'</loc><lastmod>'+g.date+'</lastmod>'+imageTags(primaryPhoto('guide/'+g.slug,g),photos)+'</url>'
 })
 return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+[...pages,...articles].join('\n')+'\n</urlset>',{headers:{'Content-Type':'application/xml; charset=utf-8'}})
}
