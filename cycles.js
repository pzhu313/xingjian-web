/* 周期边界与逐领域解读。UTC 日期仅作为北京时间的日历标签。 */
(() => {
'use strict'
const DAY=86400000, iso=n=>new Date(n).toISOString().slice(0,10)
const list=['综合','事业','工作','跳槽','财富','深造','爱情','婚姻','子女']
const periods=['day','week','month','quarter','year']
const targets=[[0,1,7,2,4,3,5,6],[0,6,5,7],[2,4,6,1],[7,5,4,2],[3,6,5,2],[2,5,0,6],[3,1,4,7],[1,6,3,0],[1,5,0,2]]
const house=[1,10,6,9,2,9,5,7,5]
const pivots=[
 ['你想成为什么样的人','最自然的情绪反应','把事情讲明白的能力','愿意为之付出时间的东西','开始做事的冲劲','看待未来的眼光','自己立下的规矩','别人最先看见的那一面'],
 ['你希望留下的代表作','','','','','职业发展的空间','长期积累的专业信用','别人怎样认识你的专长'],
 ['','处理琐事时的心情','信息在同事之间的传递','','从讨论转到执行的效率','','手上的责任与期限',''],
 ['','','面谈中容易遗漏的条件','','主动试探新机会的勇气','新环境能教会你的东西','','初次见面给人的印象'],
 ['','','账目背后未写明的条件','什么值得付费','','想把资源投到哪里的愿景','长期承担得起的开销',''],
 ['独立判断的能力','','阅读和表达的方式','','','追问一个大问题的兴趣','枯燥练习的耐力',''],
 ['','关系里的安全感','','对亲密的想象','主动靠近的分寸','','','你在相识之初给人的感觉'],
 ['你想保留的个人空间','共同生活的情绪温度','','两个人愿意共享的体验','','','承诺如何落到分工上',''],
 ['成年人如何以身作则','感受被接住的需要','大人与孩子的表达差异','','','孩子探索世界的好奇心','','']
]
const ways=['把目光移向','留意','不妨谈谈','值得细看的是','别忽视','可以重新认识','先弄清']
const angleNames=['合相','六合','刑相','三合','对冲'],angles=[0,60,90,120,180]
const keys=['sun','moon','mercury','venus','mars','jupiter','saturn','asc']
const planets=['太阳','月亮','水星','金星','火星','木星','土星','上升点']
const focus=[[1,1.5,1.1,1,.88,.54,.55],[1,.7,1,1,1,.74,.7],[1,.38,.85,.81,1,.9,.9],[.86,.28,.7,.68,1,1.25,1.25],[.75,.22,.6,.6,.95,1.5,1.5]]
const lens=['表达个人意愿','保护熟悉的节奏','把话说清楚','分辨喜爱和需要','直接采取行动','试一条新路','划清责任范围']
const calendar=(k,d)=>{
 const t=Date.parse(d+'T00:00Z'),x=new Date(t),y=x.getUTCFullYear(),m=x.getUTCMonth()
 if(k==='day')return d
 if(k==='week')return iso(t-((x.getUTCDay()+6)%7)*DAY)
 return iso(Date.UTC(y,k==='year'?0:k==='quarter'?m-m%3:m,1))
}
function move(k,d,n=1){
 const x=new Date(calendar(k,d)+'T00:00Z')
 if(k==='day'||k==='week')x.setUTCDate(x.getUTCDate()+n*(k==='day'?1:7))
 else x.setUTCMonth(x.getUTCMonth()+n*({month:1,quarter:3,year:12})[k])
 return iso(x)
}
const sDate=d=>Number(d.slice(5,7))+'月'+Number(d.slice(8))+'日'
function span(d,end){return d===end?d:d+' 至 '+end}
function windows(k,start,end){
 const m=Date.parse(start),n=(Date.parse(end)-m)/DAY+1
 const cuts=[
 [0,1],[0,3,7],[0,10,20,n],[0,Math.floor(n*.2),Math.floor(n*.4),Math.floor(n*.6),Math.floor(n*.8),n],
 [0,2,4,6,8,10,12].map(i=>(Date.parse(move('month',start,i))-m)/DAY)
 ][k]
 return cuts.slice(1).map((v,i)=>{
 const a=cuts[i],len=v-a, samples=Math.min(len,[1,4,10,10,16][k])
 return {label:k===0?'当日':k===4?(i*2+1)+'—'+(i*2+2)+'月':sDate(iso(m+a*DAY))+'至'+sDate(iso(m+(v-1)*DAY)),days:Array.from({length:samples},(_,j)=>iso(m+(a+(samples===1?0:Math.round(j*(len-1)/(samples-1))))*DAY))}
 })
}
const chars=s=>(s.match(/[\u3400-\u9fff]/g)||[]).length
function reading(kind,input,natal,at){
 const k=periods.indexOf(kind),start=calendar(kind,input),end=move('day',move(kind,start),-1)
 const base=shortPeriod(kind,start,natal,at)
 const groups=windows(k,start,end)
 const ascSign=Math.floor(natal.asc/30)
 const data=groups.map(g=>g.days.flatMap(date=>{
 const sky=at(date)
 return keys.slice(0,7).flatMap((key,i)=>keys.map((n,j)=>{
 const diff=Math.abs((sky[key]-natal[n]+540)%360-180)
 const a=angles.reduce((p,x,index)=>Math.abs(diff-x)<Math.abs(diff-angles[p])?index:p,0)
 const error=Math.abs(angles[a]-diff)
 const sign=Sky.sign(sky[key]),pos=(Math.floor(sky[key]/30)-ascSign+12)%12+1
 const hard=a===2||a===4
 return {date,sky,i,j,a,hard,error,sign,pos,id:i*2+Number(hard)}
 }))
 }))
 const orbitUsed=new Set()
 const used=data.map(()=>new Map()),same=data.map(()=>new Map())
 const fields=list.map((name,index)=>{
 const lib=Domains[name], chosen=new Set(),picked=new Set()
 const blocks=data.map((arr,part)=>{
 let best=-1,point=null
 const indexTargets=targets[index]
 for(const x of arr){
 const rank=indexTargets.indexOf(x.j)
 if(rank<0||chosen.has(x.id))continue
 const key=x.i*10+x.j
 const score=focus[k][x.i]*(1-.083*rank)*(x.pos===house[index]?1.6:1)*
 (picked.has(x.i)?.43:1)/(1+x.error*.77)/(1+(used[part].get(key)||0)*4)/(1+(same[part].get(x.i)||0)*.45)
 if(score>best){point=x;best=score}
 }
 const {i,j,a,error,id,sign,pos,sky,date,hard}=point
 const key=i*10+j
 used[part].set(key,1+(used[part].get(key)||0));same[part].set(i,1+(same[part].get(i)||0));chosen.add(id);picked.add(i)
 const choice=Math.floor(Date.parse(date)/DAY)+index+k+(k===0?0:j+Math.floor(sky.moon/30))
 const [title,idea,example,action]=((choice%2===0&&globalThis.Alt?.[name])||lib)[id]
 const body=planets[i],target=planets[j],degree=Math.floor((sky[keys[i]]%30)*10)/10
 const pivot=pivots[index][j]
 const offset=Math.max(.0,error).toFixed(1)
 const stamp=k?sDate(date):'今天'
 
 const sub=Sky.sign(natal[keys[j]]),intrinsic=planets[j]+'在'+sub
 const facet=[`${stamp}正午，${body}行至${sign}，与本命${target}呈${angleNames[a]}。${ways[i]}${pivot}。`,
 `${stamp}的${body}与本命${target}形成${angleNames[a]}。${pivot}，是这段时间值得关心的事。`,
 `从${stamp}的${body}和本命${target}的${angleNames[a]}看，${pivot}尤其值得留意。`,
 `${stamp}，落在${sign}的${body}与本命${target}呈${angleNames[a]}。这里牵动的是「${pivot}」。`,
 `${stamp}，${body}经过你的第${pos}宫，与本命${target}形成${angleNames[a]}。可以先关注「${pivot}」。`]
 const intro=error>5?`${stamp}正午，${body}在${sign}，经过本命整宫制第${pos}宫。可以从「${lens[i]}」的角度看${pivot}。`:facet[(index+part+i+Math.floor(sky.moon/30))%facet.length]
 const half=groups[part].days
 const distAt=d=>Math.abs(Math.abs((at(d)[keys[i]]-natal[keys[j]]+540)%360-180)-angles[a])
 const delta=distAt(move('day',date,1))-error
 const firstDay=half[0],lastDay=half.at(-1)
 const direction=delta<-.15?0:delta>.15?1:2
 const zStart=Sky.sign(at(firstDay)[keys[i]]),zEnd=Sky.sign(at(lastDay)[keys[i]])
 let trend=''
 if(k){
   const trans=half.map(d=>[d,distAt(d)]),near=trans.filter(([,e])=>e<4)
   if(near.length>1&&error<=5)trend=`本段${half.length}次取样中，有${near.length}次相位偏差小于四度，${sDate(trans.reduce((x,y)=>x[1]<y[1]?x:y)[0])}最接近标准角度。可以把${sDate(near[0][0])}与${sDate(near.at(-1)[0])}的实际感受放在一起比较。`
   else if(zStart!==zEnd)trend=`${sDate(firstDay)}，${body}还在${zStart}，${sDate(lastDay)}已在${zEnd}。留心这两天自己对「${pivot}」的看法有没有改变。`
   else trend=`这一段的首末两次取样，${body}都落在${zEnd}。谈到${pivot}，你更想保留哪一种做法，哪一点值得重新商量？`
 }else if(error<=5 && (index===0||index===6||index===3)){
   const next=distAt(move('day',date,1)).toFixed(1)
   const anglesTomorrow=`明天正午，${body}与本命${target}的相位偏差将由 ${offset}° 变为 ${next}°。`
   const frames=index===0?['角度逐渐收紧。若同一件事反复牵动情绪，试着讲清它和你长期在意的事有什么关系。','角度已经开始散开。等过一夜再读今天的记录，你也许能认出当时忽略的一种选择。','角度变化很小。把今天的判断留到明天对照，看看哪些想法值得延续。']:
   index===3?['若正考虑换岗，趁着问题还清晰，留一条明天能向业内朋友求证的疑问。','如果今天有离开的冲动，隔一天再看，区分短暂的不愉快和长期的不匹配。','两天之间变化不大。若有意换环境，可以保持同一套标准，多读一份真实的岗位描述。']:
   ['如果有想了解的人，下一次相处时可以多留意对方是否也对你的生活有好奇心。','第一印象可能慢慢淡下来。等感觉平静一些，再看你喜欢的究竟是哪一个细节。','适合再给彼此一次自然交流的机会。若还没有心仪的人，可以想想自己在哪种场合最自在。']
   trend=anglesTomorrow+frames[direction]
 }
 const named=`你的本命${intrinsic}。${stamp}正午，行运${body}与它呈${angleNames[a]}，可以多留心「${pivot}」。`
 let paragraphs=[error<=5&&(index+part+Math.floor(sky.moon/30))%4===0?named+idea:intro+idea]
 if(k||((index+Math.floor(sky.moon/30)+i)%2===0))paragraphs.push(example)
 if(k||paragraphs.length===1||chars(paragraphs.join(''))<128)paragraphs.push(action)
 if(k===0&&chars(paragraphs.join(''))<120&&paragraphs.length===2)paragraphs=[intro+idea,example,action]
 if(trend&&(k===0||part===0||part===groups.length-1)&&!orbitUsed.has(trend)){paragraphs.push(trend);orbitUsed.add(trend)}
 const ref=`${date} 12:00 · ${body} ${sign} ${degree}° · ${error<=5?'本命'+target+' '+angleNames[a]+' / 偏差 '+offset+'°':'整宫制第 '+pos+' 宫'}`
 return {label:groups[part].label,title,paragraphs,ref}
 })
 return {name,blocks}
 })
 const wc=fields.reduce((s,f)=>s+f.blocks.reduce((v,b)=>v+chars(b.paragraphs.join('')),0),0)
 return {...base,fields,kind,start,end,wc,samples:groups.reduce((n,g)=>n+g.days.length,0)}
}
globalThis.readPeriod=reading
globalThis.Cycle={first:calendar,shift:move,periods,span,list,chars,min:[1000,3000,5000,8000,10000]}
})()
