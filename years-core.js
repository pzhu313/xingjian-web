/* 每个条目是一整段公历年。东八区民用日以 UTC 字段表示，各体系分别换年。 */
(()=>{
'use strict'
const iso=t=>new Date(t).toISOString().slice(0,10)
const range=(y,d)=>d.slice(0,4)===String(y)
const types={0:'合',60:'六合',90:'刑',120:'拱',180:'冲'}
function build(birth){
 const z=ZTime.chart(birth),j=JTime.chart(birth),ba=BDesk.chart(birth)
 const pal=i=>z.ps[i]?.name||'起限前'
 const hua=hs=>hs.map(h=>h.star+'化'+h.h+'入'+pal(h.i))
 const cache=new Map()
 function one(y){
  if(cache.has(y))return cache.get(y)
  const from=y+'-01-01',to=y+'-12-31',a=z.annual(y)
  if(!a||from<birth.date||to>'2099-12-31'||!ba.at(Date.parse(to))||to>=j.major.at(-1).end)return null
  const months=[z.annual(y-1),a].filter(Boolean).flatMap(u=>u.months()).filter(u=>u.end>=from&&u.start<=to).map(m=>[m.start,m.end,m.name,pal(m.i)])
  const stages=j.major.flatMap(k=>k.sub.map(s=>[s.start,s.end,k.lord,s.lord])).filter(s=>s[0]<=to&&s[1]>from)
  const thirds=j.major.flatMap(k=>k.sub.flatMap(s=>s.sub.filter(v=>v.end>from&&v.start<=to).map(v=>[v.start,v.end,v.lord])))
  const cycles=ba.cycles.filter(c=>iso(c.start)<=to&&iso(c.end)>=from).map(c=>[iso(c.start),c.gz])
  const w=WTime.chart(birth,to),start=WTime.chart(birth,from)
  const out={year:y,age:y-Number(birth.date.slice(0,4)),z:{gz:a.gz,begin:a.start,major:pal(a.d),since:a.major?.start||0,annual:pal(a.tai),minor:pal(a.minor),hua:hua(a.hua),decade:hua(a.major?.hua||[]),months},
   j:{stages,thirds,major:j.major.filter(k=>range(y,k.start)).map(k=>[k.start,k.lord])},
   b:{begin:iso(BDesk.gate(y)),god:BDesk.god(ba.dm,a.gz[0]),cycles},
   w:{returnMoon:w.solar.planets[1].house,annual:w.profHouse,ruler:w.natal.houses[w.profHouse-1].lord,solar:w.solarDate,moon:[start.progress.planets[1].house,w.progress.planets[1].house]}}
  if(['01','12'].includes(birth.date.slice(5,7))){
   const early=WTime.chart(birth,y+'-06-30')
   if(range(y,early.solarDate)&&early.solarDate!==w.solarDate)out.w.early=[early.solarDate,early.profHouse]
  }
  cache.set(y,out)
  return out
 }
 function contacts(y){
  const o=one(y)
  if(!o)return []
  if(o.w.hits)return o.w.hits
  const start=Date.UTC(y,0,1),n=(Date.UTC(y+1,0,1)-start)/86400000,natal=WTime.chart(birth,y+'-12-31').natal
  const {list}=WTime.windows(natal,start,n,[5,6,7,8,9],[0,1,2,3,4,5,6,7,8,9,10,11],WTime.major,1)
  o.w.hits=list.flatMap(x=>x.exact.map(e=>[iso(e.time),WTime.label[x.i]+types[x.angle]+'本命'+WTime.label[x.j],e.retro?'逆行':'顺行'])).sort((a,b)=>a[0].localeCompare(b[0]))
  return o.w.hits
 }
 return {one,contacts}
}
globalThis.YearsCore={build}
})()
