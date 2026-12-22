import partners from './partners.json'

// Only project-issued short links from programs the owner has approved.
export function approvedLink(item:{network:string,provider:string,subId?:string},link:string){
 if(item.network!=='Travelpayouts'||!item.subId)return false
 if(item.provider==='Klook')return /^https:\/\/klook\.tpx\.lt\/[a-zA-Z0-9_-]+$/.test(link)
 if(item.provider==='Airalo')return /^https:\/\/airalo\.tpx\.lt\/[a-zA-Z0-9_-]+$/.test(link)
 return false
}

export function approvedTour(id:string){
 const t=partners.tours[id as keyof typeof partners.tours]
 return !!t&&t.affiliate!==t.original&&approvedLink(t,t.affiliate)
}
