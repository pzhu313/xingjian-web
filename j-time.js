/* 恒星黄道整宫盘。输入沿用 Sky.calc 的北京时间、东经和北纬约定。
 * 分盘按《Brihat Parashara Hora Shastra》第 6、7 章，段内度数等比展开。
 * 月交点用 Meeus 均升交点公式，交点不判庙旺，不计算其照宫。
 * Vimshottari 年长 365.25 天，沿用 Sky 的近似月亮黄经及 Lahiri 岁差。
 */
(() => {
  'use strict'
  const day=86400000, year=365.25*day
  const names='太阳 月亮 火星 水星 木星 金星 土星 罗睺 计都'.split(' ')
  const keys=['sun','moon','mars','mercury','jupiter','venus','saturn']
  const mansions=Object.freeze(Array.from('娄胃昴毕觜参井鬼柳星张翼轸角亢氐房心尾箕斗女虚危室壁奎',x=>x+'宿'))
  const rulers=[2,5,3,1,0,3,5,2,4,6,6,4]
  const high=[0,1,9,5,3,11,6]
  const look=[[7],[7],[4,7,8],[7],[5,7,9],[7],[3,7,10],[],[]]
  const wheel=[8,5,0,1,2,7,4,6,3]
  const years=[7,20,6,10,7,18,16,19,17]
  const divisions=Object.freeze([1,9,10,2,3,4,7,12,24])
  const wrap=x=>x-360*Math.floor(x/360)
  const sign=x=>Math.floor(x/30)
  const iso=ms=>new Date(Math.floor(ms/day)*day).toISOString().slice(0,10)

  function skyAt(birth,date,time){
    const sky=Sky.calc(date,time,birth.lon,birth.lat)
    // 将东八区民用日期打包为连续日序。算天体位置时还原为世界时。
    const civil=Date.parse(date+'T'+time+':00Z')
    const t=(civil-8*3600000+65000-Date.UTC(2000,0,1,12))/(36525*day)
    const node=125.04452-1934.136261*t+0.0020708*t*t+t*t*t/450000
    const ay=sky.ayanamsa
    const points=keys.map(key=>wrap(sky[key]-ay))
    points.push(wrap(node-ay),wrap(node+180-ay))
    return {ay,civil,ascLon:wrap(sky.asc-ay),points}
  }
  function project(x,division){
    if(division===1)return x
    // s 从 0 起，白羊为黄道奇数座。先定位等分段，再把段内位置展开为 30°。
    const s=sign(x),odd=s%2===0
    const step=x*division-s*division*30,k=Math.floor(step/30)
    let dest
    switch(division){
      case 2:dest=odd?4-k:3+k;break
      case 3:dest=s+4*k;break
      case 4:dest=s+3*k;break
      case 7:dest=s+(odd?0:6)+k;break
      case 9:return wrap(9*x)
      case 10:dest=s+(odd?0:8)+k;break
      case 12:dest=s+k;break
      case 24:dest=(odd?4:3)+k;break
      default:throw new RangeError('不支持的分盘')
    }
    return wrap(dest*30+(step-k*30))
  }
  function strength(k,s){
    if(k>6)return '月交点'
    if(s===high[k])return '入旺'
    if(s===(high[k]+6)%12)return '落陷'
    return rulers[s]===k?'入庙':'平位'
  }
  function positions(points,division,asc){
    return points.map((x,k)=>{
      const lon=project(x,division),s=sign(lon),house=(s-asc+12)%12+1
      const q=Math.floor(lon*108/360)
      const aspects=look[k].map(n=>(house+n-2)%12+1)
      return {name:names[k],lon,sign:s,house,star:mansions[Math.floor(q/4)],pada:q%4+1,
        dignity:strength(k,s),aspects}
    })
  }
  function divisionChart(data,division){
    const ascLon=project(data.ascLon,division),asc=sign(ascLon)
    const planets=positions(data.points,division,asc)
    const houses=Array.from({length:12},(_,i)=>{
      const num=i+1,s=(i+asc)%12
      const occupants=planets.filter(p=>p.house===num).map(p=>p.name)
      const aspected=planets.filter(p=>p.aspects.includes(num)).map(p=>p.name)
      return {num,sign:s,lord:names[rulers[s]],occupants,aspected}
    })
    return {division,asc,ascLon,planets,houses}
  }
  // 每一级都从本级主星起，按九星年数比例切分。只在最终显示时截成民用日，
  // 不把已截日的起止日期再用于下一层计算，以免递归累积舍入误差。
  function interval(lordId,start,end,depth){
    const sub=[]
    if(depth>1){
      let weight=0,cursor=start
      for(let n=0;n<9;n++){
        const idx=(lordId+n)%9
        weight+=years[idx]
        const until=n===8?end:start+(end-start)*weight/120
        sub.push(interval(idx,cursor,until,depth-1))
        cursor=until
      }
    }
    return {lord:names[wheel[lordId]],start:iso(start),end:iso(end),sub}
  }
  function dasha(data){
    const u=data.points[1]*27/360,idx=Math.floor(u)%9
    let cursor=data.civil-(u-Math.floor(u))*years[idx]*year
    // 全部九段合计 120 年。第十段覆盖原周期已在出生前经过的时间。
    const major=[]
    for(let i=0;i<10;i++){
      const k=(idx+i)%9,end=cursor+year*years[k]
      major.push(interval(k,cursor,end,3))
      cursor=end
    }
    return major
  }
  function chart(birth){
    const data=skyAt(birth,birth.date,birth.time)
    return {charts:divisions.map(n=>divisionChart(data,n)),mansions,ay:data.ay,major:dasha(data)}
  }
  // 比较记录时刻前后每个整分钟。逐分钟计算，以免只比较两端而漏掉中途换座。
  function sensitivity(birth,minutes){
    const t=Date.parse(birth.date+'T'+birth.time+':00Z')
    const rows=divisions.map(()=>[])
    for(let delta=-minutes;delta<=minutes;delta++){
      const civil=new Date(t+delta*60000).toISOString()
      const data=skyAt(birth,civil.slice(0,10),civil.slice(11,16))
      divisions.forEach((v,i)=>{
        const s=sign(project(data.ascLon,v)),prev=rows[i].at(-1)
        if(!prev||prev.sign!==s)rows[i].push({delta,sign:s})
      })
    }
    return rows
  }
  function transit(birth,dateISO){
    const natal=skyAt(birth,birth.date,birth.time)
    const now=skyAt(birth,dateISO,'12:00')
    return positions(now.points,1,sign(natal.ascLon))
  }
  // Compare successive noons. A result labels the first noon in the changed
  // state, not the instant of ingress. Backward search uses that same label.
  function changes(birth,dateISO,k,dir,limit){
    const start=Date.parse(dateISO)
    const lon=i=>skyAt(birth,iso(start+i*day),'12:00').points[k]
    const speed=(a,b)=>wrap(b-a+180)-180
    const delta=speed(lon(-1),lon(1))/2,results=[]
    const mansion=x=>mansions[Math.floor(x*27/360)]
    const distance=Math.min(365,Math.floor(Math.abs(Date.parse(limit)-start)/day))
    let last=lon(dir<0?-1:0)
    for(let i=1;i<=distance&&results.length<6;i++){
      const next=lon(dir<0?-i-1:i)
      const [a,b]=dir<0?[next,last]:[last,next]
      const change=[]
      if(sign(a)!==sign(b))change.push(Sky.sign(a)+' → '+Sky.sign(b))
      if(mansion(a)!==mansion(b))change.push(mansion(a)+' → '+mansion(b))
      if(change.length)results.push({date:iso(start+dir*i*day),change,lon:b})
      last=next
    }
    return {delta,results,distance}
  }
  globalThis.JTime=Object.freeze({chart,transit,divisions,project,sensitivity,changes})
})()
