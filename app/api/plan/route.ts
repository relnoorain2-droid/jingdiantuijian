import {toUrl} from '@/lib/site'
import {library} from '@/lib/catalog'

// Bookmarks and older search results should open the same guide in the browser.
export function GET(req:Request){
 const url=new URL(req.url)
 const transfer=url.pathname==='/itineraries/mishima-transfer.csv'
 const slug=transfer?'japan-7-days':url.pathname==='/api/plan'
  ?url.searchParams.get('guide')
  :url.pathname.match(/^\/itineraries\/([a-z0-9-]+)\.csv$/)?.[1]
 if(!slug||!library().some(g=>g.slug===slug))return new Response(null,{status:404})
 return Response.redirect(new URL(toUrl(slug)+(transfer?'#mishima':'#schedule'),url),302)
}
