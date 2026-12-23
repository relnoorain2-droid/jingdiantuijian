import type {MouseEvent} from 'react'

// The href is enough to book, including when JavaScript or analytics is blocked.
export function bookingLink(slug:string,key:string,href:string){
 function noteClick(event:MouseEvent<HTMLAnchorElement>){
  if(!event.isTrusted||event.defaultPrevented||event.button!==(event.type==='auxclick'?1:0))return
  try{
   navigator.sendBeacon('/api/click',new URLSearchParams({g:slug,k:key}))
  }catch{
   // Optional first-party reporting must never hold up the reader.
  }
 }
 return {href,rel:'sponsored nofollow noopener','data-booking':key,onClick:noteClick,onAuxClick:noteClick}
}
