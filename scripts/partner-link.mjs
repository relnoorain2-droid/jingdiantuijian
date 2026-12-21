// Offline maintenance only. No HTTP endpoint, tokens or login.
import { readFileSync, writeFileSync, renameSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'
const catalog=fileURLToPath(new URL('../lib/partners.json',import.meta.url))
export function update(records,id,affiliate,network,stamp=new Date().toISOString()){
 if(!Object.hasOwn(records.tours,id))throw Error('Unknown product')
 const t=records.tours[id]
 if(affiliate){
  const u=new URL(affiliate)
  if(!affiliate.startsWith('https://')||u.username||u.password||/[\s\\]/.test(affiliate)||u.href===new URL(t.original).href)throw Error('Expected a distinct HTTPS partner URL')
 }
 const next=network||t.network||'Travelpayouts'
 if(t.affiliate===affiliate&&t.network===next)return false
 t.history.push({changedAt:stamp,affiliate:t.affiliate,network:t.network,replacement:affiliate,replacementNetwork:next})
 t.affiliate=affiliate;t.network=next
 return true
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const all=JSON.parse(readFileSync(catalog,'utf8'))
 const [action,id,link,network]=process.argv.slice(2)
 if(action==='list'){
  console.table(Object.entries(all.tours).map(([key,t])=>({key,provider:t.provider,title:t.title,network:t.affiliate?t.network:'Direct'})))
 }else if((action==='set'&&id&&link)||(action==='clear'&&id)){
  if(update(all,id,action==='clear'?'':link,network)){
   const temp=catalog+'.'+randomUUID()+'.tmp'
   writeFileSync(temp,JSON.stringify(all,null,2)+'\n',{flag:'wx'})
   renameSync(temp,catalog)
   console.log('Updated '+id+' and recorded the change.')
  }
 }else throw Error('Use list, set <id> <url> [network], or clear <id>')
}
