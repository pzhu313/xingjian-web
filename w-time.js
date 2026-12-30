/* 热带黄道整宫 · 行运、次限、年限与太阳返照日 */
(()=>{
'use strict'
const day=86400000,mod=(n,k=360)=>((n%k)+k)%k,ang=n=>mod(n+180)-180
const label='太阳 月亮 水星 金星 火星 木星 土星 天王星 海王星 冥王星 上升 天顶 下降 天底'.split(' ')
const keys='sun moon mercury venus mars jupiter saturn uranus neptune pluto'.split(' ')
const lord=[4,3,2,1,0,2,3,4,5,6,6,5]
const aspects=['合相','六合','刑相','拱相','对冲']
function chart(birth,dateISO,limits={}){
 const b=Date.parse(birth.date+'T'+birth.time+':00Z'), t=Date.parse(dateISO+'T12:00:00Z')
 const fixed=Sky.calc(birth.date,birth.time,birth.lon,birth.lat),asc=Math.floor(fixed.asc/30)
 const natal=make(b,null,limits.natal??5)
 function make(at,ref,limit){
   const raw=Sky.at(at),l=Sky.at(at-day/4),r=Sky.at(at+day/4)
   const lon=keys.map(k=>raw[k])
   if(!ref)lon.push(fixed.asc,fixed.mc,mod(fixed.asc+180),mod(fixed.mc+180))
   const planets=lon.map((lon,i)=>({lon,speed:i<10?ang(r[keys[i]]-l[keys[i]])*2:null,name:label[i],sign:Math.floor(lon/30),house:1+mod(Math.floor(lon/30)-asc,12),retro:i<10&&ang(r[keys[i]]-l[keys[i]])<0}))
   const houses=Array.from({length:12},(_,j)=>({num:j+1,sign:mod(asc+j,12),lord:label[lord[mod(asc+j,12)]],occupants:planets.filter(k=>k.house===j+1).map(x=>x.name)}))
   const pairs=[]
   planets.forEach((p,i)=>(ref?ref.planets:planets).forEach((q,j)=>{
    if(!ref&&(i>=j||i>=10&&j>=10))return
    const d=Math.abs(ang(q.lon-p.lon))
    ;[0,60,90,120,180].forEach((angle,h)=>{
      const orb=Math.abs(d-angle)
      if(orb<=limit){
       const future=Math.abs(Math.abs(ang(q.lon-p.lon+((ref?0:q.speed??0)-p.speed)/1440))-angle)
       const state=orb<.02?'近精确':future<orb?'入相':'出相'
       pairs.push({a:p.name,b:q.name,type:aspects[h],angle,orb,state})
      }
    })
   }))
   return {at,limit,planets,houses,aspects:pairs.sort((x,y)=>x.orb-y.orb)}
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
 if(year>start&&Math.floor(rt/day)>Math.floor(t/day))rt=solarReturn(--year)
 // A January birthday can have its next return in late December.
 if(birthday.getUTCMonth()===0&&new Date(t).getUTCMonth()===11){
  const next=solarReturn(year+1)
  if(Math.floor(next/day)<=Math.floor(t/day)){year++;rt=next}
 }
 return {natal,transit:make(t,natal,limits.transit??3),progress:make(b+Math.max(0,t-b)/365.2422,natal,limits.progress??2),solar:make(rt,natal,limits.year??2),year,profHouse:mod(year-start,12)+1,solarDate:new Date(rt).toISOString().slice(0,10)}
}

// Civil time uses UTC fields like Sky.at. Split each day at stations so
// repeated exact passes and grazing contacts can be shown separately.
const major=[0,60,90,120,180]
function windows(natal,start,days,objects,targets,angles=major,orb=1){
 const stop=Math.min(Date.UTC(2100,0,1),start+days*day)-1
 const samples=[]
 for(let t=start;t<stop;t+=day)samples.push([t,Sky.at(t)])
 samples.push([stop,Sky.at(stop)])
 const list=[]
 for(const i of objects){
  const pos=t=>Sky.at(t)[keys[i]],speed=t=>ang(pos(t+900000)-pos(t-900000))
  const path=samples.map(([t,sky])=>[t,sky[keys[i]]])
  if(i>=2){
   let prev=speed(start),extrema=[]
   for(let k=1;k<path.length;k++){
    const t=path[k][0],v=k===path.length-1?speed(t):ang(path[k+1][1]-path[k-1][1])
    if(Math.sign(prev)!==Math.sign(v)){
     let a=Math.max(start,t-day*2),b=Math.min(stop,t+day)
     const increasing=speed(a)>0
     if((speed(b)>0)!==increasing){
      for(let r=0;r<19;r++){
       const mid=(a+b)/2
       if((speed(mid)>0)===increasing)a=mid
       else b=mid
      }
      const m=(a+b)/2
      if(!extrema.length||Math.abs(extrema.at(-1)[0]-m)>10000)extrema.push([m,pos(m)])
     }
    }
    prev=v
   }
   path.push(...extrema)
   path.sort((a,b)=>a[0]-b[0])
  }
  for(const j of targets)for(const angle of angles){
   for(const dir of angle===0||angle===180?[1]:[1,-1]){
    const target=mod(natal.planets[j].lon+dir*angle)
    let group
    for(let k=1;k<path.length;k++){
     const [a,x]=path[k-1],[b,y]=path[k]
     const left=ang(x-target),right=left+ang(y-x)
     if(Math.min(left,right)>orb||Math.max(left,right)<-orb)continue
     const forward=right>left
     function cross(value){
      if(value===left)return a
      if(value===right)return b
      let lo=a,hi=b
      for(let r=0;r<15;r++){
       const mid=(lo+hi)/2
       if((ang(pos(mid)-target)<value)===forward)lo=mid
       else hi=mid
      }
      return (lo+hi)/2
     }
     const enter=Math.abs(left)<=orb?a:cross(Math.sign(left)*orb)
     const leave=Math.abs(right)<=orb?b:cross(Math.sign(right)*orb)
     if(!group||group.end<enter-1000){
      group={i,j,angle,target,start:enter,end:leave,exact:[],min:Infinity}
      list.push(group)
     }
     group.end=leave
     if(left*right<=0){
      const time=cross(0),last=group.exact.at(-1)
      if(!last||time-last.time>10000)group.exact.push({time,retro:!forward})
      if(group.min>0){group.closest=time;group.min=0}
     }else if(Math.min(Math.abs(left),Math.abs(right))<group.min){
      group.min=Math.min(Math.abs(left),Math.abs(right))
      group.closest=Math.abs(left)<Math.abs(right)?a:b
     }
    }
   }
  }
 }
 return {start,stop,list:list.sort((a,b)=>a.closest-b.closest||a.i-b.i)}
}

// Every edge must match. For a rectangle or cross the oppositions must
// also be disjoint; for a triangle or kite the apex must be unique.
const shapes=[
 ['大十字','90,90,90,90,180,180',180,1,'四条刑相连接两组对冲。先分别写下两组需求，为最难兼顾的一端留出单独的时间。'],
 ['风筝','60,60,120,120,120,180',60,2,'大三角有一处被对冲牵动。观察两条六合汇聚的顶点，什么实际任务能让已经熟悉的本领派上用场？'],
 ['神秘矩形','60,60,120,120,180,180',180,1,'两条对冲是对角线。沿矩形的拱相与六合寻找帮手，给互相牵制的目标安排不同的实现路径。'],
 ['大三角','120,120,120',120,2,'三颗星两两成拱。留意哪件事不需刻意练习就上手，再试一次稍有挑战的做法。'],
 ['T 三角','90,90,180',90,2,'两条刑相指向同一顶点。观察对冲两端发生分歧时，你习惯从哪个生活领域寻找出口。'],
 ['小三角','60,60,120',60,2,'两条六合把拱相的两端串起。试着在顶点所在的领域主动创造一次合作条件。'],
 ['上帝之指','60,150,150',150,2,'两条 150° 相位指向同一顶点。对照六合两端已有的支持，试着找出最需要调整的一处习惯。']
]
function patterns(planets,limit=5){
 const out=[],ps=planets.slice(0,10)
 const edges=ps.map((p,i)=>ps.map((q,j)=>{
  const arc=Math.abs(ang(p.lon-q.lon))
  for(const a of [60,90,120,150,180]){
   const orb=Math.abs(arc-a)
   if(orb<=(a===150?Math.min(2,limit):limit))return {i,j,angle:a,orb}
  }
 }))
 function walk(ids,links){
  if(ids.length>=3){
   const signature=links.map(e=>e.angle).sort((a,b)=>a-b).join(',')
   const spec=shapes.find(a=>a[1]===signature)
   if(spec){
    const [name,,angle,count,meaning]=spec
    const degree=(id,a)=>links.filter(e=>e.angle===a&&(e.i===id||e.j===id)).length
    const vertices=ids.filter(id=>degree(id,angle)===count)
    const uniform=count===1||name==='大三角'
    if((uniform?vertices.length===ids.length:vertices.length===1)&&
       (name!=='神秘矩形'||ids.every(id=>degree(id,60)===1&&degree(id,120)===1))){
     out.push({ids,links,name,focus:uniform?null:vertices[0],meaning,max:Math.max(...links.map(e=>e.orb))})
    }
   }
  }
  if(ids.length>=4)return
  for(let i=(ids.at(-1)??-1)+1;i<ps.length;i++){
   const next=ids.map(j=>edges[j][i])
   if(next.every(Boolean))walk([...ids,i],[...links,...next])
  }
 }
 walk([],[])
 return out.sort((a,b)=>b.ids.length-a.ids.length||a.max-b.max)
}
function chain(ps,i){
 const route=[]
 while(!route.includes(i)){route.push(i);i=lord[ps[i].sign]}
 return {route,loop:route.slice(route.indexOf(i))}
}
globalThis.WTime={chart,windows,patterns,chain,ang,mod,label,major,aspects,shapes}
})()
