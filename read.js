// A local reading. Every selection follows a calendar or chart signal.
// Narrative associations and sample weights are editorial, not probabilities.
(() => {
'use strict';
const bodies = ['sun','moon','mercury','venus','mars','jupiter','saturn','asc'];
const names = ['太阳','月亮','水星','金星','火星','木星','土星','上升点'];
const angles = [0,60,90,120,180], aspects = ['合相','六合','刑相','三合','对冲'];
const scopes = ['day','month','quarter','year','week'];
const when = ['今天','这个月','这一季','这一年','本周'];
const transitWeights = [
  [.40,1,.42,.39,.21,.10,.09],
  [1,.15,.9,.94,.57,.34,.24],
  [.4,.1,.24,.35,1,.72,.52],
  [.14,.05,.13,.16,.36,1,1],
  [.65,.6,1,.76,.85,.24,.21]
];
const dayMs = 86400000;
const iso = ms => new Date(ms).toISOString().slice(0,10);
const short = date => Number(date.slice(5,7))+'月'+Number(date.slice(8))+'日';
const mod = (n,m) => ((n%m)+m)%m;

// Tropical transits to the natal chart. Select a close major angle within
// each sampled window, preferring faster bodies on the short time scales.
function contacts(points,natal,k) {
  const out = [];
  for(const p of points) {
    for(let i=0; i<7; i++) for(let j=0; j<8; j++) {
      const dist = Math.abs(mod(p.sky[bodies[i]] - natal[bodies[j]] + 180,360)-180);
      const a = angles.reduce((best,v,z)=>Math.abs(v-dist)<Math.abs(angles[best]-dist)?z:best,0);
      const orb = Math.abs(dist-angles[a]);
      const score = transitWeights[k][i] / (0.66+orb);
      out.push({...p,i,j,a,orb,score,hard:a===2||a===4});
    }
  }
  return out.sort((x,y)=>y.score-x.score);
}
// Ten stems in generation order. The relative element and yin/yang match
// determine the relationship to the natal day stem.
const stems = '甲乙丙丁戊己庚辛壬癸';
const elements = '木火土金水';
const stemTopics = [
  ['比肩','把事情做成自己的样子，比追上别人的速度更重要。','独自定下标准','反复比较进度','如果没有人看见，我还会坚持做什么？','给自己留一票','先写下自己的选择，听过旁人的意见后再看，有哪些地方真的值得改。'],
  ['劫财','与人合力时，要把彼此能分担的事说得再具体一些。','商量如何分工','替所有人做主','我希望别人替我分担什么？我说清楚了吗？','找到可以接手的人','列一张简短的分工单，把最容易被遗漏的那项也交到具体的人手里。'],
  ['食神','把熟悉的手艺用在一件小事上，过程本身就值得享受。','做一件小作品','一味追求效率','哪件事即使做得慢，我也很享受？','做点看得见的东西','把学到的一招用在日常里，做一顿饭、写一段话，或者画一幅小画。'],
  ['伤官','若某个惯例已经让你感到不便，可以提出一个替代办法。','改进旧办法','只挑问题','我反复抱怨的事情，有没有成本更低的做法？','试试另一条路','挑出最费力的一步，删掉它试做一遍，看看结果到底差在哪里。'],
  ['偏财','遇到新邀约，别忘了先估量自己还能拿出多少时间。','盘点空闲时间','临时许诺','这一次的机会，需要我放弃什么？','数一数手里的余量','把已经答应的事排进日历，再看剩下的时间够不够接受一份新邀请。'],
  ['正财','那些细小却固定的投入，值得你停下来算一笔总账。','核对固定开销','忽略隐性成本','什么东西花了我很多时间，却很少真正用到？','把零碎投入加起来','翻一翻记录，把经常发生却难以察觉的小额花费合在一起看。'],
  ['七杀','紧迫感最容易在此时放大，先分清哪件事真有期限。','核实紧急程度','带着压力答应','哪件事有明确的截止时间，哪件只是我心里着急？','让轻重有次序','问清楚最迟什么时候需要答复，给难度最高的事单独留出一段时间。'],
  ['正官','约定越清楚，你就越容易判断什么时候可以安心停手。','说明完成标准','擅自增加要求','做到什么程度，我就能安心交出去？','把约定落在纸上','把负责的人、交付内容和日期写在同一处，请相关的人一起看一眼。'],
  ['偏印','不妨从不熟悉的领域借一个思路，重新看看手头的难题。','跨领域找灵感','囤积资料','从前哪次意外的经验，能帮我看清现在的事？','换个角度观察','请一个外行看看你的难题，听一听对方最先注意到的是哪一处。'],
  ['正印','回到有出处的资料，或者向一位信任的人请教，会更踏实。','请教有经验的人','独自反复猜测','我可以带着哪个具体问题去请教谁？','找到可信的线索','先写出你不明白的地方，再带着问题找原文，或者向熟悉它的人请教。']
];
function stemInfo(natal,p,k) {
  const ref = [2,1,1,0,2][k], own = natal.pillars[2][0], period = p.sky.pillars[ref];
  const n = stems.indexOf(own), f = stems.indexOf(period[0]);
  const code = mod((f>>1)-(n>>1),5)*2 + ((n^f)&1);
  return {own:own+elements[n>>1],period:period+'年月日'[ref],topic:stemTopics[code],code};
}
// Count the birth nakshatra itself as one, then repeat the nine tara positions.
const tara = [
  ['Janma','自省','回到自己的感受','写下最打动你的一个片刻，看看那一刻你真正希望被谁理解。'],
  ['Sampat','积累','看看手里有什么','记下一种已经拥有却常被忽略的资源，给它找一个新的用处。'],
  ['Vipat','查漏','检查一个小疏漏','重看一遍容易弄错的名字、日期或地点。若有疑问，直接向当事人确认。'],
  ['Kshema','安顿','让日常舒服一些','顺手整理一处常用的角落，把最常找的东西放回伸手可及的位置。'],
  ['Pratyak','阻力','说出卡住的地方','把迟迟没有进展的原因写成一句话，试着把其中一项困难变成请求。'],
  ['Sadhana','实践','让想法经过一次检验','挑一件准备已久的事实际做一遍，只记录哪里和预想不一样。'],
  ['Naidhana','取舍','放下一项负担','回看一件拖了很久的事，判断它是否仍值得做，必要时把它从清单移走。'],
  ['Mitra','同行','给熟人捎个信','想起一位曾经帮过你的人，告诉对方当时的一句话后来起了什么作用。'],
  ['Parama Mitra','信任','和知己聊一聊','找一个可以安心说真话的人，分享近来的一个好消息或一件烦心事。']
];
function taraInfo(natal,p) {
  const mansion = sky => Math.floor(mod(sky.vedicMoon,360)*27/360);
  const gap = mod(mansion(p.sky)-mansion(natal),27);
  return {count:gap+1,topic:tara[gap%9]};
}

// Each body has an expansive and a more reflective reading. The latter
// is used for squares and oppositions, never as a prediction of harm.
const themes = [
 [['让心意见光','适合让人看见你的主张。把最盼望实现的一件事摆到前面，直接说出你愿意承担的部分。'],['守住自己的方向','容易在别人的期待和自己的打算之间来回摇摆。先想清楚即便无人赞成，你也愿意坚持什么。']],
 [['心有安处','适合靠近让你安心的人和事。一次不赶时间的交谈，或许比把日程填满更能让你恢复兴致。'],['给情绪留白','感受可能比平时更鲜明。遇到一句让你介意的话，可以等最初的情绪过去，再问问对方的原意。']],
 [['把话说到心里','适合谈一件搁置已久的事。带着一个明确的问题开口，留意对方回答里那些与你预想不同的地方。'],['听清弦外之音','要留意话里的省略之处。碰到含糊的答复，先用自己的话复述一遍，给彼此一个修正的机会。']],
 [['向喜欢的事靠近','适合为真正喜欢的事腾出位置。一次具体的邀请，一件为自己挑选的小事，都能帮你看清心意。'],['喜欢也有分寸','可能很想把每个人都照顾好。答应一件事之前，先问问自己，愿意付出的分量究竟有多少。']],
 [['趁风起步','适合把想法变成一次小尝试。选一个结果容易观察、即便做错也方便重来的起点，给自己一点推动力。'],['缓一步再出发','越是想立刻分出结果，越要留意行动的顺序。把最难撤回的决定往后放，先试一条容易调整的路。']],
 [['远处有新意','适合走出熟悉的圈子。找一个和自己经历不同的人聊聊，看看眼前的选择还有没有别的可能。'],['愿望也要落地','想做的事情容易比可支配的时间更多。挑一个最想看到的结果，从日历里给它找出真正可用的空档。']],
 [['慢慢筑起根基','适合把耐心花在值得重复的事上。给一项长期打算定个简单的起点，忙的时候也能从那里接着做。'],['卸下多余的重量','责任感容易让你把别人的难处也算在自己头上。重新看一遍手里的约定，分清哪些事可以商量。']]
];
const focus = ['尤其值得关注的是，你如何为自己的选择发声。','先照看那份不容易说出口的感受。','把注意力放在一场重要的对话上。','关系里的舒适与公平，值得仔细感受。','行动的力度由你自己来定。','你对未来的期待里，藏着取舍的线索。','长期能否坚持，是衡量选择的一把尺子。','也留意一下，你给新朋友留下了怎样的印象。'];
// Fast daily aspects are read through the natal point they touch.
// Keep a distinct voice for each of the five angular relationships.
const dailyHeadings=[
 ['认出自己的心意','说出想去的方向','守住原来的愿望','让心意见光','在人声里听见自己'],
 ['听见心里的潮汐','给熟悉的人留灯','给情绪留白','心有安处','与不安坐一会儿'],
 ['把念头写下来','好话留给眼前人','别急着下结论','让话题自然展开','听一听另一边'],
 ['靠近喜欢的事','分享一点美好','照看自己的感受','让善意有回音','喜欢也有分寸'],
 ['从一小步开始','邀人结伴出发','缓一步再动身','趁风起步','把力气用对地方'],
 ['去看看远处','向好奇心借路','愿望也要落地','让眼界再远一点','先选一条路'],
 ['稳住脚下的步子','让坚持变得轻松','松开一点束缚','慢慢筑起根基','分清谁的责任'],
 ['留意初见的瞬间','向陌生人问好','不必事事周全','自在地走近彼此','相逢也有距离']
];
const dailyMood=[
 ['先问问自己最想完成什么。','找一位了解你的人聊聊计划。','遇到催促，先确认自己的意愿。','可以主动把做好的事展示给人看。','在乎评价时，别忘了自己的初衷。'],
 ['留意自己醒来时的第一份感受。','熟悉的人能带来一份安定。','若有一句话让你介意，给自己一点时间。','适合把时间留给让你安心的人。','被别人的情绪牵动时，先想想自己的需要。'],
 ['脑中的想法值得好好理一遍。','一个具体的问题能让交谈轻松起来。','信息多的时候，先分清谁说了什么。','适合把搁置的想法拿出来聊聊。','听到相反的意见，先问问理由。'],
 ['想想你真正喜欢怎样度过闲暇。','不妨约一个惦念的人见面。','答应别人之前，先看看是否勉强。','适合把喜欢的东西分享出去。','若彼此喜好不同，留一点各自选择的空间。'],
 ['适合用行动弄清一件事。','有人愿意搭把手时，大方接住。','有股冲劲时，更要给决定留点余地。','可以先去做那件最想试的事。','碰到不同步的伙伴，停下来商量一下。'],
 ['把目光放到熟悉的圈子外面。','找一位经历不同的人聊聊。','再诱人的机会，也要看眼下能否承接。','适合去一个不常去的地方走走。','新打算和旧约定相冲时，先摊开日历。'],
 ['适合把积压的小事理一遍。','借一个成熟的办法节省力气。','手里的责任太多，就分一点出去。','把已经做顺的事情继续下去。','遇到额外要求，先说清你的能力范围。']
];
const directions=[
 '写下一个由你自己决定的小选择，亲手把它做完。',
 '找一件让你觉得舒服的日常小事，认真享受一次。',
 '把想说的话缩成一句，听听对方会怎样回应。',
 '把对人的体贴也分给自己一些，讲讲你喜欢怎样相处。',
 '挑个方便重来的起点，看清这一步做完后发生了什么。',
 '把眼前的可能性列出来，选一条你有兴趣追问的线索。',
 '回头看看已经答应的事，为最重要的一件留出时间。',
 '和人打交道时，留意彼此第一次开口的语气和节奏。'
];
const longerThemes = [
 [['用成果说话','可以给自己出一道题。到最后，你希望别人通过哪件作品或哪次选择，了解你在意的事情？'],['认出自己的心愿','值得分清外界给你的目标和自己想走的路。先拿回一部分可自由安排的时间，留给最在意的事。']],
 [['日子慢慢安定','可以给日常生活添一个固定的盼头。让一件喜欢的事有规律地发生，看看自己的心情随之怎样变化。'],['为变化留点余地','可能需要反复调整生活安排。尽量守住一个熟悉的小习惯，让自己在变化里也有安顿的地方。']],
 [['让想法流动','适合把零散的见闻整理成一份能与人分享的记录。带着它去聊天，看看哪些想法值得继续深挖。'],['从疑问中找路','适合重新审视一个沿用很久的判断。请持不同看法的人举一个具体例子，看看自己原先漏掉了什么。']],
 [['把喜欢变成日常','适合把精力留给彼此珍惜的关系。找一件两个人都愿意再做几次的小事，慢慢养成相聚的习惯。'],['让付出有来有往','值得留意你在相处中习惯扮演的角色。试着把一部分安排交给对方，也给自己一次被照顾的机会。']],
 [['向前迈出一步','适合做一次有始有终的尝试。开始前先定好什么时候回头检查，让每一次调整都能接上先前的经验。'],['把力气用在一处','要留心几件大事同时争夺时间。挑出一件确实不能搁置的事，其余的和相关的人重新商量进度。']],
 [['去看更大的世界','适合拓展自己的生活半径。借一门新课程、一次走访或一段合作，亲眼看看别人怎样过着不同的生活。'],['远行之前看行囊','不缺值得投入的方向。与其立刻定下好几个目标，可以先用小规模的体验，看看哪一个愿望经得住日常。']],
 [['把根扎得更深','适合经营一件见效慢的事。留下每一段投入的记录，哪怕只是很小的进展，也有迹可循。'],['重新分配责任','值得仔细审视长期的约定。分清必须亲自承担的部分和可以共同处理的部分，给自己的生活留些余地。']]
];
const noonTask = [
 ['亮出选择','用一句话说明自己的打算，听听身边人最想了解的细节。'],
 ['觉察需要','放下手里的事片刻，问问自己最想要的是陪伴、安静还是帮助。'],
 ['说清一件事','挑一条需要回应的消息，把答案、下一步和时间分别写清楚。'],
 ['表达欣赏','把一句具体的感谢送给最近给你带来愉快的人。'],
 ['开始行动','给最难起头的事一刻钟，只要动手开始就可以停。'],
 ['拓宽视野','向熟悉这个问题的人请教，看看还有哪条路没有想过。'],
 ['把关最后一步','为手头的事划一条清楚的完成线，做到这里就可以安心停下。']
];
const relation = ['聚焦','呼应','磨合','顺势','平衡'];
function extractDays(k,start,at) {
  const first = Date.parse(start+'T00:00:00Z'), d = new Date(first), y=d.getUTCFullYear(), m=d.getUTCMonth();
  const periodLength = (Date.UTC(y,m+1,1)-first)/dayMs;
  const groups=k===4 ? [['周一至周二',[0,1]],['周三至周五',[2,3,4]],['周末',[5,6]]] : k===0 ? [['当日', [0]]] :
    k===1 ? [['上旬',[2,7]],['中旬',[12,17]],['下旬',[22,periodLength-3]]] :
    k===2 ? Array.from({length:3},(_,i)=>[(m+i+1)+'月',[5,15,25].map(v=>(Date.UTC(y,m+i,v)-first)/dayMs)]) :
    ['第一季度','第二季度','第三季度','第四季度'].map((label,i)=>[label,[0,1,2].flatMap(j=>[7,21].map(day=>(Date.UTC(y,m+3*i+j,day)-first)/dayMs))]);
  return groups.map(([label,offsets])=>({label,days:offsets.map(v=>{
    const date=iso(first+v*dayMs);
    return {date,sky:at(date)};
  })}));
}
globalThis.shortPeriod = function readPeriod(kind,start,natal,at) {
  const k=scopes.indexOf(kind);
  if(k<0) throw new RangeError('未知的解读周期');
  const groups=extractDays(k,start,at);
  const points=groups.flatMap(g=>g.days);
  const all=contacts(points,natal,k);
  const main=all[0], mid=points[Math.floor(points.length/2)];
  const east=stemInfo(natal,mid,k), e=east.topic;
  const ti=taraInfo(natal,main), t=ti.topic;
  const [title,opening]=k===0 ? [dailyHeadings[main.j][main.a],dailyMood[main.i][main.a]] :
    (k===2?themes:longerThemes)[main.i][+main.hard];
  const summary=when[k]+'，'+opening+(k===0?directions[main.j]:focus[main.j])+e[1];
  const signals=[
    {name:'西占 · 行运相位',text:short(main.date)+'正午，行运'+names[main.i]+'在'+Sky.sign(main.sky[bodies[main.i]])+'，与本命'+names[main.j]+
       (main.orb<6?'呈'+aspects[main.a]+'，偏差'+(main.orb<.1?'小于 0.1':('约 '+main.orb.toFixed(1)))+'°。主题取「'+relation[main.a]+'」。':'未形成紧密的主要相位，侧重观察行运星座。')},
    {name:'东玄 · 日主与流干',text:'你的日主为'+east.own+'。以'+short(mid.date)+'正午所在的'+east.period+'为参照，天干'+east.period[0]+'对日主为'+e[0]+'。可以从「'+e[5]+'」入手。'},
    {name:'印度 · 月宿九分',text:'从本命'+natal.star+'计作第一宿，顺数到'+short(main.date)+'正午的'+main.sky.star+'是第 '+ti.count+' 宿。九宿循环取 '+t[0]+'，提示「'+t[1]+'」。'}
  ];
  let stages;
  if(k===0) {
    const task=noonTask[main.i];
    stages=[{label:'晨间',title:e[5],text:e[6]},
            {label:'午后',title:task[0],text:task[1]},
            {label:'夜晚',title:t[2],text:t[3]}];
  } else {
    const seen=new Set();
    stages=groups.map(g=>{
      const candidates=all.filter(x=>g.days.some(p=>p.date===x.date));
      const point=candidates.find(x=>!seen.has(taraInfo(natal,x).topic[0]))||candidates[0];
      const item=taraInfo(natal,point).topic;
      const alt=seen.has(item[0]);
      seen.add(item[0]);
      const [head,text]=alt ? noonTask[point.i] : item.slice(2);
      return {label:g.label,title:head,text:short(point.date)+'前后，'+text};
    });
  }
  return {title,summary,good:e[2],avoid:e[3],question:e[4],signals,stages};
};
})();
