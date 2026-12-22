import partners from './partners.json'

// Shared placements use only the project's Travelpayouts short links.
export function approvedLink(item:{network:string,provider:string,subId?:string},link:string){
 if(item.network!=='Travelpayouts'||!item.subId)return false
 if(item.provider==='Klook')return /^https:\/\/klook\.tpx\.lt\/[a-zA-Z0-9_-]+$/.test(link)
 if(item.provider==='Airalo')return /^https:\/\/airalo\.tpx\.lt\/[a-zA-Z0-9_-]+$/.test(link)
 return false
}

export function approvedTour(id:string){
 const t=partners.tours[id as keyof typeof partners.tours]
 if(!t||!t.affiliate||t.affiliate===t.original)return false
 if(t.provider==='GetYourGuide'){
  // Keep the owner, the exact activity and its reporting campaign together.
  return t.network==='GetYourGuide'&&'subId' in t&&/^jdtj_[a-z0-9_]+$/.test(t.subId)
   &&/^https:\/\/www\.getyourguide\.com\/[a-z0-9-]+-l\d+\/[a-z0-9-]+-t\d+\/$/.test(t.original)
   &&t.affiliate===t.original+'?partner_id=MR1046J&utm_medium=online_publisher&cmp='+t.subId
 }
 return approvedLink(t,t.affiliate)
}
