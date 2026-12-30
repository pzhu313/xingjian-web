/* 同日合参。所有数据均在本机临时计算。日期沿用各盘的东八区民用日。 */
(() => {
'use strict'
const day=86400000
const iso=ms=>new Date(ms).toISOString().slice(0,10)
const move=(d,n)=>iso(Date.parse(d)+n*day)
const bound=(d,a,b)=>d<a?a:d>b?b:d
const dot=d=>d.replaceAll('-','.')
const syms=['紫微','印度','西洋']
const ids=['ziwei','india','west']
const topics=[
  ['事业',8,10,10,'怎样的职责，值得我再投入一年？','把最近做过的一件事写成三行，分别记下你做了什么、谁在用、下一步由谁决定。'],
  ['感情',2,7,7,'我期待的承诺，对方也这样理解吗？','选一件双方都愿意再做的小事，约好时间，看看各自希望怎样安排。'],
  ['财富',4,2,2,'哪种投入真正给生活留出了余地？','选一笔反复发生的开销，记录它节省的时间和带来的负担。'],
  ['深造',10,9,9,'想学的东西，能否用一个小问题来检验？','把一个难点讲给外行听，记下说不清楚的地方，下次就从那里开始。'],
  ['家庭',9,4,4,'什么样的日常，会让我有回家的感觉？','试着调整一项家务安排，观察谁更轻松了，谁还需要帮忙。'],
  ['人际',7,11,11,'哪些关系里，我能自在地提出请求？','回忆最近一次合作，写下双方各自提供了什么，以及下一次想改变的地方。'],
  ['迁移',6,12,9,'换个环境后，我想保留哪些习惯？','找一位有过类似经历的人，具体聊聊迁移后普通的一天怎样度过。'],
  ['创作',3,5,5,'哪件作品值得先做一个小样？','给一位真实读者看初稿，只问他最愿意继续了解哪一部分。'],
  ['自我',0,1,1,'今天哪项选择最像我自己？','找出一件出于习惯答应的事，想想如果重新选择，会保留或改变什么。']
]
const mark=['流日命宫或日四化入主题宫','行运月亮在主题宫','主题宫主星受到 1° 内主要相位']
const b=(key,label,extra='')=>`<button type="button" data-atlas="${key}" ${extra}>${label}</button>`
const chip=(k,l,on)=>b(k,l,`aria-pressed="${on}"`)
const first=d=>d.slice(0,8)+'01'
const last=d=>iso(Date.UTC(+d.slice(0,4),+d.slice(5,7),0))
const monthShift=(d,n)=>{
  const m=iso(Date.UTC(+d.slice(0,4),+d.slice(5,7)-1+n,1))
  return bound(m.slice(0,8)+d.slice(8),m,last(m))
}
let model
const reset=()=>{model=null}
function getModel(birth){
  if(model?.birth===birth)return model
  const z=ZTime.chart(birth),j=JTime.chart(birth)
  const min=birth.date,max=[move(min,43829),z.annual(z.maxYear).end,'2099-12-31'].sort()[0]
  model={birth,z,j,min,max,topic:0,date:'',pin:'',days:new Map(),years:new Map(),filter:'all'}
  return model
}
function setDate(birth,d){
  const m=getModel(birth)
  m.date=bound(d,m.min,m.max)
  return m.date
}
// Keep only the working months in memory. Private reports never enter the export.
function sample(m,d){
  if(m.days.has(d))return m.days.get(d)
  const {birth,z,j}=m
  const ly=ZTime.lunar(d).year
  if(!m.years.has(ly))m.years.set(ly,z.annual(ly))
  const y=m.years.get(ly),month=y.months().find(x=>x.start<=d&&x.end>=d)
  const daily=ZTime.daily(month,d)
  const at=list=>list.find(x=>x.start<=d&&d<x.end)
  const major=at(j.major),sub=at(major.sub),minor=at(sub.sub)
  const transit=JTime.transit(birth,d)
  const w=WTime.chart(birth,d)
  const result={d,y,month,daily,dh:z.hua(daily.gan),layers:[major,sub,minor],transit,w}
  if(m.days.size>=96)m.days.delete(m.days.keys().next().value)
  m.days.set(d,result)
  return result
}

function evaluate(m,d){
  const {z,j}=m
  const {y,month,daily,dh,layers,transit,w}=sample(m,d)
  const [topic,zi,ji,wi]=topics[m.topic],pal=z.ps.find(p=>p.id===zi)
  const jp=j.charts[0],jh=jp.houses[ji-1],wh=w.natal.houses[wi-1]
  const touched=dh.filter(x=>x.i===pal.i)
  const links=w.transit.aspects.filter(x=>x.b===wh.lord)
  const exact=links.filter(x=>x.orb<=1)
  const moon=transit[1],hit=[daily.i===pal.i||!!touched.length,moon.house===ji,!!exact.length]
  const aspects=xs=>xs.map(x=>`${x.a}${x.type}本命${x.b}（${x.orb.toFixed(2)}°，${x.state}）`).join('、')
  const hua=xs=>xs.map(x=>x.star+'化'+x.h).join('、')
  const inHouse=transit.filter(p=>p.house===ji).map(p=>p.name)
  const stage=layers.map(x=>x.lord).join(' → ')
  const zstars=pal.stars.length?pal.stars.join('、'):'借对宫'+z.ps[(pal.i+6)%12].stars.join('、')
  const zlayers=[['生年',z.life],['大限',y.major?.hua||[]],['流年',y.hua],['流月',z.hua(month.gan)],['流日',dh]]
    .flatMap(([label,xs])=>xs.filter(x=>x.i===pal.i).map(x=>label+' · '+x.star+'化'+x.h))
  const jpLord=jp.planets.find(p=>p.name===jh.lord)
  const roles=layers.flatMap((x,i)=>x.lord===jh.lord?['大运','分运','小运'][i]:[])
  const wpLord=w.natal.planets.find(p=>p.name===wh.lord)
  const lines=[
    [pal.name+' · '+zstars,`流月命宫在${z.ps[month.i].name}，流日命宫在${z.ps[daily.i].name}。${touched.length?hua(touched)+'入'+pal.name+'。':'今日四化未直接飞入'+pal.name+'。'}`,
      zlayers.length?'各层飞入本宫的四化有'+zlayers.join('，')+'。':'所查五层没有四化直接飞入本宫，可从对宫和三方继续读。','pal:'+pal.i,'看'+pal.name],
    [`D1 第${ji}宫 · ${jh.lord}守护`,`月亮在第${moon.house}宫，${moon.star}第${moon.pada}足。${inHouse.length?'经过第'+ji+'宫的有'+inHouse.join('、')+'。':'九曜暂无经过第'+ji+'宫。'}`,
      `本命${jh.lord}落第${jpLord.house}宫${roles.length?'，同时主管当前'+roles.join('与'):''}。大运至小运为${stage}，预计 ${dot(layers[2].end)} 交小运。`,'house:'+ji+':0','看第'+ji+'宫'],
    [`第${wi}宫 · ${wh.lord}守护`,links.length?aspects(links)+'。':`行运十星与本命${wh.lord}在 3° 内没有形成主要相位。`,
      `本命${wh.lord}落在${Sky.sign(wpLord.lon)}第${wpLord.house}宫。年限行至第${w.profHouse}宫，由${w.natal.houses[w.profHouse-1].lord}守护。次限月亮在第${w.progress.planets[1].house}宫。`,'house:'+wi,'看第'+wi+'宫']
  ]
  return {d,topic,hit,lines,dateNote:`${y.gz}年${month.name}${daily.name} · ${daily.gz}日`,stage,
    facts:[z.ps[daily.i].name,hua(touched)||'—',stage,moon.star+'第'+moon.pada+'足',moon.house,wh.lord,aspects(links)||'—'],
    compare:[z.ps[daily.i].name+(touched.length?' · '+hua(touched):''),moon.star+moon.pada+'足 · 第'+moon.house+'宫 · '+layers[2].lord+'小运',exact.length?aspects(exact):'1° 内无主要相位']}
}
const daysIn=m=>{
  const days=[]
  for(let d=first(m.date);d<=last(m.date);d=move(d,1))days.push(d<m.min||d>m.max?{d,disabled:true}:evaluate(m,d))
  return days
}
const csv=m=>{
  const body=daysIn(m).filter(x=>!x.disabled).map(x=>[x.d,x.topic,x.dateNote,...x.hit.map(h=>h?'●':''),...x.facts])
  const headings=['公历日（UTC+8）','主题','农历与日柱',...mark,'流日命宫所叠本命宫','日干飞入主题宫','印度三级运主','行运月宿','月亮行经本命宫','西洋主题宫主星','正午行运相位（3°内）']
  return '\ufeff'+[headings,...body].map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')
}
function compare(m,sel){
  const pin=evaluate(m,m.pin)
  if(m.pin===m.date)return `<p class="ax-prompt">已固定 ${dot(m.pin)}。在月历中再选一天，即可比较变化。</p>`
  return `<div class="ax-diff" aria-label="双日对照"><b>主题</b>${b('date:'+pin.d,dot(pin.d)+' ↗')}<b>${dot(sel.d)}</b>${syms.map((name,i)=>`<span>${name}</span><span>${pin.compare[i]}</span><span>${sel.compare[i]}</span>`).join('')}</div>`
}
function calendar(m,sel,today){
  const days=daysIn(m),start=(new Date(first(m.date)).getUTCDay()+6)%7
  const matches=x=>m.filter==='all'||(m.filter==='two'?x.hit.filter(Boolean).length>=2:x.hit[+m.filter])
  const list=days.filter(x=>!x.disabled&&matches(x))
  const next=list.find(x=>x.d>m.date)||list[0]
  const cal=days.map(x=>{
    const n=Number(x.d.slice(8))
    if(x.disabled)return `<button disabled>${n}</button>`
    const hits=x.hit.map((v,i)=>v?syms[i]:'').filter(Boolean)
    const marks=x.hit.map((h,i)=>`<i class="ax-m${i} ${h?'lit':''}"></i>`).join('')
    return b('date:'+x.d,`${n}<span aria-hidden="true">${marks}</span>`,`class="${matches(x)?'':'ax-dim'}" aria-label="${x.d} ${hits.join('、')||'无标记'}" aria-pressed="${x.d===m.date}" ${x.d===today?'aria-current="date"':''}`)
  }).join('')
  return `<div class="ax-month" id="ax-cal" tabindex="-1">
    <div class="ax-switch">${b('month:-1','‹','aria-label="上个月" '+(first(m.date)<=m.min?'disabled':''))}
    <input id="ax-date" type="date" aria-label="合参日期" min="${m.min}" max="${m.max}" value="${m.date}">
    ${b('month:1','›','aria-label="下个月" '+(last(m.date)>=m.max?'disabled':''))}
    ${b('date:'+today,'今天',today>m.max?'disabled':'')}</div>
    <div class="ax-grid">${Array.from('一二三四五六日',d=>'<small>'+d+'</small>').join('')}${'<span></span>'.repeat(start)}${cal}</div>
    <div class="ax-filter" aria-label="突出显示日期">${['全部',...syms,'多盘'].map((v,i)=>{const k=['all','0','1','2','two'][i];return chip('filter:'+k,v,m.filter===k)}).join('')}</div>
    ${m.filter!=='all'?`<div class="ax-match">${m.filter==='two'?'至少两盘有标记':syms[m.filter]+'有标记'} · 本月 ${list.length} 天${next?b('date:'+next.d,'跳到 '+dot(next.d.slice(5))+' →'):''}</div>`:''}
    <div class="ax-mobile">${b('show','查看 '+dot(m.date.slice(5))+' 的'+sel.topic+'合参 ↓')}</div>
    <div class="ax-legend">${mark.map((v,i)=>`<p><i class="ax-m${i} lit"></i>${syms[i]}　${v}</p>`).join('')}</div>
    <details><summary>月历标记怎样计算？</summary><p>每个主题选取一个本命宫作观察起点。紫微依流月命宫逐日顺推，用当日天干取四化。印度以 D1 整宫为底看月亮。西洋按传统守护星，检查行运十星与宫主星的合、冲、刑、拱、六合。日历以 1° 筛选，详解列出 3° 以内的相位。这里的范围独立于西洋盘自选的容许度。</p><p>两种行运均取北京时间正午，可能错过日内短时相位。颜色表示计算条件，数量无吉凶之分。日期范围取三盘共同可查区间。</p></details>
  </div>`
}


function note(){
  const m=model,x=evaluate(m,m.date)
  const text=x=>x.d+'　'+x.dateNote+'\n\n'+x.lines.map((v,i)=>syms[i]+' · '+v.slice(0,3).join('\n')).join('\n\n')
  return {title:x.d+' · '+x.topic+' · 三盘合参',prompt:topics[m.topic][4],
    context:text(x)+(m.pin&&m.pin!==x.d?'\n\n对照日\n'+text(evaluate(m,m.pin)):'')+'\n\n'+topics[m.topic][5]}
}
function render(birth,today){
  const m=getModel(birth)
  if(!m.date)setDate(birth,today)
  const sel=evaluate(m,m.date),topic=topics[m.topic]
  return `<div class="ax">
    <div class="ax-topics" role="group" aria-label="合参主题">${topics.map((v,i)=>chip('topic:'+i,v[0],m.topic===i)).join('')}</div>
    <div class="ax-layout">
      ${calendar(m,sel,today)}
      <section class="ax-day" id="ax-detail" tabindex="-1" aria-live="polite">
        <div class="ax-row"><small>${dot(sel.d)}　·　${sel.dateNote}</small>${b('pin',m.pin?'取消固定':'固定对照日')}</div>
        ${m.pin?compare(m,sel):''}
        <h3>${topic[4]}</h3>
        ${sel.lines.map(([label,headline,detail,action,link],i)=>`<section class="ax-item ax-m${i}"><div class="ax-row"><h4><i class="${sel.hit[i]?'lit':''}"></i>${syms[i]}　${label}</h4>${b('open:'+ids[i]+':'+action,link+' ↗')}</div><p>${headline}${detail}</p></section>`).join('')}
        <div class="ax-mobile">${b('back','↑ 返回月历')}</div><div class="ax-end"><p>${topic[5]}</p><div class="ax-row">${b('note','存入手记','class="primary"')}${b('csv','导出整月 CSV')}<button data-do="print">打印</button></div></div>
      </section>
    </div>
    <small class="ax-tail">北京时间正午 · 按主题选取观察宫位，点击宫名可回查各盘。同一符号在各体系中的含义不同，解读仅供自我观察。</small>
  </div>`
}
function act(k,birth){
  const m=getModel(birth),[op,v]=k.split(':')
  if(op==='topic'&&topics[+v])m.topic=+v
  if(op==='pin')m.pin=m.pin?'':m.date
  if(op==='date'&&/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&iso(Date.parse(v))===v)setDate(birth,v)
  if(op==='month')setDate(birth,monthShift(m.date,+v))
  if(op==='filter')m.filter=v
  return m.date
}
// Compare discrete placements minute by minute, including a change of civil date.
function clock(birth){
  const center=Date.parse(birth.date+'T'+birth.time+':00Z'),rows=[]
  for(let t=-60;t<=60;t++){
    const at=new Date(center+t*60000).toISOString(),d=at.slice(0,10),time=at.slice(11,16)
    const s=Sky.calc(d,time,birth.lon,birth.lat),z=ziwei(d,time)
    const asc=(s.asc-s.ayanamsa+360)%360
    const row={d,time,t,values:[z.ming+' · '+z.shen+' / '+z.ju,z.palaces.find(x=>x.branch===z.ming).stars.join('、')||'空宫',
      Sky.sign(asc),Sky.sign(JTime.project(asc,9)),Sky.sign(JTime.project(asc,10)),s.star+'第'+(1+Math.floor(s.vedicMoon*108/360)%4)+'足',Sky.sign(s.asc),Sky.sign(s.mc)]}
    rows.push(row)
  }
  const labels=['命身 · 五行局','命宫主星','D1 上升','D9 上升','D10 上升','月宿','西洋上升','西洋天顶']
  const changes=rows.slice(1).flatMap((r,i)=>{
    const diff=r.values.flatMap((v,j)=>v===rows[i].values[j]?[]:labels[j]+'变为'+v)
    return diff.length?[{r,diff}]:[]
  })
  const stamp=r=>(r.d!==birth.date?(r.t<0?'前日 ':'次日 '):'')+r.time
  function table(t){
    const a=rows[60],r=rows[t+60]
    return `<div class="ax-diff"><b>位置</b><b>原档 ${stamp(a)}</b><b>试算 ${stamp(r)}</b>${labels.map((name,i)=>`<span>${name}</span><span>${a.values[i]}</span><span class="${a.values[i]===r.values[i]?'':'ax-changed'}">${r.values[i]}</span>`).join('')}</div>`
  }
  const list=changes.map(({r,diff})=>`<button data-minute="${r.t}">${stamp(r)}　${diff.join('，')} ↗</button>`).join('')
  return {table,html:`<p>在记录前后各一小时内，逐分钟查看三盘的落点。拖动滑块或点下方交界时刻试算，档案保持原样。</p>
    <label>试算时刻　<output id="ax-offset">+5 分钟</output><input id="ax-minute" type="range" min="-60" max="60" value="5"></label>
    <div id="ax-result">${table(5)}</div>
    <details open class="ax-times"><summary>找到 ${changes.length} 个变化时刻</summary>${list||'<small>所列落点在此区间内保持不变。</small>'}</details>
    <small>取北京时间，按整分钟比对星座和宫位。近似星历在交界处可能有偏差。此处只能看出生时间误差如何影响排盘，无法推定实际出生时刻。</small>`}
}
globalThis.Atlas=Object.freeze({render,reset,act,clock,note,setDate,date:()=>model?.date,csv:()=>csv(model)})
})()

