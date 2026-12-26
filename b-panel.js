/* 四柱、节令与岁运。内部时间戳存放北京时间表盘读数，独立于设备时区。 */
(() => {
'use strict'
const day=86400000,mod=(x,n)=>((x%n)+n)%n
const ti='甲乙丙丁戊己庚辛壬癸',di='子丑寅卯辰巳午未申酉戌亥',wu='木火土金水'
const jie='立春 惊蛰 清明 立夏 芒种 小暑 立秋 白露 寒露 立冬 大雪 小寒'.split(' ')
const hidden='癸 己癸辛 甲丙戊 乙 戊乙癸 丙戊庚 丁己 己丁乙 庚壬戊 辛 戊辛丁 壬甲'.split(' ').map(s=>[...s])
const nayin='海中金 炉中火 大林木 路旁土 剑锋金 山头火 涧下水 城头土 白蜡金 杨柳木 泉中水 屋上土 霹雳火 松柏木 长流水 沙中金 山下火 平地木 壁上土 金箔金 覆灯火 天河水 大驿土 钗钏金 桑柘木 大溪水 沙中土 天上火 石榴木 大海水'.split(' ')
const stages='长生 沐浴 冠带 临官 帝旺 衰 病 死 墓 绝 胎 养'.split(' ')
const godName='比肩 劫财 食神 伤官 偏财 正财 七杀 正官 偏印 正印'.split(' ')
const places=['年柱','月柱','日柱','时柱'],gz=(a,b=a)=>ti[mod(a,10)]+di[mod(b,12)]
const cycle=Array.from({length:60},(_,i)=>gz(i))
const element=g=>Math.floor(ti.indexOf(g)/2)
const roots=b=>hidden[di.indexOf(b)]
const role=(d,g)=>2*mod(element(g)-element(d),5)+mod(ti.indexOf(g)-ti.indexOf(d),2)
const god=(d,g)=>godName[role(d,g)]
const phase=(d,b)=>{const j=ti.indexOf(d);return stages[mod((di.indexOf(b)-[11,6,2,9,2,9,5,0,8,3][j])*(j%2?-1:1),12)]}
const iso=t=>new Date(t).toISOString().slice(0,10),fmt=t=>new Date(Math.round(t/60000)*60000).toISOString().slice(0,16).replace('T',' '),short=t=>iso(t).replaceAll('-','.')
const interval=(a,b)=>fmt(a)+' 至 '+fmt(b)
const dateNum=(date,time='12:00')=>Date.parse(date+'T'+time+':00Z')
const yearP=y=>gz(y-1984),monthP=(y,m)=>gz(2*(y-1984)+2+m,m+2)
const solarCache=new Map()
// 太阳视黄经，Bretagnon & Simon 周期项，叠加光行差、章动与近似时差。
// 列为振幅、初相位（度）、角速度（度/儒略世纪）。
const terms=[
[403406,270.54861,.9287892],[195207,340.19128,35999.1376958],[119433,63.91854,35999.4089666],[112392,331.2622,35998.7287385],
[3891,317.843,71998.20261],[2819,86.631,71998.4403],[1721,240.052,36000.35726],[660,310.26,71997.4812],[350,247.23,32964.4678],
[334,260.87,-19.441],[314,297.82,445267.1117],[268,343.14,45036.884],[242,166.79,3.1008],[234,81.53,22518.4434],
[158,3.5,-19.9739],[132,132.75,65928.9345],[129,182.95,9038.0293],[114,162.03,3034.7684],[99,29.8,33718.148],
[93,266.4,3034.448],[86,249.2,-2280.773],[78,157.6,29929.992],[72,257.8,31556.493],[68,185.1,149.588],
[64,69.9,9037.75],[46,8,107997.405],[38,197.1,-4444.176],[37,250.4,151.771],[32,65.3,67555.316],
[29,162.7,31556.08],[28,341.5,-4561.54],[27,291.6,107996.706],[27,98.5,1221.655],[25,146.7,62894.167],
[24,110,31437.369],[21,5.2,14578.298],[21,342.6,-31931.757],[20,230.9,34777.243],[18,256.1,1221.999],
[17,45.3,62894.511],[14,242.9,-4442.039],[13,115.2,107997.909],[13,151.8,119.066],[13,285.3,16859.071],
[12,53.3,-4.578],[10,126.6,26895.292],[10,205.7,-39.127],[10,85.9,12297.536],[10,146.1,90073.778]]
const rad=Math.PI/180,sin=x=>Math.sin(x*rad)
function delta(y){
 const knots=[[1890,-6],[1900,-3],[1910,10],[1920,21],[1930,24],[1940,25],[1950,29],[1960,33],[1970,40],[1980,51],[1990,57],[2000,64],[2010,66],[2020,69],[2026,69],[2035,75],[2050,93],[2100,203],[2150,329],[2250,572]]
 for(let i=1;i<knots.length;i++){
   const [p,a]=knots[i-1],[q,b]=knots[i]
   if(y<=q)return a+(y-p)*(b-a)/(q-p)
 }
 return 572
}
function sun(t,dt){
 const c=(t+1000*dt-Date.UTC(2000,0,1,20))/(36525*day)
 let sum=0
 for(const [a,b,k] of terms)sum+=a*sin(b+k*c)
 const ab=.0000974*Math.cos(rad*(177.63+35999.01848*c))-.005575
 const nut=-.004778*sin(124.9-1934.134*c+.002063*c*c)-.0003667*sin(201.11+72001.5377*c+.00057*c*c)
 return 282.7771834+36000.76953744*c+sum*1e-7/rad+ab+nut
}
function gate(y,m=0){
 const key=y*12+m
 if(!solarCache.has(key)){
  const yr=Math.floor(key/12),idx=mod(key,12),dt=delta(yr+(idx+1)/12)
  let t=Date.UTC(yr,1,4,12)+day*idx*365.2422/12
  for(let s=0;s<6;s++) t-=(mod(sun(t,dt)-315-30*idx+180,360)-180)*day/.985647
  solarCache.set(key,Math.round(t/60000)*60000)
 }
 return solarCache.get(key)
}
function locate(t){
 let y=new Date(t).getUTCFullYear()
 if(t<gate(y))y--
 let m=0
 while(m<11&&t>=gate(y,m+1))m++
 return {y,m,year:yearP(y),month:monthP(y,m),start:gate(y,m),end:gate(y,m+1)}
}
function shift(t,months){
 const d=new Date(t),dom=d.getUTCDate()
 d.setUTCDate(1)
 d.setUTCMonth(d.getUTCMonth()+months)
 d.setUTCDate(Math.min(dom,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()))
 return +d
}
function chart(birth){
 const start=dateNum(birth.date,birth.time)
 if(!Number.isFinite(start)||!/^\d{4}-\d\d-\d\d$/.test(birth.date)||iso(start)!==birth.date||!/^([01]\d|2[0-3]):[0-5]\d$/.test(birth.time))throw Error('出生日期或时间不正确')
 const b=locate(start),dayNo=Math.floor(start/day)+2440588+49,hour=Math.floor((new Date(start).getUTCHours()+1)/2)%12
 const pillars=[b.year,b.month,gz(dayNo),gz(2*dayNo+hour,hour)]
 const sign=ti.indexOf(b.year[0])%2===0?1:-1
 const direction=(birth.sex==='M'?1:-1)*sign,cut=direction>0?b.end:b.start
 const gap=Math.abs(cut-start)/60000
 // 4320 分折一年，360 分折一月，12 分折一天。折算后先加整月，再加余日与时分。
 const jy=Math.floor(gap/4320),jm=Math.floor(gap/360)%12,jd=Math.floor(gap/12)%30,jh=gap%12*2
 const first=shift(start,jy*12+jm)+jd*day+jh*3600000
 const cycles=Array.from({length:12},(_,k)=>({k,start:shift(first,120*k),end:shift(first,120*(k+1)),gz:gz(cycle.indexOf(b.month)+direction*(k+1))}))
 const end=cycles[11].end
 return {start,end,pillars,direction,sign,b,cut,gap,jy,jm,jd,jh,first,cycles,dm:pillars[2][0],at:t=>cycles.find(v=>v.start<=t&&t<v.end)}
}


// 十神按同我、我生、我克、克我、生我排列，每组内先同阴阳后异阴阳。
const gods=[
 ['自主与并肩','比肩像一个和你站在同一起点的人。同样的本领放在一起，最容易看出哪些判断你愿意亲自负责，哪些习惯只是被比较牵着走。','接下能独立做完的一小段，把完成标准先写给伙伴看。两人分别试过，再讨论哪种做法值得留下。','先独立完成基准模型，再和同事交换结果。优先解释两套结果第一次发生分歧的位置。','有人和你很像时，多问一件他独自做过的选择。你们能否各自保留喜好，比兴趣清单重合多少更耐看。'],
 ['分工与争取','劫财谈同辈之间怎样分配有限的机会。有人肯与你一起争取资源，也会希望在成果里拥有自己的位置。贡献的边界越早说清，越能保留合作的热情。','遇到两个同时需要你出力的邀约，先说清现有时间和愿意承担的部分。留意谁愿意一起处理收尾。','多人共用一套数据或计算资源时，先约好跑批时段、作者贡献和冲突处理顺序。','朋友牵线可以从一次轻松见面开始。让两个人自己决定是否继续，别让旁人的热心替你排满日程。'],
 ['温和而稳定的输出','食神重在把会做的事变成别人也能接住的成果。擅长说明复杂问题的人，有时会花很多时间修饰细节。先交出一份能用的版本，才知道哪里真正需要打磨。','把手边最熟悉的一套方法写给初学者试一次。观察对方在哪一步停住，下一轮只补那处最必要的解释。','交付一份最小可复现实验，写清环境、数据截点、随机种子和对照组。请没有参与开发的同行独立跑一遍。','从一起做一件两人都喜欢的小事开始。吃饭、散步或看展时，留心不急着找话题的空隙是否也很自在。'],
 ['质疑与重新表达','伤官常指不愿照单全收的判断力。看到旧办法的疏漏很有价值，难处在于如何让听众愿意再看一遍证据。意见说得越锋利，越要给出可检验的替代做法。','把最有把握的质疑改成一个旁人能亲手验证的问题。先找一个反例，再邀请原方案的支持者解释它。','对漂亮的样本内效果，先做时间外验证，再检查数据发布时间和修订口径。把失效条件写进汇报。','聊到观点不同的地方，试试先听完对方的经历。你能否直说自己的想法而不必争出输赢，是值得观察的细节。'],
 ['流动机会与资源','偏财关乎如何识别手边尚未固定下来的资源。一条消息、一位引荐人或一次临时合作都可能带来新方向，先查证机会的来源和实际条件，再决定是否接下后续。','有新邀约时，先约一次范围很小的交流。若连最基本的材料和联系人都迟迟不能确认，就保留其他选择。','拿到新数据源时，先查历史覆盖、授权范围、修订规则和样本偏差。观察新信息在常规变量之外还解释了什么。','在新的圈子里认识人时，不妨先享受交谈。判断有没有进一步了解的必要，要看离开热闹场合后双方是否仍然愿意联系。'],
 ['可持续的回报','正财看的是一份长期投入如何得到明确、可兑现的回报。比较两件事时，别漏掉反复沟通、等待和长期维护的时间，它们也在决定你最后能留下什么。','回看一项耗时最长的任务。把投入、报酬和附带义务放在一起核对，看看实际情况和最初的约定相差多少。','给研究成果补一张持续成本表，列入数据更新、复核和维护工时。用实际使用次数对照当初的预期。','若在了解一个人，可以从一次普通的行程安排看彼此如何约时间、分担开销、回应变更。小事里的可靠值得慢慢看。'],
 ['限时任务与应变','七杀借外来的强要求来考验判断。期限紧时，人容易把所有问题都当成必须立刻解决的事。先找出真正不能拖的一项，争取做决定必需的信息和权限。','碰到多项催办，分别确认最后期限与延迟的实际影响。给最关键的一项安排专人核对，为未解问题保留求助的出口。','遇到突发异常，先冻结输入版本并保留日志，复查数据延迟与极端样本。明确谁有权暂停结论的使用。','强烈的第一印象会让人想加快进度。把下一次见面放在自己从容的时段，观察对方怎样回应你的节奏和界限。'],
 ['职责、认可与规则','正官讲的是可以事先知道的标准。一个角色若有清楚的权限和评价方法，认真负责才有合适的去处。遇到看似很体面的头衔，也要看它每天究竟要你做什么。','请评价你的人拿一件具体成果说明要求。若将承担更多责任，也把所需权限、协助和复核时间谈清楚。','准备评审时，逐条对照研究规范，附上样本构造、版本记录和失效边界。让审核者可以沿着原始证据找到结论。','对认真交往的期待，可以落到一次具体约定。问清彼此怎样看待稳定联系和独立空间，再看说过的话能否做到。'],
 ['旁路探索与洞察','偏印常从不熟悉的角度切入一个旧问题。好奇心有时通向独特见解，有时也会让人不断延长准备期。预先写下哪一种发现值得继续，能替探索保留方向。','给一个冷门问题划出有限的试读时间。结束前写一句它改变了你原来的哪条判断，若没有改变也如实记下。','从相邻领域借一种方法，用一个可手算的例子检查假设。和已有基线在同一数据切分下比较，避免只看新方法最擅长的情形。','慢热时可以选择有共同兴趣的场合，让谈话自己生长。若开始反复猜测一个细节，考虑直接问一个温和而具体的问题。'],
 ['系统学习与支持','正印看能让你站稳脚步的知识、方法和引导。被经验丰富的人点拨很有用，下一步是把建议放回自己的处境里验证，找到无需对方在场也能独立完成的部分。','向一位可信的人请教前，先写好自己的答案。听完后用另一个例子重做一遍，检验是否真正理解。','选一篇重要论文，沿原定义复现核心表格。区分理论假设、实现细节和数据差异，带着无法解释的偏差去请教同行。','他人的经验可以帮助你辨认需要，却不能替你决定喜欢谁。独处时回想见面后的真实感受，再判断是否想继续。']
]
const self=[
 '甲木以向上生长取象。面对跨度很长的目标，先看主干能否立得住。你愿意为了什么长期积累，哪些旁枝即使很诱人也可以先放下？',
 '乙木以柔韧舒展取象。看一看你从哪里得到支撑，又怎样绕过暂时无法移动的障碍。适应环境时，也要给自己的目标留下伸展的方向。',
 '丙火如日光照见全局。你愿意把什么事情摆到众人面前讲清楚？除了让更多人看见方向，也要给尚未想好的人一点准备时间。',
 '丁火如灯，长处在照清眼前的细节。若要照顾很多人的进度，先选一个现在最需要你靠近的问题，留意持续专注需要怎样的环境。',
 '戊土以山岳取象。稳定的承诺能让别人知道哪里可以依靠。遇到新信息时，想一想哪些原则该守住，哪些办法已经可以换掉。',
 '己土取田园培育之象。把杂乱的线索整理成能生长的条件，常比催促一个结果更费心。值得反问的是，自己一手照顾的事有多少可以开始交给别人。',
 '庚金取整治器物之象。先划定边界，再把困难切开处理。作出果断决定之前，留一步核实眼前材料是否齐全，能减少不必要的返工。',
 '辛金取打磨细器之象。你看重哪些细小却关键的差别？若有一项要求必须坚持，不妨说明它会怎样改变最后的判断，免得旁人只看见挑剔。',
 '壬水以江河取象。能把不同来源的消息串在一起是一种本领。线索越多，越要定期回头看看它们到底流向哪个值得回答的问题。',
 '癸水如雨露细润。细微的变化也可能是有用的线索。试着把心里察觉到的不同写成具体事实，再给它一点时间，看能否再次观察到。'
]
const topics=[
 ['来处与最早的期待','年柱放在长辈、成长环境和初入社会时别人对你的印象里读。想起从小反复听到的一句话，分清其中哪一部分如今仍能支持你，哪一部分已不适合今天的生活。','离开旧环境后，你还愿意主动保留哪一种习惯？'],
 ['月令与立身之处','月支定节令，月柱也常用来观察你在同辈和组织中如何立足。有人看重专业标准，有人更在乎能否独立做决定。比较你在两种不同规则下完成同一件事的过程，就能分清能力和环境各自的影响。','你最想从当前环境争取到的是机会、指导，还是决定权？'],
 ['自己与亲近的人','日干是十神的参照，日支在传统里兼看亲密相处。单身时不必拿它猜一个陌生人的长相或身份。可以先想清独自生活时哪些部分最自在，又有哪些决定愿意和另一个人慢慢商量。','如果有人逐渐走近，你最希望他理解怎样的日常节奏？'],
 ['长远投入与传承','时柱可由晚辈、作品、长期愿景和逐渐成熟的选择来读。你愿意亲自教会别人什么？即使没有养育计划，也可以从带新人和打磨作品时的耐心，辨认自己愿意长期照顾的事。','哪一件由你开头的事，日后即使没有你参与也值得继续？']
]
const season=[
 '初春寅木当令，新的目标开始分枝。适合先选一件愿意持续到入夏的事，写清第一次可以看见进度的节点。',
 '仲春卯木专气，想继续生长的事最容易争用同一段时间。先保住真正重要的一条主线，再决定要答应哪些临时邀请。',
 '季春辰土承接春夏，前一段尝试可以整理成形。挑一项已经试过几遍的方法，看看换个人能不能按说明独立完成。',
 '初夏巳火渐盛，适合把已有成果带到人前。展示时先说清想请人判断的具体问题，让热闹的讨论留下一条可用的反馈。',
 '仲夏午火当令，显眼的任务和外界期待容易挤到一起。答应公开承担一件事前，确认谁能帮你处理身后的琐碎工作。',
 '季夏未土兼藏火木。整理一轮成果时，给还未成熟的部分留出单独试验的空间，避免所有事情都被同一个期限催熟。',
 '初秋申金带来筛选的题目。用相同标准比较两种做法，看看哪一种即使少了最有利的条件也仍能站得住。',
 '仲秋酉金专气，值得仔细打磨准备交付的部分。挑一个最易误解的细节给外行人看，听听对方如何理解。',
 '季秋戌土让人回到已经作出的承诺。查清尚未交付的事项和口头答应的期限，先把最影响后续的一项说明白。',
 '初冬亥水开藏，适合把新问题放回旧经验里追究来源。找一份早年没读懂的材料重看，可能更容易发现遗漏的前提。',
 '仲冬子水专气，可以给需要独处的工作留出时间。把疑点一一记下，先看哪条信息足以改变判断，再决定是否继续搜集。',
 '季冬丑土承接下一轮春令。回看一年的积累，把还要长期保存的经验和已经尽到作用的安排分开，为下一步留出余地。'
]
const pairRules=[
 ['六合','子丑 寅亥 卯戌 辰酉 巳申 午未','两边容易相互牵挂。把共同目标和各自能答应的范围分开说清。'],
 ['相冲','子午 丑未 寅申 卯酉 辰戌 巳亥','两边的节奏或要求可能相反。先确认哪一个期限不能动，另一边能否换一种安排。'],
 ['相害','子未 丑午 寅巳 卯辰 申亥 酉戌','原先默认的照应可能被另一项要求占用。确认对方实际能够提供的支持。'],
 ['相破','子酉 丑辰 寅亥 卯午 巳申 未戌','留意已经谈好的细节是否松动，特别是交接、署名和临时变更的处理。'],
 ['相刑','子卯 寅巳 巳申 申寅 丑戌 戌未 未丑','反复较劲时，先把必须遵守的规则和个人习惯分开，再看分歧落在哪一层。']
]
const groupRules=[['三合','申子辰水 亥卯未木 寅午戌火 巳酉丑金'],['三会','寅卯辰木 巳午未火 申酉戌金 亥子丑水']]
const clean=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))


// 只列涉及焦点柱的新作用。合、会为结构提示，不武断论化。
function links(rows,focus=null){
 const list=[],all=rows.map(r=>r[1][1]),isHot=i=>focus===null||focus===i
 for(const [kind,sets] of groupRules){
  for(const seq of sets.split(' ')){
   const [a,b,c,x]=seq,ids=all.flatMap((s,j)=>[a,b,c].includes(s)?[j]:[])
   if(!ids.some(isHot))continue
   const labels=ids.map(i=>rows[i][0]).join('、')
   if([a,b,c].every(v=>all.includes(v)))list.push([labels,a+b+c+kind+x,'三支齐见，可以从'+x+'所代表的同一方向理解几项事务的关联。是否成化还要看季节与其他干支。'])
   else if(kind==='三合'&&all.includes(b)&&(all.includes(a)||all.includes(c)))list.push([labels,(all.includes(a)?a+b:b+c)+'半合'+x,'有两支呼应，尚缺'+(all.includes(a)?c:a)+'。可以关注合作的起点，别把意向当成定局。'])
  }
 }
 rows.forEach(([name,p],i)=>rows.slice(0,i).forEach(([other,q],j)=>{
   if(!isHot(i)&&!isHot(j))return
   const where=other+'与'+name,add=(r,s)=>list.push([where,r,s])
   const a=q[1],b=p[1],r=ti.indexOf(q[0]),s=ti.indexOf(p[0])
   if(p===q)add(p+'伏吟','完全相同的干支再次出现。可以回看一件曾经做过的决定，留意今天有哪些新条件。')
   if(Math.abs(r-s)===5)add(ti[Math.min(r,s)]+ti[Math.max(r,s)]+'相合','天干五合，传统取'+ '土金水木火'[Math.min(r,s)]+'意。先看两边有没有共同目标，合不直接等于化。')
   else if(r!==s&&element(q[0])===element(p[0]))add(q[0]+p[0]+'同气','同一五行以阴阳两面出现。主动承担与借力协作可以同时考量。')
   if(a===b){
    if('辰午酉亥'.includes(a))add(a+b+'自刑','同一处要求被反复提起。分辨现实中还有哪一步没做，哪些只是担心没有做到最好。')
    else if(p!==q)add(a+b+'同支','相同的地支把两个主题带到一起。可以回看哪里在沿用熟悉的应对方式。')
    return
   }
   for(const [r0,pairs,meaning] of pairRules){
    const match=pairs.split(' ').find(pair=>pair===a+b||pair===b+a)
    if(match)add(match+r0,meaning)
   }
 }))
 return list
}
const btn=(id,title,on=false,extra='')=>'<button type="button" data-b="'+id+'" aria-pressed="'+on+'" '+extra+'>'+title+'</button>'
const head=(over,title)=>'<div class="zp-head"><small>'+over+'</small><h3>'+title+'</h3></div>'
const para=(title,body)=>'<section class="zp-para"><h4>'+title+'</h4><p>'+body+'</p></section>'
const box=(title,body)=>'<div class="zp-inset"><h4>'+title+'</h4><p>'+body+'</p></div>'
const body=(main,aside)=>'<div class="zp-body"><article>'+main+'</article><aside>'+aside+'</aside></div>'
const pills=h=>'<div class="zp-pills">'+h+'</div>'
const tags=arr=>'<div class="zp-badges">'+arr.map((label,i)=>'<b class="zh'+i%4+'">'+label+'</b>').join('')+'</div>'
const reaction=(rows,f)=>{
 const hits=links(rows,f)
 return hits.length?'<div class="bp-links">'+hits.map(([name,x,note])=>'<section><small>'+name+'</small><h4>'+x+'</h4><p>'+note+'</p></section>').join('')+'</div>':'<p>这一柱与对照柱位未见本页所列的合、冲、刑、害、破或干支重叠。可先按天干与支中本气的十神理解。</p>'
}
const sectionNames={natal:'四柱详解',gods:'五行十神',major:'十二大运',year:'流年',month:'节气流月',special:'个人专批'}
let st
function reset(){st={t:null,tab:'natal',p:2,g:-1}}
reset()
function act(str){
 const [key,v,mode]=str.split(':'),k=Number(v)
 if(key==='tab'&&Object.hasOwn(sectionNames,v))st.tab=v
 if(key==='pillar'&&Number.isInteger(k)&&k>=0&&k<4){st.p=k;st.tab='natal'}
 if(key==='god'&&Number.isInteger(k)&&k>=0&&k<10){st.g=k;st.tab='gods'}
 if(key==='now')st.t=null
 if(key==='date'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(dateNum(v)))st.t=dateNum(v)
 if(key==='t'&&Number.isFinite(k)){st.t=k;if(Object.hasOwn(sectionNames,mode))st.tab=mode}
 if(['now','date','top'].includes(key)||key==='t'&&!mode)return 'btop'
 return key==='tab'?'btabs':key==='god'?'bgods':key==='t'&&mode==='month'?'bmonth':'breading'
}
function render(birth,today){
 if(!['M','F'].includes(birth.sex))return '<div class="zp bp">'+box('先选择排盘方式','请在个人档案中选择男命或女命，用于按年干阴阳确定大运顺逆。')+'<button data-do="profile">打开个人档案</button></div>'
 const z=chart(birth),{dm,pillars,cycles,b}=z,me=element(dm),named=places.map((v,i)=>[v,pillars[i]])
 const current=Math.floor(Date.now()/60000)*60000+8*3600000
 const clamp=t=>Math.max(z.start,Math.min(t,z.end-60000))
 const t=clamp(st.t??(iso(current)===today?current:dateNum(today))),at=locate(t),{y,m,year,month,start,end}=at
 const yr0=gate(y),yr1=gate(y+1),D=z.at(t)
 const monthLord=roots(pillars[1][1])[0],sel=st.p,prof=birth.role==='quant',city=clean(birth.city),term=jie[m]
 const annualRows=[...named,...(D?[['大运',D.gz]]:[]),['流年',year]],monthRows=[...annualRows,['流月',month]]
 const past=t<shift(z.start,18*12)
 const cityNote=city?[
 '在'+city+'生活时，别把所有受邀的交流都挤进同一周。留意哪些人能在会后就一个具体问题继续交换看法。',
 '把在'+city+'的通勤、需要专注的时段和个人约见放进同一周的日历，看看几项承诺能否照常兑现。',
 '在'+city+'比较工作机会时，除了名称和待遇，也实际走一次上下班路线，问清团队习惯何时开会。',
 '若考虑在'+city+'长期发展，试着先了解同领域不同团队怎样评价一项需要半年才能验证的工作。',
 '在'+city+'，认识新朋友可以从一个自己愿意定期去的场合开始。重复见面，比一次聊得很久更容易看清是否合拍。'
 ][Math.floor(role(dm,month[0])/2)]:''
 const notes=birth.bazi||{}
 const years=Object.keys(notes).filter(x=>/^\d{4}$/.test(x)&&+x>=b.y&&+x<=locate(z.end-1).y&&Array.isArray(notes[x])&&notes[x].length===11&&notes[x].every(v=>typeof v==='string')).map(Number).sort((a,b)=>a-b)
 const r=years.includes(y)?notes[y]:null
 if(!years.length&&st.tab==='special')st.tab='natal'
 const tab=k=>btn('tab:'+k,sectionNames[k]+' ↗')
 const jump=(to,mode,s,on=false)=>btn('t:'+clamp(to)+(mode?':'+mode:''),s,on)
 const mid=(a,b)=>Math.round((Math.max(z.start,a)+Math.min(z.end,b))/120000)*60000
 const termLabel=(p)=>god(dm,p[0])+' · '+god(dm,roots(p[1])[0])
 const color=(s,e)=>'<b class="bp-e'+e+'">'+s+'</b>'
 const chars=p=>color(p[0],element(p[0]))+color(p[1],element(roots(p[1])[0]))
 const elem=g=>(ti.indexOf(g)%2?'阴':'阳')+wu[element(g)]
 const hiddenList=branch=>roots(branch).map((h,i)=>['本气','中气','余气'][i]+' '+h+wu[element(h)]+' · '+god(dm,h)).join('<br>')
 const present=g=>pillars.flatMap((p,i)=>i!==2&&p[0]===g?[places[i]]:[])
 const spread=g=>pillars.flatMap((p,i)=>roots(p[1]).includes(g)?[places[i][0]+'支'+p[1]]:[])
 const recall=g=>{const stems=present(g),br=spread(g);return (stems.length?'明见于'+stems.join('、')+'。':'除日主外，原局其余天干未见。')+(br.length?'藏于'+br.join('、')+'。':'原局藏干中未见。')}
 const fmtAge=z.jy+' 年 '+z.jm+' 个月 '+z.jd+' 天 '+z.jh+' 小时'
 const flow=z.direction===1?'顺排':'逆排'
 const calendar=Array.from({length:12},(_,i)=>({i,p:monthP(y,i),a:gate(y,i),e:gate(y,i+1)}))
 const anchor=p=>[god(dm,p[0]),god(dm,roots(p[1])[0]),phase(dm,p[1])+' · 日主十二运',nayin[Math.floor(cycle.indexOf(p)/2)]+' · 纳音']
 const lanes=[
  [D?D.gz:'未交运',D?'第 '+(D.k+1)+' 运':'大运',D?termLabel(D.gz):'查看起运','major'],
  [year,y+' 流年',termLabel(year),'year'],
  [month,term+' 月',termLabel(month),'month']
 ]
 const neighbor=dir=>{
   const yy=y+dir
   return gate(yy)<z.end&&gate(yy+1)>z.start?btn('t:'+clamp(mid(gate(yy,m),gate(yy,m+1))),dir===1?'›':'‹',false,'aria-label="'+(dir===1?'下一流年':'上一流年')+'"'):''
 }
 const boundary=[start,end,...cycles.map(c=>c.start)].filter(k=>iso(k)===iso(t)&&k>z.start&&k<z.end)
 const strip=boundary.map(q=>'<div class="zp-turns"><b>'+fmt(q)+' '+(cycles.some(c=>c.start===q)?'交运':'交节')+'</b><div>'+jump(q-60000,'','前一分钟',t<q)+'　'+jump(q,'','交界后',t>=q)+'</div></div>').join('')
 const intro=`<div class="zp-control" id="btop" tabindex="-1"><div><span>${birth.sex==='F'?'女命':'男命'} · ${flow}</span><button data-do="profile">个人档案 ↗</button></div><div>${neighbor(-1)}<input type="date" id="bpick" aria-label="选择查看日期" min="${iso(z.start)}" max="${iso(z.end-1)}" value="${iso(t)}">${neighbor(1)}${btn('now','回到今天')}</div></div>${strip}
 <div class="zp-top">
 <section><div class="bp-panel"><div class="bp-banner"><span>本　命　四　柱</span><i>日主 ${dm+wu[me]}</i></div>
 <div class="bp-columns">${pillars.map((p,i)=>btn('pillar:'+i,`<span>${places[i]}</span><small>${i===2?'日主':god(dm,p[0])}</small><strong>${chars(p)}</strong><em>${phase(dm,p[1])}</em><span class="bp-hide">${roots(p[1]).map(g=>'<span>'+color(g,element(g))+' '+god(dm,g)+'</span>').join('')}</span><small>${nayin[Math.floor(cycle.indexOf(p)/2)]}</small>`,st.tab==='natal'&&i===sel)).join('')}</div></div>
 <div class="zp-key">点选四柱读本命。由上至下为十神、干支、日主十二运、藏干和纳音。</div></section>
 <section class="zp-side"><div class="caps">子平四柱　·　${short(t)}</div><h3>${dm+wu[me]}日主，生于${b.month[1]}月</h3>
 <p>${self[ti.indexOf(dm)]}</p><div class="zp-rows">${lanes.map(([pair,txt,desc,mode])=>btn('tab:'+mode,'<span>'+txt+' <b>'+pair+'</b></span><span>'+desc+'</span><i>↗</i>')).join('')}</div>
 <small>${iso(t)} · ${fmt(t).slice(11)} 北京时间　/　${term}至${jie[(m+1)%12]}<br>岁运按天干、地支本气的顺序列出十神。任选日期按正午查看，可切换交节或交运前后。</small>
 ${years.length?'<div class="zp-actions">'+tab('special')+'</div>':''}</section></div>`
 const menu='<div class="zp-tabs" tabindex="-1" id="btabs">'+Object.entries(sectionNames).filter(([k])=>k!=='special'||years.length).map(([k,name])=>btn('tab:'+k,name,k===st.tab)).join('')+'</div>'


 const life=g=>past?para('成长中的观察','若在回顾早年的经历，可以从当时喜欢的游戏、老师的鼓励和与同龄人相处的方式看起。未成年阶段不套用成人职业或伴侣关系的解读。'):para('工作与学习',g[2])+(prof?box('量化研究 · '+g[0],g[3]):'')+para('单身视角',g[4])
 const pairReading=(p,label,extra='')=>{
   const sky=gods[role(dm,p[0])],e=roots(p[1])[0],earth=gods[role(dm,e)]
   const above=god(dm,p[0]),below=god(dm,e)
   return para(label+' · '+p[0]+elem(p[0])+'为'+above,sky[1])+para('支中本气 · '+p[1]+'藏'+e+'为'+below,(above===below?'干支本气指向同一主题，适合把精力集中在「'+sky[0]+'」。遇到重复的要求时，再看一次自己是否仍有选择的余地。':earth[1])+(extra||''))+life(sky)
 }
 const change=(a,e,mode)=>{
  const list=cycles.filter(c=>c.start>=a&&c.start<e)
  return list.map(c=>box(short(c.start)+' · '+(c.k?cycles[c.k-1].gz+'转'+c.gz:'初交'+c.gz)+'大运',
   '按本盘估算，'+fmt(c.start)+' 交运。'+(c.k?'此前看「'+gods[role(dm,cycles[c.k-1].gz[0])][0]+'」，之后转看「'+gods[role(dm,c.gz[0])][0]+'」。':'此前尚未交第一步大运。')+'节令误差经起运折算可放大到数小时，适合按交界前后一段时间对照。'+
   '<br>'+jump(c.start-60000,mode,'看前段 ↗')+'　'+jump(c.start,mode,'看后段 ↗'))).join('')
 }
 function natal(){
  const p=pillars[sel],h=roots(p[1]),top=topics[sel]
  const g=h[0],k=role(dm,g),visible=present(g)
  const voidStart=di.indexOf(pillars[2][1])-ti.indexOf(dm)+10,voids=di[mod(voidStart,12)]+di[mod(voidStart+1,12)]
  const which=Math.floor(cycle.indexOf(p)/2)
  return pills(places.map((s,i)=>btn('pillar:'+i,s+' · '+pillars[i],i===sel)).join(''))+
   head(places[sel]+'　/　'+elem(p[0])+' · '+p[1]+wu[element(g)],p+' · '+top[0])+
   body(para('从哪里读这一柱',top[1])+
   para(sel===2?'日主 · '+dm+wu[me]:'天干所见 · '+p[0]+' '+god(dm,p[0]),sel===2?self[ti.indexOf(dm)]:gods[role(dm,p[0])][1])+
   para('地支所藏 · '+p[1]+'以'+g+'为本气',gods[k][1]+(visible.length?'本气'+g+'又透出在'+visible.join('、')+'，两处可以对读。':g===dm?'日干与支中本气相同，在这一支有根。':'本气没有透出在年、月、时干，先看这件事在实际行动里有没有表现。'))+
   (h.length>1?para('另看支中余脉',h.slice(1).map(x=>x+'为'+god(dm,x)+'。'+gods[role(dm,x)][2]).join('')):'')+
   box('回到生活里',top[2]+(prof?'<br><br>量化研究 · '+gods[k][3]:'')),
   para('藏干与十神',hiddenList(p[1]))+
   para('十二长生','日主'+dm+'临'+p[1]+'为'+phase(dm,p[1])+'，本柱天干'+p[0]+'自坐'+phase(p[0],p[1])+'。这些名称标记传统五行阶段，不描述生理状况。')+
   para('纳音与旬空',p+'纳音为'+nayin[which]+'。日柱属'+cycle[Math.floor(cycle.indexOf(pillars[2])/10)*10]+'旬，'+voids+'空。'+(voids.includes(p[1])?'本支落入日旬空。':'本支不在日旬空内。')+'旬空只标示干支配对的空位。')+
   para('月令提要',season[b.m])+'<div class="zp-actions">'+tab('gods')+'</div>')+
   head('原局的联系　/　'+places[sel],'与其余三柱怎样呼应')+reaction(named,sel)
 }
 function deities(){
  const count=[0,0,0,0,0],hc=[...count],seasonal=element(monthLord)
  pillars.forEach(([g,br])=>{count[element(g)]++;count[element(roots(br)[0])]++;roots(br).forEach(h=>hc[element(h)]++)})
  const seasonOf=e=>['旺','相','死','囚','休'][mod(e-seasonal,5)]
  const refs=pillars.flatMap((p,i)=>roots(p[1]).some(h=>element(h)===me)?[places[i][0]+'支'+p[1]]:[])
  const boost=pillars.flatMap(([x],i)=>i!==2&&[0,4].includes(mod(element(x)-me,5))?[places[i][0]+'干'+x]:[])
  const k=st.g<0?role(dm,monthLord):st.g,g=gods[k],stem=[...ti].find(u=>role(dm,u)===k)
  const desc=['和日主同属一行，重在同伴与自立','由日主生出，看表达和做出来的成果','由日主所克，看经手、安排和承担的资源','克制日主，看标准、约束和应变要求','生扶日主，看学习、照应和恢复的条件']
  return head('八个明字　/　支中藏干另列','五行分布与月令')+
    '<div class="bp-elements">'+[...wu].map((v,i)=>'<section><h4>'+color(v,i)+'　'+seasonOf(i)+'</h4><strong>'+count[i]+' <small>个明字</small></strong><div><i class="bp-e'+i+'" style="width:'+100*count[i]/8+'%"></i></div><small>藏干 '+hc[i]+' 处</small></section>').join('')+'</div>'+
    body(para('得令 · 先看季节',b.month[1]+'月本气为'+monthLord+wu[seasonal]+'，对'+dm+wu[me]+'是'+god(dm,monthLord)+'。按月支本气看，日主五行处在「'+seasonOf(me)+'」。'+season[b.m])+
    para('得地 · 再看通根',refs.length?'日主同一五行藏在'+refs.join('、')+'。同类藏干为一条根气线索，仍要区分本气与其余藏干，也要看根所在支有没有被冲合。':'原局支中没有与日干同五行的藏干，按本页口径不计同类根。生扶还可以从其他天干与印星另看。')+
    para('得助 · 明处的支持',(boost.length?'年、月、时干中，'+boost.join('、')+'属印比，可从支持与同伴的角度读。':'年、月、时干没有印比明透。')+'明字数量不等同于旺衰分数。即使某行未出现，也不能凭缺项直接定喜忌。'),
    para('如何核对','每柱天干与地支本气各记一个明字，合计八个。藏干按出现位置另计，含本气，不与明字相加。')+para('旺相休囚死','依月支本气所属五行为旺，它生的为相，生它的为休，克它的为囚，被它克的为死。辰、未、戌、丑简取土令。这里只作节令对照。'))+
    head('选择十神　/　灰色未见，红色为选中','十神分布与解释')+
    '<div class="zp-yeargrid bp-gods">'+godName.map((n,i)=>{const x=[...ti].find(u=>role(dm,u)===i),a=present(x).length,w=spread(x).length
     return btn('god:'+i,'<b>'+n+' · '+x+'</b><small>透 '+a+'　藏 '+w+'</small>',k===i,!a&&!w?'class="bp-dim"':'')}).join('')+'</div>'+
    '<div id="bgods" tabindex="-1">'+head(godName[k]+'　/　'+stem+elem(stem),g[0])+body(para('判断的来由',desc[Math.floor(k/2)]+'。'+stem+'与日主'+dm+'阴阳'+(k%2?'相异':'相同')+'，故作'+godName[k]+'。'+g[1])+para('可以怎么用',g[2])+para('一个人的感情选择',g[4]),para('在原局的位置',stem+elem(stem)+'。'+recall(stem))+(prof?para('量化研究',g[3]):'')+para('同类的另一面',godName[k^1]+'同属这一组。'+gods[k^1][1])+btn('god:'+(k^1),'读'+godName[k^1]+' ↗'))+'</div>'
 }
 function major(){
  const table='<div class="zp-decades">'+cycles.map(c=>jump(c===D?t:c.start,'major','<small>第 '+(c.k+1)+' 运</small><b>'+c.gz+' · '+god(dm,c.gz[0])+'</b><small>'+short(c.start)+' 起</small>',c===D)).join('')+'</div>'
  const rule=(z.sign===1?'阳年':'阴年')+(birth.sex==='M'?'男命':'女命')+'，从月柱'+b.month+flow+'。'+(z.direction===1?'向后数到':'向前数到')+jie[(b.m+(z.direction===1?1:0))%12]+'，约 '+fmt(z.cut)+'。相距 '+Math.floor(z.gap/1440)+' 天 '+Math.floor(z.gap%1440/60)+' 小时 '+z.gap%60+' 分，三日一岁，折合出生后 '+fmtAge+'，约 '+fmt(z.first)+' 交第一运。'
  let content=head('按交运日划分　/　起运后每十年一步','十二步大运 · '+flow)+table
  if(!D)return content+box('尚未起第一步大运','当前日期早于 '+fmt(z.first)+'。起运前只看原局与流年。上方可直接选任一大运。')+para('起运如何折算',rule)
  const a=D.gz,prev=cycles[D.k-1],next=cycles[D.k+1]
  const turn=prev?'上一运'+prev.gz+'主「'+gods[role(dm,prev.gz[0])][0]+'」，此运转看「'+gods[role(dm,a[0])][0]+'」。'+gods[role(dm,a[0])][2]:'从出生月柱'+b.month+'往'+(z.direction===1?'后':'前')+'取一位为'+a+'，进入第一步大运。'
  const yrStarts=[]
  for(let q=locate(D.start).y;q<=locate(D.end-1).y;q++)yrStarts.push({q,a:Math.max(gate(q),D.start),e:Math.min(gate(q+1),D.end)})
  return content+head('第 '+(D.k+1)+' 运　/　约 '+interval(D.start,D.end),a+'大运 · '+gods[role(dm,a[0])][0])+
    body(pairReading(a,'十年主线')+para('交运时的变化',turn),
    para('起运口径',rule)+para('运支藏干',hiddenList(a[1]))+(next?para('下一步 · '+next.gz,short(next.start)+' 起。'+gods[role(dm,next.gz[0])][1])+jump(next.start,'major','查看下一运 ↗'):'')+tab('year'))+
    head('运柱与本命','十年里牵动了哪些柱位')+reaction([...named,['大运',a]],4)+
    head('年以立春为界，两端只列本运内的时间','逐年看大运里的转折')+
    '<div class="zp-phase">'+yrStarts.map(({q,a,e})=>{const p=yearP(q),hit=links([...named,['大运',D.gz],['流年',p]],5)
    return jump(mid(a,e),'year','<b>'+q+' · '+p+'</b><span>'+god(dm,p[0])+'　'+gods[role(dm,p[0])][0]+'<small>'+short(a)+' 至 '+short(e)+(hit.length?'　'+hit[0][0]+' · '+hit[0][1]:'')+'</small></span><i>↗</i>',q===y)}).join('')+'</div>'
 }


 function months(){
  return '<div class="zp-months">'+calendar.map(({i,p,a,e})=>{
   const s='<b>'+jie[i]+' · '+p+'</b><small>'+short(a).slice(5)+' — '+short(e).slice(5)+'</small><small>'+termLabel(p)+'</small>'
   return (e<=z.start||a>=z.end)?'<button disabled>'+s+'</button>':jump(mid(a,e),'month',s,i===m)
  }).join('')+'</div>'
 }
 const yearsMenu=(mode,lo,hi,prev,next)=>'<div class="zp-turns">'+(lo>z.start?jump(lo-60000,mode,'‹ 上一'+prev):'<span></span>')+'<b>'+next+'</b>'+(hi<z.end?jump(hi,mode,'下一'+prev+' ›'):'<span></span>')+'</div>'
 function combo(outer,p,which){
  if(!outer)return '尚未进入大运，可把出生月令与这一阶段的天干对照。'
  const a=element(outer[0]),b=element(p[0]),k=mod(b-a,5)
  const title=which[0]+outer[0]+wu[a]+['与','生','克','受','受'][k]+which[1]+p[0]+wu[b]+['同气','','','所克','所生'][k]
  const text=[
   '两处指向同一种五行。要分清是同一目标得到更多支持，还是两边同时争用一段时间。先找出可以只做一次、让双方都受用的部分。',
   '前一层的积累可以拿来支持眼前的任务。先选一项已经做熟的本领，再问它能省掉哪一步准备，给新的尝试留点余地。',
   '长线要求为当下划出范围。遇到吸引人的临时邀约，先看它会挪走多少原本留给重要承诺的时间。',
   '近处的要求可能改变原有安排。把临时必须回答的部分单独列出，等它过去后再判断，要不要据此改动更长的计划。',
   '短期获得的经验可以反过来支撑长期方向。挑出一份能留下的材料和一段值得继续的合作，别把收获只算在这一次。'
  ][k]
  return title+'。'+text
 }
 function annual(){
  const g=gods[role(dm,year[0])]
  return head('立春年　/　'+interval(yr0,yr1),y+' · '+year+'年　'+g[0])+
   yearsMenu('year',yr0,yr1,'年',year+'年　'+(D?D.gz+'大运':'起运前'))+
   change(yr0,yr1,'year')+tags(anchor(year))+
   body(box('岁运相参',combo(D?.gz,year,['运干','年干']))+pairReading(year,'流年天干'),
   para('流年支中所藏',hiddenList(year[1]))+
   para('当年与本命',year[0]+'为'+god(dm,year[0])+'。'+recall(year[0]))+
   (D?para('本段大运 · '+D.gz,gods[role(dm,D.gz[0])][1]):'')+
   '<div class="zp-actions">'+tab('major')+(r?tab('special'):'')+'</div>')+
   head('流年与原局、大运','今年的干支联系')+reaction(annualRows,annualRows.length-1)+
   head('十二节换月　/　末月到次年立春','选一个月份，读节令与转折')+months()
 }
 function monthly(){
  const e=roots(month[1])[0],focus=god(dm,e),k=gods[role(dm,e)]
  return head(y+' · '+year+'年　/　十二节换月','逐月看变化')+months()+
   '<div id="bmonth" tabindex="-1">'+yearsMenu('month',start,end,'月',term+'至'+jie[(m+1)%12]+' · '+month+'月')+'</div>'+
   head('约 '+interval(start,end),month+'月 · '+gods[role(dm,month[0])][0])+
   change(start,end,'month')+tags(anchor(month))+
   body(box('节令与本月重心',season[m])+pairReading(month,'本月天干')+
   para('回看上层的牵引',combo(year,month,['年干','月干'])+(D?combo(D.gz,month,['运干','月干']):'')),
   para('节月藏干',hiddenList(month[1]))+
   para('这个月值得观察的事',month[1]+'以'+e+wu[element(e)]+'为本气，取'+focus+'。'+(prof&&!past?k[3]:k[2]))+
   (cityNote&&!past?para('放进日常',cityNote):'')+para('节令交接',jie[(m+1)%12]+'交节后进入'+monthP(y,m+1)+'月，月干由'+god(dm,month[0])+'转为'+god(dm,monthP(y,m+1)[0])+'。')+
   '<div class="zp-actions">'+tab('year')+tab('major')+'</div>')+
   head('原局、大运、流年与流月','本月新增的联系')+reaction(monthRows,monthRows.length-1)
 }
 function special(){
  const choices=pills(years.map(yr=>jump(yr===y?t:mid(gate(yr),gate(yr+1)),'special',yr+' 年',yr===y)).join(''))
  if(!r)return choices+box('这一年未导入个人专批','可选择上方已有专批的年份，也可直接查看这一年的干支与四柱互动。')+tab('year')
  const labels=['综合','事业','工作','跳槽','财富','深造','爱情','婚姻','子女','观察与改判']
  return choices+head('本机专属　/　'+y+' · '+year+'年　'+[city,prof?'量化研究':''].filter(Boolean).join(' · '),clean(r[0]))+
   body(labels.map((name,j)=>para(name,clean(r[j+1]).replace(/\n/g,'<br>'))).join(''),
    para('本命四柱',pillars.join('　'))+
    para('当前观察日',fmt(t)+'<br>'+(D?D.gz+'大运':'交运前')+' · '+year+'年 · '+month+'月')+
    para('流年区间',interval(yr0,yr1))+change(yr0,yr1,'special')+
    '<div class="zp-actions">'+tab('major')+tab('year')+tab('month')+'</div><small>个人专批取自本机导入的内容。改变观察日可对照不同运段，全年文字保留不变。</small>')
 }
 const content={natal,gods:deities,major,year:annual,month:monthly,special}[st.tab]()
 const rule=`<details class="zp-rule"><summary>排盘口径与交界误差</summary>
 <p>出生资料按北京时间 ${fmt(z.start)} 排盘。${birth.place?'出生地记为'+clean(birth.place)+'。':''}采用东八区民用时，不作真太阳时或历史夏令时校正。日柱零点换日，夜间二十三时起子时，时干随当日。出生所在节月为 ${jie[b.m]} 至 ${jie[(b.m+1)%12]}，约 ${interval(b.start,b.end)}。</p>
 <p>立春换年，以太阳视黄经自 315° 起每 30° 的十二节换月，节令以周期级数、章动和光行差近似求解，取北京时间到分钟。远年、交节附近应核对权威历表。各段包含起始时刻，到下一段开始时切换。月度按钮只简写公历月日。</p>
 <p>依《渊海子平》常用排法，阳男阴女顺行至下一节，阴男阳女逆行至上一节。从出生月柱顺逆排，每十年一运。三日折一年，一天折四个月，两小时折十天。将折出的年月、日时依次加在出生时刻，月末不够天数取该月最后一天。每相差一分钟会令估计交运时刻变化约两小时。其他流派的换算法可能相差数日。</p>
 <p>十神以日干为我，按五行生克和阴阳同异分辨。藏干采用通行表，十二长生阳顺阴逆、土随火。地支合会列出结构，三合中有旺支才标半合。刑按常见两支也论、辰午酉亥同支自刑。不同作用可并见，不据此直接推定成化、吉凶或事件。</p></details>`
 return '<div class="zp bp">'+intro+menu+'<div id="breading" tabindex="-1">'+content+'</div><div class="zp-end">'+btn('top','↑ 回到四柱')+'<button data-do="print">打印当前解读</button></div>'+rule+'<small class="zp-help">传统文化解读，供娱乐与自我观察。请依据现实信息判断健康、职业、婚育及财务问题。</small></div>'
}
globalThis.BDesk=Object.freeze({render,act,reset,chart,gate,locate,god,links})
})()
