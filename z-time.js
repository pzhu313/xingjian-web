/* 从本命盘推岁限。所有地支数组以子为 0，沿地支次序递增。 */
(() => {
'use strict'
const branches='子丑寅卯辰巳午未申酉戌亥', stems='甲乙丙丁戊己庚辛壬癸', mod=(i,n=12)=>((i%n)+n)%n
const lunarFmt=new Intl.DateTimeFormat('en-u-ca-chinese-nu-latn',{timeZone:'Asia/Shanghai',year:'numeric',month:'numeric',day:'numeric'})
const day=86400000,stamp=t=>new Date(t).toISOString().slice(0,10)
const cnMonths=['正','二','三','四','五','六','七','八','九','十','冬','腊']
// 香港天文台公历与农历对照表，2021 至 2040 农历年。0/1 为 29/30 天，R 为闰月。
const cal=[[20210212,"011010101010"],[20220201,"101011010101"],[20230122,"01R00110110101"],[20240210,"010010110110"],[20250129,"101001R0101110"],[20260217,"101001001110"],[20270206,"110100100110"],[20280126,"11101R00100110"],[20290213,"110101010011"],[20300203,"010110101010"],[20310123,"011R0101101010"],[20320211,"100101101101"],[20330131,"01001010111R01"],[20340219,"010010101101"],[20350208,"101001001101"],[20360128,"110100R1001011"],[20370215,"110100100101"],[20380204,"110101010010"],[20390124,"11011R01010100"],[20400212,"101101011010"]]
const overrides=[]
for(const [date,code] of cal){
 const year=Math.floor(date/10000)
 let t=Date.UTC(year,Math.floor(date/100)%100-1,date%100),month=0,leap=false
 for(const c of code){
  if(c==='R'){leap=true;continue}
  if(!leap)month++
  const end=t+(29+Number(c))*day
  overrides.push({start:t,end,year,month,leap})
  t=end;leap=false
 }
}
function official(date){
 const instant=Date.parse(stamp(date)+'T00:00:00Z')
 if(instant<overrides[0].start||instant>=overrides.at(-1).end)return null
 const item=overrides.find(o=>instant>=o.start&&instant<o.end)
 return item?{year:item.year,month:item.month,date:1+(instant-item.start)/day,leap:item.leap}:null
}
function lunar(date){
 const h=official(date);if(h)return h
 const p=Object.fromEntries(lunarFmt.formatToParts(new Date(date)).map(it=>[it.type,it.value]))
 return {year:Number(p.relatedYear),month:parseInt(p.month,10),leap:/bis|leap/i.test(p.month),date:+p.day}
}
const newYears=new Map(),months=new Map()
function newYear(y){
 if(!newYears.has(y)){
  let first=Date.UTC(y,0,19,4),last=Date.UTC(y,1,23,4)
  while(last-first>day){
   const mid=first+Math.floor((last-first)/(2*day))*day
   if(lunar(mid).year<y)first=mid;else last=mid
  }
  newYears.set(y,last)
 }
 return newYears.get(y)
}
function monthList(y){
 if(!months.has(y)){
  let start=newYear(y),end=newYear(y+1),result=[]
  for(let i=0;start<end&&i<13;i++){
   const t=lunar(start),next=start+(lunar(start+29*day).date===1?29:30)*day
   result.push({index:t.month-1,name:(t.leap?'闰':'')+cnMonths[t.month-1]+'月',start:stamp(start),end:stamp(next-day),leap:t.leap})
   start=next
  }
  months.set(y,result)
 }
 return months.get(y)
}
const table=[
'廉贞 破军 武曲 太阳','天机 天梁 紫微 太阴','天同 天机 文昌 廉贞','太阴 天同 天机 巨门','贪狼 太阴 右弼 天机',
'武曲 贪狼 天梁 文曲','太阳 武曲 太阴 天同','巨门 太阳 文曲 文昌','天梁 紫微 左辅 武曲','破军 巨门 太阴 贪狼'
].map(s=>s.split(' '))
const si='禄权科忌', gz=y=>stems[mod(y-4,10)]+branches[mod(y-4)]
// Civil dates are represented by UTC date fields throughout the chart. The
// day pillar uses the same midnight boundary as Sky.fourPillars (JDN + 49).
const cnDays='初一 初二 初三 初四 初五 初六 初七 初八 初九 初十 十一 十二 十三 十四 十五 十六 十七 十八 十九 二十 廿一 廿二 廿三 廿四 廿五 廿六 廿七 廿八 廿九 三十'.split(' ')
const addDays=(iso,n)=>stamp(Date.parse(iso)+n*day)
function daily(month,iso){
 if(iso<month.start||iso>month.end)return null
 const serial=Date.parse(iso)/day,offset=serial-Date.parse(month.start)/day
 if(!Number.isInteger(offset)||stamp(serial*day)!==iso)return null
 const pillar=serial+2440588+49
 return {iso,name:cnDays[offset],num:offset+1,i:mod(month.i+offset),
   gan:mod(pillar,10),gz:stems[mod(pillar,10)]+branches[mod(pillar)]}
}
function hourly(date,index){
 if(!Number.isInteger(index)||index<0||index>11)return null
 const gan=mod(date.gan*2+index,10)
 const hour=n=>String(n).padStart(2,'0')
 const span=index?hour(2*index-1)+'–'+hour(2*index+1)+' 时':'00–01、23–24 时'
 return {i:mod(date.i+index),index,gan,gz:stems[gan]+branches[index],span}
}
function flying(z){
 const edges=z.ps.map(p=>z.hua(p.stem).map(h=>({...h,from:p.i})))
 const all=edges.flat(),incoming=z.ps.map(p=>all.filter(e=>e.i===p.i))
 // Following one transformation on a finite chart must return to a
 // previously visited palace. Include the closing edge once, even on a loop.
 function path(from,j){
  const visited=new Set(),steps=[]
  while(!visited.has(from)){
   visited.add(from)
   const edge=edges[from][j]
   steps.push(edge)
   from=edge.i
  }
  return steps
 }
 return {edges,incoming,path,self:all.filter(e=>e.from===e.i)}
}
function chart(birth){
 const z=ziwei(birth.date,birth.time)
 const m=branches.indexOf(z.ming),s=branches.indexOf(z.shen),by=z.year,g=mod(by-4,10),b=mod(by-4)
 const female=birth.sex!=='M',yang=g%2===0,dir=yang===female?-1:1,step=female?-1:1
 const first=[10,7,4,1][b%4]
 const ps=z.palaces.map((p,i)=>({...p,i,id:mod(m-i),aux:[],stem:mod(2*((g%5)+1)+mod(i-2),10)}))
 const pos={}
 ps.forEach(p=>p.stars.forEach(k=>pos[k]=p.i))
 const lu=[2,3,5,6,5,6,8,9,11,0][g]
 const [k,y]=[[1,7],[0,8],[11,9],[11,9],[1,7],[0,8],[1,7],[6,2],[3,5],[3,5]][g]
 const aux={文昌:10-z.hour,文曲:4+z.hour,左辅:3+z.month,右弼:11-z.month,天魁:k,天钺:y,禄存:lu,天马:[2,11,8,5][b%4],擎羊:lu+1,陀罗:lu-1,火星:[2,3,1,9][b%4]+z.hour,铃星:(b%4===2?3:10)+z.hour,地劫:11+z.hour,地空:11-z.hour,红鸾:3-b,天喜:9-b}
 for(const [key,v] of Object.entries(aux)){pos[key]=mod(v);ps[pos[key]].aux.push(key)}
 function hua(gan){return table[gan].map((star,j)=>({star,h:si[j],i:pos[star],j}))}
 const life=hua(g)
 const decades=Array.from({length:12},(_,j)=>{
   const i=mod(m+dir*j),a=z.begin+10*j,start=by+a-1,gan=ps[i].stem
   return {j,i,a,to:a+9,start,end:start+9,gan,hua:hua(gan)}
 })
 const maxYear=decades[11].end
 function annual(yr){
  if(!Number.isInteger(yr)||yr<by||yr>maxYear)return null
  const age=yr-by+1,j=Math.floor((age-z.begin)/10),major=decades[j]||null
  const minor=mod(first+(age-1)*step),tai=mod(yr-4),gan=mod(yr-4,10)
  const dou=mod(tai-(z.month-1)+z.hour),d=j>=0?major.i:null
  const luck=hua(gan)
  return {yr,age,minor,tai,major,d,gan,dou,hua:luck,gz:gz(yr),start:stamp(newYear(yr)),end:stamp(newYear(yr+1)-day),
   months:()=>monthList(yr).map(x=>({...x,i:mod(dou+x.index),gan:mod((gan%5+1)*2+x.index,10)}))}
 }
 return {...z,ps,by,m,s,g,b,dir,step,first,female,yang,pos,life,decades,maxYear,annual,hua}
}
globalThis.ZTime={chart,gz,mod,branches,stems,lunar,monthList,newYear,stamp,cnMonths,official,daily,hourly,addDays,flying}
})()
