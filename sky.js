/* 星笺 · 地心黄经与节令。角度以度为单位，日期采用固定东八区民用时。
 * Short-period Kepler elements and perturbations after P. Schlyter,
 * https://www.stjarnhimlen.se/comp/ppcomp.html . GMST after Meeus.
 * Approximate model for a personal almanac, not for navigation or eclipse timing.
 */
(() => {
  'use strict';
  const rad = Math.PI / 180, day = 86400000;
  const mod = (x, n = 360) => ((x % n) + n) % n;
  const sin = a => Math.sin(rad * a), cos = a => Math.cos(rad * a);
  const angle = (y, x) => mod(Math.atan2(y, x) / rad);
  const names = '白羊 金牛 双子 巨蟹 狮子 处女 天秤 天蝎 射手 摩羯 水瓶 双鱼'.split(' ');
  const sign = degrees => names[Math.floor(mod(degrees) / 30)] + '座';
  const phases = '新月 娥眉月 上弦月 盈凸月 满月 亏凸月 下弦月 残月'.split(' ');
  const mansions = '娄胃昴毕觜参井鬼柳星张翼轸角亢氐房心尾箕斗女虚危室壁奎';
  const stem = '甲乙丙丁戊己庚辛壬癸', branch = '子丑寅卯辰巳午未申酉戌亥';
  const gz = (s, z = s) => stem[mod(s, 10)] + branch[mod(z, 12)];

  // Solve Kepler's equation in radians, then rotate the orbit into the
  // ecliptic plane. Its x and y coordinates suffice for longitude.
  function orbit(node, tilt, peri, radius, ecc, mean, correction = 0) {
    const m = mod(mean) * rad;
    let E = m;
    for (let j = 0; j < 5; ++j) {
      const delta = (E - ecc * Math.sin(E) - m) / (1 - ecc * Math.cos(E));
      E -= delta;
      if (Math.abs(delta) < 1e-11) break;
    }
    const x = radius * (Math.cos(E) - ecc);
    const y = radius * Math.sqrt(1 - ecc * ecc) * Math.sin(E);
    const X = x * cos(peri) - y * sin(peri);
    const Y = (x * sin(peri) + y * cos(peri)) * cos(tilt);
    const a = node + correction;
    return [X * cos(a) - Y * sin(a), X * sin(a) + Y * cos(a)];
  }
  function planets(d) {
    const s = 356.047 + 0.9856002585*d, w = 282.9404 + 4.70935e-5*d;
    const [sx, sy] = orbit(0, 0, w, 1, 0.016709 - 1.151e-9*d, s);
    const planet = (...elements) => {
      const [x, y] = orbit(...elements);
      return angle(y + sy, x + sx);
    };
    const n = 125.1228 - 0.0529538083*d, p = 318.0634 + 0.1643573223*d;
    const m = 115.3654 + 13.0649929509*d;
    const [mx, my] = orbit(n, 5.1454, p, 60.2666, 0.0549, m);
    const F = m + p, D = F + n - s - w;
    const perturb = -1.274*sin(m-2*D) + 0.658*sin(2*D) - 0.186*sin(s)
      - 0.059*sin(2*m-2*D) - 0.057*sin(m-2*D+s) + 0.053*sin(m+2*D)
      + 0.046*sin(2*D-s) + 0.041*sin(m-s) - 0.035*sin(D) - 0.031*sin(m+s)
      - 0.015*sin(2*F-2*D) + 0.011*sin(m-4*D);
    const j = 19.895 + 0.0830853001*d, k = 316.967 + 0.0334442282*d;
    const slow = sin(2*j-5*k-67.6);
    const jCorr = -0.332*slow - 0.056*sin(2*j-2*k+21) + 0.042*sin(3*j-5*k+21)
      - 0.036*sin(j-2*k) + 0.022*cos(j-k) + 0.023*sin(2*j-3*k+52) - 0.016*sin(j-5*k-69);
    const sCorr = 0.812*slow - 0.229*cos(2*j-4*k-2) + 0.119*sin(j-2*k-3)
      + 0.046*sin(2*j-6*k-69) + 0.014*sin(j-3*k+32);
    const u=142.5905+.011725806*d,uc=.04*sin(k-2*u+6)+.035*sin(k-3*u+33)-.015*sin(j-u+20);
    const P=238.95+.003968789*d,sp=50.03+.033459652*d-P;
    const series=(a,b)=>a.reduce((v,q,i)=>v+q*sin((i+1)*P)+b[i]*cos((i+1)*P),0);
    const pl=238.9508+.00400703*d+series([-19.799,.897,.610,-.341,.128,-.038],[19.848,-4.956,1.211,-.190,-.034,.031])+.020*sin(sp)-.010*cos(sp);
    const pb=-3.9082+series([-5.453,3.527,-1.051,.179,.019,-.031],[-14.975,1.673,.328,-.292,.100,-.026])+.011*cos(sp);
    const pr=(40.72+series([6.68,-1.18,.15],[6.90,-.03,-.14]))*cos(pb);
    const nutation = -0.00478*sin(n);
    return {
      uranus:planet(74.0005+1.3978e-5*d,.7733+1.9e-8*d,96.6612+3.0565e-5*d,19.18171-1.55e-8*d,.047318+7.45e-9*d,u,uc),
      neptune:planet(131.7806+3.0173e-5*d,1.7700-2.55e-7*d,272.8461-6.027e-6*d,30.05826+3.313e-8*d,.008606+2.15e-9*d,260.2471+.005995147*d),
      pluto:angle(pr*sin(pl)+sy,pr*cos(pl)+sx),
      sun: mod(angle(sy, sx) + nutation - 0.00569),
      moon: mod(angle(my, mx) + perturb + nutation),
      mercury: planet(48.3313+3.24587e-5*d, 7.0047+5e-8*d, 29.1241+1.01444e-5*d,
        0.387098, 0.205635+5.59e-10*d, 168.6562+4.0923344368*d),
      venus: planet(76.6799+2.4659e-5*d, 3.3946+2.75e-8*d, 54.891+1.38374e-5*d,
        0.72333, 0.006773-1.302e-9*d, 48.0052+1.6021302244*d),
      mars: planet(49.5574+2.11081e-5*d, 1.8497-1.78e-8*d, 286.5016+2.92961e-5*d,
        1.523688, 0.093405+2.516e-9*d, 18.6021+0.5240207766*d),
      jupiter: planet(100.4542+2.76854e-5*d, 1.303-1.557e-7*d, 273.8777+1.64505e-5*d,
        5.20256, 0.048498+4.469e-9*d, j, jCorr),
      saturn: planet(113.6634+2.3898e-5*d, 2.4886-1.081e-7*d, 339.3939+2.97661e-5*d,
        9.55475, 0.055546-9.499e-9*d, k, sCorr)
    };
  }
  function horizon(ut, lon, lat) {
    const t = ut / 36525;
    const theta = mod(280.46061837 + 360.98564736629*ut + 0.000387933*t*t - t*t*t/38710000 + lon);
    const eps = 23.439291 - 0.0130042*t;
    const asc = angle(cos(theta), -sin(theta)*cos(eps) - Math.tan(rad*lat)*sin(eps));
    const mc = angle(sin(theta), cos(theta)*cos(eps));
    return { asc, mc };
  }
  function fourPillars(local, sun) {
    // 立春起寅月，民用午夜换日。1 月及立春前仍沿用上一干支年。
    const early = local.getUTCMonth() < 2 && sun >= 270 && sun < 315;
    const year = local.getUTCFullYear() - Number(early) - 1984;
    const month = Math.floor(mod(sun - 315) / 30);
    const date = Math.floor(local.getTime() / day) + 2440588 + 49;
    const hour = Math.floor((local.getUTCHours() + 1) / 2) % 12;
    return [gz(year), gz(2*year + 2 + month, month + 2), gz(date), gz(2*date + hour, hour)];
  }
  const days = ('初一 初二 初三 初四 初五 初六 初七 初八 初九 初十 十一 十二 十三 十四 十五 十六 十七 十八 十九 二十 廿一 廿二 廿三 廿四 廿五 廿六 廿七 廿八 廿九 三十').split(' ');
  const months = '正月 二月 三月 四月 五月 六月 七月 八月 九月 十月 十一月 十二月'.split(' ');
  let fmt;
  try {
    const intl = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
      timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric'
    });
    if (intl.resolvedOptions().calendar === 'chinese') fmt = intl;
  } catch (_) { /* Older browsers may not support this calendar. */ }
  function lunisolar(local) {
    const fact=globalThis.ZTime?.official(local);
    if(fact){
      const {year:lunarYear,month:lunarMonth,date:lunarDay,leap}=fact;
      const lunar=gz(lunarYear-1984)+'年'+(leap?'闰':'')+months[lunarMonth-1]+days[lunarDay-1];
      return {lunar,lunarYear,lunarMonth,lunarDay,leap};
    }
    if (!fmt) return { lunar: '农历暂不可用' };
    const parts = Object.fromEntries(fmt.formatToParts(local).map(({type, value}) => [type, value]));
    const lunarDay = Number(parts.day);
    const month = parts.month.replace(/^闰/, '').replace(/^冬月$/, '十一月').replace(/^腊月$/, '十二月').replace(/^一月$/, '正月');
    const lunarMonth = months.indexOf(month) + 1 || parseInt(month, 10);
    const lunarYear = Number(parts.relatedYear);
    const yearName = parts.yearName || (lunarYear && gz(lunarYear - 1984));
    const leap = parts.month.startsWith('闰');
    const lunar = (yearName ? yearName + '年' : '') + (leap ? '闰' : '') +
      (months[lunarMonth - 1] || month) + (days[lunarDay - 1] || parts.day);
    return { lunar, lunarYear, lunarMonth, lunarDay, leap };
  }
  function calc(dateISO, timeHHmm = '12:00', lon = 120, lat = 30) {
    const input = dateISO + 'T' + timeHHmm;
    // A UTC date used solely to hold local calendar fields, never host time.
    const local = new Date(input + ':00.000Z');
    lon = Number(lon);
    lat = Number(lat);
    if (!Number.isFinite(+local) || local.toISOString().slice(0, 16) !== input ||
        !(Math.abs(lon) <= 180 && Math.abs(lat) < 90)) throw new RangeError('请检查日期、时间及经纬度');
    const ut = (+local - Date.UTC(2000, 0, 1, 20)) / day;
    // The orbital epoch is 1.5 days earlier than J2000. A constant 65s
    // approximates TT−UT in the early 21st century for this low precision model.
    const sky = planets(ut + 1.5 + 65/86400);
    const phase = mod(sky.moon - sky.sun);
    const phaseName = phases[Math.floor(mod(phase + 22.5)/45)];
    const t = ut / 36525;
    const ayanamsa = 23.857092 + 1.3969713*t + 0.0003086*t*t;
    const vedicMoon = mod(sky.moon - ayanamsa);
    const star = mansions[Math.floor(vedicMoon * 27 / 360)] + '宿';
    return { ...sky, ...horizon(ut, lon, lat), phase, phaseName, ayanamsa, vedicMoon, star,
      ...lunisolar(local), pillars: fourPillars(local, sky.sun) };
  }
  // East-8 civil clock encoded in UTC fields; no browser timezone conversion.
  function at(civil){return planets((civil-Date.UTC(2000,0,1,20))/day+1.5+65/86400)}
  globalThis.Sky = Object.freeze({ calc, sign, at });
})();
