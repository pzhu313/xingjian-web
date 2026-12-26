/* 星笺 · 个人命盘。由 Sky.calc 的数值即时绘制。 */
(() => {
  'use strict';
  const join = (n, f) => Array.from({length:n}, (_,i) => f(i)).join('');
  const cycle = (n,d=360) => ((n%d)+d)%d;
  const deg = a => Math.floor(a%30) + '°' + String(Math.floor(a%1*60)).padStart(2,'0') + '′';
  const pos = a => Sky.sign(a) + ' ' + deg(a);
  const label = '上升 太阳 月亮 水星 金星 火星 木星 土星'.split(' ');
  const keys = 'asc sun moon mercury venus mars jupiter saturn'.split(' ');
  const brief = '升日月水金火木土';
  const zodiac = '先迈出一步，在行动里确认方向|给变化一点时间，把习惯变成稳定的支点|把不同说法放在一起，找到更好的问题|照顾彼此的感受，给信任留出空间|让自己的创意被看见，也让别人有参与感|从一个细节入手，修正那些重复出现的小麻烦|倾听各方需要，谈出愿意遵守的约定|沿着疑问往深处走，分辨直觉和事实|换一个环境，用亲身经历拓宽眼界|把远期目标拆成可以按时完成的小事|跳出既有分工，邀请不同背景的人合作|先感受气氛，用图像或文字接住细微的情绪'.split('|');
  const frame = (art, title, body, note, extra='') => `<div class="xc-box">
    <div class="xc-visual">${art}</div><div class="xc-read"><h3>${title}</h3>${body}</div>
    </div>${extra}<p class="xc-method">${note}</p>`;
  const row = (title, text) => `<div class="xc-row"><h4>${title}</h4><p>${text}</p></div>`;
  const values = items => `<dl class="xc-values">${items.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  const point = (a,r) => [Math.cos(a*Math.PI/180)*r, Math.sin(a*Math.PI/180)*r].map(x=>x.toFixed(2));
  const line = ([x,y],[u,v],opts='') => `<path d="M${x} ${y}L${u} ${v}" stroke="currentColor" ${opts}/>`;
  const circle = (r,attr='')=>`<circle r="${r}" stroke="currentColor" fill="none" ${attr}/>`;
  const at = (a,r) => `translate(${point(a,r).join(' ')})`;
  const letter = (a,r,s,size=17,attrs='') => `<text transform="${at(a,r)}" y="${size*0.34}" text-anchor="middle" font-size="${size}" fill="currentColor" ${attrs}>${s}</text>`;
  const dial = (name,body) => `<svg class="xc-dial" viewBox="-240 -240 480 480" role="img" aria-label="${name}" xmlns="http://www.w3.org/2000/svg">
    ${circle(233,'opacity=".5"') + circle(229,'opacity=".25"') + circle(219,'opacity=".5"')}
    ${join(180,i=>line(point(i*2,219),point(i*2,i%5?222:227),'opacity=".55"'))}
    ${body}</svg>`;
  const lotus = join(12,i=>`<path d="M0 -12Q-40 -62 0 -108Q40 -62 0 -12" transform="rotate(${30*i})" fill="none" stroke="currentColor"/>`);
  const gem = '<path d="M0 -18Q2 -2 13 0Q2 2 0 18Q-2 2 -13 0Q-2 -2 0 -18" fill="currentColor"/>';
  function west(n) {
    const objects = keys.map((key,i)=>({i,lon:n[key],a:cycle(180+n.asc-n[key])}));
    // Keep marker dots precise while nudging adjacent labels apart.
    const sorted = [...objects].sort((a,b)=>a.a-b.a);
    const gaps = sorted.map((o,i)=>cycle(sorted[(i+1)%8].a-o.a));
    const start = gaps.indexOf(Math.max(...gaps))+1;
    const order = [...sorted.slice(start), ...sorted.slice(0,start)];
    let previous = -999;
    for(const o of order) {
      o.text = Math.max(previous+13, cycle(o.a-order[0].a)+order[0].a);
      previous = o.text;
    }
    const aspects = [];
    objects.forEach((a,i)=>objects.slice(i+1).forEach(b=>{
      const diff = Math.abs(cycle(a.lon-b.lon+180)-180);
      [0,60,90,120,180].forEach((v,t)=>{
        if(Math.abs(v-diff)<=5) aspects.push({a,b,t,orb:Math.abs(v-diff)});
      });
    }));
    aspects.sort((a,b)=>a.orb-b.orb);
    const art = dial('热带黄道星盘，上升点位于左侧',
      circle(181)+circle(122,'opacity=".45"')+circle(117,'opacity=".45"')+
      join(12,i=>{
        const a = n.asc+180-i*30;
        return line(point(a,181),point(a,219),'opacity=".5"')+
          letter(a-15,200,Sky.sign(i*30).slice(0,2),16);
      })+
      '<g opacity=".24">'+lotus+'</g>'+gem+
      aspects.map(({a,b,t})=>line(point(a.a,117),point(b.a,117),
        `style="stroke:${t===2||t===4?'#aa6248':'#51737e'}" opacity=".7" stroke-width="1.4"`)).join('')+
      objects.map(o=>`<g><title>${label[o.i]} · ${pos(o.lon)}</title>
        ${line(point(o.a,117),point(o.text,141),'opacity=".6"')}
        <circle transform="${at(o.a,117)}" r="4" fill="currentColor"/>
        ${letter(o.text,157,brief[o.i],20)}</g>`).join(''));
    const identity = ['你追求的方向','内心的需要','走进新环境'];
    const focus = [1,2,0].map((i,j)=>{
      const lon=objects[i].lon;
      return row(label[i]+' · '+pos(lon),identity[j]+'，可以从这件事开始。'+zodiac[Math.floor(lon/30)]+'。');
    }).join('');
    const aspect = aspects.find(q=>q.a.i!==0);
    const bonds = ['合相','六合','刑相','三合','对冲'];
    const idea = ['两个主题容易一起出现。试着把它们写成同一个目标，再看要从哪一步做起。','两个主题之间有一条可以主动搭建的桥。不妨安排一次小实验，看看它们能否相互支持。','两个主题可能抢夺同一段时间。先给各自留出位置，避免在忙乱时做取舍。','两个主题容易相互支持。记下做起来很顺手的部分，下一次有意识地再用一次。','两个主题有时各指一端。分别说清彼此的需要，再约定一个能兼顾双方的节奏。'];
    const themes = ['对外表达','自我认同','情绪安全','沟通学习','审美与亲密','行动力','探索欲','责任感'];
    const connection = aspect ? row(label[aspect.a.i]+'与'+label[aspect.b.i]+' · '+bonds[aspect.t]+'，偏差 '+aspect.orb.toFixed(1)+'°',
      '这里可以一起看的是'+themes[aspect.a.i]+'和'+themes[aspect.b.i]+'。'+idea[aspect.t]) : '';
    return frame(art,'太阳、月亮与上升',focus+connection,
      '热带黄道，地心近似黄经。圆点表示实际位置，文字会为相邻星体让位。盘内连线标出偏差在 5° 以内的主要相位，蓝色为六合及三合，赭色为刑相和对冲。',
      values(keys.map((k,i)=>[label[i],pos(n[k])])));
  }

  function bazi(n) {
    const elements='木火土金水', stems='甲乙丙丁戊己庚辛壬癸', branches='子丑寅卯辰巳午未申酉戌亥';
    const palette=['#436657','#a14936','#916432','#736045','#355c77'];
    const element=c=>stems.includes(c)?Math.floor(stems.indexOf(c)/2):[4,2,0,0,2,1,1,2,3,3,2,4][branches.indexOf(c)];
    const totals=Array(5).fill(0);
    const dm=n.pillars[2][0], idx=element(dm), month=n.pillars[1][1];
    const art=`<div class="xc-pillars">${n.pillars.map((p,i)=>`<div class="${i===2?'xc-em':''}">
      <span>${'年月日时'[i]}柱</span>${Array.from(p,c=>{
        const z=element(c);totals[z]++;
        return `<div style="color:${palette[z]}"><b>${c}</b>${elements[z]}</div>`;
      }).join('')}</div>`).join('')}</div>
      <div class="xc-bars">${totals.map((count,i)=>`<div style="color:${palette[i]}">
        ${elements[i]}<span>${join(8,j=>`<i class="${j<count?'xc-lit':''}"></i>`)}</span>${count}</div>`).join('')}</div>`;
    const metaphors=['向上生长的乔木','寻找支点的藤蔓','照向四周的日光','守在案边的灯火','承压的山石','耐心培育种子的田园','经过锻造的金属','打磨中的玉石','汇流的江河','润物的细雨'];
    const practices=['给自己保留一个成长中的项目，记录它每周的新变化。','挑一个值得分享的想法，找愿意倾听的人说出来。','先把条件准备好，再给一件值得做的事留足时间。','试着为一项任务订下清晰的验收标准，做到就停。','先听听不同的意见，等思路沉淀后再作答。'];
    const relation=['同我','我生','我克','克我','生我'][cycle(element(month)-idx,5)];
    const max=Math.max(...totals);
    return frame(art,'日主 · '+dm+elements[idx],
      row('日干取象','在传统取象中，'+dm+elements[idx]+'常被比作'+metaphors[stems.indexOf(dm)]+'。'+practices[idx])+
      row('月令 · '+month+elements[element(month)],'月支的本气与日干属「'+relation+'」关系。'+
        ({同我:'可以留心同伴之间的协作和分工。',我生:'可以观察自己怎样把想法变成作品。',我克:'可以盘点手里的时间与资源该如何安排。',克我:'可以看看哪些外部要求值得保留，哪些需要重新商量。',生我:'可以想一想，眼下最有帮助的支持来自哪里。'})[relation])+
      row('五行分布',Array.from(elements).filter((_,i)=>totals[i]===max).join('、')+'在八个字里出现最多。这里只统计字面个数，地支按本气归类，不能据此判断旺衰、喜忌或断定需要补哪一行。'),
      '北京时间排盘，立春换年、按节换月、零点换日。上排为天干，下排为地支。未使用真太阳时，节令交接时刻取近似值。');
  }

  function india(n,choice) {
    const k = [0,1,2].includes(+choice)?+choice:0;
    const types = ['D1 本命盘','D9 九分盘','D10 事业盘'];
    function division(key) {
      const a = cycle(n[key]-n.ayanamsa), s = Math.floor(a/30);
      if(k===1) return Math.floor(9*a/30)%12;
      if(k===2) return (s+(s%2?8:0)+Math.floor((a%30)/3))%12;
      return s;
    }
    const signs=keys.map(division), house=i=>cycle(i-signs[0],12)+1;
    const chart=`<div class="xc-india">
      <div class="xc-center"><svg viewBox="-115 -115 230 230" aria-hidden="true">${lotus+circle(109)+circle(99)}</svg>
        <strong>${types[k].split(' ')[0]}</strong>${Sky.sign(signs[0]*30)}上升</div>
      ${[11,0,1,2,10,3,9,4,8,7,6,5].map(i=>`<div class="${house(i)===1?'xc-em':''}">
        <span>${Sky.sign(i*30).slice(0,2)} · ${house(i)}宫</span>
        <b>${signs.map((s,j)=>s===i?brief[j]:'').join('')||' '}</b></div>`).join('')}</div>`;
    const buttons=`<div class="xc-switch" role="group" aria-label="选择印度分盘">${types.map((t,i)=>`<button type="button" data-select="${i}" aria-pressed="${i===k}">${t}</button>`).join('')}</div>`;
    const themes=['自我定位','表达与积累','行动与练习','家庭与安定','创作与兴趣','日常与事务','伙伴与约定','共享与边界','进修与远行','职业与角色','团体与愿望','独处与休整'];
    const methods=['每个星座为一宫，从上升星座开始顺数。','将每个星座分为九份，每份 3°20′，从白羊座起依次循环。','每份 3°。奇数星座从本座起算，偶数星座从本座的第九座起算。'];
    const top = [2,4,6][k], top2 = [1,2,7][k];
    const analysis=(i,lead)=>row(label[i]+' · '+Sky.sign(signs[i]*30)+' · 第'+house(signs[i])+'宫',
      lead+'，可以关注「'+themes[house(signs[i])-1]+'」这个主题。试着'+zodiac[signs[i]]+'。');
    return buttons+frame(chart,['平日里的自己','关系与长期承诺','如何看待职业发展'][k],
      row('上升 · '+Sky.sign(signs[0]*30),['进入新环境时','建立一段持久的关系时','面对一项新的工作时'][k]+'，不妨'+zodiac[signs[0]]+'。')+
      analysis(top,['想理清感受时','思考如何表达欣赏时','寻找成长机会时'][k])+
      analysis(top2,['想找到值得投入的方向时','想更清楚地表达情绪时','想把职责界定得更清楚时'][k]),
      '南印度盘，采用近似 Lahiri 岁差 '+n.ayanamsa.toFixed(2)+'°。'+methods[k]+'图中展示上升与七曜，省略交点。分盘对出生时间较敏感。',
      values(signs.map((s,i)=>[label[i],Sky.sign(30*s)+' · 第'+house(s)+'宫'])));
  }
  function lodges(n) {
    const names = '娄胃昴毕觜参井鬼柳星张翼轸角亢氐房心尾箕斗女虚危室壁奎';
    const sanskrit='Ashwini|Bharani|Krittika|Rohini|Mrigashira|Ardra|Punarvasu|Pushya|Ashlesha|Magha|Purva Phalguni|Uttara Phalguni|Hasta|Chitra|Swati|Vishakha|Anuradha|Jyeshtha|Mula|Purva Ashadha|Uttara Ashadha|Shravana|Dhanishta|Shatabhisha|Purva Bhadrapada|Uttara Bhadrapada|Revati'.split('|');
    const lord='计都 金星 太阳 月亮 火星 罗睺 木星 土星 水星'.split(' ');
    const i = Math.floor(n.vedicMoon*27/360), pada=Math.floor(n.vedicMoon*108/360)%4+1;
    const tips='着手尝试|接住责任|厘清取舍|耐心养成|沿线索求知|容纳波动|重新出发|给予支持|辨识依恋|理解传承|投入创作|守住约定|手上功夫|打磨细节|独立探索|专注目标|维护友谊|承担角色|追溯根源|坚守信念|长久耕耘|倾听学习|协作共鸣|独处观察|坚持原则|安静沉淀|平稳抵达'.split('|');
    const angle=360/27;
    const art=dial('二十七宿与本命月亮位置',circle(171)+circle(160,'opacity=".6"')+
      '<g opacity=".23">'+lotus+'</g>'+join(27,j=>{
        const a = angle*j-90;
        return line(point(a,171),point(a,219),'opacity=".5"')+
          (j===i?`<circle transform="${at(a+angle/2,195)}" r="18" fill="currentColor"/>`:'')+
          letter(a+angle/2,195,names[j],20,j===i?'style="fill:var(--paper)"':'');
      })+`<circle transform="${at(n.vedicMoon-90,160)}" r="6" fill="currentColor"/>`+
      letter(-90,11,n.star,38)+letter(90,32,'第 '+pada+' 足',18));
    return frame(art,n.star+' · '+sanskrit[i],
      row('恒星黄道 · '+pos(n.vedicMoon),'本命月亮在第 '+(i+1)+' 宿的第 '+pada+' 足，传统主星为'+lord[i%9]+'。圆点标出月亮在该宿内的实际位置。')+
      row('月宿意象 · '+tips[i],['给自己一个问题，最近有什么东西值得再追问一次，直到找到最初的动机？','想一想哪些日常的小事，最能让你感到被珍惜。','试着在一件小事上表达自己的真实立场。','给熟悉的生活留出一个能让自己安心的角落。','从最容易开始的那一步着手，给想法一次实践机会。','记录一个看似理所当然的习惯，试试换种做法。','回想一次有帮助的谈话，写下影响最深的一句话。','挑一项值得坚持的练习，给它安排固定时间。','把感受写成一封简短信件，看看自己究竟想传达什么。'][i%9])+
      row('一宿四足','每宿占 13°20′，再按黄经均分为四段，称为「足」。你的月亮在这一足对应的九分盘中落在'+Sky.sign(9*n.vedicMoon)+'。'),
      '印度二十七宿以恒星黄道白羊座起点为首，按近似 Lahiri 岁差换算。汉字为对应宿名，分界方法与中国传统二十八宿有别。');
  }
  function moon(n) {
    const p=n.phase, idx=Math.floor(cycle(p+22.5)/45), illumination=(1-Math.cos(p*Math.PI/180))/2;
    const draw=(a,r)=>{
      const terminator=Math.cos(a*Math.PI/180);
      const end=Math.abs(terminator)<0.00001?'L0 '+(-r):`A${Math.abs(terminator)*r} ${r} 0 0 ${terminator<0?1:0} 0 ${-r}`;
      return `<g transform="scale(${a<=180?1:-1} 1)">
        <circle r="${r}" fill="#263549"/>
        <path fill="#f0d9a4" d="M0 ${-r}A${r} ${r} 0 0 1 0 ${r}${end}Z"/>
        </g>`;
    };
    const art=dial('月相示意图，亮面比例约 '+Math.round(100*illumination)+'%',
      circle(153,'opacity=".5"')+circle(135,'opacity=".35"')+draw(p,114)+
      join(8,j=>`<g transform="${at(45*j-90,185)}">${j===idx?circle(25):''}${draw(45*j,18)}</g>`));
    const tips=['适合留下一个简单的愿望，把它写成明天就能做的一件事。','一个想法刚长出轮廓。先做一个小样，邀请熟悉的人看一眼。','在两条路径之间犹豫时，选一条可以低成本验证的路先走。','已有的工作接近成形，给最重要的细节一次完整的检查。','把完成的事拿出来看看，先承认付出，再决定还要不要继续改。','回头看一件刚做完的事。把有用的经验留下，多余的步骤可以放掉。','整理一件悬而未决的小事，给它一个明确的去处。','留一段没有新安排的时间，给未完成的事写个简短的交代。'];
    return frame(art,n.phaseName+' · 亮面约 '+Math.round(illumination*100)+'%',
      row('月相随笔',tips[idx])+row('月亮 · '+pos(n.moon),'在这个月相下，也可以试着'+zodiac[Math.floor(n.moon/30)]+'。')+
      row('日月黄经差 · '+p.toFixed(1)+'°','此时太阳位于'+pos(n.sun)+'。'+(p<180?'月亮朝满月方向运行，亮面逐渐增加。':'月亮朝新月方向运行，亮面逐渐减小。')),
      '按北京时间正午的日月黄经差估算亮面比例，将一轮月相分为八段。图示上方为新月，沿顺时针方向依次变化，未模拟当地地平线方向。');
  }

  const css=`
  .xc-box{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center;gap:clamp(24px,5vw,80px);padding-block:20px}
  .xc-box>*{min-width:0}.xc-visual{width:100%;max-width:510px;margin-inline:auto;color:var(--accent)}
  .xc-dial{display:block;width:100%;height:auto;color:var(--accent);font-family:var(--serif);overflow:visible}
  .xc-read h3{font:normal clamp(1.55rem,3vw,2rem)/1.4 var(--serif);color:var(--ink);margin:0 0 20px}
  .xc-row{border-top:1px solid var(--line);padding:16px 0}.xc-row h4{margin:0 0 6px;font:600 1.06rem/1.6 var(--serif);color:var(--accent)}
  .xc-row p{font-size:1rem;line-height:1.85;margin:0;color:var(--ink);text-wrap:pretty}
  .xc-values{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin:24px 0 0;gap:16px 24px}
  .xc-values>div{border-top:1px solid var(--line);padding-top:12px}.xc-values dt{color:var(--muted);font-size:.875rem}
  .xc-values dd{color:var(--ink);font:normal 1.04rem/1.5 var(--serif);margin:5px 0;font-variant-numeric:tabular-nums}
  .xc-method{border-top:1px solid var(--line);padding:16px 0;margin:22px 0 0;color:var(--muted);font-size:.875rem;line-height:1.8}
  .xc-pillars,.xc-india{display:grid;grid-template-columns:repeat(4,1fr);border:1px solid var(--line);text-align:center;font-family:var(--serif)}
  .xc-pillars>div{padding:20px 0}.xc-pillars>div+div{border-left:1px solid var(--line)}
  .xc-pillars span,.xc-india span{font-size:.875rem;color:var(--muted)}
  .xc-pillars>div>div{margin-top:18px;font-size:.875rem}.xc-pillars b{display:block;font-size:clamp(2rem,3.6vw,2.8rem);font-weight:normal}
  .xc-em{background:color-mix(in srgb,var(--accent) 8%,transparent);outline:1px solid var(--accent);outline-offset:-1px}
  .xc-bars{display:grid;gap:8px;margin-top:24px}.xc-bars>div{display:flex;align-items:center;gap:14px;font-family:var(--serif)}
  .xc-bars span{display:flex;gap:4px;flex:1}.xc-bars i{height:5px;background:var(--line);flex:1}.xc-bars .xc-lit{background:currentColor}
  .xc-switch{display:flex;gap:clamp(8px,3vw,36px);border-bottom:1px solid var(--line);margin-block:12px}
  .xc-switch button{font-size:clamp(.875rem,2vw,1rem);color:var(--muted);border:0;border-bottom:2px solid transparent;padding:13px 2px;background:none;cursor:pointer;min-height:42px}
  .xc-switch button:hover,.xc-switch button[aria-pressed=true]{color:var(--accent);border-color:var(--accent)}
  .xc-india{grid-template-rows:repeat(4,minmax(80px,1fr));aspect-ratio:1}
  .xc-india>div{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;box-shadow:0 0 0 .5px var(--line);min-width:0}
  .xc-india b{font-size:1.05rem;min-height:1.4em;font-weight:normal;color:var(--accent);letter-spacing:.06em}
  .xc-india .xc-center{grid-area:2 / 2 / 4 / 4;position:relative;color:var(--accent);font-size:.95rem}
  .xc-center svg{position:absolute;inset:4%;width:92%;height:92%;opacity:.3}
  .xc-center strong{font:normal 2rem/1.2 Georgia,serif;letter-spacing:.06em}
  @media(max-width:820px){.xc-box{grid-template-columns:minmax(0,1fr)}.xc-values{grid-template-columns:repeat(2,1fr)}.xc-read h3{margin-bottom:14px}}
  @media(max-width:440px){.xc-india span{font-size:.8125rem}.xc-values{gap:10px}.xc-values dd{font-size:.94rem}.xc-india{aspect-ratio:auto}.xc-india>div{gap:3px}.xc-switch{justify-content:space-between}}
  `;
  function render(type,natal,selection=0) {
    const draw={west,bazi,india,lodges,moon}[type];
    return draw(natal,selection);
  }
  globalThis.Charts=Object.freeze({css,render});
})();

