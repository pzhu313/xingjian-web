/* 印度星盘 · 分盘、宿足、宫主关系与运限查询。全部使用 JTime 同一组黄经。 */
(()=>{
'use strict'
// 顺序对应 JTime.divisions。各分盘使用自己的起算规则与阅读问题。
const info=[
 ['本命盘','先看自我选择与发展基础','各星采用出生时的恒星黄道位置。','自己先做了哪个决定，哪些条件来自身边的人？'],
 ['九分盘','放进关系、承诺与长期价值里看','每份 3°20′，活动座从本座起，固定座从第九座起，双体座从第五座起。','约定经过时间考验，哪些地方需要再谈？'],
 ['事业盘','放进职责与可交付的成果里看','每份 3°，奇数座从本座起，偶数座从第九座起。','具体由谁负责交付，又由谁评价成果？'],
 ['资源盘','看资源的取得、保管与分配','按日月二分法，前后各 15°。奇数座先狮子后巨蟹，偶数座相反。星曜只落两座是此法的特点。','除去收入数字，时间、技能与他人的支持怎样影响你的选择？'],
 ['手足盘','留意手足之间的合作与彼此独立','每份 10°，依次取本座及从本座数的第五、第九座。','与同辈一起做事，哪些决定适合分头做，哪些需要共同商量？'],
 ['居所盘','从居住、安定与家庭支持来看','每份 7°30′，依次取本座及第四、第七、第十座。','换过环境之后，你最希望保留原来生活的哪部分？'],
 ['子女盘','从照料、陪伴与代际传承来看','每座七等分，奇数座从本座起，偶数座从第七座起。','在陪伴晚辈时，哪些保护可以逐渐交还给对方自己决定？此盘不判断生育结果。'],
 ['父母盘','从父母、长辈与家庭习惯来看','每份 2°30′，各从本座开始顺数。','哪些从小习得的做法至今仍适用，哪些需要自己重新定义？'],
 ['学业盘','看学习、专研和理解的过程','每份 1°15′，奇数座从狮子座起，偶数座从巨蟹座起。','遇到难点时，是复述、演练、请教还是实践最能帮助你理解？']
]
const titles=JTime.divisions.map((v,i)=>'D'+v+' '+info[i][0])
const stars=['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Mula','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati']
const depth=['大运','分运','小运']
const lordOrder='计都 金星 太阳 月亮 火星 罗睺 木星 土星 水星'.split(' ')
const sg=i=>Sky.sign(i*30)
const short=i=>sg(i).slice(0,2)
const at=(c,k)=>k===9?{name:'上升',sign:c.asc,lon:c.ascLon,house:1}:c.planets[k]
const seq=n=>Array.from({length:n},(_,i)=>i)
const mark=x=>x>0?'+'+x:String(x)
const dayText=d=>d.replaceAll('-','.')
const dname=i=>'D'+JTime.divisions[i]
function selector(c,key){
 return '<div class="zp-pills jd-choose">'+c.n.planets.map((p,i)=>c.b(key+':'+i,p.name,c.st.k===i)).join('')+'</div>'
}
function nav(c){
 return '<div class="zp-pills jp-div">'+titles.map((name,i)=>c.b('div:'+i,name,i===c.st.di)).join('')+'</div>'
}
function compare(c){
 const {n,j,b,st,tag,birth,deg,box}=c,i=st.pair,C=j.charts[i]
 const rows=JTime.sensitivity(birth,st.margin),m=rows[i]
 const isSame=k=>at(n,k).sign===at(C,k).sign
 const cell=(x,t,k)=>{
   const p=at(x,k)
   return b(k===9?'house:1:'+t:'planet:'+k+':'+t,sg(p.sign)+' · '+p.house+'宫<small>'+deg(p.lon)+(p.dignity?' · '+p.dignity:'')+'</small>')
 }
 const list=[9,...seq(9)],match=list.filter(isSame).map(k=>at(n,k).name)
 return tag('VARGA　/　D1 × '+dname(i),'同一颗星，在两张盘里怎样变化？')+
 '<p>左栏固定本命。选一张分盘，点任一读数查看对应宫位或星曜。底色标出两盘落在同一星座的行。</p>'+
 '<div class="zp-pills jp-div jd-pairs">'+titles.slice(1).map((name,t)=>b('pair:'+(t+1),name,t+1===i)).join('')+'</div>'+
 '<div class="zp-body"><article><div class="jd-chart"><div><span>星曜</span><span>本命 · D1</span><span>'+titles[i]+'</span></div>'+
 list.map(k=>'<div class="'+(isSame(k)?'jd-same':'')+'"><strong>'+at(n,k).name+'</strong>'+cell(n,0,k)+cell(C,i,k)+'</div>').join('')+'</div>'+
 box(i===1?'九分同座 · Vargottama':'同座观察',(match.length?match.join('、')+'在 D1 和 '+dname(i)+' 中同座。':'这两张盘没有同座的星曜或上升。')+'同座只描述星座相同，落宫可能不同。分盘度数表示分段内的相对位置。')+
 '<div class="zp-actions">'+b('div:'+i,'看'+titles[i]+'全盘 ↗')+b('rel:'+st.k+':'+i,'看该盘星曜关系 ↗')+'</div></article><aside>'+
 '<h4>'+info[i][1]+'</h4><p>'+info[i][3]+'</p><h4>如何分度</h4><p>'+info[i][2]+'</p>'+
 '<h4 id="jsense" tabindex="-1">出生时刻偏差</h4><p>以档案时刻为中心，逐分钟检查上升是否换座。选择前后范围，档案保持原样。</p>'+
 '<div class="zp-pills jd-delta">'+[2,5,10,15,30].map(x=>b('margin:'+x,'±'+x+' 分',x===st.margin)).join('')+'</div>'+
 '<p>'+dname(i)+(m.length===1?' 的上升在采样点均为'+sg(m[0].sign)+'。':' 的上升有 '+(m.length-1)+' 次变化。各段起点为 '+m.map(a=>mark(a.delta)+' 分 '+short(a.sign)).join('、')+'。')+'</p>'+
 '<div class="jd-shifts">'+rows.map((a,t)=>b(t?'pair:'+t:'div:0','<b>'+dname(t)+'</b><span>'+a.map(v=>short(v.sign)).join(' → ')+'</span>',t===i)).join('')+'</div>'+
 '<small>高分盘上升可能在几分钟内改变。采样没有变化，也不能排除记录误差。</small></aside></div>'
}
function links(C,p,q){
 return [p.house===q.house?'同宫':'',p.aspects.includes(q.house)?'照出':'',q.aspects.includes(p.house)?'照入':'',C.houses[p.house-1].lord===q.name&&C.houses[q.house-1].lord===p.name?'互容':''].filter(Boolean)
}
function chain(C,p){
 const line=[p]
 while(true){
   const next=C.planets.find(q=>q.name===C.houses[p.house-1].lord),idx=line.indexOf(next)
   line.push(next)
   if(idx!==-1)return {line,loop:line.length-1-idx}
   p=next
 }
}
function yogas(c){
 const {n,b}=c
 const names=['Ruchaka','Bhadra','Hamsa','Malavya','Shasha']
 const tests=n.planets.slice(2,7).map((p,i)=>{
   const angle=[1,4,7,10].includes(p.house),good=['入庙','入旺'].includes(p.dignity)
   const why=!angle&&!good?'两项均缺':!angle?'非角宫':!good?'未入庙旺':'符合'
   return b('planet:'+(i+2)+':0','<span>'+p.name+' · '+names[i]+'<small>'+sg(p.sign)+' · '+p.dignity+' · 第'+p.house+'宫</small></span><em>'+why+'</em>',angle&&good)
 })
 return '<h4>五大格局 · 只查 D1</h4><p>火、水、木、金、土各自入庙或入旺，并在上升起算的第 1、4、7、10 宫之一，才符合基本条件。点行查看本命落点。</p><div class="jd-rules">'+tests.join('')+'</div><small>未加权日灼、星战等条件。此处只列位置关系，不能单凭成格推断成就。</small>'
}
function relations(c){
 const {chart:C,st,b,tag,box,houseTxt,block,planetLine,layers}=c
 const items=C.planets,p=items[st.k],{line,loop}=chain(C,p)
 const pairs=[],all=[]
 for(const [i,a] of items.entries())for(const q of items.slice(i+1)){
   const both=links(C,a,q)
   if(both.includes('互容'))pairs.push(a.name+'在'+sg(a.sign)+'，'+q.name+'在'+sg(q.sign)+'，两星分别落入对方守护座。')
   if(both.includes('照出')&&both.includes('照入'))all.push(a.name+'、'+q.name)
 }
 const trace=(loop===1?line.slice(0,-1):line).map(q=>b('rel:'+items.indexOf(q),q.name+'<small>'+short(q.sign)+' · '+q.house+'宫</small>')).join('<i>→</i>')+(loop===1?'<i>↺</i>':'')
 const flags=layers.flatMap((x,i)=>line.some(q=>q.name===x.lord)?[x.lord+depth[i]]:[])
 return nav(c)+selector(c,'rel')+tag(titles[st.di]+'　/　'+planetLine(p),p.name+'的定位星链')+
 '<div class="jd-chain">'+trace+'</div>'+
 '<p>从'+p.name+'所在的'+sg(p.sign)+'出发，依次找到所落星座的守护星。'+(loop===1?'走到'+line.at(-1).name+'时，它正好守护自身所在的星座。':loop===2?'末两颗不同的星形成互容。':'末尾形成 '+loop+' 星循环。')+
 (flags.length?'所选日期的'+flags.join('、')+'出现在这条链上。':'所选日期的三级运主都不在这条链上。')+'</p>'+
 '<div class="zp-body"><article><h4>'+p.name+'与其余八曜</h4><p>照出表示'+p.name+'照向对方所在宫，照入表示对方照向'+p.name+'。点行可改从另一颗星追踪。</p>'+
 '<div class="jd-rules">'+items.map((q,i)=>{
   if(q===p)return ''
   const why=links(C,p,q)
   return b('rel:'+i,'<span>'+q.name+' · '+sg(q.sign)+'<small>'+houseTxt(q.house)+'</small></span><em>'+(why.join(' · ')||'—')+'</em>',why.length>0)
 }).join('')+'</div>'+
 box('全盘互容 · '+pairs.length+' 组',pairs.join('<br>')||'本盘没有两颗星相互落入对方守护座。')+
 block('全盘互照 · '+all.length+' 组',all.length?all.join(' / ')+'。照宫按整宫计，不取度数容许度。':'七曜之间未见相互照宫。')+
 '<div class="zp-actions">'+b('planet:'+st.k,'读'+p.name+' ↗')+b('period:'+st.k,'反查'+p.name+'运限 ↗')+'</div></article><aside>'+yogas(c)+'</aside></div>'
}
function mansion(c){
 const {n,j,b,st,tag,d,deg,trans,box,pLink}=c
 const cur=st.lunar?trans:n.planets,x=cur[st.k],q=Math.floor(x.lon*108/360)
 const step=st.mansion<0?q:st.mansion,i=Math.floor(step/4),lord=lordOrder[i%9]
 const coord=k=>{
   const z=(k*200)%21600
   return sg(Math.floor(z/1800))+' '+Math.floor(z%1800/60)+'°'+String(z%60).padStart(2,'0')+'′'
 }
 const found=a=>a.filter(v=>Math.floor(v.lon*108/360)===step).map(v=>v.name).join('、')||'无'
 const where=st.lunar?dayText(d)+' 北京时间正午':'出生时刻'
 return '<div class="zp-pills">'+b('lunar:0','本命九曜',!st.lunar)+b('lunar:1','当日行运',!!st.lunar)+'</div>'+
 selector(c,'nak')+tag('NAKSHATRA　/　'+where,'第 '+(i+1)+' 宿 · '+j.mansions[i]+' '+stars[i])+
 '<p>'+where+'的'+x.name+'位于'+sg(x.sign)+' '+deg(x.lon)+'，落'+x.star+'第'+x.pada+'足，已经过该宿的 '+(x.lon*27/360%1*100).toFixed(1)+'%。'+(step===q?'':'当前正查阅其他宿足。')+'</p>'+
 '<div class="jd-pada">'+seq(4).map(k=>b('pick:'+(4*i+k),'第'+(k+1)+'足<small>D9 · '+short((4*i+k)%12)+'</small>',step%4===k)).join('')+'</div>'+
 '<div class="zp-body"><article><h4>'+j.mansions[i]+'第'+(step%4+1)+'足 · '+coord(step)+' 至 '+coord(step+1)+'</h4>'+
 '<p>此足投影到九分盘的'+sg(step%12)+'。宿主为'+lord+'，在本命盘第'+n.planets.find(p=>p.name===lord).house+'宫。'+JStars[lord].core+'</p>'+
 box('落在这一足的星曜','本命 · '+found(n.planets)+'<br>所选日期正午 · '+found(trans))+
 '<div class="zp-actions">'+b('pick:-1','定位'+x.name+' ↗')+pLink(lord,0)+b('period:'+n.planets.findIndex(p=>p.name===lord),'查宿主运限 ↗')+'</div>'+
 '<h4>二十七宿 · 点选查阅</h4><div class="jd-starmap">'+j.mansions.map((v,t)=>b('pick:'+(4*t),v+'<small>'+lordOrder[t%9]+'</small>',i===t)).join('')+'</div></article><aside>'+
 '<h4>怎样定位一足</h4><p>恒星黄道从白羊座 0° 开始，每宿 13°20′，每宿分四足，每足 3°20′，共 108 足。区间含起点、不含终点。对照表沿用本页中文宿名，梵名按印度二十七宿顺序排列。</p>'+
 '<h4>大运从哪里开始</h4><p>只用出生时的月亮。它位于'+n.planets[1].star+'，首运由'+j.major[0].lord+'掌管。起运余额等于该宿未走完的比例乘以这位运主的整段年数。</p>'+
 '<div class="zp-actions">'+b('mode:0','核对起运余额 ↗')+'</div></aside></div>'
}
function reverse(c){
 const {j,n,st,d,b,min,max,range}=c
 const lord=n.planets[st.k].name,dep=st.depth
 const results=[]
 function scan(arr,k,path){
   for(const x of arr){
     if(x.end<=min||x.start>max)continue
     if(k<dep)scan(x.sub,k+1,path+x.lord+' / ')
     else if(x.lord===lord)results.push({x,path:path+x.lord})
   }
 }
 scan(j.major,0,'')
 const next=results.findIndex(r=>r.x.end>d)
 const last=Math.max(0,results.length-6)
 const start=Math.min(st.start<0?(next<0?last:Math.max(0,next-1)):st.start,last)
 return '<section id="jreverse" tabindex="-1"><h4>反查运主 · '+depth[dep]+'</h4><p>选择星曜，列出出生至约 120 岁内由它掌管的'+depth[dep]+'。可在上方切换运级，点时段查看对应解读。</p>'+
 selector(c,'period')+'<div class="jd-rules">'+results.slice(start,start+6).map(({x,path})=>{
   const active=x.start<=d&&x.end>d
   return b('when:'+(active?d:x.start<min?min:x.start)+':'+dep,'<span>'+path+'<small>'+range(x)+'</small></span><em>'+(active?'当前':x.start>d?'稍后 ↗':'回看 ↗')+'</em>',active)
 }).join('')+'</div><div class="zp-turns">'+(start>0?b('rpage:'+Math.max(0,start-6),'‹ 更早'):'')+'<span>'+lord+' · '+(start+1)+'–'+Math.min(start+6,results.length)+' / '+results.length+'</span>'+(start<last?b('rpage:'+(start+6),'更晚 ›'):'')+'</div></section>'
}
function ingress(c){
 const {st,d,min,max,b,birth,trans,n}=c
 const {delta,results,distance}=JTime.changes(birth,d,st.k,st.dir,st.dir>0?max:min)
 const motion=Math.abs(delta)<.001?'近停滞':delta<0?'逆行':'顺行'
 return '<section id="jchanges" tabindex="-1"><h4>'+trans[st.k].name+' · '+motion+' · 日均 '+(delta>0?'+':'')+delta.toFixed(3)+'°</h4>'+
 '<div class="zp-pills">'+b('dir:-1','向前回看',st.dir<0)+b('dir:1','往后推演',st.dir>0)+'</div>'+
 '<p>从 '+dayText(d)+' 起逐日比较'+(distance?'，在 '+distance+' 天内最多列出最近六次换座或换宿。':'，已到可查范围的边界。')+'</p>'+
 (results.length?'<div class="jd-rules">'+results.map(x=>b('ingress:'+x.date,'<span>'+x.change.join(' · ')+'<small>'+dayText(x.date)+' · 本命第'+((Math.floor(x.lon/30)-n.asc+12)%12+1)+'宫</small></span><em>查看 ↗</em>')).join('')+'</div>':distance?'<p>所选时段内，正午采样未见换座或换宿。</p>':'')+
 '<small>日期为变化后首个北京时间正午，可能遗漏两次采样间的短暂变化。运动方向按前后两天正午黄经差估算。</small></section>'
}
globalThis.JDeep=Object.freeze({titles,info,relations,mansion,compare,reverse,ingress})
})()
