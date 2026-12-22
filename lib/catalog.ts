import guides from './seed.json'
import {approvedTour} from './approved'
export function library(includeRetired=false){
 const published=guides.filter(g=>g.published).map(g=>includeRetired?g:{
  ...g,options:g.options.filter(o=>o.provider==='官方網站'||approvedTour(o.id))
 }).sort((a,b)=>b.date.localeCompare(a.date))
 const catalog=published.flatMap(g=>g.options)
 // Reuse the source entries so price links and tour details stay in sync.
 const itinerary=[
  ['tokyo-skytree',2],['tokyo-private',2],
  ['kawaguchiko-bus',3],['kawaguchi-cruise',3],
  ['gion-tea',5],['hozugawa-boat',6],['arashiyama-walk',6],['nishiki-tasting',7]
 ] as const
 return published.map(g=>g.slug!=='japan-7-days'?g:{...g,options:itinerary.flatMap(([id,day])=>{
  const tour=catalog.find(o=>o.id===id)
  return tour?[{...tour,day}]:[]
 })})
}
