export const weekdays=['一','二','三','四','五','六','日']

// Three full days, using normal weekly closures only. Keep the last day flexible when possible.
export function parisPlan(start:number){
 const days=[0,1,2].map(offset=>(start+offset)%7)
 const [louvre,orsay]=[[0,1],[1,0],[0,2],[2,0],[1,2],[2,1]]
  .find(([l,o])=>days[l]!==1&&days[o]!==0)!
 return days.map((day,i)=>({
  weekday:'週'+weekdays[day],
  route:i===louvre?'羅浮宮、杜樂麗花園':i===orsay?'奧賽美術館、塞納河左岸':'艾菲爾鐵塔、河上遊船'
 }))
}
