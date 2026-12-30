import {base} from '@/lib/store'
export const dynamic='force-dynamic'
export async function GET(){
 // Search & saved must be crawlable for their page-level noindex directives.
 const crawlers=['Googlebot','Bingbot','Baiduspider','Sogou web spider','360Spider','YandexBot','Yeti','DuckDuckBot']
 const policy=['User-agent: *','Allow: /','Disallow: /api/','Disallow: /book/','',...crawlers.flatMap(c=>['User-agent: '+c,'Allow: /','Disallow: /api/','Disallow: /book/','']),'Sitemap: '+await base()+'/sitemap.xml','']
 return new Response(policy.join('\n'),{headers:{'Content-Type':'text/plain; charset=utf-8'}})
}
