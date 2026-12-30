(() => {
'use strict'
const T=ZTime,{stems,branches,mod,gz}=T
const esc=v=>String(v??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const P=ZPalaces,Q=ZQuant,S=ZStars
const types=['可用的资源','决定权','认可与可见度','牵挂和反复']
const themes=[
['表达自己的主张','决定时间花在哪','把个人方法讲清楚','对自己要求过重'],
['得到同辈补位','重新划分协作角色','让贡献有据可查','拿熟人的进度衡量自己'],
['有机会被认真回应','明确相处与合作的条件','通过共同任务建立信任','关系里的承诺不够清楚'],
['新成果得到孵化机会','接管一个长期项目','形成能传给他人的方法','过度干预成长的节奏'],
['劳动成果更有机会兑现','争取资源如何分配的话语权','让成果的价值有人看见','计价和兑现的口径不一致'],
['获得调整节奏的空间','重新分配精力','找到可以坚持的作息方法','反复返工挤占恢复时间'],
['接触外部机会','决定去留与活动半径','在陌生环境获得认可','对新环境的成本估计不足'],
['有人引荐或搭桥','协调不同利益方','口碑带来新连接','转述让原意走样'],
['接触更有分量的任务','承担拍板与结果责任','专业判断被正式采纳','职责扩张而授权没有跟上'],
['改善生活或工作据点','重排家中时间与空间','稳定的环境成为优势','居住安排牵扯精力'],
['找回能真正投入的兴趣','守住独处和休整的边界','为长期兴趣积累作品','把休息也当成考核'],
['得到前辈或机构支持','面对更明确的评审要求','引荐、资历与正式认可','审批或代际意见来回拉扯']
]
const auxNotes={
 文昌:'书面材料、条理与核对。关键转折常落在一份能复查的记录上。',文曲:'表达的分寸与审美。同一件事，换个说法可能换来完全不同的回应。',
 左辅:'务实的协作。可把重复事务分出去，给重要选择留出余裕。',右弼:'临场补位。留意在计划改变时仍能出手相助的人。',
 天魁:'正式的引介。来自有经验者的推荐，往往比自己反复解释更有效。',天钺:'细微的提携。一次私下提醒，可能比公开赞许更有用。',
 禄存:'能留下来的积累。先看长期保有的条件，再看眼前的增量。',天马:'流动与跨界。机会更可能伴随地点、团队或做事方式的改变。',
 擎羊:'正面碰撞。先说清不愿妥协的条件，再处理分歧。',陀罗:'事情容易拉长。预先约好一个结束讨论的时间点。',
 火星:'反应快，容易突然加速。给临时决定留一个回看机会。',铃星:'不满容易积累成一次突然的表态。把模糊的不适尽早说清。',
 地空:'想法很远，落实仍有距离。先确认最小的一步能否走通。',地劫:'预期外的消耗。为临时变动保留时间，不把日程排满。',
 红鸾:'相识与好感的起点。留意自然重复见面、愿意继续对话的场合。',天喜:'善意常从庆祝、分享和共同爱好中浮现。能否持续，要看散场后的行动。'
}
const tone=['先看谁愿意提供条件，或者哪一步开始比从前省力。','主动权旁边往往连着责任，尤其要看谁能决定停止。','重点在于成果能否留下证据，得到他人重复使用。','遇到相同障碍第二次出现，就值得把条件重新谈一遍。']
const note=['准备起步','第一次试探','形成雏形','扩大接触','中段检验','调整重心','建立标准','选择取舍','交接准备','收尾转场']
const pivot=['把前一段留下的承诺分成要继续、要重谈、可以结束三类。','今年最有价值的是第一次外部反馈，留下一次被拒绝的理由。','已经重复出现的机会值得加深投入，偶然一次的热度可以再等等。','熟悉的做法要到新的环境里试过，才知道哪些本领可以带走。','把这几年的真实收获放回最初的目标旁边，分清成就感与惯性。','十年走到后半，先重新讨论谁能决定方向，再考虑扩大责任。','留下可重复的方法，看看没有你在场时，成果是否仍然站得住。','两件同样重要的事挤到一起，优先考虑哪一种承诺更难撤回。','留意接下来能接手的人、能带走的经验，以及还欠一次说明的旧事。','转限前先结清旧阶段的约定，新方向保留一次短周期试验。']
const btn=(action,text,on=false,extra='')=>`<button type="button" data-z="${action}" aria-pressed="${on}" ${extra}>${text}</button>`
const tag=(a,t)=>`<div class="zp-head"><small>${a}</small><h3>${t}</h3></div>`
const para=(title,body)=>`<section class="zp-para"><h4>${title}</h4><p>${body}</p></section>`
const box=(h,s)=>`<div class="zp-inset"><h4>${h}</h4><p>${s}</p></div>`
const fmt=d=>d.replaceAll('-','.'),short=d=>d.slice(5).replace('-','.')
const activeAt=(d,list)=>list.findIndex(v=>d>=v.start&&d<=v.end)
const near=(a,b)=>a===b?'同宫':mod(a-b)===6?'对照':[4,8].includes(mod(a-b))?'三合':''
function reset(){st={yr:0,tab:'natal',pal:null,mo:-1,now:true,date:'',layer:2,role:0,hour:6,origin:null,kind:0,target:null,filter:-1}}
let st
reset()
function act(str){
 const [key,v,mode]=str.split(':'),num=Number(v)
 if(key==='scroll')return v
 if(key==='plain'){st.tab='natal';return 'zmap'}
 if(key==='tab')st.tab=v
 if(key==='tab'&&v==='layers')return 'zmap'
 if(['date','day','dmonth'].includes(key)&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&T.stamp(v)===v){
  st.date=v;st.yr=T.lunar(v).year;st.now=false;st.mo=-1
  if(key!=='date'){st.tab='day';return key==='dmonth'?'zcalendar':'zdayread'}
  return 'ztop'
 }
 if(key==='layer'||key==='role'){
  st.tab='layers'
  if(key==='layer')st.layer=num
  if(key==='role'||mode!==undefined)st.role=Number(mode??v)
  return 'zmap'
 }
 if(key==='period'){st.hour=num;return 'zperiod'}
 if(key==='filter'||key==='target'){st[key]=num;return 'zsearch'}
 if(key==='route'){
  st.tab='trace';st.origin=num
  if(mode!==undefined)st.kind=Number(mode)
  return 'ztrace'
 }
 if(key==='pal'){st.pal=num;st.origin=num;st.target=num;st.tab='natal'}
 if(key==='year'){if(st.yr!==num)st.date="";st.yr=num;st.now=false;st.mo=-1;if(mode)st.tab=mode}
 if(key==='today'){st.now=true;st.mo=-1;st.date=''}
 if(key==='month'){st.mo=num;st.now=false;st.tab='month'}
 if(key==='all')return 'ztop'
 if(key==='year'&&!mode||key==='today')return 'ztop'
 return key==='month'?'zmonth':key==='pal'?'zreading':key==='tab'?'ztabs':'zreading'
}
function follow(id){
 const el=document.getElementById(id)
 if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'start'})}
}
function render(birth,today){
 const z=T.chart(birth),ps=z.ps,lookup=i=>P[ps[i].id],career=i=>Q[ps[i].id]
 const prof=birth.role==='quant',city=esc(birth.city),tagLine=[city,prof?'量化研究':''].filter(Boolean).join(' · ')
 const now=T.lunar(today).year,yr=st.yr=st.now?Math.max(z.by,Math.min(now,z.maxYear)):Math.max(z.by,Math.min(st.yr,z.maxYear))
 const y=z.annual(yr),D=y.major,a=y.age,M=y.minor,F=y.tai,d=y.d
 const n=st.pal??z.m,p=ps[n],months=y.months()
 const request=st.now?today:st.date
 const chosen=request>y.end?y.end:request
 const mo=st.mo>=0&&st.mo<months.length?st.mo:Math.max(0,activeAt(chosen,months)),month=months[mo]
 st.date=chosen>=month.start&&chosen<=month.end?chosen:month.start
 st.mo=-1
 const day=T.daily(month,st.date)
 const reports=birth.reports||{},keys=Object.keys(reports).map(Number).filter(x=>x>=z.by&&x<=z.maxYear).sort((a,b)=>a-b)
 const r=keys.includes(yr)?reports[yr]:null
 const title=i=>ps[i].name
 const stars=i=>ps[i].stars.join('、')||'借'+ps[mod(i+6)].stars.join('、')
 const full=i=>title(i)+' · '+stars(i)
 const gzPal=i=>stems[ps[i].stem]+ps[i].branch
 const pLink=(i,txt)=>btn('pal:'+i,txt||title(i))
 const noname=i=>ps[i].stars.length?ps[i].stars:ps[mod(i+6)].stars
 const allH=[['生年',z.life],['大限',D?.hua||[]],['流年',y.hua]]
 const showPos=i=>allH.flatMap(([name,list])=>list.filter(h=>h.i===i).map(h=>`<b class="zh${h.j}">${name} · ${h.star}化${h.h}</b>`)).join('')
 const allPeriods=[...Array(z.maxYear-z.by+1)].map((_,j)=>z.by+j)
 const tabs=[['natal','十二宫'],['layers','六层叠盘'],['major','大限十年'],['year','小限与流年'],['month','逐月推演'],['day','流日流时'],['hua','四化飞入'],['trace','宫干飞化']]
 if(keys.length)tabs.push(['special','个人专批'])
 if(!tabs.some(([id])=>id===st.tab))st.tab='natal'
 const focus=st.tab==='major'?d:st.tab==='month'?month.i:st.tab==='day'?day.i:st.tab==='trace'?(st.origin??n):st.tab==='year'?M:st.tab==='special'?F:n
 const actual=focus??n
 const pitch=`${title(M)}小限，${title(F)}逢太岁。${lookup(M).brief}，是这一年值得多留心的事。`
 const tabSwitch=t=>btn('tab:'+t,tabs.find(x=>x[0]===t)[1]+' ↗')
 const bind=(i,text)=>i===null?'':`<span>${text} · ${title(i)}</span>`
 const grid=[15,14,13,9,5,1,2,3,4,8,12,16]
 const board=`<div class="zp-grid">${ps.map((o,i)=>{
 const mark=[d===i?'限':'',M===i?'小':'',F===i?'年':'',['month','day'].includes(st.tab)&&month.i===i?'月':'',st.tab==='day'&&day.i===i?'日':''].join('')
 const hua=y.hua.filter(h=>h.i===i).map(h=>h.h).join('')
 return btn('pal:'+i,`<small>${gzPal(i)}${i===z.s?' · 身':''}</small><strong>${o.name}</strong><span>${o.stars.join(' ')||'空宫'}</span><em>${mark||(!hua?'　':'')}${hua?(mark?' · ':'')+hua:''}</em>`,i===actual,`class="${near(i,actual)?'is-link':''}" style="grid-area:${Math.ceil(grid[i]/4)}/${(grid[i]-1)%4+1}" aria-label="${o.name} ${o.stars.join(' ')||'空宫'} ${o.branch}"`)
 }).join('')}<div class="zp-center"><img src="star.svg" width="42" alt=""><h3>${z.ju}</h3><span>${gz(z.by)}年 · ${z.yang?'阳':'阴'}${z.female?'女':'男'}</span><small>命在${z.ming}　身在${z.shen}</small><small>虚岁 ${a} · ${gz(yr)}</small></div></div>`
 const deep=ZDeep.view({z,y,st,day,month,months,mo,today,btn,tag,box,para,fmt,short,grid,gzPal,title,stars,lookup,near,pLink,themes,types,auxNotes})
 const overlay=st.tab==='layers'
 const sideRow=(t,l,i,txt)=>btn('tab:'+t,`<span><small>${l}</small><b>${i===null?'起限前':title(i)}</b></span><span>${txt}<small>${i===null?'尚未入第一限':stars(i)}</small></span><i>↗</i>`,st.tab===t)
 const intro=`<div id="ztop" tabindex="-1" class="zp-control"><div>${btn('year:'+(yr-1),'‹',false,'aria-label="上一农历年" '+(yr<=z.by?'disabled':''))}<select id="zpick" aria-label="选择农历年">${allPeriods.map(k=>`<option value="${k}" ${yr===k?'selected':''}>${k} · ${gz(k)} · 虚岁 ${k-z.by+1}</option>`).join('')}</select>${btn('year:'+(yr+1),'›',false,'aria-label="下一农历年" '+(yr===z.maxYear?'disabled':''))}${btn('today','回到今年')}</div><small>${fmt(y.start)} — ${fmt(y.end)}　·　正月初一换岁</small></div>
 <div id="zmap" tabindex="-1">${deep.switches}</div>
 ${overlay?deep.board():` <div class="zp-top"><div>${board}<small class="zp-key">点宫位读详解　·　浅色为三方四正　·　限 / 小 / 年 为大限、小限、流年，月 / 日 标出流月与流日　·　禄权科忌为流年四化</small></div>
 <div class="zp-side"><div class="caps">${tagLine||'紫微斗数'}　/　${yr===now?'当年':'选年'}推演</div><h3>${r?esc(r[0]):M===F?title(M)+' · 岁限同宫':title(M)+'与'+title(F)+'的交会'}</h3>
 <p>${r?esc(r[1]):pitch}</p><div class="zp-rows">${sideRow('major','大限',d,D?D.a+'–'+D.to+' 虚岁':'虚岁 1–'+(z.begin-1))}${sideRow('year','小限',M,'虚岁 '+a)}${sideRow('year','流年',F,y.gz+'年')}${sideRow('month','流月',month.i,month.name+' · '+short(month.start)+' 起')}</div>
 <div class="zp-actions">${r?tabSwitch('special'):tabSwitch('natal')}${btn('tab:day','流日流时 ↗')}${btn('route:'+n,'宫干飞化 ↗')}<button data-do="profile">调整档案</button></div></div></div>`} `
 const navigation=`<div id="ztabs" tabindex="-1" class="zp-tabs zd-tabs">${tabs.map(([id,txt])=>btn('tab:'+id,txt,id===st.tab)).join('')}</div>`
 const periodGrid=(list,mode)=>`<div class="zp-yeargrid">${list.map(k=>{const v=z.annual(k);return btn('year:'+k+':'+mode,`<b>${k} · ${v.gz}</b><small>虚岁 ${v.age} · ${title(v.minor)}</small>`,k===yr)}).join('')}</div>`
 const palaceBar=`<div class="zp-pills">${P.map((item,id)=>btn('pal:'+mod(z.m-id),item.name,mod(z.m-id)===n)).join('')}</div>`
 const transform=(list,label)=>`<div class="zp-sihua">${list.map(({star,j,h,i})=>`<section><b class="zh${j}">${star}化${h}</b>${pLink(i,title(i)+' ↗')}<p>${themes[ps[i].id][j]}。${tone[j]}</p><small>${label} · ${types[j]} · ${gzPal(i)}</small></section>`).join('')}</div>`
 const starline=i=>noname(i).map(s=>`<b>${s}</b>　${S[s].inPalace[ps[i].id]}`).join('<br>')
 const line=(i,j)=>i===j?'两层都指向'+title(i):`${title(i)}${near(i,j)?'与'+title(j)+near(i,j):'和'+title(j)+'分别主事'}`
 function overlap(i){
 const hits=[['大限命宫',d],['小限',M],['流年命宫',F],['所选流月',month.i]].filter(([k,v])=>v!==null&&near(i,v))
 return hits.length?hits.map(([k,v])=>`${k}落${title(v)}，与本宫${near(i,v)}。${v===i?'这个主题在该段时间会被直接提起。':'可以从「'+lookup(v).brief+'」观察它怎样传导过来。'}`).join(''):'限、年、月未直接落在这一宫的三方四正。先留意本宫星曜有没有被四化带动，再判断需要投入几分精力。'
 }
 function natal(){
 const v=lookup(n),op=mod(n+6),cd=z.decades.find(x=>x.i===n)
 const visits=allPeriods.filter(k=>mod(z.first+z.step*(k-z.by))===n)
 const view=[4,8,6].map(delta=>mod(n+delta))
 const identity=n===z.s?'身宫也在这里。同样的选择反复出现时，这一宫的做法最容易变成你的实际行动。':n===z.m?'命宫写的是做决定时惯用的出发点。身宫在'+title(z.s)+'，要看行动如何落实，可以把两宫对读。':''
 const echo=allH.flatMap(([label,list])=>list.filter(h=>h.i===n).map(h=>label+h.star+'化'+h.h+'，着眼于'+themes[p.id][h.j]+'。')).join('')
 const phases=`<h4>何时又走到这一宫</h4><p>大限在虚岁 ${cd.a}–${cd.to}，从 ${cd.start} 农历年起。下列为小限进入本宫的年份，点击可逐次比较。</p><div class="zp-pills">${visits.map(k=>btn('year:'+k+':year',String(k),yr===k)).join('')}</div>${btn('year:'+cd.start+':major','读这一段大限 →')}`
 return palaceBar+`<div class="zp-body"><article>${tag('本命 · '+gzPal(n)+'　/　'+stars(n),title(n)+' · '+v.brief)}
 <p>${v.scope}${identity}</p>
 ${!p.stars.length?box('空宫怎样读','本宫没有十四主星，参考对宫'+title(op)+'的'+stars(op)+'。下文描述这些星在本宫议题上的映照。本宫辅曜、宫干与四化仍按实际所在位置计算。'):''}
 ${noname(n).map(k=>para(k+' · '+(p.stars.length?'坐守':'借照'),S[k].core+S[k].inPalace[p.id]+S[k].shadow)).join('')}
 ${para('主星的组合与提醒',p.text)}
 ${para('落在生活里',v.scene)}
 ${prof?box('量化研究 · '+career(n).title,career(n).personal):''}
 ${para('对宫 · '+full(op),v.axis)}
 ${para('三合 · '+title(view[0])+'与'+title(view[1]),v.triad)}
 <div class="zp-cross">${view.map(i=>`<section>${pLink(i,full(i)+' ↗')}<p>${starline(i)}</p></section>`).join('')}</div>
 ${para(yr+' 年，哪些变化牵动本宫',overlap(n)+(echo||'本年三层四化均未直接落在这里，旁宫影响更值得对照。'))}
 ${box(v.question,v.cue)}
 </article><aside><h4>本宫星曜</h4><p>${gzPal(n)}　·　${stars(n)}</p>
 <div class="zp-badges">${showPos(n)||'<small>无直接飞入的生年、大限或流年四化</small>'}</div>
 <div class="zp-actions">${btn('route:'+n,'查本宫飞化 ↗')}${btn('layer:0:'+p.id,'追踪六层宫职 ↗')}</div>
 ${p.aux.length?p.aux.map(k=>para(k,auxNotes[k])).join(''):'<p>本盘所列的十六颗辅曜均未在本宫落座，可参考三方四正。</p>'}
 ${phases}
 <h4>所选年的叠宫</h4><p>${d===null?'尚未起大限':'大限'+P[mod(d-n)].name} · 流年${P[mod(F-n)].name}。同一地支上的本命角色不变，叠加的宫职随岁限轮转。</p>
 </aside></div>`
 }
 const ageIdeas=[
 ['童年','这段侧重照料环境、安全感与学习方式。下文若提到承诺、资源或职业，可分别看作与照料者的约定、可用的学习条件和最熟悉的活动。'],
 ['求学','这一阶段以同伴、师长、选择学科和自主权为主。工作对应小组责任，资源对应学习时间与支持。'],
 ['探索','刚进入陌生环境时，留意谁能提供第一次完整尝试的机会，别急着把初次分工当成长期身份。'],
 ['定向','开始分辨哪些技能和关系能随自己带走。比较两个选择时，把决定权、时间安排和回报分别写下。'],
 ['取舍','既有经验变得值钱，也更容易让人沿用旧办法。观察是否已有机会从亲手完成转向决定什么值得做。'],
 ['传承','此时更值得衡量的是经验怎样留下、关系是否互惠、需要亲自参与多少。身份变化可以有不止一种走法。'],
 ['自主','把下文的项目理解成自己愿意主持的事，也可以是兴趣、社群与家庭事务。把选择权留给当时的自己。']
 ]
 const ageAt=a=>ageIdeas[a<=11?0:a<=17?1:a<=25?2:a<=35?3:a<=49?4:a<=65?5:6]
 const ages=D?Array.from({length:10},(_,j)=>D.start+j):Array.from({length:z.begin-1},(_,j)=>z.by+j)
 function major(){
 const list=`<div class="zp-decades">${z.decades.map(k=>btn('year:'+(D===k?yr:k.start)+':major',`<small>${k.start}–${k.end}</small><b>${k.a}–${k.to} · ${title(k.i)}</b>`,k===D)).join('')}</div>`
 if(!D)return tag('起限前 · 虚岁 1–'+(z.begin-1),'第一限尚未开始')+'<p>本命'+z.ju+'，虚岁 '+z.begin+' 起第一限。起限前只列小限与流年，选下方十年段可看正式大限。</p>'+periodGrid(ages,'year')+list
 const A=lookup(d),next=z.decades[D.j+1],prev=z.decades[D.j-1]
 const x=yr-D.start
 const curves=[[0,2,'开局'],[3,6,'中段'],[7,9,'收束']]
 return tag('第 '+(D.j+1)+' 限　/　'+D.start+'–'+D.end+'　·　虚岁 '+D.a+'–'+D.to,gzPal(d)+' · '+title(d)+'大限')+list+
 `<div class="zp-body"><article>${para('十年的主旋律 · '+A.brief,A.decade)}
 ${para('大限命宫 · '+stars(d),starline(d))}
 ${prof&&D.to>=21&&D.a<=65?box('量化研究 · '+career(d).title,career(d).decade):''}
 ${para('三方如何互相牵动',A.triad+A.axis)}
 ${para('上一个十年留下了什么',prev?'上一限在'+title(prev.i)+'，主线是「'+lookup(prev.i).brief+'」。到了本限，先前积累的经验要用在「'+A.brief+'」上。'+A.scene:'这是第一段大限。'+ageAt(D.a)[1])}
 ${next?para('下一限 · '+next.start+' 年进入'+title(next.i),'换限以 '+fmt(T.stamp(T.newYear(next.start)))+' 为界。'+lookup(next.i).decade):''}
 </article><aside>
 <h4>本限起止</h4><p>${fmt(T.stamp(T.newYear(D.start)))} 至 ${fmt(z.annual(D.end).end)}<br>${stems[D.gan]}干起四化 · ${z.dir===1?'顺行':'逆行'}</p>
 ${para('此时的生活阶段 · '+ageAt(a)[0],ageAt(a)[1])}
 ${para('第 '+(x+1)+' 年 · '+note[x],pivot[x]+lookup(M).minor)}
 <div class="zp-actions">${tabSwitch('year')}${pLink(d,'读'+title(d)+' ↗')}</div>
 </aside></div>
 ${tag('大限宫干 · '+stems[D.gan],'本限四化落在哪里')}${transform(D.hua,'大限')}
 ${tag('按年展开 · 以农历年为界','十年里的转折')}
 <p class="zp-help">下方用三个阅读阶段整理十个小限。阶段是解读分段，换限日期只以盘上的起止为准。</p>
 ${curves.map(([from,to,label])=>`<div class="zp-phase"><h4>${label}　${D.start+from}–${D.start+to}</h4>${ages.slice(from,to+1).map(k=>{const q=z.annual(k);return btn('year:'+k+':year',`<b>${k} · ${q.gz}</b><span>小限${title(q.minor)} · 流年${title(q.tai)}<small>${reports[k]?esc(reports[k][0]):lookup(q.minor).brief+'。'+lookup(q.tai).cue}</small></span><i>↗</i>`,k===yr)}).join('')}</div>`).join('')}`
 }
 function year(){
 const f=lookup(F),u=lookup(M),a0=z.annual(yr-1),a1=z.annual(yr+1)
 const mh=months.filter(x=>x.i===F||x.i===M||x.i===d||x.i===y.hua[0].i||x.i===y.hua[3].i)
 const diff=w=>`小限在${title(w.minor)}，流年在${title(w.tai)}。${w.d!==d?'这一年所处的大限也不同。':''}着眼「${lookup(w.minor).brief}」，${w.hua[0].star}化禄落${title(w.hua[0].i)}，可以留意${themes[ps[w.hua[0].i].id][0]}。`
 return tag(y.gz+'年　/　虚岁 '+a+'　·　'+fmt(y.start)+' – '+fmt(y.end),yr+' · '+(r?esc(r[0]):u.brief))+periodGrid(ages,'year')+
 `<div class="zp-turns">${yr>z.by?btn('year:'+(yr-1)+':year','‹ 上一年'):''}${tabSwitch('major')}${yr<z.maxYear?btn('year:'+(yr+1)+':year','下一年 ›'):''}</div>
 <div class="zp-body"><article>
 ${box('年度主判断',r?esc(r[1]):line(M,F)+'。'+u.minor+f.annual)}
 ${para('小限 · '+full(M),(r?u.minor:'')+starline(M))}
 ${para('流年命宫 · '+full(F),(r?f.annual:'')+starline(F))}
 ${D?para('本限第 '+(yr-D.start+1)+' 年 · '+note[yr-D.start],line(M,d)+'。'+lookup(d).decade+pivot[yr-D.start]):para('起限前',ageAt(a)[1])}
 ${M===F?box('小限与流年同宫','个人选择与外部变化指向相同主题。'+f.scene):para('从外部变化看个人选择',f.scene+u.cue)}
 ${prof&&a>=20&&a<=65?box('量化研究 · '+career(M).title,career(M).year+career(F).signal+career(M).move):''}
 ${r?`<div class="zp-actions">${tabSwitch('special')}</div>`:''}
 </article><aside>
 ${para('当年重点 · '+ageAt(a)[0],ageAt(a)[1])}
 ${a0?para('回看 '+(yr-1),diff(a0)):''}${a1?para('转向 '+(yr+1),diff(a1)):''}
 <h4>年度观察窗口</h4><small>流月与大小限、太岁、流年禄忌落在同一宫时列出。</small>
 <div class="zp-window">${mh.map(v=>btn('month:'+months.indexOf(v),`${v.name} · ${title(v.i)}<small>${fmt(v.start)} — ${short(v.end)} ↗</small>`)).join('')}</div>
 </aside></div>
 ${tag('流年天干 · '+stems[y.gan],yr+' 年的四化')}${transform(y.hua,'流年')}${para('年末回看',u.question+f.cue)}`
 }
 function monthly(){
 const i=month.i,h=z.hua(month.gan),v=lookup(i)
 const pick=months.map((m,j)=>btn('month:'+j,`<b>${m.name} · ${title(m.i)}</b><small>${short(m.start)} – ${short(m.end)}</small>`,mo===j)).join('')
 const linked=[['大限',d],['小限',M],['流年',F]].filter(([k,e])=>e!==null&&near(i,e))
 const focuses=linked.map(([label,e])=>label+'在'+title(e)+'，与流月'+near(i,e)+'。'+lookup(e).cue).join('')
 return tag(yr+' · '+y.gz+'年　/　从斗君'+branches[y.dou]+'宫顺数','逐月看变化')+
 `<div class="zp-months">${pick}</div><div id="zmonth" tabindex="-1" class="zp-turns">
 ${mo?btn('month:'+(mo-1),'‹ 上月'):''}<b>${month.name}　${fmt(month.start)} – ${fmt(month.end)}</b>${mo<months.length-1?btn('month:'+(mo+1),'下月 ›'):''}</div>
 <div class="zp-body"><article>${para(stems[month.gan]+branches[mod(month.index+2)]+'月 · '+full(i),v.scene)}
 ${para('这个月的转折',starline(i)+v.cue)}
 ${box('和这一年怎么连起来',focuses||'流月与大限、小限及流年命宫均未同宫、对照或三合。可以先看本月自己的议题。'+v.question)}
 ${prof&&a>=20&&a<=65?para(career(i).title,career(i).personal+career(i).signal):''}
 </article><aside><h4>从哪一天算起</h4><p>本年正月斗君在${branches[y.dou]}。${month.leap?'这一月沿用前一个月的宫位与月干，重点是回看上月留下的事。':'从正月起，每个农历月顺推一宫。'}公历日期按北京时间换日。</p>
 <div class="zp-badges">${showPos(i)}</div><div class="zp-actions">${pLink(i,'查看'+title(i)+' ↗')}${tabSwitch('day')}${tabSwitch('year')}</div></aside></div>
 ${tag('农历月干 · '+stems[month.gan],month.name+'四化')}${transform(h,'流月')}`
 }
 function hua(){
 const transit=ps.map(o=>[o,allH.flatMap(([k,list])=>list.filter(h=>h.i===o.i).map(h=>({...h,k})))]).filter(([o,list])=>list.length>=2&&new Set(list.map(h=>h.k)).size>=2)
 return `<div class="zp-actions">${btn('route:'+n,'逐宫查飞入、飞出与自化 ↗')}${tabSwitch('layers')}</div>`+tag('天干与星曜 · '+yr,'三层四化，哪里重复出现')+
 `<p>禄看资源，权看决定权，科看被认可的部分，忌看最难放下的事。不同层次落入同宫时，先看是否在重复同一主题。不同星曜也可能把机会和牵挂带到同一处。</p>
 ${transit.length?transit.map(([o,list])=>box(o.name+' · '+list.map(h=>h.k+h.star+'化'+h.h).join(' / '),[...new Set(list.map(h=>themes[o.id][h.j]))].join('，同时也要留意')+'。'+lookup(o.i).cue)).join(''):'<p>当前三层未见跨层重叠的宫位。</p>'}
 ${allH.map(([name,list],j)=>list.length?tag(['出生年天干','大限所在宫干','流年天干'][j]+' · '+stems[[z.g,D?.gan,y.gan][j]],name+'四化')+transform(list,name):'').join('')}
 <small>不同流派的四化表有差异。本盘庚干取太阴化科、天同化忌，壬干取左辅化科。小限单独定宫，不额外叠加一套四化。</small>`
 }
 function special(){
 const menu=`<div class="zp-pills">${keys.map(k=>btn('year:'+k+':special',String(k)+' 年',k===yr)).join('')}</div>`
 if(!r)return menu+box('这一年没有导入个人专批','请选择上方有专批的年份，或查看该年的小限与流年。')+tabSwitch('year')
 const labels=['综合','事业','工作','跳槽','财富','深造','爱情','婚姻','子女','观察与改判']
 return menu+tag('本机专属　/　'+yr+' · '+y.gz+'年　/　'+tagLine,esc(r[0]))+
 `<div class="zp-body"><article>${labels.map((v,j)=>para(v,esc(r[j+1]))).join('')}</article><aside>
 ${para('推演的时间范围',fmt(y.start)+' 至 '+fmt(y.end)+'。年内月份均可在逐月推演中核对起止日期。')}
 <h4>这份判断依据什么</h4><div class="zp-window">${D?pLink(d,'大限 · '+full(d)):''}${pLink(M,'小限 · '+full(M))}${pLink(F,'流年 · '+full(F))}</div>
 <div class="zp-badges">${y.hua.map(h=>`<b class="zh${h.j}">${h.star}化${h.h} · ${title(h.i)}</b>`).join('')}</div>
 <div class="zp-actions">${tabSwitch('year')}${tabSwitch('month')}</div>
 <small>本机导入的专批只供你在当前浏览器阅读。文中使用条件判断，适合与实际经历核对。</small>
 </aside></div>`
 }
 const body={natal,major,year,month:monthly,hua,special,layers:deep.layers,day:deep.days,trace:deep.trace}[st.tab]()
 const method=`<details class="zp-rule"><summary>排盘口径与历法依据</summary>
 <p>${gz(z.by)}年 · 农历起盘月序 ${z.month} · 第 ${z.day} 日 · ${branches[z.hour]}时。北京时间零点换日。农历闰月出生按下一月安命身。二十年校历段采用香港天文台 2021 至 2040 农历年的公历对照表，其余采用浏览器中国历，远年或交界处可能有一日误差。</p>
 <p>本盘为${z.ju}，从命宫起虚岁 ${z.begin}。阳男阴女顺排，阴男阳女逆排。此盘大限${z.dir===1?'顺':'逆'}排，每十年一宫。小限按生年支三合局，虚岁一岁起于${branches[z.first]}，男顺女逆，逐岁一宫。用流年太岁地支定流年命宫。正月初一换岁，和首页公历年度不同。</p>
 <p>斗君从太岁宫起正月，逆数到出生月，再由子时顺数到生时。其余流月顺数，闰月复用原月。月干按五虎遁，从寅月排起。命宫、身宫、十四主星与十六颗辅曜、三方四正及四化合参。空宫只借对宫主星，不搬动辅曜和四化。</p>
 <p>流日以流月命宫为初一，一日顺行一宫。流时从流日命宫起子时，每个时辰顺行一宫。日干取当天干支，时干按五鼠遁，均按北京时间零点换日。子时仅合看所选日期的 00–01 时、23–24 时。</p>
 <p>宫干飞化取本命十二宫各自的天干起四化，星曜在该宫内则标为自化。追踪路径按同一种化星接续，遇到已经出现的宫位停止。它描绘宫位关联，不代表事件发生的先后顺序。</p>
 <p>图中地支宫位固定。限、小、年、月、日标示各层命宫的位置，主盘的禄权科忌按流年标示，六层叠盘按所选层标示。逐月落宫与十年内的阶段分段只提供观察窗口，不能据此断定具体事件或发生概率。</p></details>`
 return `<div class="zp">${intro}${navigation}<div id="zreading" tabindex="-1">${body}</div>
 <div class="zp-end">${btn('all','↑ 回到命盘')}<button data-do="print">打印当前解读</button></div>${method}
 <small class="zp-help">传统术数的象征性推演，供娱乐和个人复盘。健康、收入、婚育及职业变化请以实际信息为准。</small></div>`
}
globalThis.ZDesk={act,render,follow,reset,date:()=>st.date}
})()
