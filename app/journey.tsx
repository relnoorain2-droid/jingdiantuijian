import {useEffect,useRef,useState} from 'react'
import {X} from 'lucide-react'
import type {GuideCard} from '@/lib/site'
import {watchNavigation} from './navigation'

// A lakeside railway, drawn only when the next page is slow to respond.
function Railway(){
 return <div className="railScene" aria-hidden="true">
  <div className="railSun"/>
  <svg className="railPeaks" viewBox="0 0 1200 400" preserveAspectRatio="none">
   <g fill="#fffdf4" className="railClouds">
    <path d="M66 68q32-5 50-3 15-18 44-9 32-40 75-5 31-6 43 9l89 8Z"/>
    <path d="M697 91l75-8q15-15 41-9 46-40 84-6 18-6 36 13l87 10Z"/>
   </g>
   <path fill="#a7c3ba" d="M0 150 76 91l43 22 113-96 75 78 48-27 86 71 73-40 52 37 80-30 39 24 56-45 56 37 30-19 89 34 102-78 41 29 86-58 55 52v220H0Z"/>
   <path fill="#fffdf4" d="m151 86 81-69 75 78-47-29 7 21-43-38-27 32-5-14Zm797 26 70-53 41 29-37-11-13 18-2-16Zm129-36 68-46 55 52-57-29-30 25 1-13Z"/>
   <path fill="#72a19a" d="m0 66 98 75 68-25 95 45 85-27 49 17 74-75 78 88 39-12 89 32 95-32 56-52 53 36 117-47 90 31 114-63v220H0Z"/>
   <path fill="#f9f7e9" d="m417 129 52-53 48 54-41-29 4 19-17-12-21 25 3-17Z"/>
   <path fill="#477f78" d="M0 113q90-12 202 46t314 52l213-21q108 14 256-56t215 4v133H0Z"/>
   <path fill="#235b53" d="M0 131q101-5 211 51l181 56H0Zm1200-9q-121 2-179 47t-233 67h412Z"/>
   <path fill="#a2cec4" d="M0 220h1200v180H0z"/>
   <path stroke="#e4f1dd" strokeWidth="3" d="M87 304h151m63 48h80m27-28h33m75-17h77m110 14h212m-296 42h140m-679-8h88m879-38h130"/>
   <path fill="#f9dfab" d="m735 221 98 5-26 8 43 12-70 10 21 16-52 17-28-18 23-14-49-16 38-9Z"/>
  </svg>
  <div className="railBridge"/>
  <svg className="railTrain" viewBox="0 0 372 52">
   <defs>
    <g id="carriage">
     <path fill="#263f38" d="M2 41h118v6H2z"/>
     <circle cx="18" cy="47" r="5"/><circle cx="98" cy="47" r="5"/>
     <rect x="1" y="8" width="116" height="35" rx="5" fill="#bf4b2b"/>
     <path fill="#fff3d9" d="M1 14h116v17H1z"/>
     {[7,26,45,64,83].map(x=><rect key={x} x={x} y="17" width="14" height="11" rx="2"/>)}
     <path fill="#983820" d="M102 12h12v29h-12z"/><path fill="#fff3d9" d="M4 36h110v2H4z"/>
    </g>
   </defs>
   <g fill="#173f39">
    <use href="#carriage"/><use href="#carriage" x="120"/><use href="#carriage" x="240"/>
    <path fill="#bf4b2b" d="M340 8q11-1 17 9l14 20-4 6h-27Z"/>
    <path d="m346 15 10 1 9 14h-19Z"/>
    <path fill="#ffe6a4" d="M345 35h24v3h-24Z"/>
    <path d="m229 9-12-7h23l-8 7" fill="none" stroke="currentColor"/>
   </g>
  </svg>
  <div className="railTrees"/>
 </div>
}

export function Journey({guides}:{guides:GuideCard[]}){
 const [trip,setTrip]=useState<{title:string,detail:string}|null>(null)
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const cities:Record<string,string>={}
  for(const g of guides){
   cities['/guide/'+g.slug]=g.city
   if(g.destination)cities[g.destination.url]=g.destination.name
  }
  return watchNavigation(setTrip,cities)
 },[guides])
 useEffect(()=>{if(trip)dialog.current?.showModal?.()},[trip])
 if(!trip)return null
 return <dialog className="journey" ref={dialog} aria-labelledby="travelStatus" data-nosnippet="" onClose={()=>setTrip(null)}>
  <div className="journeyHead"><img src="/brand/logo.svg" alt="景點推薦" width="154" height="40"/>
   <button type="button" aria-label="關閉提示" onClick={()=>dialog.current?.close()}><X size={20}/></button>
  </div>
  <Railway/>
  <div className="journeyCopy" role="status"><h2 id="travelStatus">{trip.title}</h2>
   {trip.detail&&<p>{trip.detail}</p>}
   <span aria-hidden="true"><i/><i/><i/></span>
  </div>
 </dialog>
}
