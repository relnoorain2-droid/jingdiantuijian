export {library} from './catalog'
import partners from "./partners.json"
import {canonicalOrigin,defaults,Offer,Rule,Settings,today} from "./site"

export const base=async()=>canonicalOrigin
export const original=(o:Offer)=>partners.tours[o.id as keyof typeof partners.tours]?.original
export function settings():Settings{
 const rules:Rule[]=Object.entries(partners.tours).flatMap(([id,t])=>t.affiliate?.startsWith("https://")&&t.affiliate!==t.original
  ?[{id,slot:id,scope:"*",network:t.network,url:t.affiliate,caption:"",enabled:true}]:[])
 const shared:Rule[]=partners.placements
 const sponsor=partners.sponsor
 const ads=partners.ads&&/^ca-pub-\d{16}$/.test(partners.adsense)
 return {
  rules:[...shared.filter(r=>r.enabled&&r.url.startsWith("https://")),...rules],
  sponsor:sponsor.until>=today()&&sponsor.url.startsWith("https://")?{...sponsor}:defaults.sponsor,
  ads,adsense:ads?partners.adsense:""
 }
}
