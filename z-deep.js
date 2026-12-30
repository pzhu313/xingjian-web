/* 紫微斗数 · 各层宫职按固定地支索引换算，星位不移动。 */
(() => {
'use strict'
function view(ctx){
const T=ZTime,{stems,branches,mod,hourly,daily,addDays}=T
const P=ZPalaces,S=ZStars,si='禄权科忌'
const {z,y,st,day,month,months,mo,today,btn,tag,box,para,fmt,short,grid,gzPal,title,stars,lookup,near,pLink,themes,types,auxNotes}=ctx
const {ps}=z,{date,hour,role}=st
const times=Array.from({length:12},(_,i)=>hourly(day,i)),moment=times[hour]
const layer=(name,i,gan,term)=>({name,i,gan,term,hua:gan==null?[]:z.hua(gan)})
const levels=[
 layer('本命',z.m,z.g,T.gz(z.by)+'年生'),
 layer('大限',y.d,y.major?.gan,y.major?y.major.start+'–'+y.major.end:'起限前'),
 layer('流年',y.tai,y.gan,y.yr+' · '+y.gz+'年'),
 layer('流月',month.i,month.gan,month.name+' · '+short(month.start)+' 起'),
 layer('流日',day.i,day.gan,fmt(date)+' · '+day.gz+'日'),
 layer('流时',moment.i,moment.gan,moment.gz+'时 · '+moment.span)
]
const ix=levels[st.layer]?.i==null?2:st.layer,chosen=levels[ix]
const here=mod(chosen.i-role),topic=P[role],pal=(i,l=chosen)=>P[mod(l.i-i)]
const monthsStart=y.yr===z.by&&mo===0,monthsEnd=y.yr===z.maxYear&&mo===months.length-1
const dayStart=monthsStart&&date===month.start,dayEnd=monthsEnd&&date===month.end
const jump=(offset,txt,disabled=false)=>btn('day:'+addDays(date,offset),txt,false,disabled?'disabled':'')
const badge=h=>`<b class="zh${h.j}">${h.star}化${h.h}</b>`
const transformLabel=(l,i)=>l.hua.filter(h=>h.i===i).map(badge).join('')
const meta=(i)=>`<small>${gzPal(i)} · 本命${title(i)}</small>`
const byPalace=(key,active)=>`<div class="zp-pills zd-pals">${P.map(({name},id)=>btn(key+':'+mod(z.m-id),name,mod(z.m-id)===active)).join('')}</div>`
const through=levels.filter(l=>l.i!==null)
const touch=(i)=>through.flatMap(l=>l.hua.filter(h=>h.i===i).map(h=>`<span>${l.name} ${badge(h)}</span>`))
const on=st.tab==='layers'
const switches=`<div class="zd-switch">${btn('plain','原盘',!on)}<span>叠盘</span>${levels.map((l,k)=>btn('layer:'+k,l.name,ix===k&&on,l.i===null?'disabled title="尚未起限"':'')).join('')}</div>`
function board(){
 const cells=ps.map((o,i)=>{
   const item=pal(i),marks=chosen.hua.filter(h=>h.i===i).map(h=>h.h).join('')
   const spot=`grid-area:${Math.ceil(grid[i]/4)}/${(grid[i]-1)%4+1}`
   const note=ix===0?(o.i===z.s?'身宫':''):o.name
   return btn('role:'+mod(chosen.i-i),`<small>${gzPal(i)}${o.i===z.s?' · 身':''}</small><strong>${item.name}</strong><span>${o.stars.join(' ')||'空宫'}</span><em>${[note,marks].filter(Boolean).join(' · ')||'　'}</em>`,i===here,`class="${near(i,here)?'is-link':''}" style="${spot}" aria-label="${chosen.name}${item.name}，本命${o.name}，${stars(i)} ${marks}"`)
 }).join('')
 const rows=through.map(l=>{
   const k=levels.indexOf(l),i=mod(l.i-role)
   return `<div>${btn('layer:'+k,l.name,l===chosen)}${btn('layer:'+k+':'+mod(l.i-here),pal(here,l).name,l===chosen)}${btn('layer:'+k+':'+role,`${branches[i]} · ${title(i)} ↗`,l===chosen)}</div>`
 }).join('')
 return `<div class="zp-top zd-compare"><div><div class="zp-grid">${cells}
 <div class="zp-center"><img src="star.svg" width="34" alt=""><h3>${chosen.name}盘</h3><span>${chosen.term}</span><small>命在${branches[chosen.i]}　${stems[chosen.gan]}干四化</small><small>${z.ju}　虚岁 ${y.age}</small></div></div>
 <small class="zp-key">大字为${chosen.name}宫职${ix?'，底行为本命宫名':''}与本层四化。浅底标出三方四正。</small></div>
 <div class="zp-side"><div class="caps">${chosen.name} · ${chosen.term}　/　${gzPal(here)}</div>
 <h3>${chosen.name}${topic.name}${ix?'落本命'+title(here):' · '+stars(here)}</h3>
 <p>${ix&&here!==mod(z.m-role)?`从「${topic.brief}」看「${lookup(here).brief}」。`+stars(here)+'在此宫，':''}${lookup(here).cue}</p>
 <div class="zd-roles"><div><small>层次</small><small>同在${branches[here]}位</small><small>同为${topic.name}</small></div>${rows}</div>
 <small>第二列固定地支，第三列追踪同一宫职。点选任一行切换。${y.d===null?'本年尚未起大限。':''}</small>
 <div class="zp-actions">${btn('scroll:zreading','看三方与四化 ↓')}${btn('tab:day','切换日期与时辰 ↗')}${pLink(here,'读本命'+title(here)+' ↗')}</div></div></div>`
}
function layers(){
 const linked=[0,4,8,6].map(k=>mod(here+k))
 const starsAt=i=>(ps[i].stars.length?ps[i].stars:ps[mod(i+6)].stars).map(k=>S[k].inPalace[mod(chosen.i-i)]).join('')
 const relation=i=>`<section>${btn('role:'+mod(chosen.i-i),`${near(here,i)} · ${chosen.name}${pal(i).name} ↗`)}${meta(i)}<p>${stars(i)}。${starsAt(i)}</p><div class="zp-badges">${transformLabel(chosen,i)}</div></section>`
 const hits=touch(here)
 const target=mod(y.tai-role)
 const monthList=months.map((m,j)=>{
   const v=mod(m.i-role)
   return btn('month:'+j,`<b>${m.name} · ${title(v)}</b><small>${short(m.start)}　${stars(v)}</small>`,j===mo)
 }).join('')
 return tag(`${chosen.term}　/　${chosen.name}宫职`,`从${topic.name}看三方四正`)+
 `<div class="zp-body"><article><p>${topic.triad}${topic.axis}</p><div class="zp-cross zd-relations">${linked.map(relation).join('')}</div></article>
 <aside><h4>${branches[here]}位 · 各层飞入</h4>
 ${hits.length?`<div class="zd-touches">${hits.join('')}</div>`:'<p>各层四化都没有直接落在这里。</p>'}
 ${para('同宫辅曜',ps[here].aux.map(k=>`<b>${k}</b>　${auxNotes[k]}`).join('<br>')||'这处没有本盘列出的辅曜，可再看对宫。')}
 <div class="zp-actions">${btn('route:'+here,'以本命'+title(here)+'起飞化 ↗')}</div></aside></div>
 ${tag(y.yr+' · 流年'+topic.name+'在'+branches[target]+'位','每个月的'+topic.name+'落在哪里')}
 <p>以下按农历月列出流月${topic.name}与本命宫位的对应关系，点月份查看整月推演。</p><div class="zp-months">${monthList}</div>`
}

function days(){
 const target=st.target??z.m,j=st.filter
 const label=j===-1?'流日命宫':'日干化'+si[j]
 const byDay=Array.from({length:daily(month,month.end).num},(_,k)=>daily(month,addDays(month.start,k)))
 const match=v=>target===(j===-1?v.i:z.hua(v.gan)[j].i)
 const found=byDay.filter(match)
 const row=byDay.map((v,k)=>{
   const col=k===0?`style="grid-column:${mod(new Date(v.iso).getUTCDay()-1,7)+1}"`:''
   const description=v.iso+' '+month.name+v.name+' '+v.gz+'日 · 流日命宫在本命'+title(v.i)+(match(v)?' · 命中筛选':'')
   return btn('day:'+v.iso,`<b>${Number(v.iso.slice(5,7))}/${Number(v.iso.slice(8))}</b><small>${v.name}</small><span>${title(v.i).replace(/(.)宫$/,'$1')}</span>`,v.iso===date,`${col} class="${match(v)?'zd-hit':''}" title="${description}" aria-label="${description}"`)
 }).join('')
 const prevMonth=mo?months[mo-1].start:T.monthList(y.yr-1).at(-1).start
 const nextMonth=addDays(month.end,1)
 const name=month.name+day.name
 const switches=`<div id="zcalendar" class="zp-turns" tabindex="-1">${btn('dmonth:'+prevMonth,'‹ 上月',false,monthsStart?'disabled':'')}<b>${y.gz}年 ${month.name} · ${short(month.start)}–${short(month.end)}</b>${btn('dmonth:'+nextMonth,'下月 ›',false,monthsEnd?'disabled':'')}</div>`
 const cal=`<div class="zd-cal">${[...'一二三四五六日'].map(s=>`<small>周${s}</small>`).join('')}${row}</div>
 <small>公历日期下方为农历日及流日命宫落处。朱底为选中日，金色圆点为符合筛选的日期。</small>`
 const search=`<aside id="zsearch" tabindex="-1"><h4>${month.name}里，哪几天走到${title(target)}？</h4>
 <small>选择流日指标和本命宫位</small>
 <div class="zd-filter">${['流日命宫','化禄','化权','化科','化忌'].map((v,k)=>btn('filter:'+(k-1),v,j===k-1)).join('')}</div>
 ${byPalace('target',target)}<h4>${label}入${title(target)} · ${found.length} 日</h4>
 ${found.length?`<div class="zp-pills">${found.map(v=>btn('day:'+v.iso,short(v.iso),date===v.iso)).join('')}</div>`:
 `<p>${month.name}没有匹配日期。${j>=0?'本盘十个日干的化'+si[j]+'都不在此宫，可改查其他宫位。':''}</p>`}
 <p>${lookup(target).question}</p></aside>`
 const show=(v,level)=>`<section><h4>${level}命宫 · ${title(v.i)}</h4><p>${stars(v.i)}　${lookup(v.i).cue}</p>
 <div class="zd-four">${z.hua(v.gan).map(h=>`<div>${badge(h)}${pLink(h.i,title(h.i)+' ↗')}<small>${themes[ps[h.i].id][h.j]}</small></div>`).join('')}</div></section>`
 const choice=times.map(v=>btn('period:'+v.index,`<b>${v.gz}时 · ${title(v.i)}</b><small>${v.span}</small>`,v===moment)).join('')
 const links=[['大限',y.d],['流年',y.tai],['流月',month.i]].filter(([,i])=>i!==null&&near(day.i,i))
 const coincident=links.map(([l,i])=>l+'命宫在'+title(i)+'，与流日'+near(day.i,i)+'。').join('')
 return `${switches}<div class="zp-body zd-calendar"><article>${cal}</article>${search}</div>
 <div class="zp-turns" id="zdayread" tabindex="-1">${jump(-1,'‹ 前一天',dayStart)}<b>${fmt(date)} · ${name} · ${day.gz}日</b>${jump(1,'后一天 ›',dayEnd)}</div>
 <div class="zp-actions">${btn('scroll:zcalendar','↑ 月历')}${btn('day:'+today,'回到今天',false,T.lunar(today).year>z.maxYear?'disabled':'')}${btn('tab:month','读'+month.name+' ↗')}${btn('layer:4:0','流日叠盘 ↗')}</div>
 ${tag('流月命宫在'+branches[month.i]+' · 初一起顺数 '+(day.num-1)+' 位','流日落'+title(day.i)+' · '+stars(day.i))}
 <p>${coincident||'这一天的流日命宫与流月、流年及大限命宫没有直接形成同宫、三合或对照。'}${lookup(day.i).scene}</p>
 <div id="zperiod" tabindex="-1">${tag(name+' · 北京时间','十二时辰看落宫')}<div class="zp-decades zd-hours">${choice}</div>
 <div class="zd-times">${show(day,'流日')}${show(moment,moment.gz+'时')}</div><div class="zp-actions">${btn('layer:5:0','看'+moment.gz+'时叠盘 ↗')}${btn('scroll:zcalendar','↑ 选另一天')}</div>
 <small>初一从流月命宫起，子时从流日命宫起，各自顺行。北京时间零点换日，子时合并当天零点与晚间 23 时两段。日时的宫位和四化仅供记录与回看。</small></div>`
}

function trace(){
 const root=st.origin??st.pal??z.m,kind=st.kind
 const {edges,incoming,path,self}=T.flying(z)
 const route=path(root,kind),first=route[0],last=route.at(-1)
 const origins=route.map(e=>e.from),repeat=origins.indexOf(last.i)
 const detail=(h)=>h.from===h.i?'自化':near(h.from,h.i)||'飞入'
 const bound=incoming[root].filter(h=>h.from!==root)
 const focus=edges[root].map(h=>btn('route:'+root+':'+h.j,`<b class="zh${h.j}">${h.star}化${h.h}</b><span>${title(h.i)}</span><small>${gzPal(h.i)}　${detail(h)}</small>`,h.j===kind)).join('')
 const step=(e,k)=>`<li>${btn('route:'+e.from+':'+kind,`<small>${gzPal(e.from)}</small>${title(e.from)}`)}<span>${badge(e)}<small>${detail(e)} →</small></span>${btn('route:'+e.i+':'+kind,`<small>${gzPal(e.i)}</small>${title(e.i)}`)}</li>`
 const shortRow=(e)=>btn('route:'+e.from+':'+e.j,`<span>${gzPal(e.from)} · ${title(e.from)}</span>${badge(e)}`,root===e.from&&kind===e.j)
 const ending=last.i===last.from?`最后在${title(last.i)}自化${si[kind]}。`:`第 ${route.length} 步回到${title(last.i)}，与第 ${repeat+1} 步的起点重合。`
 const related=touch(first.i)
 const rows=P.map((p,id)=>{
  const idx=mod(z.m-id)
  return `<tr><th scope="row">${btn('route:'+idx+':'+kind,p.name+`<small>${gzPal(idx)}</small>`,idx===root)}</th>
   ${edges[idx].map(h=>`<td>${btn('route:'+idx+':'+h.j,`${title(h.i)}<small>${h.star}${h.i===idx?' · 自':''}</small>`,idx===root&&h.j===kind)}</td>`).join('')}</tr>`
 }).join('')
 const matches=through.filter(l=>l.hua.some(h=>h.star===first.star&&h.j===first.j))
 return `<div id="ztrace" tabindex="-1">${tag('本命十二宫　/　宫干飞化','从'+title(root)+'起，'+stems[ps[root].stem]+'干飞四化')}
 <p>先选一宫作为起点，再选禄、权、科或忌。沿箭头读下一宫，直到遇见已经走过的宫位。</p>
 ${byPalace('route',root)}<div class="zd-fly">${focus}</div></div>
 <div class="zp-body"><article>${tag(`${types[kind]}　/　共 ${route.length} 步`,title(root)+' · '+first.star+'化'+first.h+(root===first.i?'留在本宫':'入'+title(first.i)))}
 <p>从「${lookup(root).brief}」出发，观察${title(first.i)}里的这件事。${themes[ps[first.i].id][kind]}。${S[first.star]?.inPalace[ps[first.i].id]||auxNotes[first.star]}</p>
 <ol class="zd-path">${route.map(step).join('')}</ol><small>${ending}点宫名可从该处重新起算。路径只说明宫位之间的关系，不表示时间顺序。</small>
 ${box(title(first.i)+' · '+stars(first.i),lookup(first.i).cue+(matches.length?'其中'+matches.map(v=>v.name).join('、')+'也见'+first.star+'化'+first.h+'。':''))}
 ${related.length?`<h4>同落${title(first.i)}的各层四化</h4><div class="zd-touches">${related.join('')}</div>`:''}
 <div class="zp-actions">${pLink(first.i,'读'+title(first.i)+' ↗')}${btn('layer:0:'+ps[first.i].id,'看各层宫职 ↗')}</div></article>
 <aside><h4>哪些宫飞入${title(root)}？</h4>
 <p>共有 ${bound.length} 条来自其他宫位的飞化。${bound.length?'点选来源即可反查。':'可查看本宫飞出与自化。'}</p>
 <div class="zp-window zd-origins">${bound.map(shortRow).join('')}</div>
 <h4>全盘自化 · ${self.length} 处</h4><p>用本宫天干起四化，化星恰在本宫，称为自化。</p>
 <div class="zp-window zd-origins">${self.map(shortRow).join('')}</div></aside></div>
 ${tag('纵列看同一种四化　/　横行看同一宫干','十二宫飞化总表')}
 <p>每格上方是落宫，下方是化星。「自」标出自化。点格子可追踪对应的飞化路线。</p>
 <table class="zd-matrix"><thead><tr><th scope="col">起点</th>${[...si].map((k,j)=>`<th scope="col" class="zh${j}">化${k}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`
}
return {switches,board,layers,days,trace}
}
globalThis.ZDeep=Object.freeze({view})
})()
