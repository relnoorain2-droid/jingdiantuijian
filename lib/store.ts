export {library} from './catalog'
import partners from "./partners.json"
import {canonicalOrigin,defaults,Rule,Settings,today} from "./site"
import {approvedLink,approvedTour} from './approved'

export const base=async()=>canonicalOrigin
export function settings():Settings{
 const rules:Rule[]=Object.entries(partners.tours).flatMap(([id,t])=>approvedTour(id)
  ?[{id,slot:id,scope:"*",network:t.network,url:t.affiliate,caption:"",enabled:true}]:[])
 const shared:Rule[]=partners.placements.filter(r=>r.enabled&&approvedLink(r,r.url))
 const sponsor=partners.sponsor
 const ads=partners.ads&&/^ca-pub-\d{16}$/.test(partners.adsense)
 return {
  rules:[...shared,...rules],
  sponsor:sponsor.until>=today()&&sponsor.url.startsWith("https://")?{...sponsor}:defaults.sponsor,
  ads,adsense:ads?partners.adsense:""
 }
}
