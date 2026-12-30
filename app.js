(() => {
'use strict'
const $ = s => document.querySelector(s)
const view=$('#view'), modal=$('#modal')
const esc = s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
const pad=n=>String(n).padStart(2,'0')
const iso=d=>new Date(d).toISOString().slice(0,10)
const now=()=>iso(Date.now()+28800000)
const unit={day:'日',week:'周',month:'月',quarter:'季',year:'年'}
const label={day:'今日',week:'本周',month:'本月',quarter:'本季',year:'今年'}
const parts=s=>s.split('-').map(Number)
const {first,shift}=Cycle
function dateLabel(k,d){
 if(k==='week'){const a=first(k,d),b=shift('day',a,6);return a.replaceAll('-','.')+' – '+(a.slice(0,4)===b.slice(0,4)?b.slice(5):b).replaceAll('-','.')}
 const [y,m,f]=parts(d)
 return y+'年'+(k==='day'?m+'月'+f+'日　周'+'日一二三四五六'[new Date(d+'T00:00:00Z').getUTCDay()]:k==='month'?m+'月':k==='quarter'?'第'+'一二三四'[Math.floor((m-1)/3)]+'季度':'全年')
}
const icons={
 moon:'<path d="M18 2a13.5 13.5 0 1 0 12 19A14 14 0 0 1 18 2Z"/><path d="m24 4 1.5 4L29 9.5 25.5 11 24 15l-1.5-4L19 9.5 22.5 8Z"/>',
 pen:'<path d="M6 26L10 17L23 4Q26 1 28 4Q31 7 28 10L15 23L6 26M22 6L26 11M5 28H27M11 17L15 22"/>',
 book:'<path d="M4 5.5C10 4 12 5 16 7Q21 4 28 5V26Q20 24 16 27Q10 24 4 26ZM16 7V27"/>',
 temple:'<path d="M4 25h24M2 28h28M5 14h22M16 4L2 11H30ZM7 16v7m6-7v7m6-7v7m6-7v7"/>',
 profile:'<circle cx="16" cy="11" r="6"/><path d="M5 28a11 10 0 1 1 22 0"/>',
 prev:'<path d="M20 7L11 16l9 9"/>',next:'<path d="M12 7l9 9-9 9"/>',
 calendar:'<rect x="4" y="6" width="24" height="22" rx="2"/><path d="M4 13h24M10 3v6m12-6v6m-13 9h2m4 0h2m4 0h2m-14 5h2m4 0h2"/>',
 cross:'<path d="M7 7l18 18m0-18L7 25"/>',
 star:'<path d="M16 1Q17 15 30 16Q17 17 16 31Q15 17 2 16Q15 15 16 1Z" fill="currentColor" stroke="none"/><circle cx="16" cy="16" r="10"/>'
}
const icon=(i,w=21)=>`<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round">${icons[i]}</svg>`
const etch=i=>`<i class="etch" aria-hidden="true" style="background-position:${i%3*50}% ${Math.floor(i/3)*50}%"></i>`
const pic=i=>`<div class="portrait art${Math.floor(i/3)+1}" style="background-position:${i%3*50}% 38%"></div>`
const button=(key,title,cl='')=>`<button class="${cl}" data-do="${key}">${title}</button>`
const jump=(dest,txt,cl='')=>`<a href="#${dest}" class="${cl}">${txt}</a>`
const section=(a,t)=>`<div class="sect"><div class="caps">${a}</div><h2>${t}</h2></div>`
let toastTimer
function toast(t){
 $('#toast').textContent=t;$('#toast').className='visible';clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>$('#toast').className='',2900)
}

const pageBuild='2026.12.30.2'
const prefixKey='xingjian-web-'
let prefs={order:Cycle.list,notice:'',revision:0,theme:'ivory'}
let editNotice='',checking=false
let preview=false
function validatePerson(b){
 if(!b||typeof b.time!=='string'||typeof b.date!=='string'||typeof b.place!=='string'||!b.place.trim()||b.place.length>55||!/^\d{4}-\d{2}-\d{2}$/.test(b.date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(b.time)||Math.abs(b.lon)>180||Math.abs(b.lat)>89||b.date<'1901-01-01'||b.date>now()||!Number.isFinite(b.lat)||!Number.isFinite(b.lon))return false
 try{Sky.calc(b.date,b.time,b.lon,b.lat);return true}catch{return false}
}
function clearPerson(){
 try{localStorage.removeItem(prefixKey+'profile');sessionStorage.removeItem(prefixKey+'profile')}catch{}
}
function safeReports(v){
 const reports={}
 if(v.reports&&typeof v.reports==='object')for(const [y,r] of Object.entries(v.reports).slice(0,130)){
  if(/^\d{4}$/.test(y)&&Array.isArray(r)&&r.length===11&&r.every(x=>typeof x==='string'&&x.length<=1200))reports[y]=r
 }
 return reports
}
function readExtras(v){
 const reports=safeReports(v),jyotish=safeReports({reports:v.jyotish})
 const synthesis=Object.fromEntries(Object.entries(v.synthesis||{}).slice(0,130).filter(([k,t])=>/^\d{4}$/.test(k)&&typeof t==='string'&&t.length<=900))
 return {life:Years.verify(v.life)?v.life:null,synthesis,jyotish,bazi:safeReports({reports:v.bazi}),western:safeReports({reports:v.western}),sex:v.sex==='M'?'M':'F',city:typeof v.city==='string'?v.city.slice(0,24):'',role:v.role==='quant'?'quant':'normal',reports}
}
function fillBirth(v){
 const f=$('#profileform')
 if(!f||!validatePerson(v))throw Error()
 const file={...v,...readExtras(v)}
 for(const key of ['date','time','place','lon','lat','city','sex','role']) f.elements[key].value=file[key]
 f.reportSource=file
 $('#importstatus').textContent='档案已读入。'+(Object.keys(file.reports).length?'含 '+[file.reports,file.jyotish,file.bazi,file.western].reduce((n,r)=>n+Object.keys(r).length,0)+' 份个人专批。':'')+'请核对资料后保存。'
}
document.addEventListener('change',async e=>{
 if(e.target.id==='yr-file'&&active==='years'&&birth){
   const file=e.target.files?.[0],person=birth
   if(!file)return
   try{
     if(file.size>3000000)throw Error('文件过大，请选择三十年专篇 HTML。')
     const book=Years.parse(await file.text(),person)
     if(person!==birth||active!=='years')return
     const next={...person,life:book}
     let saved=false
     if(!preview)try{
       const key=prefixKey+'profile'
       const storage=sessionStorage.getItem(key)?sessionStorage:localStorage
       const stored=JSON.parse(storage.getItem(key)||'null')
       if(stored&&['date','time','place','lon','lat','city','role','sex'].every(k=>stored[k]===person[k])){
         storage.setItem(key,JSON.stringify({...stored,life:book}));saved=true
       }
     }catch{}
     birth=next;Years.reset();render();toast(saved?'三十篇年度专篇已加入当前档案':'专篇已打开，仅在本页生效')
   }catch(err){toast(err instanceof SyntaxError?'无法读取专篇，请使用原始 HTML 文件。':err.message)}
   e.target.value=''
   return
 }
 if(e.target.id!=='birthfile')return
 const file=e.target.files?.[0];if(!file)return
 try{
   if(file.size>26000000)throw Error()
   const src=await file.text()
   const m=src.match(/globalThis\.preset\s*=\s*(\{[^\r\n]{1,1000}?\})\s*;/)
   let person=JSON.parse(m?m[1]:src)
   // Older four-chart editions split the small profile and its reports.
   // Parse only the adjacent JSON payload. Never execute imported HTML.
   if(m){
     const tail=src.slice(m.index+m[0].length)
     const p=tail.match(/^\s*Object\.assign\(\s*globalThis\.preset\s*,\s*/)
     const end=p?tail.indexOf('<\/script>'):-1
     if(p&&end>p[0].length){
       const extra=JSON.parse(tail.slice(p[0].length,end).replace(/\)\s*;?\s*$/,''))
       if(['date','time','place','lat','lon'].every(k=>extra[k]===person[k]))person={...person,...readExtras(extra)}
     }
   }
   fillBirth(person)
 }catch{if($('#importstatus'))$('#importstatus').textContent='未找到有效档案，请选择星笺个人版 HTML 或档案 JSON。'}
})
function enterDemo(){
 birth={date:'2000-01-01',time:'12:00',lon:120,lat:30,place:'示例地点',sex:'F',role:'normal',city:''}
 Years.reset();Atlas.reset();ZDesk.reset();JDesk.reset();WDesk.reset();BDesk.reset();cache.clear();preview=true;journal=[];modal.close();render(true)
}
function startView(){
 if(desks[active]||active==='atlas'||active==='years'){
   const name=tool[active]?.[1]||(active==='years'?'人生三十年':'三盘合参')
   const intro=active==='years'?'2027—2056 年的年度大事与逐月线索。<br>打开档案排盘，再导入个人专篇。':active==='atlas'?'选择生活主题，对照同一天的三张命盘。<br>也可以固定一天，比较两天的变化。':tool[active][3]+'。<br>用出生资料排盘，或先用示例体验。'
   return `<section class="hero"><div class="orbit"></div><div class="copy"><div class="caps">${icon('star',21)} 星笺 <i></i> <span>${tool[active]?.[2]||(active==='years'?'2027 — 2056':'DAILY COMPARISON')}</span></div><h1>${name}</h1><p>${intro}</p><div class="row">${button('profile','打开个人档案','primary')}${button('demo','浏览示例','sub')}</div><div class="meta">${icon('moon',18)} 仅在浏览器内排盘</div></div></section>`
 }
 return `<section class="hero"><div class="orbit"></div><div class="copy"><div class="caps">${icon('star',21)} 星笺 <i></i> <span>ALMANAC</span></div><h1>个人星历</h1><p>从今天的星象，读到一年的四季。<br>打开你的命盘，看看每一天的九个生活主题。</p><div class="row">${button('profile','打开个人档案','primary')}${button('demo','浏览示例','sub')}</div><div class="meta">${icon('moon',18)} 仅在浏览器内排盘</div></div></section>${portals()}`
}
function noticeBar(){
 const el=$('#bulletin')
 el.textContent=''
 if(preview){let msg=document.createElement('span');msg.textContent='示例档案 · 当前展示的是示例数据';el.append(msg)}
 for(const txt of [prefs.notice,editNotice])if(txt){const s=document.createElement('span');s.textContent=txt;el.append(s)}
 if(editNotice){const b=document.createElement('button');b.textContent='载入新版';b.onclick=()=>{if(!modal.open){const here=new URL(location.href);here.searchParams.set('release',String(Date.now()));location.replace(here)}};el.append(b)}
 el.hidden=el.childNodes.length===0
}
async function syncConfig(manual=false){
 if(checking)return
 checking=true
 try{
 const response=await fetch('./settings.json?t='+Date.now(),{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8500)})
 if(!response.ok)throw Error()
 const cfg=await response.json()
 if(!Number.isSafeInteger(cfg.revision)||!Array.isArray(cfg.order)||cfg.order.length!==9||!Cycle.list.every(s=>cfg.order.includes(s)))throw Error()
 if(cfg.build!==pageBuild)editNotice='新版星笺已发布'
 else if(prefs.revision<cfg.revision){
   editNotice=''
   const reordered=prefs.order.join()!==cfg.order.join()
   prefs={revision:cfg.revision,order:cfg.order,notice:typeof cfg.notice==='string'?cfg.notice.slice(0,120):'',theme:cfg.theme==='dusk'?'dusk':'ivory'}
   document.body.dataset.skin=prefs.theme
   if(reordered&&active==='home'){if(modal.open)modal.addEventListener('close',()=>render(),{once:true});else render()}
 }
 noticeBar()
 if(manual&&!editNotice)toast('已同步当前版本')
 }catch{if(manual)toast('暂时无法获取最新设置，仍可使用当前版本')}
 finally{checking=false}
}

function get(k,d){try{return JSON.parse((k==='profile'?sessionStorage.getItem(prefixKey+k):null)??localStorage.getItem(prefixKey+k))??d}catch{return d}}
function set(k,d){try{localStorage.setItem(prefixKey+k,JSON.stringify(d));return true}catch{toast('无法写入此浏览器，请检查存储权限。');return false}}
let birth=get('profile',globalThis.preset),journal=birth?get('journal',[]):[], natal
if(!validatePerson(birth))birth=null;else Object.assign(birth,readExtras(birth))
if(!Array.isArray(journal))journal=[]
let today=now(),anchor=today,kind='day',selection=0,reading,currentOracle,active,editing=null,question='',pendingNote
const cache=new Map()
const at=d=>{if(!cache.has(d))cache.set(d,Sky.calc(d,'12:00',birth.lon,birth.lat));return cache.get(d)}
const families=['东玄','西玄','其他文明'], halls=['太清殿','莲华窟','北斗台','阿波罗神殿','月神殿','雅典娜神殿','莲华圣坛','日轮神殿','符文长厅']
const tool={
 ziwei:[0,'紫微命盘','ZWDS','六层叠盘 · 宫干飞化 · 流日流时'],bazi:[0,'四柱八字','FOUR PILLARS','十神藏干 · 大运 · 流年节月'],lot:[1,'行旅灵签','THE PILGRIMAGE','抽一支签，带着一个问题出发'],yi:[2,'易经起卦','I CHING','三枚铜钱，六次成卦'],
 west:[3,'西洋星盘','NATAL CHART','相位矩阵 · 格局与定位 · 行运日历'],tarot:[4,'三张塔罗','TAROT','从现状、阻力到下一步'],moon:[4,'月相仪','LUNAR PHASE','看今天的月亮走到哪里'],card:[5,'单张神谕卡','ONE CARD','带走一句提醒'],
 india:[6,'印度星盘','JYOTISHA','九张分盘 · 星曜关系 · 三级大运'],lodges:[6,'二十七月宿','NAKSHATRA','寻找本命月亮所在的月宿'],egypt:[7,'太阳神谕','SOLAR ORACLE','从古埃及意象中寻找提示'],rune:[8,'三枚符文','RUNES','抽取三枚北欧符文']
}
const groups=[['ziwei','bazi','lot','yi'],['west','tarot','moon','card'],['india','lodges','egypt','rune']]
const artworkKeys=['east','westhall','world']
function head(page){
 const here=page==='home'?0:page==='years'?3:page==='journal'?4:page==='charts'||['ziwei','bazi','west','india','lodges','atlas'].includes(page)?2:1
 $('#top').innerHTML=`<a class="brand" href="#home"><img src="star.svg" alt="" width="42" height="42">星笺</a>
 <nav>${['星历看板','万神殿','我的命盘','人生三十年','我的手记'].map((t,i)=>`<a href="#${['home','halls','charts','years','journal'][i]}" ${i===here?'aria-current="page"':''}>${t}</a>`).join('')}</nav>
 <button class="profile" data-do="profile" aria-label="个人档案">${icon('profile',20)}<span>个人档案</span></button>`
}
function portals(){
 return `<div class="portals">${families.map((f,i)=>jump(artworkKeys[i],etch(3*i)+`<span><b>${f}</b><small>${['紫微斗数 · 八字 · 易经','西洋占星 · 塔罗 · 月相','印度 · 古埃及 · 北欧'][i]}</small></span>`+icon('next',19))).join('')}</div>`
}
function home(){
 const start=first(kind,anchor),present=start===first(kind,today)
 const day=at(anchor),date=dateLabel(kind,anchor)
 const r=reading=readPeriod(kind,start,natal,at)
 r.fields.sort((a,b)=>prefs.order.indexOf(a.name)-prefs.order.indexOf(b.name))
 const t=present?label[kind]:({day:'当日',week:'当周',month:'当月',quarter:'当季',year:'当年'})[kind]
 const meta=kind==='day'?day.lunar+'　·　'+day.phaseName:start.replaceAll('-','.')+' — '+shift('day',shift(kind,start,1),-1).replaceAll('-','.')
 const noteTitle=date+' · '+r.title
 pendingNote={title:noteTitle,prompt:r.question,context:r.summary}
 const selectedTitle=kind==='day'?'一日节奏':kind==='week'?'一周节奏':kind==='month'?'上中下旬':kind==='quarter'?'逐月节奏':'四季节奏'
 return `<div class="controls">
 <div class="periods" role="group" aria-label="时间跨度">${Object.keys(unit).map(k=>`<button data-period="${k}" aria-pressed="${kind===k}">${label[k]}</button>`).join('')}</div>
 <div class="datecontrol">
 ${!present?button('resetdate','回到'+label[kind],'reset'):''}
 <button aria-label="上一${unit[kind]}" data-do="prev">${icon('prev')}</button>
 <button data-do="date" class="date">${icon('calendar',20)}${date}</button>
 <button aria-label="下一${unit[kind]}" data-do="next">${icon('next')}</button>
 </div></div>
 <section class="hero" aria-live="polite">
 <div class="orbit"></div>
 <div class="copy"><div class="caps">${icon('star',21)}${t}运势 <i></i> <span>${['DAILY','WEEKLY','MONTHLY','QUARTERLY','YEARLY'][Object.keys(unit).indexOf(kind)]}</span></div>
 <h1>${r.title}</h1><p>${r.summary}</p>
 <div class="row">${button('details','阅读完整解读','primary')}${button('note',icon('pen')+'写手记','sub')}</div>
 <div class="meta">${icon(kind==='day'?'moon':'calendar',19)}${meta}</div></div>
 </section>
 <div class="readlink">${jump("ziwei","紫微斗数")}${jump("india","印度星盘")}${jump("west","西洋星盘")}${jump("bazi","生辰八字")}${jump('atlas','三盘合参 ↗')}<button data-do="compare">四盘对读 ↗</button></div>
 ${portals()}
 <section id="insight">
 <div class="splithead">${section('INSIGHT',t+'详解')}<div class="good"><span><b>宜</b>${r.good}</span><span><b>缓</b>${r.avoid}</span></div></div>
 <div class="toc"><div class="row"><small>${r.wc.toLocaleString()} 字 · 九个板块</small>${button('archive',icon('calendar',18)+'星历目录','sub')}${button('print','打印全文','sub')}</div>
 <div class="pills">${r.fields.map((f,i)=>button('skip-'+i,f.name)).join('')}</div></div>
 <div class="panes"><div class="readings">${r.fields.map((a,i)=>`<article id="field-${i}"><div class="fieldname">${etch([4,0,2,5,7,3,1,6,8][i])}<div><div class="eyebrow">${a.name}${a.name==='爱情'?'　·　单身视角':a.name==='婚姻'?'　·　长期适配':a.name==='子女'?'　·　养育意愿':''}</div><h3>${a.blocks[0].title}</h3></div></div>${a.blocks.map((b,j)=>`<div class="phase">${j?`<h4>${b.label}　${b.title}</h4>`:a.blocks.length>1?`<h4>${b.label}</h4>`:''}${b.paragraphs.map(t=>`<p>${t}</p>`).join('')}<small>${b.ref}</small></div>`).join('')}</article>`).join('')}</div>
 <aside><h3>${icon('star',22)} ${selectedTitle}</h3><ol class="stages">${r.stages.map(a=>`<li><small>${a.label}</small><h4>${a.title}</h4><p>${a.text}</p></li>`).join('')}</ol>
 <div class="reflect"><div class="eyebrow">留给自己的问题</div><h3>${r.question}</h3>${button('note',icon('pen')+'记下想法','sub')}</div></aside></div>
 </section>
 <button class="totop" data-do="details">章节</button><section class="basis">${section('BEHIND THE READING','解读依据')}<div class="three">${r.signals.map(a=>`<div><h3>${a.name}</h3><p>${a.text}</p></div>`).join('')}</div>
 <small>以北京时间正午取样，分段取样 ${r.samples} 个时点，顶部提要另按周期选择代表日。${present?'下一次更新在 '+shift(kind,start,1)+' 00:00。':'你正在查看其他日期。'}</small></section>`
}
function catalogue(page){
 const idx=artworkKeys.indexOf(page),charts=page==='charts'
 if(charts){
 return `<div class="pageTitle">${section('BIRTH CHARTS','我的命盘')}${button('profile',icon('profile')+'核对出生资料','sub')}</div>
 <div class="stripe">${['太阳','月亮','上升','日主','本命月宿'].map((t,i)=>`<div><small>${t}</small><h3>${[Sky.sign(natal.sun),Sky.sign(natal.moon),Sky.sign(natal.asc),natal.pillars[2][0],natal.star][i]}</h3></div>`).join('')}</div>
 <div class="ax-portal">${jump('years','人生三十年　2027 — 2056 ↗')}${jump('atlas',icon('calendar',19)+'三盘合参　·　主题月历与双日对照 ↗')}${button('clockcheck','出生时间试算 ↗')}</div>
 <div class="chartlinks">${['ziwei','bazi','west','india','lodges'].map(k=>jump(k,etch({ziwei:0,bazi:2,west:3,india:6,lodges:7}[k])+`<div><h3>${tool[k][1]}</h3><p>${tool[k][3]}</p></div>`+icon('next'))).join('')}</div>`
 }
 const ix=idx<0?0:idx
 return `<div class="pageTitle">${section('PANTHEON',idx<0?'万神殿':families[idx])}<div class="textnav">${['全部',...families].map((s,i)=>jump(['halls',...artworkKeys][i],s,i===idx+1?'on':'')).join('')}</div></div>
 ${idx<0?`<div class="hero short"><div class="orbit"></div><div class="copy"><h1>万神殿</h1><p>选一座殿堂，或从一个问题开始。</p>${button('ask','写下问题','primary')}</div></div>`:''}
 ${groups.map((g,j)=>idx>=0&&j!==ix?'':`<section class="gallery">${idx<0?`<h2>${families[j]}</h2>`:''}<div class="three">${[0,1,2].map(v=>{
 const x=j*3+v,items=g.filter(k=>tool[k][0]===x)
 return `<div class="hall">${jump(items[0],pic(x)+`<h3>${halls[x]}</h3>`)}<div>${items.map(k=>jump(k,tool[k][1]+icon('next',17))).join('')}</div></div>`
 }).join('')}</div></section>`).join('')}`
}

function archiveEnabled(){return JSON.stringify(birth)===JSON.stringify(globalThis.preset)&&!!globalThis.preset}

function oraclePage(p){
 const info=tool[p]
 if(!currentOracle)return `<section class="ask"><div>${pic(info[0])}</div><form id="draw">
 <div class="caps">${info[2]}</div><h2>${info[1]}</h2><p>${info[3]}。先想清一件想问的事。</p>
 <label>想问什么？<textarea rows="3" maxlength="260" placeholder="可选，留空也能继续">${esc(question)}</textarea></label>
 <button class="primary" type="submit">${({yi:'起卦',tarot:'抽三张牌',card:'抽一张牌',lot:'抽签',rune:'抽三枚符文',egypt:'开启神谕'})[p]}</button></form></section>`
 const o=currentOracle
 pendingNote={title:question||info[1],prompt:o.summary,context:o.items.map(a=>a.label+' · '+a.title+'　'+a.text).join('\n\n')}
 return `<div class="result"><h2>${esc(question)||info[1]}</h2><div class="cards">${o.items.map(a=>`<div><div class="cardart">${a.art||`<b>${a.glyph}</b>`}</div><small>${a.label}</small><h3>${a.title}</h3><p>${a.text}</p></div>`).join('')}</div>
 <div class="closing"><p>${o.summary}</p><div class="row">${button('note',icon('book')+'存入手记','primary')}${button('again','重新提问','sub')}</div></div></div>`
}

const desks={ziwei:ZDesk,india:JDesk,west:WDesk}
const quick={
 ziwei:['z',['layers','六层叠盘'],['day','流日流时'],['trace','宫干飞化']],
 india:['j',['pair','分盘对照'],['relations','星曜关系'],['mansion','二十七宿']],
 west:['w',['matrix','相位矩阵'],['pattern','格局与定位'],['search','行运日历']]
}
let targetSection='',clockView
function chartDate(){return active==='atlas'?Atlas.date():desks[active]?.date?.()||anchor}
function chartHeader(p){
 const atlas=p==='atlas',header=atlas?['','三盘合参','DAILY COMPARISON']:tool[p]
 const buttons=atlas?'':quick[p].slice(1).map(([id,name])=>`<button data-${quick[p][0]}="tab:${id}">${name}<span> ↗</span></button>`).join('')
 const date=chartDate()||today
 return `<div class="ax-head">
  <div class="ax-bar"><div class="ax-links">${['ziwei','india','west','atlas'].map(k=>`<a href="#${k}" ${p===k?'aria-current="page"':''}>${k==='atlas'?'三盘合参':tool[k][1]}</a>`).join('')}</div>
  <div class="ax-utils">${button('clockcheck',icon('calendar',17)+'出生时间试算')}${button('chartfile',icon('book',17)+'保存解读')}</div></div>
  <div class="ax-title">${atlas?icon('star',46):etch(header[0])}${section(header[2],header[1])}
   <div class="ax-direct">${atlas?'<small>选择一个主题，查看三盘在同一天的落点。</small>':buttons}</div>
  </div>
  ${p==='west'?`<div class="ax-west"><label>推运日期<input aria-label="西洋星盘日期" id="ax-west-date" type="date" min="${birth.date}" max="2099-12-31" value="${date}"></label><button data-w="today">回到今天</button><small>热带黄道　·　整宫制</small></div>`:''}
 </div>`
}
function chartNote(){
 if(active==='atlas')return Atlas.note()
 const tab=$('.zp-tabs button[aria-pressed=true]')?.textContent||''
 const body=$({ziwei:'#zreading',india:'#jread',west:'#wread'}[active])||$('.zp')
 const clean=body.innerText.replace(/\n{3,}/g,'\n\n').trim()
 return {title:tool[active][1]+' · '+tab+' · '+chartDate(),prompt:'把这次读盘中最有感触的地方记下来。',context:clean}
}
function saveText(str,name,type='text/plain'){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([str],{type:type+';charset=utf-8'}))
 a.download=name
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function openAt(dest,d,action){
 if(dest==='atlas'){
   if(Atlas.setDate(birth,d)!==d)toast('已定位到三盘共同可查的最近日期')
 }else if(desks[dest]){
   const z=dest==='ziwei'?ZTime.chart(birth):null
   const hi=dest==='india'?iso(Date.parse(birth.date)+43829*86400000):dest==='west'?'2099-12-31':z.annual(z.maxYear).end
   const shown=d<birth.date?birth.date:d>hi?hi:d
   desks[dest].act('date:'+shown)
   if(shown!==d)toast('已定位到该盘可查的最近日期')
   if(action)targetSection=desks[dest].act(action)
 }
}
function atlasAction(key,el){
 const d=Atlas.date(),[op,dest,...args]=key.split(':')
 if(op==='open'&&desks[dest]){
   openAt(dest,d,args.join(':'));location.hash=dest;return
 }
 if(op==='csv'){saveText(Atlas.csv(),'星笺-合参-'+d.slice(0,7)+'-'+$('.ax-topics [aria-pressed=true]').textContent+'.csv','text/csv');return}
 if(op==='note'){editor(Atlas.note());return}
 if(op==='show'){ZDesk.follow('ax-detail');return}
 if(op==='back'){ZDesk.follow('ax-cal');return}
 Atlas.act(key,birth);render()
 const focusKey=op==='date'?'date:'+Atlas.date():key
 if(el?.id==='ax-date')$('#ax-date')?.focus({preventScroll:true})
 else [...view.querySelectorAll('[data-atlas]')].find(x=>x.dataset.atlas===focusKey)?.focus({preventScroll:true})
}
function previewTime(t){
 if(!clockView||!$('#ax-minute'))return
 $('#ax-minute').value=t
 $('#ax-offset').textContent=(t>0?'+':'')+t+' 分钟'
 $('#ax-result').innerHTML=clockView.table(t)
}
document.addEventListener('input',e=>{if(e.target.id==='ax-minute')previewTime(+e.target.value)})
function toolPage(p){
 if(desks[p]||p==='atlas'){
   const panel=p==='atlas'?Atlas.render(birth,today):desks[p].render(birth,today)
   return chartHeader(p)+panel+`<div class="row endnav">${jump('charts','我的命盘')}${button('chartfile','保存解读')}${button('about','排盘说明')}</div>`
 }
 const [index,title,eng]=tool[p]
 const prefix=`<div class="crumb">${jump('halls','万神殿')} / ${jump(artworkKeys[Math.floor(index/3)],families[Math.floor(index/3)])} / ${halls[index]}</div>`
 if(['yi','lot','egypt','rune','card','tarot'].includes(p))return prefix+oraclePage(p)
 const titleBar=`<div class="charthead">${section(eng,title)}${etch(index)}</div>`
 const data=p==='moon'?at(today):natal
 return prefix+titleBar+(p==='bazi'?BDesk.render(birth,today):Charts.render(p,data,selection))+`<div class="row endnav">${jump('charts','我的命盘')}${button('about','排盘说明')}</div>`
}
function notes(){
 return `<div class="pageTitle">${section('JOURNAL','我的手记')}<div class="row">${journal.length?button('download','导出手记','sub'):''}${button('write',icon('pen')+'写手记','primary')}</div></div>
 <p>${preview?'示例手记只在本次预览中保留。':'只保存在当前浏览器，请定期导出备份。'}</p>
 <div class="notes">${journal.length?journal.map((v,i)=>`<article><small>${esc(v.date)}</small><h3>${esc(v.title)}</h3><p>${esc(v.body)}</p>${v.context||v.prompt?`<details><summary>查看当时的解读</summary><p>${esc(v.context)}</p><p>${esc(v.prompt)}</p></details>`:''}<div class="row">${button('edit-'+i,'编辑','sub')}${button('delete-'+i,'删除','sub')}</div></article>`).join(''):`<div class="empty">${etch(5)}<h3>留一页给今天的你</h3><p>从运势或占卜结果写下想法，过些日子再来回看。</p></div>`}</div>`
}
function render(reset=false){
 const page=location.hash.slice(1)
 active=Object.hasOwn(tool,page)||['home','halls',...artworkKeys,'charts','journal','atlas','years'].includes(page)?page:'home'
 if(page==='compare'){active='india';if(reset){JDesk.act('date:'+anchor);JDesk.act('tab:both')}}
 head(active)
 document.body.dataset.area=tool[active]?Math.floor(tool[active][0]/3):artworkKeys.indexOf(active)
 noticeBar()
 if(!birth){view.innerHTML=startView();return}
 natal=Sky.calc(birth.date,birth.time,birth.lon,birth.lat)
 view.innerHTML=active==='home'?home():active==='journal'?notes():active==='years'?Years.render(birth):(active==='atlas'||tool[active])?toolPage(active):catalogue(active)
 if(reset){if(targetSection){ZDesk.follow(targetSection);targetSection=''}else if(page==='compare')ZDesk.follow('jtabs');else scrollTo(0,0)}
}
function openDialog(title,body){
 modal.innerHTML=`<div class="dialogHead"><h2>${title}</h2><button class="close" aria-label="关闭" data-do="close">${icon('cross',26)}</button></div>${body}`
 if(!modal.open)modal.showModal()
}
function profile(){
 const v=!preview&&birth||{date:'',time:'',place:'',lon:'',lat:''}
 openDialog('个人档案',`<form id="profileform" autocomplete="off"><label class="importer">从个人版导入档案<input id="birthfile" type="file" accept=".json,.html,.htm"></label><small id="importstatus" role="status">可直接选择之前下载的星笺个人版 HTML。文件仅在本机读取。</small><div class="twin"><label>出生日期<input required name="date" type="date" min="1901-01-01" max="${today}" value="${esc(v.date)}"></label><label>北京时间<input required name="time" type="time" value="${esc(v.time)}"></label></div>
 <label>出生地点<input name="place" required maxlength="55" placeholder="市或县" value="${esc(v.place)}"></label>
 <div class="twin"><label>经度（东经为正）<input name="lon" type="number" required step="any" min="-180" max="180" value="${esc(v.lon)}"></label><label>纬度（北纬为正）<input name="lat" type="number" step="any" min="-89" max="89" required value="${esc(v.lat)}"></label></div>
 <p>地名仅作标记，修改出生地点时请同时更新经纬度。按东八区民用时间排盘，未校正真太阳时。</p>
 <div class="twin"><label>紫微与八字排盘<select name="sex"><option value="F">女命</option><option value="M" ${v.sex==='M'?'selected':''}>男命</option></select></label><label>常驻城市<input name="city" maxlength="24" placeholder="选填" value="${esc(v.city)}"></label></div>
 <label>职业视角<select name="role"><option value="normal">通用</option><option value="quant" ${v.role==='quant'?'selected':''}>量化研究</option></select></label>
 <small>常驻地只用于解读。更改出生资料、排盘选项、城市或职业，将解除已导入个人专题的关联。</small>
 <label class="remember"><input type="checkbox" name="keep" ${get('remember',false)?'checked':''}>在这台设备记住出生资料</label><small>默认只在当前标签页使用。手记单独保存在本浏览器。导出的档案含出生资料及关联专批，请妥善保管。</small>
 <div class="row"><button class="primary" type="submit">保存档案</button>${birth&&!preview?'<button type="button" data-do="profilecopy">导出已存档案</button>':''}<button type="button" data-do="forget">退出档案</button></div></form>`)
}
function saveProfile(v){
 const src=$('#profileform').reportSource||birth
 const matches=src&&['date','time','lon','lat','place','city','role','sex'].every(k=>src[k]===v[k]);const extra=readExtras(matches?src:{});for(const key of ['reports','jyotish','bazi','western','synthesis','life'])v[key]=extra[key]
 if(!validatePerson(v)){toast('请检查出生日期、时间、地点和经纬度。');return}
 const keep=$('#profileform')?.elements.keep?.checked
 clearPerson()
 if(preview||!birth){const previous=get('journal',[]);journal=Array.isArray(previous)?previous:[]}
 Years.reset();Atlas.reset();ZDesk.reset();JDesk.reset();globalThis.WDesk?.reset();globalThis.BDesk?.reset();preview=false;birth=v;cache.clear();selection=0;currentOracle=null;modal.close();render(true)
 try{(keep?localStorage:sessionStorage).setItem(prefixKey+'profile',JSON.stringify(v));set('remember',!!keep);toast('已按当前资料排盘')}catch{toast('仅在本次打开时生效')}
}
function editor(note={},index=null){
 editing=index
 openDialog(index==null?'写手记':'编辑手记',`<form id="entry"><label>标题<input name="title" maxlength="300" value="${esc(note.title)}" placeholder="给这段记忆起个名字"></label>${note.prompt?`<p>${esc(note.prompt)}</p>`:''}<label>此刻的想法<textarea name="body" maxlength="20000" rows="6" placeholder="写下想法，也可以只收藏解读">${esc(note.body)}</textarea></label><button type="submit" class="primary">保存手记</button></form>`)
 $('#entry').note=note
}
function archive(){
 const from='2026-12-26',through='2029-02-13'
 openDialog('星历目录',`<p>2026 年 12 月 26 日至 2029 年 2 月 13 日，首尾均含。周一开启新周，季、年按公历计算。</p>
 <form id="jump"><label>选择日期<input name="date" required type="date" min="1901-01-01" max="2099-12-31" value="${anchor}"></label>
 <div class="row">${Object.keys(unit).map(k=>`<button type="submit" name="kind" value="${k}" class="${kind===k?'primary':''}">${unit[k]}运</button>`).join('')}</div></form>
 <div class="monthgrid">${[2026,2027,2028,2029].map(y=>`<h4>${y} 年</h4><div>${Array.from({length:12},(_,i)=>y+'-'+pad(i+1)+'-01').filter(d=>d<=through&&d.slice(0,7)>=from.slice(0,7)).map(d=>button('go-'+(d<from?from:d),Number(d.slice(5,7))+'月')).join('')}</div>`).join('')}</div>
 <div class="row">${button('resetdate','回到今天','sub')}${button('go-'+through,'2029 春节','sub')}</div>`)
}
function route(){
 const dest=location.hash.slice(1)
 if(birth&&dest!==active&&!targetSection&&(dest==='atlas'||Object.hasOwn(desks,dest))){
   const d=active==='atlas'||desks[active]?chartDate():active==='home'?anchor:null
   if(d)openAt(dest,d)
 }
 selection=0;currentOracle=null;modal.close()
 render(true)
}
function go(d,k=kind){
 if(d<'1901-01-01'||d>'2099-12-31'){toast('可选择 1901—2099 年的日期');return}
 anchor=d;kind=k;modal.close();if(active!=='home')location.hash='home';else render(true)
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('button,a');if(!el)return
 const {do:key,period,select}=el.dataset
 if(!birth&&el.matches('a')&&el.hash!=='#home'){ev.preventDefault();profile();return}
 if(el.matches('a')&&el.hash==='#india'&&!desks[active]&&active!=='atlas'){JDesk.act('tab:chart')}
 if(el.dataset.yr&&active==='years'&&birth){
    const value=el.dataset.yr
    if(value==='note'){editor(Years.note());return}
    if(value==='print'){window.print();return}
    if(value.startsWith('atlas:')){
      const d=Years.year()+'-'+pad(Number(value.slice(6)))+'-15'
      openAt('atlas',d);location.hash='atlas';return
    }
    const id=Years.act(value)
    render()
    if(id==='yr-top')scrollTo(0,0);else ZDesk.follow(id)
    return
 }
 if(el.dataset.atlas&&active==='atlas'&&birth){atlasAction(el.dataset.atlas,el);return}
 if(el.hasAttribute('data-minute')){previewTime(+el.dataset.minute);return}
 if(el.matches('a')&&el.hash===location.hash){ev.preventDefault();route();return}
 if(period){go(first(kind,anchor)===first(kind,today)?today:anchor,period);return}
 if(el.dataset.w&&active==='west'&&birth){const dest=WDesk.act(el.dataset.w);render();if(dest&&!el.closest('.ax-west'))ZDesk.follow(dest);return}
 if(el.dataset.b&&active==='bazi'&&birth){const dest=BDesk.act(el.dataset.b);render();if(dest)ZDesk.follow(dest);return}
 if(el.dataset.j&&active==='india'&&birth){const dest=JDesk.act(el.dataset.j);render();ZDesk.follow(dest);return}
 if(el.dataset.z&&active==='ziwei'&&birth){const dest=ZDesk.act(el.dataset.z);render();ZDesk.follow(dest);return}
 if(select!=null){selection=Number(select);render();return}
 if(!key)return
 const id=Number(key.split('-')[1])
 if(key.startsWith('skip-'))$('#field-'+id).scrollIntoView()
 if(key.startsWith('go-'))go(key.slice(3),'day')
 if(key.startsWith('edit-'))editor(journal[id],id)
 if(key.startsWith('delete-'))openDialog('删除这篇手记？',`<p>${esc(journal[id].title)}　删除后无法恢复。</p><div class="row">${button('close','取消','primary')}${button('remove-'+id,'确认删除')}</div>`)
 if(key.startsWith('remove-')){const list=journal.filter((_,i)=>i!==id);if(preview||set('journal',list)){journal=list;modal.close();render()}}
 switch(key){
 case 'close':modal.close();break
 case 'date':case 'archive':archive();break
 case 'prev':case 'next':go(shift(kind,anchor,key==='prev'?-1:1));break
 case 'resetdate':go(today,key==='resetdate'&&modal.open?'day':kind);break
 case 'profile':profile();break
 case 'demo':enterDemo();break
 case 'compare':location.hash='compare';break
 case 'profilecopy':{
   const out={...readExtras(birth)}
   for(const k of ['date','time','place','lon','lat'])out[k]=birth[k]
   saveText(JSON.stringify(out,null,2),'星笺-个人档案.json','application/json')
   $('#importstatus').textContent='已导出上次保存的资料，含关联的个人专批。请保存在自己的设备上。'
   break
 }
 case 'refresh':syncConfig(true);break
 case 'clockcheck':clockView=Atlas.clock(birth);openDialog('出生时间试算',clockView.html);break
 case 'chartfile':{
   const n=chartNote()
   openDialog('保存解读',`<p>${esc(n.title)}</p><small>保存当前选项下的解读文字。打印可保留盘图，个人资料和专批请妥善保管。</small><div class="row">${button('chartnote',icon('pen',17)+'存入手记','primary')}${button('charttxt','下载文字','sub')}${button('chartprint','打印 / PDF','sub')}</div>`);break
 }
 case 'chartnote':editor(chartNote());break
 case 'charttxt':{const n=chartNote();saveText([n.title,n.context,'星笺 · 传统文化解读，仅供自我观察。'].join('\n\n'),'星笺-'+chartDate()+'-'+(tool[active]?.[1]||'三盘合参')+'.txt');modal.close();break}
 case 'chartprint':modal.close();window.print();break
 case 'forget':Years.reset();Atlas.reset();ZDesk.reset();JDesk.reset();globalThis.WDesk?.reset();globalThis.BDesk?.reset();clearPerson();set('remember',false);preview=false;birth=null;journal=[];natal=null;question='';pendingNote=null;currentOracle=null;reading=null;cache.clear();modal.close();modal.replaceChildren();location.hash='home';render(true);break
 case 'details':$('#insight').scrollIntoView();break
 case 'note':editor(pendingNote);break
 case 'write':editor();break
 case 'again':currentOracle=null;render(true);break
 case 'print':window.print();break
 case 'ask':openDialog('写下问题',`<form id="choose"><textarea maxlength="260" rows="4" placeholder="最近，有什么事让你犹豫？">${esc(question)}</textarea><p>选择一种方式</p><div class="row">${['yi','tarot','lot','rune'].map(p=>`<button type="submit" value="${p}">${tool[p][1]}</button>`).join('')}</div></form>`);break
 case 'download':{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([journal.map(v=>[v.date,v.title,v.context,v.prompt,v.body].join('\n\n')).join('\n\n────────\n\n')],{type:'text/plain;charset=utf-8'}));a.download='星笺手记-'+today+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);break}
 case 'about':openDialog('解读与隐私',`<div class="about"><h4>星历如何变化</h4><p>日、周、月、季、年按北京时间零点切换。周一为一周之始。跨期时，正在看的当前页会随之更新，手动翻阅旧文时保留所选日期。</p><h4>解读怎样写成</h4><p>感情解读从单身视角出发，婚姻与子女侧重未来选择。提要选取周期内代表日的正午行运、四柱日主与流干、印度月宿九分。九个板块分时段对照本命点与行星，按角距、主题与周期权重选择观察点，搭配预写的情境和建议。不同日期可能遇到相同主题或措辞。</p><p>这是传统符号的文化解读，供娱乐与反思。关系、婚育、工作和财务的实际选择应根据现实情况判断。</p><h4>排盘方法</h4><p>采用近似地心黄经、整宫制及近似 Lahiri 岁差。四柱按节令、立春换年，民用时零点换日。紫微以农历新年换岁，闰月出生按下月起命身，流月的闰月沿用原月宫位。紫微页可查所用的起限与四化规则。坐标和天体位置误差可能影响交界处的结果。</p><h4>个人资料</h4><p>网页不上传档案、提问或手记。浏览器会读取站点公开设置，同一域名下的其他网页可能共享浏览器存储。请只在自己的设备上保存资料。退出档案会清除出生资料，手记仍会保留，请在手记页另行管理。</p></div>`);break
 }
})
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f))
 if(f.id==='profileform')saveProfile({date:v.date,time:v.time,place:v.place.trim(),lon:Number(v.lon),lat:Number(v.lat),role:v.role,sex:v.sex,city:v.city.trim()})
 if(f.id==='yr-find'&&active==='years'){Years.search(v.term);render();ZDesk.follow('yr-view');return}
 if(f.id==='jump')go(v.date,e.submitter?.value||kind)
 if(f.id==='entry'){
 const n={...f.note,date:f.note.date||today,title:v.title.trim()||'无题',body:v.body.trim()}
 if(!n.body&&!n.context){f.querySelector('textarea').required=true;f.reportValidity();return}
 const list=journal.slice();if(editing===null)list.unshift(n);else list[editing]=n
 if(preview||set('journal',list)){journal=list;modal.close();if(active==='journal')render();toast('已存入我的手记')}
 }
 if(f.id==='choose'){question=f.querySelector('textarea').value.trim();modal.close();location.hash=e.submitter.value}
 if(f.id==='draw'){
 question=f.querySelector('textarea').value.trim();currentOracle=Oracle.draw(active==='card'?'tarot':active)
 if(active==='card'){currentOracle.items=currentOracle.items.slice(0,1);currentOracle.summary='把这张牌当作一个提醒，你想为此做哪件小事？'}
 render(true)
 }
})
document.addEventListener('change',e=>{
 if(e.target.matches('select[data-w-select]')&&active==='west'&&birth){const el=e.target;WDesk.act(el.dataset.wSelect+':'+el.value);render();document.getElementById(el.id)?.focus({preventScroll:true});return}
 if(e.target.id==='ax-date'&&active==='atlas'&&birth&&e.target.value&&e.target.validity.valid){atlasAction('date:'+e.target.value,e.target);return}
 if(['wpick','bpick','ax-west-date'].includes(e.target.id)&&birth&&e.target.value&&e.target.validity.valid){
 const ctrl=e.target.id==='bpick'?BDesk:WDesk;ctrl.act('date:'+e.target.value);render();$('#'+e.target.id)?.focus({preventScroll:true})}
 if(e.target.id==='jpick'&&active==='india'&&birth&&e.target.value&&e.target.validity.valid){JDesk.act('date:'+e.target.value);render();$('#jpick')?.focus({preventScroll:true})}
 if(e.target.id==='zpick'&&active==='ziwei'&&birth){ZDesk.act('year:'+e.target.value);render();$('#zpick')?.focus({preventScroll:true})}
})
function tick(){
 const d=now();if(d===today||modal.open)return
 const follow=first(kind,today)===first(kind,anchor)
 if(birth&&active==='atlas'&&Atlas.date()===today)Atlas.setDate(birth,d)
 if(birth&&desks[active]?.date?.()===today)desks[active].act('date:'+d)
 today=d
 if(follow)anchor=d
 if(birth&&((active==='home'&&follow)||active==='moon'||active==='atlas'||active==='ziwei'||['india','bazi','west'].includes(active)))render()
}
function clock(){
 tick();clearTimeout(clock.t)
 clock.t=setTimeout(clock,Math.max(40,Math.min(60000,86400000-(Date.now()+28800000)%86400000+35)))
}
window.addEventListener('hashchange',route)
document.addEventListener('visibilitychange',clock)
window.addEventListener('pageshow',clock);window.addEventListener('focus',clock)
modal.addEventListener('close',()=>{if(!modal.open){modal.replaceChildren();clockView=null}tick()})
window.addEventListener('scroll',()=>document.body.classList.toggle('deep',scrollY>1300),{passive:true})
const css=document.createElement('style');css.textContent=Charts.css;document.head.append(css)
route();clock()
 if(location.protocol==='https:'||location.protocol==='http:'){syncConfig();setInterval(()=>{if(!document.hidden)syncConfig()},60000);window.addEventListener('focus',()=>syncConfig());document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncConfig()})}
})()
