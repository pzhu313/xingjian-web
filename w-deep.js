/* 星笺 · 西洋星盘。盘面与读数共用一组黄经，外圈始终投到本命宫位。 */
(()=>{
'use strict'
const {label,major,aspects,mod,ang}=WTime
const short='日 月 水 金 火 木 土 天 海 冥 升 顶 降 底'.split(' ')
const modes={natal:'本命',transit:'行运',progress:'次限',year:'返照'}
const defaults={natal:5,transit:3,progress:2,year:2}
const minor={30:'半六合',45:'半刑',135:'补八分相',150:'梅花相'}
const glyph={0:'合',30:'半六',45:'半刑',60:'六',90:'刑',120:'拱',135:'补八',150:'梅',180:'冲'}
const kinds={0:'joint',60:'soft',90:'hard',120:'soft',180:'hard'}
const term=a=>minor[a]||aspects[major.indexOf(a)]
const range=n=>Array.from({length:n},(_,i)=>i)
const clock=t=>new Date(t).toISOString().slice(0,16).replace('T',' ')
const date=t=>clock(t).slice(0,10)
const degree=x=>x.toFixed(2)+'°'
const init=()=>({mode:'natal',focus:'',limits:{...defaults},extra:false,matrix:null,shape:null,
 src:'regular',dst:'0',arc:'all',days:'90',width:'1',page:0})
function act(s,raw){
 const d=s.deep,[key,x,y,z]=raw.split(':'),n=Number(x)
 if(key==='tab'){
  d.back=''
  if(Object.hasOwn(modes,x)||['pattern','points','houses','search'].includes(x)){
   d.mode=Object.hasOwn(modes,x)?x:x==='search'?'transit':'natal'
   d.focus='';d.shape=null
  }
  if(x==='matrix')d.matrix=null
 }
 if(key==='point'||key==='house'){d.mode='natal';d.focus=key==='point'?'n'+x:'';d.shape=null}
 if(key==='wd-mode'&&Object.hasOwn(modes,x)){
  d.mode=x;d.focus='';d.matrix=null;d.shape=null
  return 'wtop'
 }
 if(key==='wd-star'&&/^[nm]\d+$/.test(x)){
  d.focus=d.focus===x?'':x;d.shape=null
  return 'wtop'
 }
 if(key==='wd-clear'){d.focus='';d.shape=null;return 'wtop'}
 if(key==='wd-limit'&&[1,2,3,5,6,8].includes(n)){
  d.limits[s.tab==='pattern'?'natal':d.mode]=n;d.shape=null
  return 'wread'
 }
 if(key==='wd-extra'){d.extra=!d.extra;return 'wread'}
 if(key==='wd-reset'){d.limits={...defaults};d.extra=false;d.shape=null;return 'wread'}
 if(key==='wd-shape'){
  d.focus='';d.shape=n;d.mode='natal';return 'wtop'
 }
 if(key==='wd-pair'&&Object.hasOwn(modes,x)){
  if(s.tab==='pattern'&&d.shape!=null)d.extra=true
  d.mode=x;d.matrix=[Number(y),Number(z)];s.tab='matrix'
  return 'wm-focus'
 }
 if(key==='wd-matrix'&&Object.hasOwn(modes,x)){
  d.mode=x;d.focus='';d.matrix=null;d.shape=null;s.tab='matrix'
  return 'wread'
 }
 if(key==='wd-scan'){
  d.src=x;d.dst=y;d.arc=z||'all';d.page=0;d.mode='transit';d.focus='';d.shape=null
  s.tab='search';return 'wread'
 }
 const opts={'wd-src':['regular','all','slow',...range(10).map(String)],'wd-dst':['all',...range(14).map(String)],'wd-arc':['all',...major.map(String)],'wd-width':['0.5','1','2','3'],'wd-days':['7','30','90','365']}
 if(opts[key]?.includes(x)){
  d[key.slice(3)]=x;d.page=0;return 'wread'
 }
 if(key==='wd-page'&&Number.isInteger(n)&&n>=0){
  d.page=n;return 'wx-results'
 }
 if(key==='wd-visit'&&/^\d{4}-\d\d-\d\d$/.test(x)&&x>=s.min&&x<='2099-12-31'){
  d.back=s.view;s.d=x;s.tab='transit';d.mode='transit';s.filter=label[Number(y)];d.focus='m'+y
  return 'wread'
 }
 if(key==='wd-back'&&d.back){s.d=d.back;d.back='';s.tab='search';s.filter='';d.mode='transit';d.focus='';return 'wx-results'}
 if(['step','today','date'].includes(key)&&s.view!==x)d.page=0
}

// Pool adjoining labels when the required angular spacing is violated.
// The largest empty arc is used as the seam, so a cluster spanning 0°
// is spaced as one group. True longitudes remain marked by radial ticks.
function spaced(items,gap){
 const sorted=items.slice().sort((a,b)=>a.a-b.a)
 const gaps=sorted.map((p,i)=>mod(sorted[(i+1)%items.length].a-p.a))
 const first=gaps.indexOf(Math.max(...gaps))+1
 const order=sorted.slice(first).concat(sorted.slice(0,first)),pools=[]
 order.forEach((p,i)=>{
  pools.push({sum:mod(p.a-order[0].a)-i*gap,n:1})
  while(pools.length>1){
   const b=pools.at(-1),a=pools.at(-2)
   if(a.sum/a.n<=b.sum/b.n)break
   pools.pop();a.sum+=b.sum;a.n+=b.n
  }
 })
 const offsets=pools.flatMap(a=>Array(a.n).fill(a.sum/a.n))
 for(let i=0;i<order.length;i++)order[i].display=order[0].a+offsets[i]+i*gap
}
function render({s,view,ps,hh,object,pos,points,houses,btn,tag,para,pills,control,hit,tone}){
 const d=s.deep,m=d.mode,nat=m==='natal',data=object(m),natal=object('natal'),layer=modes[m]
 const idx=n=>ps.findIndex(p=>p.name===n)
 const exact=(m==='transit'?view+' 正午':m==='year'?clock(data.at):m==='progress'?view+' 次限':'出生时刻')
 const shapeList=WTime.patterns(ps,natal.limit)
 const mark=nat&&shapeList[d.shape]||null
 const rawPairs=data.aspects.map(a=>({...a,i:idx(a.a),j:idx(a.b)}))
 const pick=d.focus?Number(d.focus.slice(1)):null,isMoving=d.focus.startsWith('m')
 const point=(isMoving?data.planets:ps)[pick]
 const matches=point?rawPairs.filter(a=>isMoving?a.i===pick:a.j===pick||(nat&&a.i===pick)):rawPairs
 const modeBar=action=>Object.entries(modes).map(([k,v])=>btn('wd-'+action+':'+k,v,k===m)).join('')
 function wheel(){
  const angle=lon=>mod(180+ps[10].lon-lon),size=nat?276:318
  const xy=(a,r)=>[Math.cos(a*Math.PI/180)*r,Math.sin(a*Math.PI/180)*r].map(v=>+v.toFixed(2))
  const line=(a,b,color,w=1,o=.6)=>`<path d="M${a} L${b}" fill="none" stroke="${color}" stroke-width="${w}" opacity="${o}"/>`
  const text=(a,r,str,s,c)=>`<text x="${xy(a,r)[0]}" y="${xy(a,r)[1]}" dy=".34em" fill="${c}" font-size="${s}" text-anchor="middle">${str}</text>`
  const circle=(r,fill,stroke='#b89a6b',w=1)=>`<circle r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
  const ink='#254868',brass='#8c632e',red='#a74b43'
  let svg=circle(size-4,'#f9f5ec')+circle(265,'#f7f3e9')+circle(258,'#f2ede1')+circle(213,'#fffcf6')+circle(185,'#faf9f4')+circle(125,'#f1f4f4')+circle(119,'none','#c2cbd0')
  for(let i=0;i<360;i++){
   const a=angle(i)
   svg+=line(xy(a,257),xy(a,i%30===0?213:i%10===0?245:i%5===0?249:254),brass,i%10===0?1.4:.8,i%5===0?.8:.45)
  }
  for(const h of hh){
   const a=angle(h.sign*30)
   svg+=line(xy(a,125),xy(a,213),ink,1,.35)+text(a-15,231,Sky.sign(h.sign*30).slice(0,2),19,ink)+text(a-15,199,h.num,17,brass)
  }
  for(const p of ps.slice(10)){
   const a=angle(p.lon)
   svg+=line(xy(a,125),xy(a,136),brass,2)+line(xy(a,172),xy(a,185),brass,2)+line(xy(a,246),xy(a,267),brass,2)
  }
  const selected=mark?mark.links:matches
  const ids=new Set(mark?mark.ids.map(i=>'n'+i):point?[d.focus,...matches.flatMap(a=>[(nat?'n':'m')+a.i,'n'+a.j])]:[])
  for(const a of selected){
   const a1=angle(data.planets[a.i].lon),a2=angle(ps[a.j].lon)
   const c=a.angle===0?brass:kinds[a.angle]==='soft'?'#347688':a.angle===150?'#856097':red
   if(!a.angle)svg+=`<path d="M${xy(a1-3,113)} Q${xy(a1,98)} ${xy(a1+3,113)}" fill="none" stroke="${c}" stroke-width="3"/>`
   else svg+=line(xy(a1,120),xy(a2,120),c,point||mark?2.7:1.6,point||mark?.9:.56)
  }
  let buttons=''
  for(const type of nat?['n']:['n','m']){
   const outer=type==='m',r=outer?289:155
   const list=(outer?data.planets:ps).map((p,i)=>({a:angle(p.lon),p,i}))
   spaced(list,outer?10:16)
   for(const {a,p,i,display} of list){
    const color=outer?red:i>=10?brass:ink,code=type+i,hot=ids.has(code)
    const [x,y]=xy(display,r),[u,v]=xy(a,outer?269:123)
    svg+=line([u,v],xy(display,outer?273:139),color,1.4,.83)
    if(outer)svg+=line(xy(a,120),xy(a,268),color,hot?1.6:1,hot?.48:.13)
    svg+=`<circle cx="${u}" cy="${v}" r="${hot?4:2.7}" fill="${color}"/>`
    const title=(outer?layer:'本命')+p.name+' · '+pos(p)+' · 第'+p.house+'宫'
    buttons+=`<button type="button" data-w="wd-star:${code}" title="${title}" aria-label="${title}" aria-pressed="${d.focus===code}" style="left:${50+50*x/size}%;top:${50+50*y/size}%;--wc:${color}" class="${hot?'wd-lit':ids.size?'wd-faint':''}">${short[i]}${p.retro?'<sup>℞</sup>':''}</button>`
   }
  }
  return `<div class="wd-modes">${modeBar('mode')}</div><div class="wd-wheel ${nat?'':'wd-dual'}"><svg viewBox="-${size} -${size} ${size*2} ${size*2}" role="img" aria-label="${layer}星盘，点击盘上的星体查看相位" xmlns="http://www.w3.org/2000/svg">${svg}</svg>${buttons}</div>
  <p class="zp-key">${nat?'点选星体查看相位 · ℞ 逆行':exact+' · 外圈朱字为'+layer+'，内圈为本命'}<br>蓝线 六合与拱相　朱线 刑与冲　金弧 合相</p>`
 }
 function watch(){
  if(!mark&&!point)return ''
  const title=point?(isMoving?layer:'本命')+point.name+' · 第'+point.house+'宫':mark.name+' · '+mark.ids.map(i=>label[i]).join('、')
  const intro=point?pos(point)+(pick<10?'　'+(point.speed>=0?'+':'')+point.speed.toFixed(3)+'° / 日':'')+'　'+points[pick][0]:mark.meaning
  const links=mark?mark.links:matches
  return `<div class="wd-watch"><div class="caps">${layer} · ${exact}　／　${data.limit}°</div><h3>${title}</h3><p>${intro}</p>
  ${point?'<p>'+points[pick][2]+'</p>':''}
  <div class="wd-list">${links.map(a=>btn('wd-pair:'+m+':'+a.i+':'+a.j,`<b>${nat?'':layer}${label[a.i]}　${term(a.angle)}　${nat?'':'本命'}${label[a.j]}</b><span>${degree(a.orb)}　›</span>`)).join('')||'<p>当前容许度内没有主要相位。</p>'}</div>
  <div class="zp-actions">${point?btn('point:'+pick,'本命详解 ›')+btn('house:'+point.house,'落宫解读 ›'):btn('tab:pattern','回到格局 ›')}${btn('wd-clear','取消高亮')}</div></div>`
 }

 function limits(limit,extend){
  return `<div class="wd-limits"><span>容许度</span>${[1,2,3,5,6,8].map(a=>btn('wd-limit:'+a,a+'°',limit===a)).join('')}${extend?btn('wd-extra','次要相位',d.extra):''}${btn('wd-reset','还原默认')}</div>`
 }
 function matrix(){
  const matrix=[],cells=[],extra=d.extra?[30,45,135,150]:[]
  data.planets.forEach((p,i)=>ps.forEach((q,j)=>{
   if(nat&&(i>=j||i>=10))return
   const arc=Math.abs(ang(p.lon-q.lon)),angle=major.concat(extra).sort((a,b)=>Math.abs(a-arc)-Math.abs(b-arc))[0]
   const orb=Math.abs(arc-angle),allowed=minor[angle]?Math.min(data.limit,2):data.limit
   const item={i,j,p,q,arc,angle,orb,active:orb<=allowed}
   matrix[i]??=[];matrix[i][j]=item
   cells.push(item)
  }))
  const active=cells.filter(a=>a.active).sort((a,b)=>a.orb-b.orb)
  const item=(d.matrix&&matrix[d.matrix[0]]?.[d.matrix[1]])||active[0]||cells[0]
  const {i,j,p,q,arc,angle,orb}=item
  const found=rawPairs.find(a=>a.i===i&&a.j===j)
  const detail=found?tone[found.type].join('。'):item.active?
   ({30:'半六合提示相邻习惯的衔接。先试一个小幅度的调整。',45:'半刑可用来观察小摩擦如何累积，记下最近一次反复出现的不便。',135:'补八分相可用来辨认潜在拉扯。回看哪一步让小问题变得费力。',150:'梅花相涉及不熟悉的配合方式，留意哪一项期待需要重新说明。'})[angle]:
   '超出当前容许度。点选有色的格子查看已经成相的组合。'
  const table=range(10).map(r=>`<tr><th scope="row">${short[r]}</th>${ps.map((q,c)=>{
   const a=matrix[r]?.[c]
   if(!a)return '<td class="wd-block"></td>'
   const text=(nat?'':layer)+label[r]+' 与 '+(nat?'':'本命')+label[c]+' · '+degree(a.arc)+(a.active?' · '+term(a.angle)+' 误差 '+degree(a.orb):' · 未成相')
   return `<td><button type="button" data-w="wd-pair:${m}:${r}:${c}" class="${a.active?'wd-'+(kinds[a.angle]||'minor'):''}" aria-pressed="${i===r&&j===c}" title="${text}" aria-label="${text}">${a.active?glyph[a.angle]:'·'}</button></td>`
  }).join('')}</tr>`).join('')
  return (nat?'':control)+tag('ASPECT GRID　／　'+exact,layer+(nat?'相位矩阵':' × 本命')+' · '+active.length+' 组')+
   `<div class="wd-modes">${modeBar('matrix')}</div>`+limits(data.limit,true)+
   `<p class="zp-help">左侧为${layer}，上方为本命。点选任意格子查看夹角，窄屏可横滑。容许度同步到${layer}轮盘与解读。${d.extra?'次要相位只在此表显示，容许度最多 2°。':''}</p>
   <div class="wd-key">${major.concat(extra).map(a=>`<span class="wd-${kinds[a]||'minor'}">${glyph[a]} ${a}°</span>`).join('')}</div>
   <div class="wd-matrix" tabindex="0" role="region" aria-label="相位矩阵"><table><thead><tr><th></th>${short.map((x,i)=>`<th scope="col" title="${label[i]}">${x}</th>`).join('')}</tr></thead><tbody>${table}</tbody></table></div>
   <section id="wm-focus" tabindex="-1" class="wd-detail">
   <div><small>${layer}${p.name} · ${pos(p)} · 第${p.house}宫</small><small>本命${q.name} · ${pos(q)} · 第${q.house}宫</small>
   <h4>${p.name} × ${q.name}　${degree(arc)} · ${item.active?term(angle):'未成相'}</h4>
   <p>${item.active?'距离':'最接近'} ${term(angle)} ${angle}°，偏差 ${degree(orb)}${found&&!nat?' · '+found.state:''}。</p></div>
   <div><p>${detail}</p><div class="zp-actions">${btn('point:'+i,'读'+p.name+' ›')}${i!==j?btn('point:'+j,'读'+q.name+' ›'):''}${btn('wd-scan:'+i+':'+j+':'+(minor[angle]?'all':angle),'查行运窗口 ›')}</div></div></section>
   <p class="zp-help">天、海、冥为三颗外行星。升、顶、降、底对应上升、天顶、下降、天底。四轴之间不计相位。${nat?'本命表只显示每组配对一次。':''}</p>`
 }
 function pattern(){
  const panels=shapeList.map((item,i)=>{
   const {name,links,ids,focus,meaning}=item
   return `<article><small>${ids.map(k=>label[k]).join(' · ')}　／　最大偏差 ${degree(item.max)}</small>
   <h4>${name}${focus==null?'':' · '+label[focus]+'为顶点'}</h4><p>${meaning}${focus==null?'涉及'+ids.map(k=>'第'+ps[k].house+'宫').join('、')+'。':label[focus]+'在第'+ps[focus].house+'宫，可从「'+houses[ps[focus].house-1][0]+'」着手。'}</p>
   <div class="wd-key">${links.map(a=>`<span class="wd-${kinds[a.angle]||'minor'}">${short[a.i]} ${glyph[a.angle]} ${short[a.j]} · ${degree(a.orb)}</span>`).join('')}</div>
   <div class="zp-actions">${btn('wd-shape:'+i,'在轮盘高亮 ›')}</div></article>`
  }).join('')
  const counts=(title,types)=>`<div><h4>${title}</h4>${types.map((name,i)=>{
   const group=ps.slice(0,10).filter(p=>p.sign%types.length===i)
   return `<div class="wd-count"><strong>${name}</strong><span><i style="width:${group.length*10}%"></i></span><b>${group.length}</b><small>${group.map(p=>p.name).join('、')||'暂无'}</small></div>`
  }).join('')}</div>`
  const chains=range(10).map(k=>{
   const {route,loop}=WTime.chain(ps,k)
   const type=loop.length===1?'入庙':loop.length===2?'互容':loop.length+' 星循环'
   return btn('point:'+k,`<span>${route.map(j=>label[j]).join(' → ')}${loop.length>1?' → '+label[loop[0]]:''}</span><span>${type}　›</span>`)
  }).join('')
  const groups=hh.map(h=>({h,stars:h.occupants.filter(n=>idx(n)<10)})).filter(x=>x.stars.length>=3)
  return tag('NATAL PATTERNS　／　十星',shapeList.length+' 组相位格局 · '+groups.length+' 处群星')+limits(natal.limit,false)+
   `<p>按本命行星之间的每一条边检验，允许同一颗星参与多个格局。梅花相按 150°、最多 2° 计算。</p>
   <div class="wp-hits">${panels||'<p>当前范围内没有成形的格局。可以从下方元素分布和守护关系开始。</p>'}
   ${groups.map(({h,stars})=>`<article><small>${stars.join(' · ')}</small><h4>群星 · ${Sky.sign(h.sign*30)}第${h.num}宫</h4><p>至少三颗星同座，未必彼此合相。留意「${houses[h.num-1][0]}」里不同的期待。</p><div class="zp-actions">${btn('house:'+h.num,'读这一宫 ›')}</div></article>`).join('')}</div>
   <details class="zp-rule"><summary>七种格局的角度条件</summary>${WTime.shapes.map(([name,edges])=>`<p>${name}　${edges.split(',').join('° · ')}°</p>`).join('')}</details>`+
   tag('ELEMENTS & MODES','四元素与三模式')+`<p>十颗行星各计一次。火、土、风、水分别对应行动、落实、交流和感受。三模式区分启动、维持和调整的倾向。</p>
   <div class="wd-distribution">${counts('元素',['火','土','风','水'])}${counts('模式',['基本','固定','变动'])}</div>`+
   tag('DISPOSITORS','定位星链 · 传统守护')+`<p>从左侧行星出发，沿它所在星座的守护星逐级追溯。遇到守护自身星座的行星时停下，若两星互入对方守护的星座，记为互容。点击路径查看起点。</p><div class="wd-list">${chains}</div>`
 }

 function search(){
  const ids=range(10),q=d.src==='all'?ids:d.src==='regular'?ids.filter(i=>i!==1):d.src==='slow'?ids.slice(5):[+d.src]
  const targets=d.dst==='all'?range(14):[+d.dst]
  const key=[s.key,d.src,d.dst,d.arc,d.days,d.width].join('|')
  if(key!==d.last){
   d.results=WTime.windows(natal,Date.parse(view),+d.days,q,targets,d.arc==='all'?major:[+d.arc],+d.width)
   d.last=key
  }
  const {start,stop,list}=d.results
  const option=(key,title,entries)=>`<label>${title}<select id="wd-${key}" data-w-select="wd-${key}">${entries.map(([k,v])=>`<option value="${k}"${d[key]===String(k)?' selected':''}>${v}</option>`).join('')}</select></label>`
  const fields=option('src','行运行星',[['regular','除月亮外九星'],['all','全部十星'],['slow','木星至冥王星'],...ids.map(i=>[i,label[i]])])+
    option('dst','本命落点',[['all','十星与四轴'],...label.map((x,i)=>[i,x])])+
    option('arc','相位',[['all','全部主要相位'],...major.map(a=>[a,term(a)+' '+a+'°'])])+
    option('days','查询时长',[7,30,90,365].map(n=>[n,n+' 天']))+
    option('width','窗口容许度',[.5,1,2,3].map(n=>[n,n+'°']))
  const count=12,pages=Math.ceil(list.length/count)
  d.page=Math.max(0,Math.min(d.page,pages-1))
  const pager=pages<2?'':`<div class="zp-turns">${btn('wd-page:'+(d.page-1),'‹ 上一页',null,!d.page)}<span>第 ${d.page+1} / ${pages} 页</span>${btn('wd-page:'+(d.page+1),'下一页 ›',null,d.page>=pages-1)}</div>`
  const rows=list.slice(count*d.page,count*d.page+count).map(r=>{
   const name=label[r.i]+' '+term(r.angle)+' 本命'+label[r.j]
   const visit=t=>btn('wd-visit:'+date(Math.min(stop-1,t))+':'+r.i,'看当天正午 ›')
   const passes=r.exact.map(e=>`<div class="wd-pass"><b>${clock(e.time)}　${e.retro?'逆行':'顺行'}经过</b>${visit(e.time)}</div>`).join('')
   return `<article><small>${r.angle}°　／　${r.start===start?'起始时已在范围内':clock(r.start)+' 进入'}　·　${r.end===stop?'截至末日仍在范围内':clock(r.end)+' 离开'}</small>
   <h4>${name}</h4>
   ${passes||`<div class="wd-pass"><b>${clock(Math.min(r.closest,stop-1))}　最近差 ${degree(r.min)}</b>${visit(r.closest)}</div>`}
   <p>${tone[term(r.angle)][0]}。对照${label[r.j]}所在的第${ps[r.j].house}宫，留意「${houses[ps[r.j].house-1][0]}」。${points[r.i][4]}。</p></article>`
  }).join('')
  return control.replace('北京时间 · 正午','北京时间 · 零时起')+tag('TRANSIT FINDER　／　北京时间','行运日历 · 从所选日零时起')+
   `<div class="wd-fields">${fields}</div>
   <p class="zp-help">按最接近相位的时刻排列。窗口中列出每一次顺行和逆行经过，未到精确角度的只列最近偏差。这里的容许度独立于相位矩阵。</p>
   <section id="wx-results" tabindex="-1"><div class="zp-head"><small>${view} 至 ${date(stop-1)}　／　${q.map(i=>label[i]).join('、')} 对 ${targets.length===1?label[targets[0]]:'十星与四轴'}</small>
   <h3>${list.length} 个窗口 · ${list.reduce((sum,r)=>sum+r.exact.length,0)} 次经过</h3></div>
   <p class="zp-help">按近似星历求交，时刻显示到分钟仅供定位。慢星转向附近误差可能放大到数日。月亮可能在正午前已离开窗口。</p>
   ${pager}<div class="wd-results">${rows||'<p>所选时段内没有符合条件的行运。可扩大时长，或将相位改为全部主要相位。</p>'}</div>${pager}</section>`
 }
 return {wheel,watch,matrix,pattern,search}
}
globalThis.WDeep={init,act,render,clock}
})()
