/* 三十年索引及年度阅读器。公开版只含通用推演，个人文字从本机文件载入。 */
(()=>{
'use strict'
const first=2027,last=2056,years=Array.from({length:30},(_,i)=>first+i)
const subjects=['事业','进修','感情','家庭','子女','财富','居所','迁移','身心','人际']
const fieldNames=['事业与进修','感情与婚姻','财富与居所','家庭与子女','身心与朋友']
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const btn=(key,name,extra='')=>`<button type="button" data-yr="${key}" ${extra}>${name}</button>`
const pick=(key,name,on)=>btn(key,name,`aria-pressed="${!!on}"`)
const pad=n=>('0'+n).slice(-2)
const md=d=>+d.slice(5,7)+'月'+Number(d.slice(8))+'日'
const months=(a,b)=>a+(a===b?'':'—'+b)+'月'
const when=(d,y)=>d.slice(0,4)<String(y)?'年初':md(d)
const nYear=(s,y)=>s?.slice(0,4)===String(y)
const area={
 命宫:['自我','由自己决定的方向','在你自己发起的事中，哪件到了年底仍愿意继续？'],
 兄弟宫:['人际','同辈合作与引荐','是谁把一次介绍变成了可以反复讨论的合作？'],
 夫妻宫:['感情','伴侣或长期搭档的约定','新承诺有没有被写进彼此的日历？'],
 子女宫:['子女','养育、带教与作品','谁接过了你原来亲自做的那一步？'],
 财帛宫:['财富','收入来源与分配','一项持续投入的回报方式有没有变化？'],
 疾厄宫:['身心','日常节奏与负荷','忙季过后，休息时间能恢复到原来的水平吗？'],
 迁移宫:['迁移','外部机会与地点','外部邀请有没有真正改变每周所在的地点？'],
 交友宫:['人际','团队和朋友圈','离开原来的场合后，哪些人还会主动联系你？'],
 官禄宫:['事业','职业资格与权责','你能否独立判断一件事要继续还是暂停？'],
 田宅宫:['居所','住处、家与安顿','改变落脚点后，生活中的哪份自由增加了？'],
 福德宫:['身心','独处、兴趣与取舍','空出一段时间后，最先回到生活里的是什么？'],
 父母宫:['家庭','长辈与支持网络','家人需要你参与的事情，有没有新的分工？']
}
const readKey=a=>{
 if(!a)return []
 const parts=[]
 if(a.z.since===a.year)parts.push([a.z.begin,'紫微大限转入'+a.z.major])
 for(const [d,k] of a.j.major)parts.push([d,'印度大运转入'+k])
 for(const [d,k] of a.b.cycles)if(nYear(d,a.year))parts.push([d,'八字大运转入'+k])
 return parts.sort((a,b)=>a[0].localeCompare(b[0]))
}
function profiles(a){
 const {year:y,z,j,b,w}=a
 return [
  ['紫微斗数',`${md(z.begin)}起　${z.gz}年 · ${z.major}大限`,`流年在${z.annual}，小限在${z.minor}。${z.hua.join('、')}。`],
  ['印度星盘','大运 / 分运　·　交接日为近似值',j.stages.map(([d,,k,l])=>when(d,y)+' '+k+' / '+l).join('　→　')],
  ['西洋星盘',`${nYear(w.solar,y)?md(w.solar)+"返照后":"承接上年返照"} · 年末年限第${w.annual}宫`,`年主星为${w.ruler}。返照月亮落本命第${w.returnMoon}宫。次限月亮年初在第${w.moon[0]}宫，年末${w.moon[0]===w.moon[1]?'仍在同宫':'在第'+w.moon[1]+'宫'}。`],
  ['四柱八字',`${md(b.begin)}立春后 · ${z.gz}年 · ${b.god}`,'大运　'+b.cycles.map(([d,k])=>when(d,y)+' '+k).join('　→　')]
 ]
}
function monthly(a,i){
 const day=a.year+'-'+pad(i)+'-15',month=day.slice(0,7)
 const z=a.z.months.find(([lo,hi])=>day>=lo&&day<=hi)
 const j=a.j.stages.find(([lo,hi])=>day>=lo&&day<hi)
 const t=a.j.thirds.find(([lo,hi])=>day>=lo&&day<hi)
 const c=a.b.cycles.filter(([start])=>start<=day).at(-1)
 const hits=(a.w.hits||[]).filter(h=>h[0].startsWith(month))
 return {day,pal:z?.[3]||'—',lunar:z?.[2]||'—',period:j?j[2]+' / '+j[3]+' / '+(t?.[2]||'—'):'—',bazi:c?.[1]||'—',hits}
}
function verify(data){
 const str=(s,l=800)=>typeof s==='string'&&s.trim().length>0&&s.length<=l
 const arr=(v,n)=>Array.isArray(v)&&v.length===n
 if(data?.version!==1||!arr(data.entries,30)||!arr(data.keys,3))return false
 if(data.arcs&&(!arr(data.arcs,8)||!data.arcs.every(x=>arr(x,5)&&str(x[0],30)&&str(x[1],80)&&Array.isArray(x[2])&&x[2].length<=15&&x[2].every(y=>years.includes(y))&&str(x[3])&&str(x[4]))))return false
 return data.entries.every((x,i)=>x&&x.year===years[i]&&str(x.title,80)&&str(x.lead)&&str(x.alternative)&&str(x.check)
  &&Array.isArray(x.tags)&&x.tags.length>0&&x.tags.length<=5&&x.tags.every(s=>subjects.includes(s))
  &&arr(x.fields,5)&&x.fields.every(f=>str(f))&&arr(x.windows,3)&&x.windows.every((w,n)=>arr(w,4)&&Number.isInteger(w[0])&&Number.isInteger(w[1])&&w[0]>=1&&w[1]<=12&&w[1]>=w[0]&&(!n||w[0]>x.windows[n-1][1])&&str(w[2],80)&&str(w[3])))
}
const key=a=>a&&[a.age,a.z.major,a.z.annual,a.z.minor,a.j.stages,a.b.cycles,a.w.solar,a.w.ruler]
function accepts(data,core){
 return verify(data)&&JSON.stringify(data.keys)===JSON.stringify([2027,2041,2056].map(y=>key(core.one(y))))
}
function parse(text,birth){
 const marker='<script type="application/json" id="life-records">'
 const start=text.indexOf(marker),end=text.indexOf('<\/script>',start)
 if(start<0||end<0)throw Error('请选择含三十年专篇的星笺 HTML 文件。')
 const obj=JSON.parse(text.slice(start+marker.length,end))
 if(!verify(obj))throw Error('专篇格式不完整，未修改档案。')
 if(!accepts(obj,YearsCore.build(birth)))throw Error('专篇与当前命盘不匹配。请先打开对应的个人档案。')
 return {version:1,keys:obj.keys,entries:obj.entries,arcs:obj.arcs}
}
let st
function reset(){st={y:first,mode:'read',match:'全部',term:'',birth:null,core:null,records:null,single:false}}
reset()
function init(birth,pack){
 if(st.birth===birth&&st.core)return
 reset()
 st.birth=birth
 st.single=!!pack
 st.core=pack?{one:y=>pack.signals[y],contacts:y=>pack.signals[y]?.w.hits||[]}:YearsCore.build(birth)
 const data=pack||birth.life
 st.records=accepts(data,st.core)?data.entries:null
 st.arcs=st.records&&data.arcs
}
const record=y=>st.records?.[y-first]
const basics=y=>st.core.one(y)

function generic(a){
 const {z,j,w,year:y}=a
 const m=area[z.annual],s=area[z.minor]
 const p=z.hua[0].split('入').at(-1)
 return {title:m[1],tags:[...new Set([m[0],s[0],area[p]?.[0]])].filter(Boolean),
 lead:`${md(z.begin)}之后，流年命宫叠到本命${z.annual}，小限叠到${z.minor}。今年可把「${m[1]}」和「${s[1]}」放在一起看。${z.hua[0]}，可再看${area[p]?.[1]}如何牵动前两件事。`,
 check:m[2],second:s[2],
 extra:`${j.stages.length>1?'印度分运在'+j.stages.slice(1).map(v=>md(v[0])).join('、')+'附近有交接。':'印度盘全年以'+j.stages[0][2]+'大运、'+j.stages[0][3]+'分运为主。'}西洋年限${nYear(w.solar,y)?"在"+md(w.solar)+"转入":"承接上年，位于"}第${w.annual}宫，可查${w.ruler}受到的行运相位。`}
}
const intro=(n,title)=>`<h3 class="yr-sub"><i>${n}</i>${title}</h3>`
const card=(x,i)=>`<section class="yr-field"><h4>${fieldNames[i]}</h4><p>${esc(x)}</p></section>`
const handoff=a=>readKey(a).map(([d,t])=>`<span>${md(d)}　${t}</span>`).join('')
function audit(a){
 return `<div class="yr-audit">${profiles(a).map(([name,k,v])=>`<section><small>${name}</small><h4>${k}</h4><p>${v}</p></section>`).join('')}</div>`
}
function printYear(a,r){
 const view=r||generic(a)
 const render=`<div class="yr-reading"><article>
  <p class="yr-lead">${esc(view.lead)}</p>
  ${r?intro('01','三个观察时段')+`<div class="yr-windows">${r.windows.map(([lo,hi,t,content])=>`<section><div><b>${months(lo,hi)}</b>${!st.single?btn('atlas:'+lo,'合参 ↗'):''}</div><div><h4>${esc(t)}</h4><p>${esc(content)}</p></div></section>`).join('')}</div>`:`<p>${esc(view.extra)}</p>`}
  ${r?intro('02','五个生活侧面')+r.fields.map(card).join(''):''}
  <section class="yr-question"><h4>${r?'另一种可能':'同年对照'}</h4><p>${esc(r?r.alternative:view.second)}</p><h4>年末再问自己</h4><p>${esc(view.check)}</p></section>
 </article><aside><h3>四盘依据</h3>${audit(a)}${btn('mode:months','看全年逐月明细 →')}
 <small>四盘各有换年边界。术数提供观察角度，无法预知事件是否会发生。月份按北京时间，时间点是估算值。</small></aside></div>`
 return render
}

function monthlyPane(a){
 st.core.contacts(a.year)
 const {year:y}=a
 const changes=[[a.z.begin,'紫微换岁，流年入'+a.z.annual],[a.b.begin,'立春换年，岁干为'+a.b.god],...readKey(a)]
 if(a.w.early)changes.push([a.w.early[0],'太阳返照，年限入第'+a.w.early[1]+'宫'])
 if(nYear(a.w.solar,y))changes.push([a.w.solar,'太阳返照，年限入第'+a.w.annual+'宫'])
 for(const [date,,k,l] of a.j.stages)if(nYear(date,y))changes.push([date,k+'大运 · '+l+'分运起'])
 return `<section class="yr-monthly">${intro('01','年内交接')}
 <div class="yr-gates">${changes.sort((a,b)=>a[0].localeCompare(b[0])).map(([d,t])=>`<div><b>${md(d)}</b>${esc(t)}</div>`).join('')}</div>
 ${intro('02','逐月落点与行运')}
 <p>每月 15 日取紫微流月命宫、印度大运、分运及小运、八字大运。西洋栏列出当月木星至冥王星与本命十星、上升、天顶的五类主要相位，按北京时间估算。交接日和相位日仅用于核对星历。</p>
 <div class="yr-months">${Array.from({length:12},(_,i)=>{
  const m=monthly(a,i+1)
  return `<section><div><b>${i+1}月</b>${st.single?'':btn('atlas:'+(i+1),'15日合参 ↗')}</div><div><h4>${m.lunar} · ${m.pal}　|　${m.period}　|　${m.bazi}运</h4>
  <p>${m.hits.map(([d,x,k])=>`<span>${+d.slice(8)}日 ${x}${k==='逆行'?'（逆）':''}</span>`).join('')||'本月未检出所列相位经过精确角度。'}</p></div></section>`
 }).join('')}</div></section>`
}
function arcsPane(){
 return `<div class="yr-arcs">${st.arcs.map(([a,b,ys,p,q])=>`<section><small>${esc(a)}</small><h3>${esc(b)}</h3><div class="yr-filter">${ys.map(y=>btn('jump:'+y,y+' ↗')).join('')}</div><p>${esc(p)}</p><p>${esc(q)}</p></section>`).join('')}</div>`
}
function indexPane(){
 const links=years.map(y=>{
   const a=basics(y)
   if(!a)return ''
   const r=record(y)||generic(a),tag=readKey(a),matches=st.match==='全部'||(st.match==='换运'?tag.length:r.tags.includes(st.match))
   if(!matches||st.term&&!JSON.stringify(r).includes(st.term)&&!String(y).includes(st.term))return ''
   return btn('jump:'+y,`<b>${y}</b><span>${esc(r.title)}<small>${esc(r.tags.join(' · '))}${tag.length?'　'+tag.map(v=>v[1]).join(' / '):''}</small></span><i>↗</i>`)
 }).filter(Boolean)
 const tags=[...new Set(years.flatMap(y=>{const a=basics(y);return a?(record(y)||generic(a)).tags:[]}))]
 return `<div class="yr-index"><form id="yr-find"><input name="term" type="search" aria-label="检索年份和全文" placeholder="检索年份或关键词" maxlength="60" value="${esc(st.term)}"><button type="submit">查找</button>${btn('clear','重置')}</form><div class="yr-filter">${['全部','换运',...tags].map(t=>pick('filter:'+esc(t),esc(t),t===st.match)).join('')}</div>
 <small role="status">${links.length} 个年份　·　${st.match==='换运'?'仅标出紫微大限、印度大运或八字大运的交接年。':'主题按年度主线归类，关键词可搜索正文。'}</small>
 <div class="yr-result">${links.join('')||'<p>没有符合条件的年份。可换一个词或重置。</p>'}</div></div>`
}
function render(birth,pack=null){
 init(birth,pack)
 const {mode,y,single,records}=st,a=basics(y),r=record(y),reading=a&&(r||generic(a))
 const upload=single?'':`<label class="yr-import">${records?'更新个人专篇':'导入个人专篇'}<input type="file" id="yr-file" accept=".html,.htm"></label>`
 return `<div class="yr">
 <section class="yr-hero"><div class="caps">星笺　 /　 2027 — 2056</div>
 <h2>人生三十年</h2><p>${records?'三十篇年度预测，九十个观察时段。':'逐年查看四盘的交接、流月与行运。'}</p></section>
 <div class="yr-tools"><div><b>${records?'个人专篇':'本机排盘'}</b><span>${records?'按当前报告阅读，资料仅在本机处理。':'选择配套的个人报告 HTML，即可显示逐年专篇。'}</span></div>${upload}</div>
 <div class="yr-grid" role="group" aria-label="选择年份">${years.map(v=>{
  const x=basics(v),special=readKey(x).length
  return btn('year:'+v,`${v}${special?'<i aria-hidden="true">◆</i>':''}`,`aria-label="${v}年${special?'，换运年':''}" aria-pressed="${v===y}" ${x?'':'disabled'}`)
 }).join('')}</div>
 <small class="yr-key">◆ 标出大限或大运交接年。年份按公历划分，年龄取当年生日后周岁。</small>
 <div id="yr-view" tabindex="-1">
 <div class="yr-tabs">${pick('mode:read','年度大事',mode==='read')}${pick('mode:months','逐月查盘',mode==='months')}${st.arcs?pick('mode:arcs','人生主线',mode==='arcs'):''}${pick('mode:index','跨年检索',mode==='index')}</div>
 ${mode==='index'?indexPane():mode==='arcs'&&st.arcs?arcsPane():!a?'<p>该年超出四盘共同可查范围。请切换年份或核对档案。</p>':`<div class="yr-heading"><div><small>${y} 年　/　${a.age} 岁　/　${esc(reading.tags.join(' · '))}</small><h2>${esc(reading.title)}</h2>
 ${readKey(a).length?`<div class="yr-jump">${handoff(a)}</div>`:''}</div>
 <div class="yr-turn">${btn('step:-1','‹ 上一年',basicsInRange(y-1)?'':'disabled')}${btn('step:1','下一年 ›',basicsInRange(y+1)?'':'disabled')}</div></div>
 ${mode==='months'?monthlyPane(a):printYear(a,r)}
 <div class="yr-bottom">${btn('up','↑ 选择年份')}${single?'':btn('note','存入手记')}${btn('print','打印本页')}${btn('step:1','读下一年 →',basicsInRange(y+1)?'':'disabled')}</div>`}
 </div>
 <small class="yr-fine">紫微按正月初一换岁，八字以立春为界。印度换运使用近似 Lahiri 岁差和 365.25 日年长。西洋采用热带黄道整宫制，年限在太阳返照日切换。推演用于文化体验和个人复盘，不构成对关系、婚育、医疗或投资结果的承诺。</small>
 </div>`
}
function basicsInRange(y){return y>=first&&y<=last&&basics(y)}
function act(str){
 const [op,v]=str.split(':')
 if(op==='year'||op==='jump'||op==='step'){
   const y=op==='step'?st.y+Number(v):Number(v)
   if(basicsInRange(y))st.y=y
   if(['index','arcs'].includes(st.mode)||op==='jump')st.mode='read'
 }
 if(op==='mode'&&['read','months','arcs','index'].includes(v))st.mode=v
 if(op==='filter')st.match=v
 if(op==='clear'){st.match='全部';st.term=''}
 return op==='up'?'yr-top':'yr-view'
}
function note(){
 const a=basics(st.y),r=record(st.y)||generic(a)
 return {title:st.y+' · '+r.title,context:[r.lead,...(r.windows||[]).map(([l,h,k,v])=>months(l,h)+'　'+k+'\n'+v),...(r.fields||[]).map((s,i)=>fieldNames[i]+'\n'+s),r.alternative||r.extra,...profiles(a).map(row=>row.join('　'))].join('\n\n'),prompt:r.check}
}
globalThis.Years={buildKey:key,verify,parse,init,reset,render,act,note,monthly,profiles,fieldNames,readKey,months,search(q){st.term=q.trim().slice(0,60)},year:()=>st.y}
})()

