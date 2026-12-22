import type seed from "./seed.json"
export type Guide=(typeof seed)[number]
export type Offer=Guide['options'][number]
export type DestinationLink={url:string,name:string,title:string,photo:string}
export type GuideCard=Pick<Guide,'slug'|'city'|'country'|'en'|'region'|'aliases'|'title'|'cover'|'hero'|'lead'|'options'> & {days:{length:number},destination?:DestinationLink}
export type Settings={rules:Rule[],sponsor:{guide:string,brand:string,copy:string,url:string,until:string},adsense:string,ads:boolean}
export const defaults:Settings={rules:[],sponsor:{guide:'',brand:'',copy:'',url:'',until:''},adsense:'',ads:false}
export const brand="景點推薦"
export const domain="jingdiantuijian.com"
export const canonicalOrigin="https://"+domain
export const shareCard=(slug?:string)=>'/brand/share/'+(slug||'index')+'.jpg'
export const img=(id:string,small=false)=>'/photos/'+id+(small?'-sm':'')+'.webp'
export const dayCount=(g:GuideCard)=>g.days.length+' 天'+(g.days.length>1?' '+(g.days.length-1)+' 夜':'')
export const today=()=>new Date().toISOString().slice(0,10)
export const paths=['','guides','destinations','experiences','collaborate','about','privacy','disclosure']
export function normalize(q:string){return q.toLowerCase().trim().replace(/\s/g,'')}
export function cardText(g:GuideCard){
 return normalize([g.title,g.city,g.en,g.country,g.region,g.aliases,g.lead].join(' '))
}
export function searchText(g:Guide){
 return cardText(g)+normalize([g.intro,g.food,g.stay,g.summary,g.question,g.answer,
  ...g.days.flatMap(x=>[x.name,x.route,x.body]),...g.options.flatMap(o=>[o.name,o.kind,o.detail,o.provider])
 ].join(' '))
}
export const places=(g:Guide)=>g.days.map(x=>x.route.split('｜')[0])
export const toUrl=(slug:string)=>'/guide/'+slug
export const encode=encodeURIComponent

export type Rule={id:string,slot:string,scope:string,network:string,url:string,caption:string,enabled:boolean}
export const slots:Record<string,[string,string]>={hotel:['Accommodation','查詢住宿'],flight:['Flights','查詢機票'],rail:['Rail & buses','火車與巴士'],car:['Rental cars','比較租車'],transfer:['Airport transfers','機場接送'],esim:['eSIM','上網方案'],activities:['Local experiences','當地體驗'],other:['Custom placement','旅行服務']}
export function resolveRule(s:Settings,g:GuideCard,slot:string){
 const rules=s.rules.filter(r=>r.slot===slot&&r.enabled)
 return rules.find(r=>r.scope===g.slug)||rules.find(r=>r.scope==='city:'+g.city)||rules.find(r=>r.scope==='country:'+g.country)||rules.find(r=>r.scope==='*')
}
export const bookingSlots=(s:Settings,g:Guide)=>Object.keys(slots).map(k=>resolveRule(s,g,k)).filter((r):r is Rule=>!!r)
export const tourRule=(s:Settings,g:GuideCard,o:Offer)=>resolveRule(s,g,o.id)
export const dayAnchor=(day:number)=>'#day-'+day
export const itineraryFile=(slug:string)=>'/itineraries/'+slug+'.csv'
export function go(g:GuideCard,choice:Offer|string){
 const page=typeof choice==='string'?(choice==='hotel'?'hotels':choice):choice.path
 return '/book/'+g.slug+'/'+page
}
