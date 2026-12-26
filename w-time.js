/* 热带黄道整宫 · 行运、次限、年限与太阳返照日 */
(()=>{
'use strict'
const day=86400000,mod=(n,k=360)=>((n%k)+k)%k,ang=n=>mod(n+180)-180
const label='太阳 月亮 水星 金星 火星 木星 土星 天王星 海王星 冥王星 上升 天顶 下降 天底'.split(' ')
const keys='sun moon mercury venus mars jupiter saturn uranus neptune pluto'.split(' ')
const lord=[4,3,2,1,0,2,3,4,5,6,6,5]
const aspects=['合相','六合','刑相','拱相','对冲']
function chart(birth,dateISO){
 const b=Date.parse(birth.date+'T'+birth.time+':00Z'), t=Date.parse(dateISO+'T12:00:00Z')
 const fixed=Sky.calc(birth.date,birth.time,birth.lon,birth.lat),asc=Math.floor(fixed.asc/30)
 const natal=make(b,null,5)
 function make(at,ref,limit){
   const raw=Sky.at(at),l=Sky.at(at-day/4),r=Sky.at(at+day/4)
   const lon=keys.map(k=>raw[k])
   if(!ref)lon.push(fixed.asc,fixed.mc,mod(fixed.asc+180),mod(fixed.mc+180))
   const planets=lon.map((lon,i)=>({lon,name:label[i],sign:Math.floor(lon/30),house:1+mod(Math.floor(lon/30)-asc,12),retro:i<10&&ang(r[keys[i]]-l[keys[i]])<0}))
   const houses=Array.from({length:12},(_,j)=>({num:j+1,sign:mod(asc+j,12),lord:label[lord[mod(asc+j,12)]],occupants:planets.filter(k=>k.house===j+1).map(x=>x.name)}))
   const pairs=[]
   planets.forEach((p,i)=>(ref?ref.planets:planets).forEach((q,j)=>{
    if(!ref&&(i>=j||i>=10&&j>=10))return
    const d=Math.abs(ang(q.lon-p.lon))
    ;[0,60,90,120,180].forEach((angle,h)=>{
      const orb=Math.abs(d-angle)
      if(orb<=limit){
       const speed=(body,k)=>k>9?0:ang(r[keys[k]]-l[keys[k]])*2
       let future=Math.abs(Math.abs(ang(q.lon-p.lon+((ref?0:speed(q,j))-speed(p,i))/1440))-angle)
       const state=orb<.02?'近精确':future<orb?'入相':'出相'
       pairs.push({a:p.name,b:q.name,type:aspects[h],angle,orb,state})
      }
    })
   }))
   return {planets,houses,aspects:pairs.sort((x,y)=>x.orb-y.orb)}
 }
 const birthday=new Date(b),start=birthday.getUTCFullYear()
 function solarReturn(y){
  if(y===start)return b
  const t0=Date.UTC(y,birthday.getUTCMonth(),birthday.getUTCDate(),12)
  let l=t0-4*day,r=t0+4*day
  for(let i=0;i<26;i++){const m=(l+r)/2;if(ang(Sky.at(m).sun-fixed.sun)<0)l=m;else r=m}
  return (l+r)/2
 }
 let year=new Date(t).getUTCFullYear(),rt=solarReturn(year)
 if(Math.floor(rt/day)>Math.floor(t/day))rt=solarReturn(--year)
 return {natal,transit:make(t,natal,3),progress:make(b+(t-b)/365.2422,natal,2),solar:make(rt,natal,2),year,profHouse:mod(year-start,12)+1,solarDate:new Date(rt).toISOString().slice(0,10)}
}
function dial(natal){
 const ps=natal.planets,asc=ps[10].lon,angle=lon=>mod(180+asc-lon)
 const point=(a,r)=>[+(r*Math.cos(a*Math.PI/180)).toFixed(2),+(r*Math.sin(a*Math.PI/180)).toFixed(2)]
 const line=(x,y,color='currentColor',width=1,opacity=.43)=>`<line x1="${x[0]}" y1="${x[1]}" x2="${y[0]}" y2="${y[1]}" stroke="${color}" stroke-width="${width}" opacity="${opacity}"/>`
 const txt=(a,r,s,x=15,c='currentColor')=>`<text x="${point(a,r)[0]}" y="${point(a,r)[1]}" dy=".35em" fill="${c}" text-anchor="middle" font-size="${x}">${s}</text>`
 let g='<svg viewBox="-266 -266 532 532" role="img" aria-label="本命星盘，十颗行星与四轴" style="width:100%;max-width:640px;height:auto;color:#324d6b;font-family:var(--serif)" xmlns="http://www.w3.org/2000/svg">'
 g+='<circle r="257" fill="#f8f6ed"/>'
 for(const r of [256,250,209,179,126,120])g+=`<circle r="${r}" fill="none" stroke="#b68f55" opacity=".78"/>`
 for(let i=0;i<72;i++)g+=line(point(angle(i*5),209),point(angle(i*5),i%6===0?250:215))
 for(const h of natal.houses){
  let a=angle(h.sign*30)
  g+=line(point(a,126),point(a,209))+txt(a-15,231,Sky.sign(30*h.sign).slice(0,2),17)+txt(a-15,193,h.num,14,'#97662f')
 }
 for(const a of natal.aspects){
  if(a.angle===0)continue
  g+=line(...[a.a,a.b].map(n=>point(angle(ps.find(v=>v.name===n).lon),120)),a.angle===90||a.angle===180?'#a44940':'#376d84',1.2,.57)
 }
 const raw=ps.map((p,i)=>({i,a:angle(p.lon)})).sort((a,b)=>a.a-b.a)
 const gaps=raw.map((p,i)=>mod(raw[(i+1)%raw.length].a-p.a))
 const first=gaps.indexOf(Math.max(...gaps))+1,ordered=raw.slice(first).concat(raw.slice(0,first))
 let prev=-99
 for(const v of ordered){
  const d=mod(v.a-ordered[0].a),shift=Math.max(d,prev+15)
  prev=shift
  const r=v.i>=10?'#9c522a':'#304e72',p=point(v.a,123)
  g+=line(p,point(shift+ordered[0].a,139),r,1,.86)+`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${r}"/>`+txt(shift+ordered[0].a,155,['日','月','水','金','火','木','土','天王','海王','冥王','上升','天顶','下降','天底'][v.i],v.i<7?19:16,r)
 }
 return g+'</svg>'
}
globalThis.WTime={chart,dial}
})()
