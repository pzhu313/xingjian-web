/* 印度占星 · 整宫分盘与三级运限 */
(()=>{
'use strict'
let st
function reset(){st={tab:'chart',di:0,num:1,k:1,date:'',shown:'',depth:0,pair:1,margin:5,lunar:0,mansion:-1,start:-1,dir:1}}
reset()
const divs=JDeep.titles
const esc=v=>String(v??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const b=(k,t,on=false,extra='')=>`<button type="button" data-j="${k}" aria-pressed="${on}" ${extra}>${t}</button>`
const tag=(s,t)=>`<div class="zp-head"><small>${s}</small><h3>${t}</h3></div>`
const block=(s,t)=>`<section class="zp-para"><h4>${s}</h4><p>${t}</p></section>`
const box=(s,t)=>`<div class="zp-inset"><h4>${s}</h4><p>${t}</p></div>`
const sg=i=>Sky.sign(i*30)
const deg=x=>(Math.floor(x)%30)+'°'+String(Math.floor((x%1)*60)).padStart(2,'0')+'′'
const shift=(date,n)=>new Date(Date.parse(date)+n*864e5).toISOString().slice(0,10)
const fmt=x=>x.replaceAll('-','.')
const range=x=>fmt(x.start)+' – '+fmt(shift(x.end,-1))
const find=(list,d)=>list.find(x=>x.start<=d&&x.end>d)
const clamp=(d,lo,hi)=>d<lo?lo:d>hi?hi:d
const depthNames=['大运','分运','小运']
const trig=JDeep.info.map(row=>row[1])
const signs=['主动迈出第一步','保留稳定可控的节奏','通过交谈处理新消息','照顾感受和归属','争取表达与创造的机会','辨别细节和例外','在关系中商量条件','追索模糊之处的动因','从更长远的方向理解经验','把责任落实成持续的结构','借助群体与新方法','给感受留出想象空间']
const nc=['计都','金星','太阳','月亮','火星','罗睺','木星','土星','水星']
function act(k){
 const [op,v,p]=k.split(':')
 if(op!=='rpage')st.start=-1
 if(op==='tab'){st.tab=v;if(v==='pair'&&st.di)st.pair=st.di;if(v==='mansion')st.mansion=-1}
 if(op==='div'){st.di=+v;if(!['chart','stars','relations'].includes(st.tab))st.tab='chart';return 'jtop'}
 if(op==='rel'){st.tab='relations';st.k=+v;if(p!==undefined)st.di=+p}
 if(op==='pair'){st.tab='pair';st.pair=+v}
 if(op==='margin'){st.margin=+v;return 'jsense'}
 if(op==='nak'||op==='lunar'){st.tab='mansion';st.mansion=-1;if(op==='nak'){st.k=+v;if(p!==undefined)st.lunar=+p}else st.lunar=+v}
 if(op==='pick')st.mansion=+v
 if(op==='rpage'||op==='period'){st.tab='time';if(op==='rpage')st.start=+v;else st.k=+v;return 'jreverse'}
 if(op==='house'){st.num=+v;st.tab='chart';if(p!==undefined)st.di=+p}
 if(op==='planetrow'){st.k=+v;st.tab='flow'}
 if(op==='dir'){st.dir=+v;return 'jchanges'}
 if(op==='ingress'){st.date=st.shown=v;st.tab='flow'}
 if(op==='planet'){st.k=+v;st.tab='stars';if(p!==undefined)st.di=+p}
 if(op==='date'||op==='when'||op==='report'){if(st.date!==v&&st.lunar)st.mansion=-1;st.date=st.shown=v;if(op==='when'){st.depth=+p;st.tab='time'}}
 if(op==='now'){st.date=st.shown='';if(st.lunar)st.mansion=-1}
 if(op==='mode'){st.depth=+v;st.tab='time'}
 return ['date','now','up'].includes(op)?'jtop':op==='tab'?'jtabs':op==='when'||op==='mode'?'jtime':'jread'
}
function render(birth,today){
 const j=JTime.chart(birth),n=j.charts[0],chart=j.charts[st.di],H=JHouses,R=JStars
 const min=birth.date,max=shift(birth.date,Math.floor(120*365.25)-1)
 const d=clamp(st.date||today,min,max),yr=Number(d.slice(0,4))
 st.shown=d
 const major=find(j.major,d),sub=find(major.sub,d),mic=find(sub.sub,d),layers=[major,sub,mic]
 const trans=JTime.transit(birth,d),pro=birth.role==='quant',summary=[esc(birth.city),pro?'量化研究':''].filter(Boolean).join(' · ')
 const reports=birth.jyotish||{},keys=Object.keys(reports).map(Number).sort((a,b)=>a-b),r=reports[yr]
 const pos=(name,C=chart)=>C.planets.find(x=>x.name===name)
 const owns=(name,C=chart)=>C.houses.filter(h=>h.lord===name).map(h=>h.num)
 const houseTxt=(num)=>'第'+num+'宫 · '+H[num-1].title
 const hp=(num,di)=>b('house:'+num+(di===undefined?'':':'+di),houseTxt(num)+' ↗')
 const ix=name=>chart.planets.findIndex(e=>e.name===name)
 const pLink=(name,di)=>b('planet:'+ix(name)+(di===undefined?'':':'+di),name+' ↗')
 const choice=(list,i)=>list.map(([name,k])=>b(name,k,!!i&&i===name)).join('')
 const current=['stars','relations'].includes(st.tab)?chart.planets[st.k].house:st.num
 const wheel=`<div class="zp-grid jp-grid">${[11,0,1,2,10,3,9,4,8,7,6,5].map(sign=>{
 const h=chart.houses.find(o=>o.sign===sign),l=h.occupants,abbr=['日','月','火','水','木','金','土','罗','计']
 const touches=(current-h.num+12)%12===6||chart.houses[current-1].aspected.some(a=>l.includes(a))
 return b('house:'+h.num,`<small>${sg(sign)}${h.num===1?' · 升':''}</small><strong>第${h.num}宫</strong><span>${l.map(a=>l.length>=3?abbr[ix(a)]:a).join(' ')||'—'}</span><em>主 · ${h.lord}</em>`,h.num===current,touches?'class="is-link"':'')
 }).join('')}<div class="zp-center"><svg width="66" height="54" viewBox="-38 -32 76 63" aria-hidden="true"><g stroke="currentColor" stroke-width=".85" fill="none">${[-73,-49,-24,0,24,49,73].map(a=>`<path d="M0 15Q-16 -2 0 -29Q16 -2 0 15" transform="rotate(${a} 0 15)"/>`).join('')}</g></svg><h3>${divs[st.di].split(' ')[0]}</h3><span>${sg(chart.asc)}上升</span><small>${deg(chart.ascLon)} · 整宫</small></div></div>`
 const m=n.planets[1],moonId=j.mansions.indexOf(m.star),ml=nc[moonId%9]
 const typeHeader=`<div class="zp-pills jp-div">${divs.map((label,i)=>b('div:'+i,label,st.di===i)).join('')}</div>`
 const tabs=[['chart','十二宫'],['stars','九曜'],['pair','分盘对照'],['relations','星曜关系'],['mansion','二十七宿'],['time','三级大运'],['flow','行运'],['both','四盘对读']]
 if(keys.length)tabs.push(['special','个人专批'])
 if(!tabs.some(t=>t[0]===st.tab))st.tab='chart'
 const intro=`<div class="zp-control" id="jtop" tabindex="-1"><div>${b('date:'+shift(d,-1),'‹',false,'aria-label="上一日" '+(d===min?'disabled':''))}<input id="jpick" type="date" min="${min}" max="${max}" aria-label="印度推运日期" value="${d}">${b('date:'+shift(d,1),'›',false,'aria-label="下一日" '+(d===max?'disabled':''))}${b('now','回到今天')}</div><small>恒星黄道　·　Lahiri 近似岁差 ${j.ay.toFixed(3)}°</small></div>
 ${typeHeader}<div class="zp-top"><div>${wheel}<small class="zp-key">点击宫位阅读　·　浅色为对宫及投射星所在宫　·　罗、计为月亮均交点</small></div>
 <div class="zp-side"><div class="caps">${summary||'南印度盘'}　/　${m.star}第${m.pada}足</div>
 <h3>${r?esc(r[0]):major.lord+'大运，'+sub.lord+'分运'}</h3><p>${r?esc(r[1]):R[sub.lord].sub}</p>
 <div class="zp-rows">${layers.map((a,i)=>b('mode:'+i,`<span><small>${depthNames[i]}</small><b>${a.lord}</b></span><span>${houseTxt(pos(a.lord,n).house)}<small>${range(a)}</small></span><i>↗</i>`)).join('')}</div>
 <small>起运看本命月宿。日期为近似值，交界可能相差数日或更久。</small>
 <div class="zp-actions">${b('tab:time','逐段看运 ↗')}${r?b('tab:special','个人专批 ↗'):''}${b('tab:both','四盘对读 ↗')}<button data-do="profile">调整档案</button></div>
 </div></div>
 <div id="jtabs" tabindex="-1" class="zp-tabs">${tabs.map(([k,l])=>b('tab:'+k,l,st.tab===k)).join('')}</div>`
 function planetLine(p){return sg(p.sign)+' '+deg(p.lon)+'　·　第'+p.house+'宫　·　'+p.dignity}
 const ctx={st,birth,d,min,max,n,j,chart,trans,layers,b,tag,box,block,deg,houseTxt,planetLine,pLink,range}
 function overlays(name){
 return `<div class="zp-actions">${b('rel:'+ix(name),'追踪定位星 ↗')}${b('nak:'+ix(name)+':0','查本命星宿 ↗')}${b('period:'+ix(name),'反查运主 ↗')}</div><div class="zp-cross">${j.charts.map((C,i)=>{
 const x=pos(name,C)
 return `<section>${b('planet:'+ix(name)+':'+i,divs[i]+' · '+sg(x.sign)+' '+x.house+'宫 ↗')}<p>${trig[i]}。${R[name].inHouse[x.house-1]}</p></section>`
 }).join('')}</div>`
 }
 function houses(){
 const h=chart.houses[st.num-1],v=H[h.num-1],p=pos(h.lord),other=chart.houses[(h.num+5)%12]
 const trigger=layers.map((w,i)=>[w,i,pos(w.lord)]).filter(([w,i,g])=>g.house===h.num||g.aspects.includes(h.num)||w.lord===h.lord)
 const contacts=h.occupants.length?h.occupants.map(k=>block(k+' · '+pos(k).dignity,R[k].inHouse[h.num-1]+R[k].shadow)).join(''):box('没有行星坐守','这座宫位由'+h.lord+'主理。看宫主落入的第'+p.house+'宫能否为它提供条件，再结合照宫的行星。空宫不能推断相关事件缺席。')
 return typeHeader+`<div class="zp-pills">${chart.houses.map(o=>b('house:'+o.num,o.num+' · '+H[o.num-1].title,o.num===st.num)).join('')}</div>
 <div class="zp-body"><article>
 ${tag(divs[st.di]+'　/　'+sg(h.sign)+'　·　'+houseTxt(h.num),v.brief)}
 <p>${v.scope}</p>
 ${block(sg(h.sign)+' · '+trig[st.di],'这一宫的表现方式偏向'+signs[h.sign]+'。'+(v[['d1','d9','d10'][st.di]]||JDeep.info[st.di][3]))}
 <div class="zp-actions">${b('pair:'+(st.di||1),'对照本命 ↗')}${b('rel:'+ix(h.lord),'追踪宫主'+h.lord+' ↗')}</div>
 ${block('宫主'+h.lord+'落'+houseTxt(p.house),R[h.lord].inHouse[p.house-1]+v.lord)}
 ${contacts}
 ${block('对宫 · '+houseTxt(other.num),v.axis+(H[other.num-1][['d1','d9','d10'][st.di]]||H[other.num-1].signal))}
 ${h.aspected.length?block('照入本宫的行星',h.aspected.map(k=>k+'从第'+pos(k).house+'宫照入。'+R[k].core).join('<br>')):''}
 ${pro?box('量化研究 · '+v.title,v.quant):''}
 ${block(fmt(d)+' 的运主联动',trigger.length?trigger.map(([u,i,x])=>u.lord+depthNames[i]+(u.lord===h.lord?'正由本宫主星执掌':x.house===h.num?'的运主落入本宫':'的运主向本宫投射')+'。'+R[u.lord][['major','sub','minor'][i]]).join('<br>'):'这一天的三级运主没有直接坐守、掌管或照入此宫。可以把重点放在本宫主星自身的处境。'+v.signal)}
 </article><aside><h4>同一宫号在九张盘里</h4>${j.charts.map((C,i)=>{
 const g=C.houses[h.num-1]
 return `<div class="zp-window">${b('house:'+h.num+':'+i,divs[i]+' · '+sg(g.sign)+' ↗')}<small>宫主'+g.lord+'在第'+pos(g.lord,C).house+'宫</small><p>${g.occupants.join('、')||'无星坐守'}</p></div>`}).join('')}
 <h4>本宫与对宫</h4><div class="zp-window">${pLink(p.name)}${hp(other.num)}</div>
 ${block('用现实来核对',v.signal)}
 <div class="zp-actions">${b('tab:time','看运限 ↗')}${b('tab:flow','查行运 ↗')}</div></aside></div>`
 }
 function stars(){
 const p=chart.planets[st.k],v=R[p.name],own=owns(p.name)
 const others=chart.houses[p.house-1].occupants.filter(name=>name!==p.name)
 const starLord=nc[j.mansions.indexOf(p.star)%9]
 return typeHeader+`<div class="zp-pills">${chart.planets.map((x,i)=>b('planet:'+i,x.name,i===st.k)).join('')}</div>
 <div class="zp-body"><article>
 ${tag(divs[st.di]+'　/　'+planetLine(p),p.name+' · '+p.star+'第'+p.pada+'足')}
 ${block('星性与表达',v.core+v.inHouse[p.house-1]+v.shadow)}
 ${block('月宿主星 · '+starLord,'此处按'+(st.di?'分盘投影':'本命恒星')+'黄经定位，宿主'+starLord+'落在第'+pos(starLord).house+'宫。'+R[starLord].core)}
 ${own.length?block('掌管的宫位',own.map(i=>houseTxt(i)+'。'+H[i-1].lord).join('<br>')):box('月亮交点','罗睺与计都在黄道上对望，这里不额外指定守护宫、庙旺或特殊相位。')}
 ${others.length?block('同宫的行星',others.map(k=>k+'。'+R[k].inHouse[p.house-1]).join('<br>')):''}
 ${p.aspects.length?block('从第'+p.house+'宫照向哪里',p.aspects.map(i=>houseTxt(i)+'。'+H[i-1].brief+'。'+H[i-1].signal).join('<br>')):''}
 ${pro?box('量化研究',v.quant):''}
 ${overlays(p.name)}</article><aside><h4>九曜位置 · ${divs[st.di]}</h4>
 <div class="zp-window">${chart.planets.map((x,i)=>b('planet:'+i,x.name+' · '+x.star+x.pada+'足<small>'+planetLine(x)+'</small>',i===st.k)).join('')}</div>
 <div class="zp-actions">${hp(p.house)}${b('tab:time','查看大运 ↗')}</div></aside></div>`
 }
 function timeline(){
 const dep=st.depth,sel=layers[dep],options=[j.major,major.sub,sub.sub][dep],planet=pos(sel.lord,n)
 const x=R[sel.lord],sels=['major','sub','minor'],inCharge=owns(sel.lord,n)
 const years=shift(birth.date,0)
 const after=sel.end<=max?find(j.major,sel.end):null,other=after&&[after,find(after.sub,sel.end),find(find(after.sub,sel.end).sub,sel.end)][dep]
 return tag('VIMSHOTTARI　/　'+fmt(d),'从本命月宿推到这一天')+
 `<p>本命月亮在${m.star}第${m.pada}足，首运由${ml}掌管，出生时本轮尚余约 ${((Date.parse(j.major[0].end)-Date.parse(years))/(365.25*864e5)).toFixed(2)} 年。先选运级，再选下方时段。进入另一段时，日期会定位到该段起点。</p>
 <div id="jtime" tabindex="-1" class="jp-depth">${layers.map((a,i)=>b('mode:'+i,`<small>${depthNames[i]}</small><strong>${a.lord}</strong><small>${range(a)}</small>`,i===dep)).join('')}</div>
 <div class="zp-yeargrid jp-times">${options.filter(s=>s.end>min&&s.start<=max).map(s=>b('when:'+clamp(s===sel?d:s.start,min,max)+':'+dep,`${s.lord} · ${depthNames[dep]}<small>${fmt(s.start)} 至 ${fmt(shift(s.end,-1))}</small>`,s===sel)).join('')}</div>
 <div class="zp-turns">${sel.start>min?b('when:'+shift(sel.start,-1)+':'+dep,'‹ 上一段'):''}${dep<2?b('mode:'+(dep+1),'下钻至'+depthNames[dep+1]+' ↓'):b('mode:1','回看分运 ↑')}${other?b('when:'+sel.end+':'+dep,'下一段 ›'):''}</div>
 <div class="zp-body"><article>
 ${tag(range(sel),sel.lord+depthNames[dep]+' · '+houseTxt(planet.house))}
 <div class="zp-actions">${b('period:'+ix(sel.lord),'反查'+sel.lord+depthNames[dep]+' ↗')}</div>
 <p>${x[sels[dep]]}</p>
 ${block('运主在本命盘的位置',planetLine(planet)+'。'+x.inHouse[planet.house-1]+x.shadow)}
 ${inCharge.map(i=>block('引动'+houseTxt(i),H[i-1].lord)).join('')}
 ${block('三级怎样同时发生',layers.map((p,i)=>p.lord+depthNames[i]+'落本命第'+pos(p.lord,n).house+'宫。'+(i===dep?R[p.lord].core:R[p.lord][sels[i]])).join('<br>'))}
 ${pro?box('量化研究 · '+sel.lord,x.quant+H[planet.house-1].quant):''}
 ${overlays(sel.lord)}
 </article><aside>
 ${other?block('下一个交接点','约 '+fmt(sel.end)+' 起，转入'+other.lord+depthNames[dep]+'。'+R[other.lord][sels[dep]]):''}
 ${block('留意这一项',H[planet.house-1].signal)}
 <div class="zp-actions">${pLink(sel.lord,0)}${hp(planet.house,0)}${b('tab:flow','同时看行运 ↗')}</div>
 <small>起止整日按北京时间显示。当前提供出生至约一百二十岁内的查询，首尾段标注其完整起止。早年和远年用于回溯与比较，成人场景只作象征参考。</small>
 </aside></div>`+JDeep.reverse(ctx)
 }
 function flow(){
 const x=trans[st.k],v=H[x.house-1]
 const table=trans.map((p,i)=>b('planetrow:'+i,`<span><b>${p.name}</b></span><span>${sg(p.sign)} ${deg(p.lon)}<small>${houseTxt(p.house)}</small></span><i>↗</i>`,i===st.k)).join('')
 const matches=layers.filter(p=>p.lord===x.name||pos(p.lord,n).house===x.house||x.aspects.includes(pos(p.lord,n).house))
 return tag(fmt(d)+'　/　北京时间正午','行运叠到本命盘')+
 `<div class="zp-pills">${trans.map((p,i)=>b('planetrow:'+i,p.name,i===st.k)).join('')}</div>
 <div class="zp-body"><article>${block(x.name+'过'+houseTxt(x.house),planetLine(x)+'。'+v.transit+R[x.name].inHouse[x.house-1])}
 ${JDeep.ingress(ctx)}
 ${box('与运主的交会',matches.length?matches.map(p=>p.lord+depthNames[layers.indexOf(p)]+'与行星出现同星、同宫或照宫联系。'+R[p.lord].minor).join('<br>'):'所选行星与三级运主未见同星、同宫或直接照宫。'+v.signal)}
 ${block('本命星与行星',n.houses[x.house-1].occupants.map(k=>k+'同宫。'+R[k].core).join('<br>')||'这一宫本命没有星曜。可对读宫主'+n.houses[x.house-1].lord+'所在第'+pos(n.houses[x.house-1].lord,n).house+'宫。'+v.lord)}
 ${x.aspects.map(i=>block('行运照向'+houseTxt(i),H[i-1].transit+H[i-1].signal)).join('')}
 ${pro?box('量化研究 · 观察点',v.quant+v.signal):''}
 <div class="zp-actions">${hp(x.house,0)}${b('nak:'+st.k+':1','查看当日星宿 ↗')}${b('tab:time','查看同时期的运主 ↗')}</div></article><aside>
 <h4>当日九曜 · 点选详读</h4><div class="zp-rows">${table}</div></aside></div>`
 }
 const labels=['综合','事业','工作','跳槽','财富','深造','爱情','婚姻','子女','观察与改判']
 const byYear=`<div class="zp-pills">${keys.map(k=>b('report:'+clamp(k===yr?d:k+'-06-15',min,max),k+'年',k===yr)).join('')}</div>`
 function special(){return byYear+(r?tag('本机专属　/　'+yr+' 公历年　/　'+summary,esc(r[0]))+`<div class="zp-body"><article>${labels.map((l,i)=>block(l,esc(r[i+1]))).join('')}</article><aside><h4>本年运主交接</h4><div class="zp-window">${j.major.flatMap(m=>m.sub).filter(u=>u.end>yr+'-01-01'&&u.start<(yr+1)+'-01-01').map(x=>b('when:'+x.start+':1',x.lord+'分运 ↗<small>'+range(x)+'</small>')).join('')}</div><p>年度专批按公历年阅读，三级运限按其各自日期切换。此页内容仅由个人档案在本机导入。</p><div class="zp-actions">${b('tab:both','与其他盘对读 ↗')}</div></aside></div>`:box('所选年份未导入专批','请在上方选择已导入的年份。'))}
 function both(){
 const z=ZTime.chart(birth),y=z.annual(ZTime.lunar(d).year)
 const w=WTime.chart(birth,d),annual=BDesk.locate(Date.parse(d+'T12:00:00Z'))
 const by=annual.y
 const texts=[birth.reports?.[y?.yr],r,birth.western?.[yr],birth.bazi?.[by]]
 const lead=birth.synthesis?.[yr]
 return byYear+tag(fmt(d)+'　/　按选定日期对照','四盘对读 · 同一个问题')+
 `<p>紫微按农历年，印度和西洋的专批按公历年，八字专批以相应立春为主。春节和立春附近会出现不同的年号。逐项看各盘分别强调的情况，再用现实信号核对。多套术数得出相似说法也不能当作相互验证的事实。</p>
 ${lead?box('年度合参 · '+yr,esc(lead)):''}
 <div class="jp-pair">${y?box('紫微 · '+y.gz+'年',(y.major?z.ps[y.d].name+'大限，':'起限前，')+'小限'+z.ps[y.minor].name+'，流年'+z.ps[y.tai].name+'。'+ZPalaces[z.ps[y.minor].id].minor):''}
 ${box('印度 · '+major.lord+'大运',sub.lord+'分运，'+mic.lord+'小运。'+R[sub.lord].sub)}
 ${box('西方 · 年限第'+w.profHouse+'宫','返照日约 '+fmt(w.solarDate)+'。年限主星为'+w.natal.houses[w.profHouse-1].lord+'。'+(texts[2]?esc(texts[2][0])+'。':'次限月亮在本命第'+w.progress.planets[1].house+'宫。'))}
 ${box('八字 · '+annual.year+'年 '+annual.month+'月','按当日北京时间正午的节气近似值。'+(texts[3]?esc(texts[3][0])+'。':'切换到八字盘查看大运与节月的交接时刻。'))}</div>
 ${texts.some(Boolean)?labels.map((l,i)=>`<details class="zp-rule" ${i===0?'open':''}><summary>${l} · 查看各盘判断</summary><div class="jp-pair">${texts.map((a,k)=>a?block(['紫微斗数 · '+y?.yr,'印度占星 · '+yr,'西洋占星 · '+yr,'生辰八字 · '+by][k],esc(a[i+1])):'').join('')}</div></details>`).join(''):box('逐项专批','导入带有专批的个人档案后，在这里按事业、工作、跳槽、财富、深造与关系等主题逐一对照。')}
 <div class="zp-actions"><a href="#ziwei">紫微命盘 ↗</a><a href="#west">西方星盘 ↗</a><a href="#bazi">生辰八字 ↗</a></div>`
 }
 const body={chart:houses,stars,time:timeline,flow,both,special,pair:JDeep.compare,relations:JDeep.relations,mansion:JDeep.mansion}[st.tab](ctx)
 return `<div class="zp jp">${intro}<div id="jread" tabindex="-1">${body}</div><div class="zp-end">${b('up','↑ 回到印度星盘')}<button data-do="print">打印当前解读</button></div>
 <details class="zp-rule"><summary>印度占星的排盘与换运方法</summary>
 <p>D1 使用近似 Lahiri 恒星黄道、整宫制与均交点。分盘参照《帕拉沙拉占星经》第六、七章，每段等比展开至 30°。分盘上升对出生时刻敏感。分盘宿、足为投影度数，起运只用 D1 月亮的宿内进度。</p>
 ${JDeep.info.slice(1).map((row,i)=>'<p>'+divs[i+1]+' · '+row[2]+'</p>').join('')}
 <p>七曜均照对宫，火星另照四、八，木星另照五、九，土星另照三、十。罗睺与计都不取特殊照宫。庙旺落陷按星座判断，未作精细力量评分。</p>
 <p>采用 Vimshottari 一百二十年体系，计都、金星、太阳、月亮、火星、罗睺、木星、土星、水星依次为 7、20、6、10、7、18、16、19、17 年。下层从当层主星开始，按各自时长占一百二十年的比例细分。以 365.25 日作一年，界日按北京时间归入新运。近似星历导致的边界误差可能大于数日。</p></details>
 <small class="zp-help">传统占星推演用于娱乐和个人观察。工作、关系与家庭的选择请依据实际情况。</small></div>`
}
globalThis.JDesk={act,render,reset,date:()=>st.shown}
})()
