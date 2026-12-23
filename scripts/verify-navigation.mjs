import assert from 'node:assert/strict'
import {bookingLink} from '../app/booking.ts'
import {watchNavigation} from '../app/navigation.ts'

// Replay the lifecycle with a local clock. Never open an affiliate URL.
const actions=new Map(),timers=new Map(),shown=[],beacons=[]
let timer=0
const fixture={
 addEventListener:(name,cb)=>actions.set(name,cb),
 removeEventListener:(name,cb)=>{if(actions.get(name)===cb)actions.delete(name)},
 setTimeout:(cb,ms)=>{timers.set(++timer,{cb,ms});return timer},
 clearTimeout:id=>timers.delete(id)
}
const advance=ms=>{
 for(const [id,p] of [...timers]){
  if(p.ms<=ms){timers.delete(id);p.cb()}
  else p.ms-=ms
 }
}
globalThis.document=globalThis.window=fixture
globalThis.location=new URL('https://jingdiantuijian.com/guide/swiss-alps')
globalThis.Element=class{
 constructor(path,key){
  const url=new URL(path,location)
  for(const k of ['origin','pathname','search','protocol','hostname'])this[k]=url[k]
  this.key=key
 }
 closest(selector){return selector==='a[href]'?this:null}
 hasAttribute(name){return name==='data-booking'&&!!this.key}
}
const url='https://klook.tpx.lt/example'
const link=bookingLink('swiss-alps','tour-lucerne-yacht',url)
assert.equal(link.href,url)
assert(!('target' in link))
const click={target:new Element(url,true),type:'click',button:0,isTrusted:true}
navigator.sendBeacon=(path,data)=>{beacons.push([path,data.toString()]);return true}
link.onClick(click)
link.onClick({...click,isTrusted:false})
link.onAuxClick({...click,type:'auxclick',button:2})
assert.deepEqual(beacons,[['/api/click','g=swiss-alps&k=tour-lucerne-yacht']])
navigator.sendBeacon=()=>{throw Error('blocked')}
assert.doesNotThrow(()=>link.onClick(click))
const detach=watchNavigation(x=>shown.push(x),{'/guide/kyoto':'京都'})
const follow=extra=>actions.get('click')({...click,...extra})
for(const extra of [{ctrlKey:true},{shiftKey:true},{metaKey:true},{button:1},{defaultPrevented:true},
 {target:new Element('#tips')},{target:Object.assign(new Element(url,true),{target:'_blank'})}]){
 follow(extra)
 assert.equal(timers.size,0)
}
follow()
advance(349)
assert.equal(shown.at(-1),null)
actions.get('pagehide')()
advance(500)
assert.equal(shown.at(-1),null)
follow()
advance(350)
assert.equal(shown.at(-1).title,'正在前往 Klook')
actions.get('pageshow')()
assert.equal(shown.at(-1),null)
follow({target:new Element('/guide/kyoto')})
advance(350)
assert.equal(shown.at(-1).title,'下一站，京都')
follow({target:new Element('https://www.google.com/maps/search/?api=1')})
advance(350)
assert.equal(shown.at(-1).title,'正在開啟 Google 地圖')
follow({target:new Element('https://example.com/directions')})
advance(350)
assert.equal(shown.at(-1).title,'正在開啟外部網站')
actions.get('keydown')({key:'Escape'})
assert.equal(shown.at(-1),null)
follow()
advance(350)
advance(10000)
assert.equal(shown.at(-1),null)
detach()
assert.equal(actions.size+timers.size,0)
console.log('Direct links, background reporting, long and short navigation, modifiers, anchors, return, Escape and timeout passed.')
