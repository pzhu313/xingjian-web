/* 恒星黄道整宫盘。输入沿用 Sky.calc 的北京时间、东经和北纬约定。
 * D9 / D10 采用帕拉沙拉分盘法，分盘宿足按映射后的黄经读数。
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
    // 九分盘的起宫序列为白羊、摩羯、天秤、巨蟹，等价于黄经乘九取模。
    if(division===9)return wrap(9*x)
    // 十分盘：奇数星座从自身起，偶数星座从第九座起，均顺数。
    const s=sign(x),offset=s%2===0?0:8
    return wrap((s+offset)*30+(x-s*30)*10)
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
    return {asc,ascLon,planets,houses}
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
    return {charts:[1,9,10].map(n=>divisionChart(data,n)),mansions,ay:data.ay,major:dasha(data)}
  }
  function transit(birth,dateISO){
    const natal=skyAt(birth,birth.date,birth.time)
    const now=skyAt(birth,dateISO,'12:00')
    return positions(now.points,1,sign(natal.ascLon))
  }
  globalThis.JTime=Object.freeze({chart,transit})
})()
