// 새해 카운트다운 화면. 공개 페이지와 테스트 페이지가 이 파일을 같이 씁니다.
// options.shift: 테스트 페이지에서만 넘기는 함수. 시계를 몇 ms 옮길지 돌려줍니다.
function startCountdown(options = {}) {
  const HOME = 'https://eunyool10.github.io/new-year-countdown/';
  const KST = 9 * 3600e3;
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const two = n => String(n).padStart(2, '0');

  document.body.insertAdjacentHTML('afterbegin', '<canvas id="sky" aria-hidden="true"></canvas>');
  const app = document.getElementById('app');
  app.dataset.ready = '0';
  app.innerHTML = `
    <h1></h1>
    <section class="face count">
      <p class="days"></p>
      <div class="clock" role="timer"><span></span><i></i><span></span><i></i><span></span></div>
      <p class="until"></p>
    </section>
    <section class="face final" aria-live="assertive"><b></b></section>
    <section class="face happy" aria-live="polite">
      <p class="year"></p>
      <p class="words" lang="en"><span>Happy</span> <span>New</span> <span>Year</span></p>
    </section>
    <div class="tools">
      <button type="button" id="full">전체 화면</button>
      <button type="button" id="share">공유</button>
      <button type="button" id="sound" aria-pressed="false">소리 켜기</button>
    </div>`;
  const $ = s => app.querySelector(s);
  const title = $('h1'), days = $('.days'), digits = app.querySelectorAll('.clock span'), until = $('.until');
  const last = $('.final b'), year = $('.year');

  /* ---------- 시계: 기기 시계 대신 사이트 서버의 시각을 기준으로 ---------- */
  let base = Date.now(), mark = performance.now(), gap = base - mark, syncing = null;
  const real = () => base + performance.now() - mark;
  const now = () => real() + (options.shift ? options.shift() : 0);
  function setClock(offset) {
    const p = performance.now(), d = Date.now();
    base = d + offset; mark = p; gap = d - p;
  }
  async function readServer() {
    // 서버 시각은 초 단위라서, 여러 번 물어 겹치는 범위로 좁힙니다.
    let lo = -Infinity, hi = Infinity;
    for (let i = 0; i < 6; i++) {
      const sent = Date.now();
      const res = await fetch(location.pathname, { method: 'HEAD', cache: 'no-store' });
      const got = Date.now(), server = Date.parse(res.headers.get('date'));
      if (!server) throw new Error('no date');
      lo = Math.max(lo, server - got);
      hi = Math.min(hi, server + 1000 - sent);
      if (lo > hi) throw new Error('clock moved');
      if (hi - lo < 250) break;
      await new Promise(r => setTimeout(r, 170));
    }
    return (lo + hi) / 2;
  }
  function sync() {
    syncing ??= readServer().then(setClock, () => {
      // 서버에 닿지 않으면(인터넷 끊김, 파일로 직접 열기) 기기 시계를 씁니다.
      if (app.dataset.ready === '0') setClock(0);
    }).finally(() => { syncing = null; tick(); });
    return syncing;
  }

  /* ---------- 화면 ---------- */
  const seoul = t => new Date(t + KST);                 // getUTC…로 읽으면 서울 날짜
  const newYear = y => Date.UTC(y, 0, 1) - KST;         // 서울 1월 1일 0시
  const week = '일월화수목금토';
  const dateText = y => `${y}년 1월 1일 ${week[new Date(Date.UTC(y, 0, 1)).getUTCDay()]}요일`;
  const put = (el, v) => { if (el.textContent !== v) el.textContent = v; };
  let phase = '', number = 0, timer = 0;

  function tick() {
    clearTimeout(timer);
    const t = now(), d = seoul(t), y = d.getUTCFullYear();
    let wait = 1000;
    if (d.getUTCMonth() === 0 && d.getUTCDate() === 1) {   // 1월 1일 하루 동안
      put(year, String(y));
      enter('happy', t - newYear(y) < 5000);
    } else {
      const left = newYear(y + 1) - t, s = Math.ceil(left / 1000);
      wait = left % 1000 + 4;                              // 초가 바뀌는 순간에 맞춤
      if (s <= 10) {
        enter('final');
        if (s !== number) { number = s; last.textContent = s; pop(); beep(); }
      } else {
        const n = Math.floor(s / 86400);
        put(title, `${y + 1} 새해`);
        if (days.dataset.n !== String(n)) {
          days.dataset.n = n;
          days.innerHTML = `${n}<span>일</span>`;
          days.hidden = n === 0;
        }
        [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((v, i) => put(digits[i], two(v)));
        put(until, `${dateText(y + 1)}까지 남은 시간 (서울 시간)`);
        enter('count');
      }
    }
    timer = setTimeout(tick, wait);
  }
  function enter(next, live) {
    if (next === phase) return;
    phase = next; number = 0;
    app.dataset.phase = next;
    stopBells(); sparks.length = rockets.length = 0;
    if (next === 'happy') {
      party = performance.now() + (live ? 60000 : 0);
      fire = 0;
      if (live) ringMany(options.shift ? 3 : 33);          // 제야의 종은 서른세 번
    }
  }
  function pop() {
    if (!still.matches) last.animate([{ transform: 'scale(1.18)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }

  /* ---------- 밤하늘과 불꽃 ---------- */
  const sky = document.getElementById('sky'), g = sky.getContext('2d');
  const stars = [], rockets = [], sparks = [];
  const tones = ['#ffd166', '#ff6b5e', '#7cc4ff', '#9be38a', '#ffffff', '#ff9ecb'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  let W = 0, H = 0, before = 0, fire = 0, party = 0;

  function resize() {
    const r = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    sky.width = W * r; sky.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
    const want = Math.round(Math.min(170, 45 + W * H / 13000));
    while (stars.length < want) stars.push({ x: Math.random(), y: Math.random(), z: Math.random() ** 2.2, p: rnd(0, 6.3) });
    stars.length = want;
    if (still.matches) draw(0);
  }
  function burst(x, y) {
    const c = tones[Math.floor(Math.random() * tones.length)], c2 = Math.random() < .35 ? '#ffffff' : c;
    const n = W < 600 ? 60 : 95, v = Math.min(W, H) * rnd(.6, .95);
    for (let i = 0; i < n && sparks.length < 1100; i++) {
      const a = Math.random() * 6.283, k = v * Math.sqrt(rnd(.15, 1));
      sparks.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k, t: 0, life: rnd(1.1, 2.1), c: i % 4 ? c : c2 });
    }
  }
  function draw(dt) {
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#d5e4ee';
    for (const s of stars) {                               // 큰 별이 더 빨리 흐름
      s.y += dt * (.003 + s.z * .012); s.x += dt * (.001 + s.z * .003);
      if (s.y > 1.01) { s.y = -.01; s.x = Math.random(); }
      if (s.x > 1.01) s.x = -.01;
      s.p += dt * 1.3;
      g.globalAlpha = .55 + .4 * s.z + .12 * Math.sin(s.p);
      g.beginPath(); g.arc(s.x * W, s.y * H, .6 + s.z * 3.1, 0, 6.283); g.fill();
    }
    g.globalAlpha = 1;
    if (phase !== 'happy' || still.matches) return;

    if ((fire -= dt) <= 0) {
      const busy = performance.now() < party;              // 처음 1분은 자주, 그 뒤로는 가끔
      fire = busy ? rnd(.22, .6) : rnd(1.6, 3.2);
      const top = rnd(.12, .5) * H, speed = Math.sqrt(2 * 520 * (H - top));
      rockets.push({ x: rnd(.1, .9) * W, y: H, vx: rnd(-40, 40), vy: -speed, c: '#ffe9c4' });
    }
    g.lineCap = 'round'; g.lineWidth = 2;
    for (let i = rockets.length; i--;) {
      const r = rockets[i];
      r.vy += 520 * dt; r.x += r.vx * dt; r.y += r.vy * dt;
      if (r.vy > -60) { burst(r.x, r.y); rockets.splice(i, 1); continue; }
      g.strokeStyle = r.c; g.beginPath(); g.moveTo(r.x, r.y); g.lineTo(r.x - r.vx * .05, r.y - r.vy * .05); g.stroke();
    }
    for (let i = sparks.length; i--;) {
      const p = sparks[i], drag = Math.exp(-2.1 * dt);
      if ((p.t += dt) > p.life) { sparks[i] = sparks[sparks.length - 1]; sparks.pop(); continue; }
      p.vx *= drag; p.vy = p.vy * drag + 95 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      g.globalAlpha = (1 - p.t / p.life) ** .8; g.strokeStyle = p.c; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .07, p.y - p.vy * .07 + .5); g.stroke();
    }
    g.globalAlpha = 1;
  }
  function frame(t) {
    if (!still.matches) draw(Math.min(.05, (t - before) / 1000));
    before = t;
    requestAnimationFrame(frame);
  }

  /* ---------- 소리 ---------- */
  let audio = null, out = null, on = false, bells = [];
  function tone(f, v, len) {
    const t = audio.currentTime, o = audio.createOscillator(), a = audio.createGain();
    o.frequency.value = f;
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + .012); a.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(a).connect(out); o.start(t); o.stop(t + len);
  }
  function beep() { if (on) { tone(880, .22, .16); tone(1760, .06, .1); } }
  function bell() {   // 조금 어긋난 두 낮은 음이 겹쳐 종소리가 웅웅거립니다(맥놀이)
    if (on) for (const a of [[98, .34, 9], [98.7, .3, 9], [196.5, .2, 6], [262, .13, 4.5], [371, .09, 3], [528, .05, 1.8], [742, .03, .9]]) tone(...a);
  }
  function stopBells() { bells.forEach(clearTimeout); bells = []; }
  function ringMany(n) { for (let i = 0; i < n; i++) bells.push(setTimeout(bell, i * 5000)); }
  $('#sound').onclick = async e => {
    const b = e.currentTarget;
    on = !on;
    try {
      if (!audio) {
        audio = new (window.AudioContext || window.webkitAudioContext)();
        out = audio.createDynamicsCompressor(); out.connect(audio.destination);
      }
      await (on ? audio.resume() : audio.suspend());
    } catch { on = false; }
    b.setAttribute('aria-pressed', on);
    b.textContent = on ? '소리 끄기' : '소리 켜기';
    beep();
  };

  /* ---------- 단추 ---------- */
  const full = $('#full'), share = $('#share');
  let lock = null, rest = 0;
  full.hidden = !document.fullscreenEnabled;
  full.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
  function wake() {
    document.body.classList.remove('idle'); clearTimeout(rest);
    if (document.fullscreenElement) rest = setTimeout(() => document.body.classList.add('idle'), 3000);
  }
  for (const e of ['pointermove', 'pointerdown', 'keydown']) addEventListener(e, wake);
  async function keepAwake() {   // 전체 화면으로 켜 두는 동안 화면이 꺼지지 않게
    try {
      if (document.fullscreenElement && !document.hidden) lock = await navigator.wakeLock.request('screen');
      else { await lock?.release(); lock = null; }
    } catch {}
  }
  document.addEventListener('fullscreenchange', () => {
    full.textContent = document.fullscreenElement ? '전체 화면 끄기' : '전체 화면';
    wake(); keepAwake();
  });
  let told = 0;
  share.onclick = async () => {
    let text = '주소를 복사했어요';
    try {
      if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({ title: '새해 카운트다운', url: HOME });
      await navigator.clipboard.writeText(HOME);
    } catch (e) {
      if (e.name === 'AbortError') return;
      text = '복사하지 못했어요';
    }
    share.textContent = text;
    clearTimeout(told); told = setTimeout(() => { share.textContent = '공유'; }, 2000);
  };

  /* ---------- 시작 ---------- */
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { sync(); keepAwake(); } });
  setInterval(() => {   // 기기 시계를 바꾸거나 절전에서 깨어나면 서버 시각을 다시 확인
    if (Math.abs(Date.now() - performance.now() - gap) > 1500) sync();
  }, 1000);
  setInterval(sync, 10 * 60e3);
  resize();
  requestAnimationFrame(frame);
  Promise.race([sync(), new Promise(r => setTimeout(r, 2500))]).then(() => { app.dataset.ready = '1'; tick(); });

  return { now, real, newYear, seoul, refresh() { phase = ''; tick(); } };
}
