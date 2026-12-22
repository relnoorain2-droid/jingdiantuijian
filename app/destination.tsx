import {useState} from 'react'
import {ArrowRight,ExternalLink} from 'lucide-react'
import type {Destination} from '@/lib/destinations'
import {brand,GuideCard,img,toUrl} from '@/lib/site'
import {photoAlt} from '@/lib/preview'
import {parisPlan,weekdays} from '@/lib/paris'

function ParisPlanner(){
 const [start,setStart]=useState(0)
 return <div className="parisPlan">
  <label>在巴黎的第一個完整日
   <select value={start} onChange={e=>setStart(Number(e.target.value))}>
    {weekdays.map((day,i)=><option key={day} value={i}>星期{day}</option>)}
   </select>
  </label>
  <ol aria-live="polite" aria-atomic="true">{parisPlan(start).map(({weekday,route})=>
   <li key={weekday}><strong>{weekday}</strong>{route}</li>)}
  </ol>
  <small>依平常休館日安排三天，未計入假日、臨時閉館或預約額滿的情況。</small>
 </div>
}

export function DestinationArticle({d,g}:{d:Destination,g:GuideCard}){
 const route=toUrl(g.slug)
 return <article className="placeStory">
  <div className="wrap">
   <div className="crumb" data-nosnippet=""><a href="/">首頁</a> / <a href="/destinations">目的地</a> / <span>{d.name}</span></div>
   <div className="placeLead">
    <div>
     <h1>{d.title}</h1>
     <p>{d.intro}</p>
     <a className="textBtn" href={route}>看{d.itinerary}地圖 <ArrowRight size={16}/></a>
    </div>
    <picture>
     <source media="(max-width:430px), (min-width:901px) and (max-resolution:1.25dppx)" srcSet={img(d.photo,true)}/>
     <img className={d.photo} src={img(d.photo)} fetchPriority="high" alt={photoAlt(d.photo,d.name)}/>
    </picture>
   </div>
  </div>
  <div className="reading">
   <section>
    <h2>{d.comparison}</h2>
    <dl className="placeChoices">{d.choices.map(([label,advice])=>
     <div key={label}><dt>{label}</dt><dd>{advice}</dd></div>)}</dl>
    {d.slug==='paris'&&<ParisPlanner/>}
   </section>
   {d.sections.map(({heading,body,links})=><section key={heading}>
    <h2>{heading}</h2>
    {body.map(p=><p key={p}>{p}</p>)}
    <div className="sources">{links.map(([label,href])=>href.startsWith('/')?
     <a key={href} href={href}>{label} <ArrowRight size={15}/></a>:
     <a key={href} href={href} target="_blank" rel="noopener">{label} <ExternalLink size={14}/></a>)}</div>
   </section>)}
   <a className="tripNext" href={route}>
    <img src={img(g.cover,true)} alt={photoAlt(g.cover,g.city)} loading="lazy" decoding="async"/>
    <div><small>逐日地圖與行程表</small><h3>{g.title} <ArrowRight size={18}/></h3></div>
   </a>
   <div className="placeEnd" data-nosnippet="">
    <small>{brand}　·　更新於 <time dateTime={d.date}>{d.date.replaceAll('-','.')}</time></small>
    <a href="/destinations">瀏覽所有目的地 <ArrowRight size={16}/></a>
   </div>
  </div>
 </article>
}
