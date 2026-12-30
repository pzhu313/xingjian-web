(()=>{

'use strict'
const tags={houses:'十二宫',points:'十星四轴',natal:'本命相位',matrix:'相位矩阵',pattern:'格局与定位',transit:'行运',search:'行运日历',progress:'次限',year:'年限返照',life:'九项详解',private:'个人专批'}
const topics=['综合','事业','工作','跳槽','财富','深造','爱情','婚姻','子女','观察与改判']
const names='白羊 金牛 双子 巨蟹 狮子 处女 天秤 天蝎 射手 摩羯 水瓶 双鱼'.split(' ').map(s=>s+'座')
const styles=[
 ['先动手寻找突破','直接开口、争取第一轮尝试的机会','做出一个小样以后，先听一轮不同意见再继续加速'],
 ['看重质感与持久','通过可反复验证的体验建立把握','问问自己仍然喜欢这件事，还是只因已经投入太久而舍不得改'],
 ['靠比较和交谈理解世界','先听两种说法，再把差异讲给人听','给接连出现的新问题排个顺序，让其中一个问题真正得到回答'],
 ['先要有归属感','从熟悉的人、记忆与日常习惯中寻找支点','把希望别人察觉的需要明白说出一次，给对方主动回应的机会'],
 ['想留下鲜明印记','把个人风格和创造力带到众人面前','把鼓掌与真正有用的反馈分开，尤其留意一项具体的反对意见'],
 ['凭细节磨出品质','拆开步骤，逐一核对最容易被忽略的差别','提前说清怎样算已完成，让精力用在真正影响结果的几处'],
 ['在相互回应中找尺度','把各自的处境摆在一起，商量彼此都能接受的安排','别把自己的那一票留到最后，先说一个诚实的偏好'],
 ['要看清深处的动因','循着一处不易解释的异常追究到底','分清需要核实的疑点和对方有权保留的空间，别让试探代替询问'],
 ['从远方与新知拓展眼界','把一次经历放进更大的知识背景中理解','用一个足够具体的反例检验大方向，给乐观的推想补上条件'],
 ['让时间证明价值','为一个长程目标逐级取得经验与权限','除了最后的头衔，也留意每天实际做的事是否还让你想继续'],
 ['寻找与常规不同的可能','把熟悉的问题交给另一群人，用新规则试一次','说明新做法究竟替谁解决了什么，也听听仍想沿用旧办法的人的顾虑'],
 ['从感受与想象中辨认联系','先接住细微的暗示，用图像或故事把经验连起来','把美好的期待换成一个双方都能确认的具体约定，给直觉一次核实']
]
const points=[
 ['核心意志','希望凭什么得到认可','当没有人催促或奖赏时，你依然想花时间做成的事，最能说明太阳的方向。','一次署名、竞选或正式表态','先说清自己愿意承担哪项结果'],
 ['情绪需要','什么能让自己安定','熟悉感、照顾方式和生活的起伏都会影响判断。留意你忙完以后最自然地回到哪里。','日程、住处或亲近之人的需求改变','给自己留一段不用回应任何人的时间'],
 ['思考与传达','怎样交换并核实信息','提问、写作和谈判都能透露你的思路。注意一个含糊的词如何令两个人走向不同结论。','一封补充说明、文稿修改或重新商议','把最重要的条件写成一句双方都能复述的话'],
 ['吸引与价值','愿意为什么靠近或付出','审美、金钱和好感都涉及如何衡量值得。去看第一次动心以后，有什么让你愿意再来。','一次相邀、作品获肯定或条件重谈','明确说出欣赏的细节，再提一个双方都容易答应的安排'],
 ['行动边界','遇到阻力时怎样主动争取','勇气会在有时限、有人竞争时显形。先选准值得消耗精力的目标，再决定该用多大的力。','紧急任务、竞争或必须直说的分歧','先在能撤回的一步上亲手试做'],
 ['扩张与信念','哪种增长最有意义','导师、进修和跨领域尝试可能拓宽选择。一次好的经验能否推广到别处，值得多问一个为什么。','有人引荐、发出录取通知或扩大合作范围','核实多出来的机会是否配有持续支持'],
 ['责任与时间','什么承诺需要经年累月兑现','限制有时显出一件事真正的成本。职责、权限、期限若能对齐，耐心才有地方沉淀成经验。','一次复核、延期或长期职责的确认','问清尚缺的一项条件和下一次评议的时间'],
 ['革新与自主','哪里需要更大的选择自由','让熟悉的事重新有可能性，常从质疑一个被视作理所当然的规则开始。留意试验需要多少空间。','计划突然改期、工具更换或非典型邀约','先试一个小范围的新方案，保留原来的备选路径'],
 ['想象与共情','什么愿景值得信任','灵感能把尚未成形的可能带到眼前，投射也容易补上未知。听完一个动人的故事，再找一条独立依据。','理想化的邀约、创作灵感或边界暂时含糊','把设想和已获确认的事实分开写'],
 ['深层改变','哪些权力与依赖需要重谈','你越想牢牢守住的东西，越可能指出改变的关键。分清必要的影响力和对失去控制的担心。','资源重新分配、核心职责交接或旧议题重现','厘清谁能决定、谁承担代价、哪部分允许退出'],
 ['上升点 ASC','如何开始一件事','上升是东方地平线与黄道相交的位置。第一次面对陌生人时，你自然采取的态度，以及进入新环境时最先调整的地方，都适合从这里观察。','角色或自我介绍的变化','先尝试一次不同的开场方式'],
 ['天顶 MC','期待因何被社会看见','天顶对应当地上中天方向。它描写你在公共生活中想达到的位置。整宫制中，天顶所在宫与第十宫可能不同，两者可以分开参照。','公开评价或角色定位改变','向实际合作的人询问他们最信赖你的哪项能力'],
 ['下降点 DSC','与怎样的人形成互补','下降点在上升的对面。你容易先在他人身上认出的特质，也可能正是自己尚在学习的部分。平等合作与亲密关系都能照出这种倾向。','一对一邀请或合作条件改变','主动说一次期待，再听对方具体回应'],
 ['天底 IC','回到哪里才像回家','天底在天顶的对面，联系私人生活、成长记忆和内心的归宿。它可以帮助你解释为什么同样的工作条件下，有的环境特别让你安定。','家中安排或独处需要改变','为真正能恢复精力的一件小事留出固定位置']
]
const houses=[
 ['自我与开端','第一印象、身体感受和选择新身份的勇气','遇到机会时，你先争取、先确认条件，还是先观察周围的人？第一反应常比事后的解释更能说明你怎样进入一个新阶段。','留意自我介绍和别人转述的你是否渐渐一致。','明确你愿意长期被认可的研究专长，为它挑一项别人可以复现的代表作。'],
 ['收入与价值','个人掌握的资源、报酬和自我估值','把真正可以自由调度的东西列出来，除了收入，还有时间、熟练的手艺和可靠的工具。你愿意拿哪一种换取另一种，能透露你最想保住什么。','重新讨论报酬、工具采购或长期支出的机会更值得留心。','谈论研究资源时分开看算力、数据授权和独立时间，辨认眼下最难补足的条件。'],
 ['学习与沟通','日常往来、短途移动和表达习惯','一个想法从脑中冒出来，到能让别人准确复述，中间总有几步。观察你怎样跟同辈交换消息，哪一类误会总要解释两次。','一封邮件、一段短文或同事的随口提问可能改变接下来的安排。','把字段来源、单位与可用时点写清，交给另一位同事只看文档重做一次。'],
 ['家宅与根基','居所、家庭记忆和私下需要的安稳','你在外面愿意承担多大的挑战，有时取决于回家后能不能真正卸下角色。想一想自己最喜欢的居住细节，哪些来自旧经验，哪些值得重新选择。','住处、家庭分工和在家时间可能需要重新协调。','检查通勤与居家研究环境，判断哪种安排真能留出一段连续、不被打断的思考时间。'],
 ['创作与恋爱','个人作品、初萌好感和对养育的想象','一件没有人布置的创作，和一场想主动再约的见面，都需要你承认自己喜欢什么。有些人也会借此思考自己愿意怎样照顾、启发下一代。','兴趣场合的第二次相遇或作品得到具体反馈，可能比泛泛的好评更重要。','挑一个尚未经人要求的假设试做小样，事先写清什么结果会让你放弃这个点子。'],
 ['日常与协作','工作习惯、分工、服务和休息节奏','一周里最累的时刻，可能来自频繁切换和不断替别人补位。弄清谁在做最后的检查、谁承担临时任务，有助于看懂一份工作的真实代价。','同类返工、临时交接和时间表的挪动是最先值得记录的变化。','把每天重复的数据检查变成自动测试，留出一个可供接手人复查的错误样例。'],
 ['伴侣与契约','一对一的承诺、协商和公开合作','单身时不妨看你怎样选择值得继续认识的人。在意见不同或时间冲突的时刻，谁愿意提出新办法、谁有权说不，比一次谈得愉快更能说明长期适配。','一场单独约谈、合作邀约或对相处方式的明确讨论可能成为转折。','与协作者提前约定选题权、署名、代码归属与复核分工，尤其谈清负结果怎么处理。'],
 ['共享与信任','共同资源、隐私和变化中的依赖','当两个人需要共同照看一件重要的事，信任会落实成权限、知情与退出方式。面对无法独自决定的局面，辨认哪一项安排必须重新说清。','一项资源的使用条件、共同责任或历史遗留问题可能再次提上日程。','参与共享数据或模型交接时，核清权限、版本和失效条件，留意多人依赖同一假设的情况。'],
 ['远行与深造','高等教育、远方经验和价值信念','你愿意为哪种问题离开熟悉的圈子？看一场讲座或远行之后，什么观点还能改变你日常做事的方式，往往能看出真正值得深造的方向。','导师回信、申请进展或跨地域交流可能带来一条新的选择。','选择进修时，把课程内容和手头一道尚未解决的研究难题放在一起，确认训练能补上哪一步。'],
 ['事业与声誉','职业位置、社会责任和公开评价','工作日里最花时间的任务，未必是别人最信赖你去做的事。试着分开看职位名称、实际权限和同行提起你时首先想到的能力。','评审、岗位调整或被邀请主讲一个议题，可能让隐性的职责正式化。','把完整研究链条讲给评审听，从经济假设、样本设计到失败边界，说明哪一处决策由你独立承担。'],
 ['群体与愿景','朋友圈、组织、长期愿望和集体协作','有些机会只会在一群人持续讨论同一个问题时出现。看看你愿意加入怎样的组织，又希望自己的贡献怎样改变群体能做的事。','老同事的引荐、共同项目或群体目标的变动值得追踪。','找方法取向不同的同行做一次相互复核，尤其请对方指出样本挑选中最容易忽略的假设。'],
 ['独处与收尾','幕后工作、隐而未明的消耗和告别','一件外界以为早已结束的事，可能仍占用你不少注意力。给它一个明确的交接动作，再看空出来的时间里，自己想恢复怎样的生活。','隐形负担的解除、暂停一项承诺或一段主动独处，可能比新增任务更关键。','整理没有发表的实验与负结果，给它们补上停止原因，减少同一条弯路被反复重走。']
]
const aspects={
 合相:['两股力量集中在同一处','一种需要带动另一种，也容易分不清谁在作主。试着分别写下两项期待，看看少了其中一项会怎样。'],
 六合:['需要主动搭起联系','有一条可利用的路径，往往要有人先开口或先试做才会显现。发出一次能获得明确回应的邀请。'],
 刑相:['两件事争用同一份精力','原先的办法未必能同时照顾两头。明确眼前最重要的一项，给被推迟的那一项约好回看的时间。'],
 拱相:['已有的长处可以互相接应','顺手的地方反而容易被低估。把一次自然完成的过程讲给别人听，找出其中真正可以反复使用的能力。'],
 对冲:['两端都要求被看见','分歧可能借另一个人显现，也可能随场合来回摆动。把彼此的位置换一次，找出双方都能长期接受的分工。']
}


const esc=s=>String(s??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]))
const day=86400000,ymd=x=>new Date(x).toISOString().slice(0,10)
const valid=x=>/^\d{4}-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x))&&ymd(x)===x
const where=n=>`第${n}宫`,sign=p=>names[p.sign],digits=n=>String(n).padStart(2,'0')
function pos(p){
 const min=Math.floor((p.lon%30)*60+1e-7)
 return `${sign(p)} ${Math.floor(min/60)}°${digits(min%60)}′${p.retro?' 逆行':''}`
}
const btn=(key,txt,pressed,disabled=false)=>`<button type="button" data-w="${esc(key)}" ${pressed==null?'':`aria-pressed="${pressed}"`}${disabled?' disabled':''}>${txt}</button>`
const tag=(name,title)=>`<div class="zp-head"><small>${name}</small><h3>${title}</h3></div>`
const para=(title,body)=>`<div class="zp-para"><h4>${title}</h4><p>${body}</p></div>`
const body=(text,side)=>`<div class="zp-body"><div>${text}</div><aside>${side}</aside></div>`
const box=(title,text)=>`<div class="zp-inset"><h4>${title}</h4><p>${text}</p></div>`
const pills=html=>`<div class="zp-pills">${html}</div>`
const state=()=>({deep:WDeep.init(),tab:'houses',h:1,p:0,d:'',yy:'',topic:0,filter:''})
let s=state()
function act(raw){
 const dest=WDeep.act(s,String(raw))
 if(dest)return dest
 const [key,val]=String(raw).split(':'),n=Number(val)
 if(key==='tab'&&Object.hasOwn(tags,val)){s.tab=val;s.filter=''}
 if(key==='house'&&houses[n-1]){s.tab='houses';s.h=n}
 if(key==='point'&&points[n]){s.tab='points';s.p=n}
 if(key==='filter')s.filter=val||''
 if(key==='yy'&&/^\d{4}$/.test(val))s.yy=val
 if(key==='topic'&&n>=0&&n<9)s.topic=n
 if(key==='top')return 'wtop'
 if(key==='date'||key==='step'||key==='today'){
  let next=key==='today'?s.today:key==='step'&&[-30,-1,1,30].includes(n)?ymd(Date.parse(s.view)+day*n):val
  if(valid(next)&&next>=(s.min||'1901-01-01')&&next<='2099-12-31'){s.d=key==='today'?'':next;s.warn=''}
  else s.warn='请在出生日期至 2099 年底之间选择一个有效日期。'
 }
 return 'wread'
}
function render(birth,today){
 const min=birth.date,view=s.d&&s.d>=min?s.d:today>=min?today:min
 if(s.d&&s.d<min)s.d=''
 s.min=min;s.view=view;s.today=today
 const chartKey=[birth.date,birth.time,birth.lon,birth.lat,view,...Object.values(s.deep.limits)].join('|')
 if(chartKey!==s.key){s.chart=WTime.chart(birth,view,s.deep.limits);s.key=chartKey}
 const {natal,transit,progress,solar,profHouse,year,solarDate}=s.chart
 const ps=natal.planets,hh=natal.houses,index=n=>ps.findIndex(p=>p.name===n),pt=n=>ps[index(n)],pi=n=>points[index(n)]
 const years=Object.keys(birth.western||{}).filter(y=>/^\d{4}$/.test(y)&&Array.isArray(birth.western[y])&&birth.western[y].length===11).sort()
 const q=birth.role==='quant'
 if(!years.length&&s.tab==='private')s.tab='houses'
 const tabs=Object.entries(tags).filter(([key])=>key!=='private'||years.length)
 const hLink=n=>btn('house:'+n,where(n)+' · '+houses[n-1][0]+' ›')
 const pLink=p=>btn('point:'+index(p.name),p.name+' · '+pos(p)+' ›')
 const sidePoint=p=>`<h4>${p.name}所在的位置</h4><p>${pos(p)}<br>${where(p.house)} · ${houses[p.house-1][0]}</p>${hLink(p.house)}`
 const sideLord=h=>{const lord=pt(h.lord);return `<h4>宫主星 · ${lord.name}</h4><p>${pos(lord)}<br>本命落在${where(lord.house)}</p>${pLink(lord)}`}
 const control=`<div class="zp-control"><div>${btn('step:-30','−30 日',null,ymd(Date.parse(view)-30*day)<min)}${btn('step:-1','前一天',null,view<=min)}<input id="wpick" aria-label="选择推运日期" type="date" value="${esc(view)}" min="${esc(min)}" max="2099-12-31">${btn('step:1','后一天',null,view>='2099-12-31')}${btn('step:30','+30 日',null,ymd(Date.parse(view)+30*day)>'2099-12-31')}</div><div>${btn('today','回到今天')}<small>北京时间 · 正午</small></div></div>${s.warn?`<p role="alert">${s.warn}</p>`:''}`
 const desc=(p,k)=>`${p.name}把「${points[k][1]}」带到${where(p.house)}，特别关乎${houses[p.house-1][1]}。在${sign(p)}，你倾向于${styles[p.sign][1]}。`
 const ruler=h=>{const l=pt(h.lord),i=l.house-1;return `${sign(h)}由${l.name}守护，${l.name}${h.num===l.house?'落回本宫，主题较集中':'落在'+where(l.house)+'，把这里的选择引向「'+houses[i][0]+'」'}。${l.retro?'本命呈逆行，值得留意反复修订和私下消化的过程。':''}先看「${pi(l.name)[1]}」这个问题。${houses[i][3]}`}
 const object=mode=>({transit,progress,year:solar,natal})[mode]


 function hit(a,mode){
  const p=object(mode).planets[index(a.a)],r=pt(a.b),x=pi(a.a),y=pi(a.b),tone=aspects[a.type]
  const exact=`${a.angle}° · 误差 ${a.orb.toFixed(2)}°`+(a.state&&['progress','transit'].includes(mode)?` · ${a.state}`:'')
  const text=a.a===a.b?`${a.a}再度触及本命的同一颗星，适合重看「${x[1]}」。`:`${x[0]}与${y[0]}同时受到关注。`
  const scene=mode==='natal'?`${where(p.house)}的「${houses[p.house-1][0]}」${p.house===r.house?'也是这组相位共同的舞台。':'与'+where(r.house)+'的「'+houses[r.house-1][0]+'」互有关联。'}试着对照「${x[1]}」和「${y[1]}」两个问题。`:
  `${mode==='progress'?'内在关注可能开始转向':'先观察'}${where(p.house)}的${houses[p.house-1][0]}。${x[3]}，可能牵动你对${where(r.house)}「${houses[r.house-1][0]}」的判断。${x[4]}。`
  return `<article><small>${mode==='natal'?'本命':mode==='year'?'返照':tags[mode]} · ${exact}</small><h4>${a.a} ${a.type} ${mode==='natal'?'':'本命'}${a.b}　<span>${tone[0]}</span></h4><p>${text}${scene}${tone[1]}</p><div class="zp-actions">${btn('point:'+index(a.a),a.a+'本命 ›')}${btn('house:'+r.house,where(r.house)+' ›')}${mode==='transit'?btn('wd-scan:'+index(a.a)+':'+index(a.b)+':'+a.angle,'查时间窗口 ›'):''}</div></article>`
 }
 function hits(list,mode){return `<div class="wp-hits">${list.length?list.map(a=>hit(a,mode)).join(''):'<p>当前范围没有符合条件的主要相位。仍可参考落宫和宫主星，未成相不代表这一领域不会有变化。</p>'}</div>`}
 const aspectsFor=n=>natal.aspects.filter(a=>n.includes(a.a)||n.includes(a.b))
 function active(h){
  const focus=[...h.occupants,h.lord],a=transit.aspects.find(a=>focus.includes(a.b))
  const moving=transit.planets.filter(p=>p.house===h.num)
  return `<h4>${view} · 动态对照</h4><p>${moving.length?'正经过本宫的有'+moving.map(p=>p.name).join('、'):'此刻暂无行星经过本宫'}。${a?`行运${a.a}${a.type}本命${a.b}，相差 ${a.orb.toFixed(2)}°，${a.state||'以所选日期为准'}。${pi(a.a)[4]}。`:'此时本宫成员与宫主星没有进入所设容许度的主要行运相位。'}</p>`+btn('tab:transit','看行运 ›')
 }
 function housePage(){
  const h=hh[s.h-1],d=houses[h.num-1],opp=hh[(h.num+5)%12],l=pt(h.lord),occ=h.occupants.map(pt),main=occ.filter(p=>index(p.name)<10)
  const list=hh.map(k=>btn('house:'+k.num,`<b>${digits(k.num)}　${houses[k.num-1][0]}</b><small>${sign(k)} · ${k.occupants.join('、')||'空宫'}</small>`,k.num===s.h)).join('')
  return `<div class="wp-map">${list}</div>`+body(tag(`${where(s.h)} · ${sign(h)}　／　${h.lord}守护`,d[0])+para(d[1],d[2])+para(`${sign(h)}的习惯`,`${styles[h.sign][0]}，遇到这类选择时，你可能会${styles[h.sign][1]}。${styles[h.sign][2]}。`)+para(`宫主星${h.lord} → ${where(l.house)}`,ruler(h))+
  (main.length?'':box('空宫怎样读','本宫没有十颗行星驻守。仍然可以看宫头星座和宫主星，四轴若落在这里则另列说明。'))+occ.map(p=>para(`${p.name} · ${pos(p)}`,desc(p,index(p.name))+pi(p.name)[2])).join('')+
  (q?box('量化研究里的具体落点',d[4]):'')+para('对宫的另一端',`「${d[0]}」和${where(opp.num)}的「${houses[opp.num-1][0]}」构成一条轴线。${houses[opp.num-1][2]}`),
  sideLord(h)+`<h4>联读对宫</h4>${hLink(opp.num)}${active(h)}<h4>本宫定位</h4><p>整宫制 · ${sign(h)} 0° 起。宫内列出十星与四轴。空宫也有完整的守护链。</p>`)
  +tag('NATAL ASPECTS','宫主星与宫内星体的本命相位')+hits(aspectsFor([...h.occupants,h.lord]),'natal')
 }
 function pointPage(){
  const p=ps[s.p],d=points[s.p],sty=styles[p.sign],h=hh[p.house-1],ruled=hh.filter(t=>t.lord===p.name)
  return pills(ps.map((v,i)=>btn('point:'+i,v.name,i===s.p)).join(''))+body(tag(`${pos(p)} · ${where(p.house)}`,p.name+' · '+d[0])+para(d[1],d[2])+para(`${sign(p)} · ${sty[0]}`,desc(p,s.p)+sty[2]+'。')+
  para(`${where(p.house)}的生活场景`,houses[p.house-1][2])+(p.retro?box('逆行 · 向内校对','这是出生时按地心视运动判断的逆行。占星里常借它提示先独自消化、再向外表达的倾向。'+d[4]+'。'):'')+
  (s.p>=7&&s.p<10?para('世代与个人','这颗外行星在一个星座停留很久，同龄人可能共享类似倾向。请把更多权重交给落宫及它与日月、四轴之间的紧密相位。'):'')+
  (q?box('工作场景',houses[p.house-1][4]):''),
  sidePoint(p)+(ruled.length?`<h4>传统守护宫位</h4>${ruled.map(x=>hLink(x.num)).join('<br>')}`:'')+active(h))+tag('ASPECTS',p.name+'的本命相位')+hits(aspectsFor([p.name]),'natal')
 }


 function layerPage(mode){
  const v=object(mode),solarMode=mode==='year',nat=mode==='natal'
  const label=nat?'本命星体之间':solarMode?'太阳返照对本命':tags[mode]+'对本命'
  const list=v.aspects.filter(a=>!s.filter||a.a===s.filter||(nat&&a.b===s.filter))
  const m=mode==='progress'?v.planets[1]:mode==='year'?v.planets[index(hh[profHouse-1].lord)]:v.planets[0]
  const intro=nat?'按偏离精确角度的大小排序。选择行星或四轴查看相关相位。两条轴线各自的两端互为对点，看到一组对应的合相和对冲时，只作一次观察。':mode==='progress'?`次限法把出生后一天的天象对应人生一年，侧重内在节奏。次限月亮在${sign(m)}的${where(m.house)}，关注点可能正落在${houses[m.house-1][0]}。`:
  solarMode?`本轮起于 ${solarDate}。取本命整宫作底图，观察太阳回到本命黄经那一刻的星体。太阳与本命太阳的合相由算法决定，不单独当成预测。`:
  `行运太阳走过${sign(m)}的${where(m.house)}，把${houses[m.house-1][0]}带到眼前。月亮变化快，只代表正午附近的切面。需要判断长期动向时，优先对照木星、土星及三颗外行星与本命日月、四轴的联系。`
  const yH=hh[profHouse-1],yd=houses[profHouse-1],yr=pt(yH.lord)
  const annual=solarMode?body(tag('ANNUAL PROFECTION · '+year,`年限法激活${where(profHouse)} · ${yd[0]}`)+para(`年度主星 · ${yr.name}`,ruler(yH))+para('这一年怎样辨认变化',`${yd[3]}返照时的${m.name}在${sign(m)}、${where(m.house)}，还可结合「${houses[m.house-1][0]}」观察。${pi(m.name)[4]}。`)+(q?box('量化研究',yd[4]):''),sideLord(yH)+`<h4>本轮太阳回归</h4><p>约 ${WDeep.clock(solar.at)}（北京时间）。出生首轮为第一宫，此后每轮推一宫，十二宫循环。本页在回归日统一切换。</p>`+hLink(profHouse)):''
  return (nat?'':control)+(mode==='transit'&&s.deep.back?'<div class="zp-actions">'+btn('wd-back','‹ 回到上次日历查询')+'</div>':'')+annual+tag(`${label} · ${v.limit}° 以内`,nat?'十星与四轴的联系':mode==='progress'?'次限推运 · 内在节奏':solarMode?'太阳返照 · 年度叠盘':'行运 · 所选日正午')+`<p>${intro}</p>`+
  `<div class="wp-map wp-pos">${v.planets.map((p,i)=>btn('filter:'+p.name,`<b>${p.name} · ${where(p.house)}</b><small>${pos(p)}</small>`,s.filter===p.name)).join('')}</div>`+
  pills(btn('filter:','全部相位 · '+v.aspects.length,!s.filter)+(s.filter?btn('point:'+index(s.filter),'查看'+esc(s.filter)+'本命 ›'):'')+(s.filter?`<span>${esc(s.filter)}相关 · ${list.length} 组</span>`:''))+
  (mode==='transit'||mode==='progress'?`<p class="zp-help">入相表示正在接近精确角度，出相表示正在离开。近精确表示与理论角度相差不到 0.02°。星历为近似值，尤其是逆行转向附近，请对照相邻日期。</p>`:'')+hits(list,mode)
 }
 function privatePage(){
  const sel=years.includes(s.yy)?s.yy:years.includes(view.slice(0,4))?view.slice(0,4):years[0]
  const pp=birth.western[sel]
  return pills(years.map(y=>btn('yy:'+y,y+' 年',y===sel)).join(''))+tag('个人专批 · 公历 '+sel+' 年',esc(pp[0]))+`<div class="wp-private">${topics.map((t,i)=>para(digits(i+1)+'　'+t,esc(pp[i+1]))).join('')}</div>`
 }
 function lifePage(){
  const [n,o,ref,read,against]=[
   [profHouse,1,0,'我更看重年度主星牵动的变化。它能否改变你日复一日的安排，是比偶然心情更强的证据。','如果变化只停在一次谈话里，没有后续行动，就先把它当作短时波动。'],
   [10,11,11,'优先观察谁开始点名请你负责。若同时让你选择方向和调用资源，才更像职责真正上移。','只有临时救场、没有持续授权时，先按任务增多看。'],
   [6,3,2,'最先变化的可能是任务流转方式，尤其是多次交接的工作。少掉一轮返工比收到口头赞赏更值得记录。','若任务仍总在同一处积压，说明日常瓶颈尚未松动。'],
   [10,6,6,'岗位变化先看外部评估和实际职责需要。出现具体团队、负责人和下一轮时间，才把它当作跳槽窗口。','没有明确录用条件时，把接触当成探索，保留调整空间。'],
   [2,8,3,'重点在可支配条件与共同责任怎样变化。优先看落到纸面的报酬、支出或资源安排。','只有标价、没有实际可用条件的变化，不据此推断收益。'],
   [9,3,5,'更值得跟进的是带具体问题去见老师，或收到一份说明训练方法的回信。一门课能否接上长期问题比名气重要。','若对方无法提供反馈方式与时间安排，先把它当成兴趣接触。'],
   [5,7,3,'单身阶段更看好与兴趣相关的反复接触。若彼此轮流发起见面，第一次心动就多了一层现实依据。','只有单向追问或偶尔热络时，不能据此判断关系已推进。'],
   [7,4,12,'长期关系先看彼此能否一起安排普通日子。相处中的分歧得到修复，比早早许下远期承诺更有分量。','未形成稳定双向关系时，只讨论适配条件，不推定婚期。'],
   [5,4,1,'眼下更适合观察对养育的意愿与现实支持。与晚辈相处或带新人时，留意自己愿意长期承担的部分。','照顾能力和生育选择分开看，此处不判断婚育结果。']
  ][s.topic]
  const h=hh[n-1],d=houses[n-1],oH=hh[o-1]
  const focus=new Set([h.lord,oH.lord,...h.occupants,ps[ref].name])
  const near=transit.aspects.filter(a=>focus.has(a.b)),deep=progress.aspects.filter(a=>focus.has(a.b))
  const t=near.find(a=>index(a.a)>=5)||near[0],p=deep[0]
  const line=(a,k)=>a?`${k}${a.a}${a.type}本命${a.b}，相差 ${a.orb.toFixed(2)}°。${aspects[a.type][0]}。${pi(a.a)[3]}，可能把问题带到台前。${pi(a.a)[4]}。`:`这组参考点没有进入${k}的主要相位范围，暂以本命条件为主。`
  return control+pills(topics.slice(0,9).map((x,i)=>btn('topic:'+i,x,i===s.topic)).join(''))+
   body(tag(view+' · '+where(n)+'与'+where(o),topics[s.topic]+' · '+d[0])+para('判断与依据',read+ruler(h))+
   para('行运 · 外在事件',line(t,'行运'))+para('次限 · 内在节奏',line(p,'次限'))+
   (q&&s.topic<=5?box('量化研究员 · 职业观察',d[4]+(o!==n?houses[o-1][4]:'')):'')+para('何时修正判断',against),
   sideLord(h)+`<h4>交叉参照</h4>${hLink(o)}<br>${pLink(ps[ref])}<h4>年度背景</h4><p>${solarDate} 起，${where(profHouse)}被激活。${houses[profHouse-1][3]}</p>${btn('tab:year','年度叠盘 ›')}`)
 }


 const deep=WDeep.render({s,view,ps,hh,object,pos,points,houses,btn,tag,para,pills,control,hit,tone:aspects})
 const key=pt(hh[0].lord),summary=`<div class="caps">NATAL CHART　／　热带黄道 · 整宫制</div>
 <h3>${sign(ps[10])}上升 · ${key.name}守护</h3>
 <p>太阳在${sign(ps[0])}，${styles[ps[0].sign][0]}。月亮在${sign(ps[1])}，更习惯${styles[ps[1].sign][1]}。上升的守护星${key.name}落在${where(key.house)}，读盘可先从「${houses[key.house-1][0]}」看起。</p>
 <div class="zp-rows">${[10,0,1,11].map(i=>btn('point:'+i,`<span><b>${ps[i].name}</b> ${where(ps[i].house)}</span><span>${pos(ps[i])}</span><i>›</i>`)).join('')}</div>
 <div class="zp-actions">${btn('house:'+key.house,'命主星落宫 ›')}${btn('tab:life','九项详解 ›')}${years.length?btn('tab:private','个人专批 ›'):btn('tab:year','年限与返照 ›')}</div>`
 const top=`<div class="zp-top"><div>${deep.wheel()}</div><div class="zp-side">${deep.watch()||summary}</div></div>`
 const select=({houses:housePage,points:pointPage,life:lifePage,private:privatePage,matrix:deep.matrix,pattern:deep.pattern,search:deep.search})[s.tab]
 const main=select?select():layerPage(s.tab)
 return `<div class="wp zp" id="wtop" tabindex="-1">${top}<div class="zp-tabs">${tabs.map(([key,label])=>btn('tab:'+key,label,key===s.tab)).join('')}</div>
 <section id="wread" tabindex="-1">${main}</section>
 <details class="zp-rule"><summary>如何看本命与推运</summary><p>采用热带黄道、整宫制和传统守护星。上升所在星座为第一宫。十星参与相位，四轴只与星体成相。主要相位默认容许度为本命 5°、行运 3°、次限和太阳返照各 2°。在相位矩阵中单独调整各层容许度，轮盘与相关解读会同步变化。三盘合参保留默认设置。次限采用一天对应一年。年度按太阳回到本命黄经的日期切换，以本命宫位叠读，不重定位。日期与星位为近似值。</p><p>九项详解以对应宫主星、本宫星体和主题参考点为线索，行运优先显示较慢行星，次限取最接近精确的相位。推断用于文化体验与自我观察，不作为婚育、医疗、投资或职业决定的依据。</p></details>
 <div class="zp-end">${btn('top','↑ 回到星盘')}${btn('tab:houses','十二宫')}${btn('tab:transit','查看行运')}</div></div>`

}
globalThis.WDesk={render,act,date(){return s.d||s.today||s.view||''},reset(){s=state()}}
})()
