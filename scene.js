// 배경 그림: 겨울 강 건너의 산과 도시. 모두 이 코드로 직접 그립니다(사진이나 외부 이미지 없음).
// 하늘색, 해와 달의 자리, 달 모양은 서울의 실제 시각으로 계산합니다.
function createScene(canvas) {
  const g = canvas.getContext('2d');
  const back = document.createElement('canvas'), b = back.getContext('2d');   // 자주 바뀌지 않는 그림
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const { sin, cos, asin, acos, atan2, sqrt, PI, min, max, floor, round } = Math;
  const R = PI / 180, TAU = PI * 2;
  const clamp = (v, a = 0, c = 1) => min(c, max(a, v));
  const rnd = (a, c) => a + Math.random() * (c - a);
  function seeded(n) {   // 같은 씨앗이면 늘 같은 도시
    return () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  /* ---------- 서울의 해와 달 ---------- */
  const LAT = 37.5665 * R, LON = 126.978;
  function place(lon, lat, d) {   // 황도 좌표 → 고도와 방위
    const e = 23.439 * R;
    const ra = atan2(sin(lon) * cos(e) - Math.tan(lat) * sin(e), cos(lon));
    const dec = asin(sin(lat) * cos(e) + cos(lat) * sin(e) * sin(lon));
    const h = (280.46061837 + 360.98564736629 * d + LON) * R - ra;
    const alt = asin(sin(LAT) * sin(dec) + cos(LAT) * cos(dec) * cos(h));
    const az = atan2(sin(h), cos(h) * sin(LAT) - Math.tan(dec) * cos(LAT));   // 남쪽 0, 서쪽 +
    const edge = PI - acos(clamp(sin(dec) / cos(LAT), -1, 1));                // 뜨고 지는 방위
    return { alt: alt / R, across: az / edge, height: sqrt(clamp(sin(alt) / cos(LAT - dec))) };
  }
  function bodies(t) {
    const d = (t - 946728000000) / 864e5;
    const a = (357.529 + .98560028 * d) * R, sl = (280.459 + .98564736 * d + 1.915 * sin(a) + .02 * sin(2 * a)) * R;
    const m = (134.963 + 13.064993 * d) * R, f = (93.272 + 13.22935 * d) * R;
    const ml = (218.316 + 13.176396 * d + 6.289 * sin(m)) * R, mb = 5.128 * sin(f) * R;
    return { sun: place(sl, 0, d), moon: place(ml, mb, d), phase: (((ml - sl) / TAU) % 1 + 1) % 1 };
  }

  /* ---------- 색 ---------- */
  const NIGHT = { sky: '#172a3a', cloud: '#20384a', far: '#2c4856', cap: '#a6babf', near: '#1a323f', city: '#0e1d27', water: '#1f3a4a', bank: '#a9bac0', shade: '#8399a1' };
  const DUSK = { sky: '#65474f', cloud: '#83594f', far: '#80585a', cap: '#ecbd9d', near: '#503541', city: '#2c212c', water: '#74555a', bank: '#dbbcae', shade: '#b8968a' };
  const DAWN = { sky: '#3d5b70', cloud: '#6b7480', far: '#75808f', cap: '#f0d6c6', near: '#48596b', city: '#293746', water: '#587487', bank: '#dad8da', shade: '#b2b2ba' };
  const DAY = { sky: '#2c6f8c', cloud: '#4587a0', far: '#6595a5', cap: '#f1f5f3', near: '#3c7081', city: '#274d5c', water: '#377a92', bank: '#eef1ee', shade: '#c5d1d2' };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const hex = c => '#' + c.map(v => round(v).toString(16).padStart(2, '0')).join('');
  const mix = (x, y, k) => { const p = rgb(x), q = rgb(y); return hex(p.map((v, i) => v + (q[i] - v) * k)); };
  const blend = (x, y, k) => Object.fromEntries(Object.keys(x).map(n => [n, mix(x[n], y[n], k)]));
  function palette(alt, morning) {
    const low = morning ? DAWN : DUSK;
    return alt < 1 ? blend(NIGHT, low, clamp((alt + 13) / 12)) : blend(low, DAY, clamp((alt - 3) / 9));
  }

  /* ---------- 도시와 산(크기가 바뀔 때만 다시 만듦) ---------- */
  let W = 0, H = 0, u = 1, hz = 0, bankY = 0, ratio = 1;
  let houses = [], stars = [], clouds = [], farLine = [], nearLine = [], capLine = [];
  function build() {
    const r = seeded(year);   // 해마다 다른 도시
    const line = (base, parts) => { const p = []; for (let x = 0; x <= W + 6; x += 6) p.push([x, base - parts.reduce((s, [a, len, o]) => s + a * H * (.5 + .5 * sin(x / (len * u) + o)), 0)]); return p; };
    // 먼 산: 봉우리가 여럿인 산줄기. 글자가 놓이는 왼쪽은 낮게
    const peak = (x, len, o) => 1 - Math.abs(sin(x / (len * u) + o));
    farLine = []; for (let x = 0; x <= W + 6; x += 6) farLine.push([x, hz - H * (.085 + (.35 + .65 * clamp(x / W * 1.5 - .25)) * (.075 * peak(x, 118, .7) + .05 * peak(x, 47, 2.1) + .022 * peak(x, 17, 0)))]);
    nearLine = line(hz - .045 * H, [[.085, 240, 3.4], [.03, 64, 1], [.007, 17, 0]]);
    const top = min(...farLine.map(p => p[1]));
    capLine = farLine.map(([x, y], i) => [x, y + max(0, (top + .07 * H - y)) * (.5 + .35 * sin(i * 1.3) * sin(i * .5))]);
    stars = Array.from({ length: round(clamp(W * H / 16000, 24, 70)) }, () => [r() * W, r() ** 1.5 * hz * .72, .5 + r() * .9]);

    // 종이를 오린 듯한 구름: 바닥은 평평하고 위는 크기가 다른 둥근 마디
    clouds = [[.1, .17, 1.25], [.47, .085, .8], [.73, .3, 1.5], [.98, .13, 1.05]].map(([x, y, s]) => {
      const bumps = []; let at = 0;
      for (let i = 0, n = 4 + floor(r() * 3); i < n; i++) { const k = (i === 0 || i === n - 1 ? rr(r, 8, 12) : rr(r, 13, 24)) * s * u; at += k * .95; bumps.push([at, k]); at += k * .55; }
      return { x: W * x - at / 2, y: H * y, w: at, bumps };
    });
    houses = [];
    let x = -10 * u, n = 101;
    while (x < W) {
      const flat = r() < .42;   // 아파트
      const w = (flat ? rr(r, 34, 56) : rr(r, 20, 44)) * u, mid = 1 - Math.abs(x / W - .62) * 1.25;
      const h = (flat ? rr(r, 46, 62) : rr(r, 26, 92) * (.55 + .6 * max(0, mid))) * u;
      const house = { x, w, h, flat, no: flat ? n++ : 0, roof: r(), turn: 0, win: [] };
      const sx = (flat ? 6 : 5.4) * u, sy = (flat ? 6.4 : 6.8) * u, ww = (flat ? 3.4 : 2.6) * u, wh = (flat ? 2.6 : 3.4) * u;
      for (let yy = (flat ? 14 : 7) * u; yy < h - 5 * u; yy += sy) for (let xx = 4 * u; xx < w - ww - 2 * u; xx += sx) house.win.push([xx, yy, ww, wh, r(), r()]);
      houses.push(house);
      x += w + rr(r, -3, 9) * u;
    }
    // 마지막 10초에 불이 꺼지는 차례(1~10)를 골고루 나눔
    houses.map(v => [r(), v]).sort((p, q) => p[0] - q[0]).forEach(([, v], i, all) => { v.turn = 1 + floor(i / all.length * 10); });
  }
  const rr = (r, a, c) => a + r() * (c - a);

  /* ---------- 상태 ---------- */
  let year = YEARS.from, time = Date.now(), mode = 'auto', snowing = false, left = 0, happy = false, drawnAt = -1, pal = NIGHT, alt = -30, dark = 1;
  const MODES = { day: 25, dusk: -1, night: -30 };
  function litShare() {   // 시각마다 켜진 창문 비율
    if (happy) return 1;
    if (alt > 1) return 0;
    const d = new Date(time + 9 * 3600e3), h = d.getUTCHours() + d.getUTCMinutes() / 60;
    if (d.getUTCMonth() === 11 && d.getUTCDate() === 31 && h >= 18) return .8;   // 한 해의 마지막 밤
    const at = [[0, .34], [2, .13], [5, .1], [7, .45], [17, .4], [20, .66], [22, .6], [24, .34]];
    const i = at.findIndex(p => p[0] > h), [x0, y0] = at[i - 1], [x1, y1] = at[i];
    return (y0 + (y1 - y0) * (h - x0) / (x1 - x0)) * clamp((1 - alt) / 5);
  }

  /* ---------- 그리기: 큰 그림 ---------- */
  const fillLine = (c, pts, color, floorY) => { c.fillStyle = color; c.beginPath(); c.moveTo(0, floorY); for (const [x, y] of pts) c.lineTo(x, y); c.lineTo(W + 6, floorY); c.fill(); };
  const disc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const spot = p => [W * (.5 + .44 * p.across), hz - (hz - .1 * H) * p.height];

  function paint() {
    drawnAt = time;
    const sky = bodies(time);
    alt = mode === 'auto' ? sky.sun.alt : MODES[mode];
    pal = palette(alt, mode === 'auto' && sky.sun.across < 0);
    dark = clamp((2 - alt) / 8);
    const c = b;
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.globalAlpha = 1;
    c.fillStyle = pal.sky; c.fillRect(0, 0, W, hz + 2);

    const sunOn = mode === 'auto' ? sky.sun.alt > -1.2 : mode !== 'night';
    const sunAt = mode === 'day' ? [W * .95, H * .17] : mode === 'dusk' ? [W * .93, hz - .12 * H] : spot(sky.sun);
    const moonOn = sky.moon.alt > 0 && (mode === 'auto' || mode === 'night');
    const moonAt = spot(sky.moon), sunPower = clamp((alt + 11) / 9);

    c.fillStyle = '#fff';
    for (const [x, y, s] of stars) { c.globalAlpha = clamp((-5 - alt) / 8) * .75; disc(c, x, y, s); }
    c.globalAlpha = 1;
    if (moonOn) moon(c, moonAt[0], moonAt[1], 21 * u, sky.phase);
    if (sunOn) { c.fillStyle = alt < 6 ? '#ffc56b' : '#ffe2a0'; disc(c, sunAt[0], sunAt[1], 27 * u); }
    c.fillStyle = pal.cloud;
    for (const v of clouds) {
      c.beginPath(); c.roundRect(v.x - 10 * u, v.y - 5 * u, v.w + 26 * u, 7 * u, 3.5 * u);
      for (const [at, k] of v.bumps) { c.moveTo(v.x + at - k, v.y); c.arc(v.x + at, v.y, k, PI, 0); }
      c.fill();
    }

    // 산
    fillLine(c, farLine, pal.cap, hz); fillLine(c, capLine, pal.far, hz);
    mast(c, W * .83); fillLine(c, nearLine, pal.near, hz);

    // 강
    c.fillStyle = pal.water; c.fillRect(0, hz, W, H - hz);
    const share = litShare(), r = seeded(7);
    for (const v of houses) house(c, v, share, r);
    const streak = (x, color, a, n, wide) => {
      c.fillStyle = color;
      for (let i = 0; i < n; i++) { c.globalAlpha = a * (1 - i / n); const w = wide * (.5 + r()) * u; c.fillRect(x - w / 2 + (r() - .5) * 5 * u, hz + (6 + i * 6.5) * u, w, 1.8 * u); }
      c.globalAlpha = 1;
    };
    if (moonOn && sunPower < 1) streak(moonAt[0], '#f4ecd0', .55, 13, 30);
    if (sunOn && alt < 12) streak(sunAt[0], '#ffd08a', .6, 13, 40);
    bridge(c);

    // 눈 덮인 강가
    const edge = []; for (let x = 0; x <= W + 6; x += 6) edge.push([x, bankY + 5 * u * sin(x / (190 * u) + 1) + 2 * u * sin(x / (43 * u))]);
    fillLine(c, edge.map(([x, y]) => [x, y - 3 * u]), pal.shade, H); fillLine(c, edge, pal.bank, H);
    const px = W * (W < H ? .8 : .84);
    people(c, px, bankY + 10 * u);
    c.fillStyle = pal.shade; c.beginPath(); c.ellipse(px - 66 * u, bankY + 14 * u, 30 * u, 4.6 * u, 0, 0, TAU); c.fill();
    drawSnowAnimal(c, px - 74 * u, bankY + 14 * u, 1.2 * u, yearInfo(year), mix(pal.bank, '#ffffff', .8), mix(pal.bank, '#ffffff', .3));   // 그해의 띠 동물
    if (still.matches) frameOnce();
  }
  function moon(c, x, y, r, phase) {   // 실제 달 모양
    c.fillStyle = '#f4ecd0'; c.globalAlpha = .06 + .12 * dark; disc(c, x, y, r); c.globalAlpha = 1;
    const grow = phase < .5, k = cos(phase * TAU);
    c.fillStyle = '#f4ecd0'; c.beginPath();
    c.arc(x, y, r, -PI / 2, PI / 2, !grow);
    c.ellipse(x, y, Math.abs(k) * r, r, 0, PI / 2, -PI / 2, grow ? k > 0 : k <= 0);
    c.fill();
  }
  function mast(c, x) {
    const y = nearLine[clamp(round(x / 6), 0, nearLine.length - 1)][1] + 4 * u, h = 62 * u;
    c.strokeStyle = pal.near; c.lineWidth = 1.8 * u; c.beginPath();
    c.moveTo(x - 9 * u, y); c.lineTo(x, y - h); c.lineTo(x + 9 * u, y);
    for (let i = 0; i < 5; i++) { const a = 9 * u * (1 - i / 5), d = 9 * u * (1 - (i + 1) / 5), s = i % 2 ? 1 : -1; c.moveTo(x + a * s, y - h * i / 5); c.lineTo(x - d * s, y - h * (i + 1) / 5); }
    c.moveTo(x, y - h); c.lineTo(x, y - h - 12 * u); c.stroke();
    mastTop = [x, y - h - 12 * u];
  }
  let mastTop = [0, 0];
  function house(c, v, share, r) {
    const y = hz - v.h;
    c.fillStyle = pal.city; c.fillRect(v.x, y, v.w, v.h + 1);
    c.fillStyle = mix(pal.city, '#ffffff', .07); c.fillRect(v.x, y, 3 * u, v.h);   // 왼쪽에서 드는 빛
    c.fillStyle = pal.city;
    if (!v.flat && v.roof < .3) c.fillRect(v.x + v.w * .25, y - 7 * u, v.w * .5, 8 * u);
    else if (!v.flat && v.roof < .45) c.fillRect(v.x + v.w * .6, y - 15 * u, 1.6 * u, 16 * u);
    c.fillStyle = pal.cap; c.globalAlpha = .75; c.fillRect(v.x, y, v.w, 1.8 * u); c.globalAlpha = 1;   // 지붕의 눈
    if (v.flat) { c.fillStyle = mix(pal.city, '#ffffff', .5); c.font = `600 ${7.5 * u}px "Do Hyeon",sans-serif`; c.textAlign = 'center'; c.fillText(v.no, v.x + v.w / 2, y + 10.5 * u); }
    const off = left && v.turn > left;   // 마지막 10초: 차례로 불이 꺼짐
    let on = 0;
    for (const [x, yy, w, h, k, tint] of v.win) {
      const lit = !off && k < share;
      c.fillStyle = lit ? (tint < .72 ? '#ffd27d' : tint < .92 ? '#fff0c6' : '#b9dcff') : mix(pal.city, '#ffffff', .09);
      c.fillRect(v.x + x, y + yy, w, h); on += lit;
    }
    if (on) {
      c.fillStyle = '#ffd27d';
      for (let i = 0; i < 8; i++) { c.globalAlpha = .36 * dark * min(1, on / 8) * (1 - i / 8); const w = v.w * (.25 + .5 * r()); c.fillRect(v.x + (v.w - w) * r(), hz + (5 + i * 6) * u, w, 1.7 * u); }
      c.globalAlpha = 1;
    }
  }
  const deck = () => hz + max(26 * u, (bankY - hz) * .36), span = () => 150 * u;
  function bridge(c) {
    const y = deck(), s = span(), tone = mix(pal.city, pal.water, .18);
    c.strokeStyle = tone; c.fillStyle = tone; c.lineWidth = 4 * u;
    for (let x = -s * .4; x < W + s; x += s) {
      c.beginPath(); c.moveTo(x, y + 26 * u); c.quadraticCurveTo(x + s / 2, y - 14 * u, x + s, y + 26 * u); c.stroke();
      c.fillRect(x - 5 * u, y, 10 * u, 34 * u);
      c.globalAlpha = .35; c.fillRect(x - 12 * u, y + 36 * u, 24 * u, 2 * u); c.globalAlpha = 1;
    }
    c.fillRect(0, y - 3 * u, W, 8 * u);
    c.fillStyle = pal.cap; c.globalAlpha = .55; c.fillRect(0, y - 4 * u, W, 1.5 * u); c.globalAlpha = 1;
    for (let x = -s * .4; x < W + s; x += s / 2) {
      c.fillStyle = tone; c.fillRect(x - .8 * u, y - 20 * u, 1.6 * u, 18 * u);
      c.fillStyle = dark > .3 ? '#ffe6b0' : tone; disc(c, x, y - 21 * u, 2.3 * u);
    }
  }
  function people(c, x, y) {   // 강 건너를 보는 두 사람의 뒷모습
    const one = (px, s, coat, scarf, hat) => {
      const k = s * u;
      c.fillStyle = pal.shade; c.beginPath(); c.ellipse(px + 5 * k, y + 1 * k, 15 * k, 3 * k, 0, 0, TAU); c.fill();
      c.fillStyle = '#141a33'; c.fillRect(px - 6 * k, y - 15 * k, 5 * k, 15 * k); c.fillRect(px + 1 * k, y - 15 * k, 5 * k, 15 * k);
      c.fillStyle = coat; c.beginPath(); c.moveTo(px - 10.5 * k, y - 11 * k); c.quadraticCurveTo(px - 12 * k, y - 38 * k, px - 5 * k, y - 41 * k); c.lineTo(px + 5 * k, y - 41 * k); c.quadraticCurveTo(px + 12 * k, y - 38 * k, px + 10.5 * k, y - 11 * k); c.fill();
      c.fillStyle = '#e8b995'; disc(c, px, y - 48 * k, 6 * k);
      c.fillStyle = hat; c.beginPath(); c.arc(px, y - 49 * k, 7 * k, PI * .94, PI * .06); c.lineTo(px + 6.6 * k, y - 45 * k); c.lineTo(px - 6.6 * k, y - 45 * k); c.fill(); disc(c, px, y - 57 * k, 2.4 * k);
      c.fillStyle = scarf; c.beginPath(); c.roundRect(px - 7 * k, y - 44 * k, 14 * k, 5 * k, 2.5 * k); c.fill(); c.fillRect(px + 2 * k, y - 41 * k, 4.4 * k, 13 * k);
    };
    one(x - 13 * u, 1, '#2b5f8f', '#f0b541', '#f5f1ea'); one(x + 13 * u, .9, '#b23a3a', '#f5f1ea', '#23305e');
  }

  /* ---------- 움직이는 것들 ---------- */
  const rockets = [], sparks = [], flakes = [], cars = [];
  const tones = ['#ffcf5c', '#ff7a5c', '#7fd0ff', '#a5e887', '#ffffff', '#ff9ccd'];
  let fire = 0, partyStart = 0, onpop = () => {};
  for (let i = 0; i < 14; i++) cars.push({ x: Math.random(), v: rnd(.012, .022) * (i % 2 ? 1 : -1) });
  for (let i = 0; i < 130; i++) flakes.push({ x: Math.random(), y: Math.random(), z: rnd(.4, 1), p: rnd(0, 6) });

  function burst(x, y) {
    const c = tones[floor(Math.random() * tones.length)], c2 = Math.random() < .4 ? '#ffffff' : c;
    const n = W < 600 ? 56 : 90, v = min(W, H) * rnd(.5, .85), ring = Math.random() < .25;
    for (let i = 0; i < n && sparks.length < 1000; i++) {
      const a = ring ? i / n * TAU : Math.random() * TAU, k = v * (ring ? .85 : sqrt(rnd(.1, 1)));
      sparks.push({ x, y, vx: cos(a) * k, vy: sin(a) * k, t: 0, life: rnd(1.1, 2), c: i % 4 ? c : c2 });
    }
    onpop();
  }
  function moving(dt, t) {
    // 송신탑 불빛
    if (dark > .2 && floor(t / 900) % 2) { g.fillStyle = '#ff5a4d'; disc(g, mastTop[0], mastTop[1], 2.2 * u); }
    // 물결
    g.fillStyle = mix(pal.water, '#ffffff', .25);
    for (let i = 0; i < 26; i++) {
      const y = hz + (bankY - hz) * ((i * .381) % 1) ** .8 + 4 * u, x = ((i * .6180 + t * .000004 * (1 + i % 3)) % 1) * (W + 80) - 40;
      g.globalAlpha = .28 * (.5 + .5 * sin(t / 1300 + i * 2)); g.fillRect(x, y, (14 + i % 5 * 7) * u, 1.4 * u);
    }
    g.globalAlpha = 1;
    // 다리 위 자동차
    const y = deck();
    for (const v of cars) {
      v.x = (v.x + v.v * dt * 1280 * u / W + 1.04) % 1.04;
      const x = v.x * W - 10 * u, s = v.v > 0 ? 1 : -1;
      g.fillStyle = mix(pal.city, '#ffffff', .2); g.fillRect(x - 5 * u, y - 8 * u, 10 * u, 4 * u); g.fillRect(x - 3 * u, y - 10.5 * u, 6 * u, 3 * u);
      if (dark > .3) { g.fillStyle = '#fff3cf'; g.fillRect(x + s * 5 * u - u, y - 7 * u, 2 * u, 2 * u); g.fillStyle = '#ff5a4d'; g.fillRect(x - s * 5 * u - u, y - 7 * u, 2 * u, 2 * u); }
    }
    if (happy) fireworks(dt, t);
    if (snowing) {
      g.fillStyle = '#fff';
      for (const f of flakes) {
        f.y += dt * (.035 + .05 * f.z); f.x += dt * .012 * sin(t / 1900 + f.p);
        if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
        g.globalAlpha = .45 + .45 * f.z; disc(g, f.x * W, f.y * H, (1 + 1.7 * f.z) * u);
      }
      g.globalAlpha = 1;
    }
  }
  function fireworks(dt, t) {
    const since = time - partyStart;   // 첫 3분은 쉼 없이, 1시까지는 가끔
    if (since < 3600e3 && (fire -= dt) <= 0) {
      fire = since < 180e3 ? rnd(.25, .65) : rnd(2, 4.5);
      const top = rnd(.1, .4) * H, from = hz + 8 * u;
      rockets.push({ x: rnd(.08, .94) * W, y: from, vx: rnd(-30, 30), vy: -sqrt(2 * 480 * (from - top)) });
    }
    const floorY = hz, under = y => floorY + (floorY - y) * .5;   // 강물에 비친 자리
    g.lineCap = 'round';
    const dash = (p, k, w, color, a) => {
      g.strokeStyle = color; g.lineWidth = w; g.globalAlpha = a;
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * k, p.y - p.vy * k + .5); g.stroke();
      const y = under(p.y);
      if (y > floorY && y < bankY) { g.globalAlpha = a * .3; g.beginPath(); g.moveTo(p.x - 3 * u, y); g.lineTo(p.x + 3 * u, y); g.stroke(); }
    };
    for (let i = rockets.length; i--;) {
      const p = rockets[i];
      p.vy += 480 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.vy > -50) { rockets.splice(i, 1); burst(p.x, p.y); } else dash(p, .05, 2.2 * u, '#ffe6b8', 1);
    }
    for (let i = sparks.length; i--;) {
      const p = sparks[i], drag = Math.exp(-2 * dt);
      if ((p.t += dt) > p.life) { sparks[i] = sparks[sparks.length - 1]; sparks.pop(); continue; }
      p.vx *= drag; p.vy = p.vy * drag + 85 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      dash(p, .07, 2.4 * u, p.c, (1 - p.t / p.life) ** .7);
    }
    g.globalAlpha = 1;
  }

  let last = 0, skip = 0;
  function frameOnce(dt = 0, t = 0) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(back, 0, 0);
    g.setTransform(ratio, 0, 0, ratio, 0, 0); moving(dt, t);
  }
  function loop(t) {
    requestAnimationFrame(loop);
    if (still.matches || !W) return;
    if (!happy && t - last < 30) return;   // 평소에는 초당 30장이면 충분
    frameOnce(min(.06, (t - last) / 1000), t); last = t;
  }
  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    W = box.width; H = box.height;
    ratio = min(2, devicePixelRatio || 1, sqrt(6e6 / (W * H)));
    canvas.width = back.width = round(W * ratio); canvas.height = back.height = round(H * ratio);
    u = clamp(min(H / 720, W / 620), .62, 1.7);
    hz = H * (W < H ? .71 : .655); bankY = H - max(82, H * .125);
    build(); paint();
  }
  new ResizeObserver(resize).observe(canvas);
  document.fonts?.ready.then(() => W && paint());
  requestAnimationFrame(loop);

  return {
    bodies,
    get color() { return pal.sky; },
    get snow() { return mix(pal.bank, '#ffffff', .55); },   // 팻말 위에 쌓인 눈
    get bank() { return pal.bank; },
    get wood() { return ['#8d5e3e', '#553521', '#6b4329'].map(c => mix(c, pal.sky, .3 * dark)); },   // 판자, 그늘진 옆면, 나뭇결
    set onpop(f) { onpop = f; },
    time(t) { time = t; if (W && Math.abs(t - drawnAt) > 20000) paint(); },
    look(o) {   // { year, mode, snowing, left, happy, partyStart }
      const was = [year, mode, left, happy].join();
      if ('year' in o && o.year !== year) { year = o.year; if (W) build(); }
      if ('mode' in o) mode = o.mode;
      if ('snowing' in o) snowing = o.snowing;
      if ('left' in o) left = o.left;
      if ('partyStart' in o) partyStart = o.partyStart;
      if ('happy' in o && o.happy !== happy) { happy = o.happy; fire = 0; rockets.length = sparks.length = 0; }
      if (W && was !== [year, mode, left, happy].join()) paint();
    }
  };
}
