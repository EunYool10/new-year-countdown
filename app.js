// 새해 카운트다운. 공개 페이지와 테스트 페이지가 이 파일을 같이 씁니다.
// options.shift: 테스트 페이지에서만 넘기는 함수. 시계를 몇 ms 옮길지 돌려줍니다.
// options.admin: 테스트 페이지에서만 넘기는 댓글 관리 열쇠
// 공개 페이지는 <script data-start>로 부르고, 테스트 페이지는 비밀번호를 맞힌 뒤 직접 부릅니다.
function startCountdown(options = {}) {
  const HOME = 'https://eunyool10.github.io/new-year-countdown/';
  const PROFILE = 'https://eunyool10.github.io/link-collection/', REPO = 'https://github.com/EunYool10/new-year-countdown';
  const KST = 9 * 3600e3, DAY = 864e5;
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const two = n => String(n).padStart(2, '0');
  const comma = n => n.toLocaleString('ko-KR');

  const app = document.getElementById('app');
  app.dataset.ready = '0';
  app.innerHTML = `
    <canvas id="scene" aria-hidden="true"></canvas>
    <div class="stage">
      <header><h1></h1><p class="when"><span></span><span></span></p></header>
      <section class="face count" role="timer" aria-label="새해까지 남은 시간">
        <div class="clock">
          <div class="unit days"><b></b><small>일</small></div>
          <div class="unit"><b></b><small>시간</small></div>
          <div class="unit"><b></b><small>분</small></div>
          <div class="unit secs"><b></b><em aria-hidden="true"></em><small>초</small></div>
        </div>
        <p class="now"></p>
      </section>
      <section class="face final" aria-live="assertive"><b></b></section>
      <section class="face happy" aria-live="polite">
        <p class="year"><b></b><span></span></p>
        <p class="words" lang="en"><span>Happy</span> <span>New</span> <span>Year</span></p>
        <p class="vow"></p>
        <p class="next"></p>
      </section>
      <div class="tools">
        <button type="button" id="full"></button>
        <button type="button" id="share"></button>
        <button type="button" id="sound" aria-pressed="false"></button>
        <button type="button" id="chat" aria-expanded="false" aria-controls="talk"></button>
        <button type="button" id="more" aria-expanded="false" aria-controls="drawer"></button>
      </div>
      <p class="credit">제작 <a href="${PROFILE}" data-leave>은율</a></p>
    </div>
    <aside id="drawer" aria-label="자세히" hidden>
      <div class="top"><h2>자세히</h2><button type="button" class="close"></button></div>
      <section>
        <h3>남은 시간을 한 단위로</h3>
        <dl><div><dt>시간</dt><dd id="allH"></dd></div><div><dt>분</dt><dd id="allM"></dd></div><div><dt>초</dt><dd id="allS"></dd></div></dl>
      </section>
      <section>
        <h3 id="yearName"></h3>
        <div class="bar"><i id="yearBar"></i></div>
        <p class="line"><span id="yearPart"></span><span id="yearDay"></span></p>
      </section>
      <section>
        <h3>시각 맞추기</h3>
        <dl><div><dt>기준</dt><dd id="syncFrom"></dd></div><div><dt>오차</dt><dd id="syncError"></dd></div><div><dt>이 기기 시계</dt><dd id="syncDevice"></dd></div></dl>
        <button type="button" id="resync"></button>
      </section>
      <section id="future">
        <h3>앞으로의 새해</h3>
        <table><thead><tr><th>해</th><th>띠</th><th>1월 1일</th><th>디데이</th></tr></thead><tbody id="years"></tbody></table>
        <button type="button" id="allYears"></button>
      </section>
      <section>
        <h3>세계의 새해</h3>
        <table><thead><tr><th>나라</th><th>지금</th><th>새해까지</th></tr></thead><tbody id="world"></tbody></table>
      </section>
      <section>
        <h3><label for="vow">새해 다짐</label></h3>
        <input id="vow" type="text" maxlength="40" placeholder="예: 매일 30분 걷기" autocomplete="off">
        <p class="hint">0시가 되면 화면에 나옵니다. 이 기기에만 저장돼요.</p>
      </section>
      <section>
        <h3>화면과 소리</h3>
        <div class="row"><label for="sky">하늘</label><select id="sky"><option value="auto">지금 서울 하늘</option><option value="day">낮</option><option value="dusk">해 질 녘</option><option value="night">밤</option></select></div>
        <div class="row"><label for="cents">1/100초 보기</label><input id="cents" type="checkbox" role="switch"></div>
        <div class="row"><label for="snow">눈 내리기</label><input id="snow" type="checkbox" role="switch"></div>
        <div class="row"><label for="volume">소리 크기</label><input id="volume" type="range" min="0" max="100" step="5"></div>
      </section>
      <section>
        <h3>잊지 않게</h3>
        <button type="button" id="ics"></button>
        <p class="hint">12월 31일 밤 11시 50분 알림이 든 일정 파일을 받습니다.</p>
      </section>
      <section>
        <h3>만든 사람</h3>
        <dl><div><dt>제작</dt><dd><a href="${PROFILE}" data-leave>은율</a></dd></div></dl>
      </section>
      <section>
        <h3>약관과 정책</h3>
        <ul class="links">
          <li><a href="${HOME}privacy.html" target="_blank">개인정보 처리방침</a></li>
          <li><a href="${HOME}terms.html" target="_blank">이용약관</a></li>
          <li><a href="${REPO}/issues" data-leave>문의 게시판</a></li>
          <li><a href="${REPO}/security/policy" data-leave>보안 정책</a></li>
        </ul>
        <p class="hint">© 2026 은율. 그림, 소리, 코드의 권리는 은율에게 있어요. 글꼴 Pretendard와 도현체는 SIL Open Font License 1.1을 따라요.</p>
      </section>
    </aside>
    <aside id="talk" aria-label="댓글" hidden></aside>
    <dialog id="leave" aria-labelledby="leaveTitle">
      <h2 id="leaveTitle">외부 사이트로 이동할까요?</h2>
      <p id="leaveUrl"></p>
      <div><button type="button" id="leaveNo">취소</button><button type="button" id="leaveYes">이동</button></div>
    </dialog>`;
  const $ = s => app.querySelector(s);
  const put = (el, v) => { if (el.textContent !== v) el.textContent = v; };
  dress($('#full'), 'full', '전체 화면'); dress($('#share'), 'share', '공유'); dress($('#sound'), 'mute', '소리 켜기'); dress($('#chat'), 'chat', '댓글'); dress($('#more'), 'more', '자세히');
  dress($('#resync'), 'sync', '다시 맞추기'); dress($('#ics'), 'date', '캘린더에 추가');
  const title = $('h1'), [head1, head2] = $('.when').children, under = $('.now'), days = $('.days'), cents = $('.secs em');
  const units = [...app.querySelectorAll('.unit b')], last = $('.final b'), drawer = $('#drawer'), tools = $('.tools');
  const theme = document.querySelector('meta[name=theme-color]');
  sign($('.credit'), 8);
  // 숫자마다 같은 너비의 칸에 넣어 글자가 흔들리지 않게 함
  function digits(el, text) {
    if (el.childElementCount !== text.length) el.innerHTML = '<i></i>'.repeat(text.length);
    for (let i = 0; i < text.length; i++) put(el.children[i], text[i]);
  }

  /* ---------- 설정(이 기기에만 저장) ---------- */
  const KEY = 'countdown-settings';
  const set = { sky: 'auto', cents: true, snow: false, volume: 70, vow: '' };
  try { Object.assign(set, JSON.parse(localStorage.getItem(KEY))); } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch {} };
  const fine = () => set.cents && !still.matches;

  const scene = createScene($('#scene'));
  scene.look({ mode: set.sky, snowing: set.snow });

  /* ---------- 시계 ----------
     기기 시계를 쓰지 않고, 사이트 서버가 응답에 적는 시각에 맞춥니다.
     서버 시각은 초 단위라서 "초가 바뀌는 순간"을 노려 여러 번 물어 범위를 반씩 좁힙니다.
     서버 시각 = performance.now() + offset, 오차는 남은 범위의 절반입니다. */
  let offset = Date.now() - performance.now(), gap = offset, error = Infinity, syncedAt = 0, syncing = null, state = 'wait';
  const real = () => performance.now() + offset;
  const now = () => real() + (options.shift ? options.shift() : 0);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function measure(apply) {
    let lo = -Infinity, hi = Infinity, trip = 400;
    for (let i = 0; i < 12; i++) {
      if (i) {   // 다음 요청이 서버에서 초가 바뀌는 순간에 닿도록 기다림
        const ahead = performance.now() + 15, mid = (lo + hi) / 2 + trip / 2;
        await sleep(15 + (1000 - (ahead + mid) % 1000) % 1000);
      }
      const sent = performance.now();
      const res = await fetch(location.pathname, { method: 'HEAD', cache: 'no-store' });
      const got = performance.now(), server = Date.parse(res.headers.get('date'));
      if (!server) throw new Error('no date');
      trip = Math.min(trip, got - sent);
      const a = server - got, b = server + 1000 - sent;
      if (a > hi + 60 || b < lo - 60) throw new Error('clock moved');
      lo = Math.max(lo, Math.min(a, hi)); hi = Math.min(hi, Math.max(b, lo));
      apply((lo + hi) / 2, (hi - lo) / 2, false);
      if (hi - lo < Math.max(16, trip * 1.15)) break;
    }
    apply((lo + hi) / 2, Math.max(5, (hi - lo) / 2), true);
  }
  function sync() {
    syncing ??= (async () => {
      const first = state !== 'ok';
      gap = Date.now() - performance.now();
      for (let round = 0; round < 2; round++) {
        try {
          await measure((o, e, done) => {
            if (!done && !first) return;        // 이미 맞춘 뒤에는 끝난 값만 씀
            offset = o; error = e; state = done ? 'ok' : 'tune'; syncedAt = performance.now();
            begin();
          });
          return true;
        } catch {}
      }
      if (first) { offset = gap; error = Infinity; state = 'device'; }   // 서버에 닿지 않음
      return false;
    })().finally(() => { syncing = null; begin(); tick(); });
    return syncing;
  }
  function begin() { if (app.dataset.ready === '0') { app.dataset.ready = '1'; tick(); } }

  /* ---------- 날짜 ---------- */
  const seoul = t => new Date(t + KST);             // getUTC…로 읽으면 서울 날짜
  const newYear = y => Date.UTC(y, 0, 1) - KST;     // 서울 1월 1일 0시
  const weekday = d => '일월화수목금토'[d.getUTCDay()] + '요일';

  /* ---------- 화면 ---------- */
  let phase = '', number = 0, timer = 0, goal = 0, shade = '', shownYear = 0;
  const errorText = () => (Math.ceil(error / 10) / 100).toFixed(2);
  function tick() {
    if (app.dataset.ready === '0') return;
    clearTimeout(timer);
    const t = now(), d = seoul(t), y = d.getUTCFullYear(), first = d.getUTCMonth() === 0 && d.getUTCDate() === 1;
    const left = newYear(y + 1) - t, s = Math.ceil(left / 1000);
    goal = newYear(y + 1);
    const target = first ? y : y + 1, info = yearInfo(target);   // 화면이 나타내는 해
    if (target !== shownYear) { shownYear = target; app.style.setProperty('--gold', info.accent); }
    scene.look({ year: target });
    const clockLine = `서울 ${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일 ${weekday(d)} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())}`;
    if (first) {                                     // 1월 1일 하루 동안
      put(head1, clockLine); put(head2, '');
      put($('.year b'), String(y)); put($('.year span'), info.title);
      put($('.vow'), set.vow); $('.happy').classList.toggle('vowed', !!set.vow);
      put($('.next'), `${y + 1}년 새해까지 ${Math.floor((s - 1) / 86400)}일 ${two(Math.floor(s / 3600) % 24)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`);
      scene.look({ happy: t - newYear(y) < 3600e3, left: 0, partyStart: newYear(y) });
      enter('happy', t - newYear(y) < 5000);
    } else if (s <= 10) {
      enter('final');
      scene.look({ happy: false, left: s });         // 도시의 불이 차례로 꺼짐
      if (s !== number) { number = s; last.textContent = s; pop(); beep(); }
    } else {
      scene.look({ happy: false, left: 0 });
      put(title, `${y + 1}년 새해까지`);
      put(head1, `${y + 1}년 1월 1일 ${weekday(new Date(Date.UTC(y + 1, 0, 1)))} 0시, 서울 시간`);
      put(head2, info.title);
      put(under, clockLine);
      enter('count');
      numbers(left);
    }
    scene.time(t);
    if (shade !== scene.color) { shade = scene.color; app.style.setProperty('--sky', shade); for (const [k, v] of [['--snow', scene.snow], ['--bank', scene.bank], ...scene.wood.map((c, i) => [['--wood', '--side', '--grain'][i], c])]) app.style.setProperty(k, v); if (theme) theme.content = shade; }
    details();
    // 남은 시간의 초와 시계의 초는 같은 순간에 바뀌므로 한 번만 맞추면 됨
    timer = setTimeout(tick, 1000 - ((t % 1000) + 1000) % 1000 + 3);
  }
  function numbers(left) {
    // 1/100초를 보일 때는 내림, 초만 보일 때는 올림: 어느 쪽이든 0이 되는 순간이 0시
    const ms = Math.max(0, left), s = fine() ? Math.floor(ms / 1000) : Math.ceil(ms / 1000), n = Math.floor(s / 86400);
    days.hidden = n === 0;
    days.parentElement.classList.toggle('long', n > 99);
    cents.hidden = !fine();
    digits(units[0], String(n)); digits(units[1], two(Math.floor(s / 3600) % 24)); digits(units[2], two(Math.floor(s / 60) % 60)); digits(units[3], two(s % 60));
    if (fine()) digits(cents, two(Math.floor(ms / 10) % 100));
  }
  (function run() {   // 1/100초는 화면이 그려질 때마다
    requestAnimationFrame(run);
    if (phase === 'count' && fine()) numbers(goal - now());
  })();
  function enter(next, live) {
    if (next === phase) return;
    phase = next; number = 0;
    app.dataset.phase = next;
    stopBells();
    if (next === 'final' && sheet.matches) show('');   // 폰에서는 마지막 10초를 크게
    if (next === 'happy' && live) ringMany(options.shift ? 3 : 33);   // 제야의 종은 서른세 번
  }
  function pop() {
    if (!still.matches) last.animate([{ transform: 'scale(1.16)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }

  /* ---------- 자세히 ---------- */
  // 나라마다 하나. 시간대가 여럿인 나라는 도시를 함께 적음
  const cities = [['뉴질랜드', 'Pacific/Auckland'], ['호주 시드니', 'Australia/Sydney'], ['대한민국', 'Asia/Seoul'], ['일본', 'Asia/Tokyo'], ['중국', 'Asia/Shanghai'],
    ['베트남', 'Asia/Ho_Chi_Minh'], ['인도', 'Asia/Kolkata'], ['두바이', 'Asia/Dubai'], ['프랑스', 'Europe/Paris'], ['영국', 'Europe/London'],
    ['미국 뉴욕', 'America/New_York'], ['미국 LA', 'America/Los_Angeles'], ['미국 하와이', 'Pacific/Honolulu']]
    .map(([name, zone]) => ({ name, f: new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }) }));
  function local(city, t) {   // 그 도시의 벽시계를 UTC처럼 읽을 수 있는 값으로
    const p = {}; for (const { type, value } of city.f.formatToParts(t)) p[type] = +value;
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  }
  function details() {
    if (drawer.hidden) return;
    const t = now(), y = seoul(t).getUTCFullYear(), start = newYear(y), end = newYear(y + 1), left = end - t;
    put($('#allH'), comma(Math.floor(left / 3600e3)) + '시간');
    put($('#allM'), comma(Math.floor(left / 60e3)) + '분');
    put($('#allS'), comma(Math.floor(left / 1000)) + '초');
    const part = (t - start) / (end - start) * 100;
    put($('#yearName'), `${y}년이 지나간 만큼`);
    $('#yearBar').style.width = part + '%';
    put($('#yearPart'), (Math.floor(part * 1e5) / 1e5).toFixed(5) + '%');
    put($('#yearDay'), `${Math.round((end - start) / DAY)}일 중 ${Math.floor((t - start) / DAY) + 1}번째 날`);

    put($('#syncFrom'), { wait: '맞추는 중', tune: '서버 시각, 맞추는 중', ok: '서버 시각', device: '이 기기 시계' }[state]);
    put($('#syncError'), error < Infinity ? `±${errorText()}초` : '알 수 없음');
    const off = Date.now() - real();
    put($('#syncDevice'), error === Infinity ? '비교할 수 없음' : Math.abs(off) <= Math.max(50, error) ? '정확함' : `${(Math.abs(off) / 1000).toFixed(2)}초 ${off > 0 ? '빠름' : '느림'}`);

    // 2050년까지의 새해. 지난 해는 목록에서 빠짐
    const today = Math.floor((t + KST) / DAY) * DAY - KST, key = [y, today, allYears].join();
    if (key !== listed) {
      listed = key;
      const list = []; for (let n = Math.max(y + 1, YEARS.from); n <= YEARS.to; n++) list.push(n);
      $('#future').hidden = !list.length;
      $('#allYears').hidden = list.length <= 5;
      dress($('#allYears'), allYears ? 'up' : 'down', allYears ? '접기' : `${YEARS.to}년까지 모두 보기`);
      $('#years').innerHTML = (allYears ? list : list.slice(0, 5)).map(n => `<tr><td>${n}년</td><td>${yearInfo(n).short}</td><td>${weekday(new Date(Date.UTC(n, 0, 1)))}</td><td>D-${comma((newYear(n) - today) / DAY)}</td></tr>`).join('');
    }

    const sec = Math.floor(t / 1000) * 1000;
    $('#world').innerHTML = cities.map(c => {
      const here = local(c, sec), w = new Date(here), done = w.getUTCMonth() === 0 && w.getUTCDate() === 1;
      const m = Math.ceil((Date.UTC(w.getUTCFullYear() + 1, 0, 1) - here) / 60e3), dd = Math.floor(m / 1440), hh = Math.floor(m / 60) % 24;
      const rest = done ? '새해예요' : `${dd ? dd + '일 ' : ''}${hh}시간 ${m % 60}분`;
      return { at: done ? -1 : m, row: `<tr${c.name === '대한민국' ? ' class="me"' : ''}><td>${c.name}</td><td>${w.getUTCMonth() + 1}/${w.getUTCDate()} ${two(w.getUTCHours())}:${two(w.getUTCMinutes())}</td><td>${rest}</td></tr>` };
    }).sort((a, b) => a.at - b.at).map(v => v.row).join('');
  }
  let allYears = false, listed = '';
  $('#allYears').onclick = () => { allYears = !allYears; details(); };

  /* ---------- 옆에서 여는 칸: 자세히, 댓글. 한 번에 하나만 ---------- */
  const sheet = matchMedia('(max-width:640px)'), coarse = matchMedia('(pointer:coarse)');
  const talk = createTalk($('#talk'), { real, admin: options.admin });
  let opened = '';
  function show(name) {
    if (name === opened) return;
    const before = opened; opened = name;
    drawer.hidden = name !== 'more';
    if (name === 'chat') talk.open(); else if (before === 'chat') talk.close();
    app.classList.toggle('open', !!name);
    for (const id of ['more', 'chat']) $('#' + id).setAttribute('aria-expanded', name === id);
    if (name === 'more') details();
    if (name === 'chat' && !coarse.matches) $('#say').focus({ preventScroll: true });
    else (name ? $(name === 'more' ? '#drawer .close' : '#talk .close') : $('#' + before)).focus({ preventScroll: true });
    wake();
  }
  const toggle = name => show(opened === name ? '' : name);
  $('#more').onclick = () => toggle('more');
  $('#chat').onclick = () => toggle('chat');
  for (const b of app.querySelectorAll('.close')) { dress(b, 'close', '닫기'); b.onclick = () => show(''); }
  $('.stage').addEventListener('click', e => { if (opened && sheet.matches && !e.target.closest('a,button')) show(''); });   // 폰에서는 바깥을 눌러도 닫힘
  // 아이폰은 자판이 올라와도 화면 크기가 그대로라서, 가려진 만큼 칸을 올림
  const seen = window.visualViewport;
  if (seen) for (const e of ['resize', 'scroll']) seen.addEventListener(e, () => app.style.setProperty('--kb', seen.scale > 1.01 ? '0px' : Math.max(0, Math.round(innerHeight - seen.height - seen.offsetTop)) + 'px'));

  $('#resync').onclick = async e => {
    const b = e.currentTarget; b.disabled = true; dress(b, 'sync', '맞추는 중');
    const ok = await sync();
    dress(b, ok ? 'done' : 'fail', ok ? '맞췄어요' : '서버에 닿지 않아요');
    setTimeout(() => { b.disabled = false; dress(b, 'sync', '다시 맞추기'); }, 1800);
  };

  /* ---------- 바깥 링크: 이동할지 먼저 묻기 ---------- */
  const leave = $('#leave');
  let leaveTo = '';
  app.addEventListener('click', e => {
    const a = e.target.closest('a[data-leave]');
    if (!a) return;
    e.preventDefault();
    leaveTo = a.href;
    $('#leaveUrl').textContent = leaveTo.replace(/^https:\/\/|\/$/g, '');
    leave.showModal();
  });
  $('#leaveNo').onclick = () => leave.close();
  $('#leaveYes').onclick = () => { leave.close(); window.open(leaveTo, '_blank', 'noopener'); };

  /* ---------- 끌기 막기 ---------- */
  for (const e of ['dragstart', 'selectstart']) document.addEventListener(e, v => { if (!v.target.closest?.('input')) v.preventDefault(); });

  /* ---------- 설정 칸 ---------- */
  const sky = $('#sky'), centBox = $('#cents'), snow = $('#snow'), volume = $('#volume'), vow = $('#vow');
  sky.value = set.sky; centBox.checked = set.cents; snow.checked = set.snow; volume.value = set.volume; vow.value = set.vow;
  sky.onchange = () => { set.sky = sky.value; scene.look({ mode: set.sky }); save(); tick(); };
  snow.onchange = () => { set.snow = snow.checked; scene.look({ snowing: set.snow }); save(); };
  centBox.onchange = () => { set.cents = centBox.checked; save(); tick(); };
  vow.oninput = () => { set.vow = vow.value.trim(); put($('.vow'), set.vow); $('.happy').classList.toggle('vowed', !!set.vow); save(); };
  volume.oninput = () => { set.volume = +volume.value; if (out) out.gain.value = set.volume / 100; save(); };
  volume.onchange = () => beep();

  $('#ics').onclick = () => {
    const y = seoul(now()).getUTCFullYear() + 1, at = newYear(y), z = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, '');
    const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//new-year-countdown//KO', 'BEGIN:VEVENT', `UID:new-year-${y}@eunyool10.github.io`, `DTSTAMP:${z(real())}`, `DTSTART:${z(at - 600e3)}`, `DTEND:${z(at + 600e3)}`,
      `SUMMARY:${y}년 새해 카운트다운`, `URL:${HOME}`, `DESCRIPTION:${HOME}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${y}년 새해까지 10분`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })); a.download = `새해-카운트다운-${y}.ics`;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  };

  /* ---------- 소리 ---------- */
  let audio = null, out = null, on = false, bells = [], noise = null;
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
  scene.onpop = () => {   // 멀리서 터지는 불꽃
    if (!on) return;
    if (!noise) { noise = audio.createBuffer(1, audio.sampleRate * .6, audio.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / d.length * 7); }
    const s = audio.createBufferSource(), f = audio.createBiquadFilter(), a = audio.createGain();
    s.buffer = noise; s.playbackRate.value = .6 + Math.random() * .5; f.type = 'lowpass'; f.frequency.value = 420; a.gain.value = .3;
    s.connect(f).connect(a).connect(out); s.start(audio.currentTime + .25);
  };
  function stopBells() { bells.forEach(clearTimeout); bells = []; }
  function ringMany(n) { for (let i = 0; i < n; i++) bells.push(setTimeout(bell, i * 5000)); }
  const soundButton = $('#sound');
  soundButton.onclick = async () => {
    on = !on;
    try {
      if (!audio) {
        audio = new (window.AudioContext || window.webkitAudioContext)();
        const limit = audio.createDynamicsCompressor(); limit.connect(audio.destination);
        out = audio.createGain(); out.gain.value = set.volume / 100; out.connect(limit);
      }
      await (on ? audio.resume() : audio.suspend());
    } catch { on = false; }
    soundButton.setAttribute('aria-pressed', on);
    dress(soundButton, on ? 'sound' : 'mute', on ? '소리 끄기' : '소리 켜기');
    beep();
  };

  /* ---------- 전체 화면, 공유, 단축키 ---------- */
  const full = $('#full'), share = $('#share');
  let lock = null, rest = 0, told = 0;
  full.hidden = !document.fullscreenEnabled;
  full.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
  // 4초 동안 가만히 있으면 단추를 숨기고, 움직이거나 누르면 다시 보임
  const look = document.body.classList;
  const busy = () => opened || leave.open || tools.querySelector(':focus-visible') || (!coarse.matches && tools.matches(':hover'));
  function wake(e) {
    if (look.contains('idle') && e?.type === 'pointerdown' && e.pointerType !== 'mouse') { look.add('waking'); setTimeout(() => look.remove('waking'), 400); }   // 깨우려고 누른 것이 숨은 단추까지 누르지 않게
    look.remove('idle'); clearTimeout(rest);
    rest = setTimeout(() => busy() ? wake() : look.add('idle'), 4000);
  }
  for (const e of ['pointermove', 'pointerdown', 'keydown', 'focusin']) addEventListener(e, wake);
  wake();
  async function keepAwake() {   // 전체 화면으로 켜 두는 동안 화면이 꺼지지 않게
    try {
      if (document.fullscreenElement && !document.hidden) lock = await navigator.wakeLock.request('screen');
      else { await lock?.release(); lock = null; }
    } catch {}
  }
  document.addEventListener('fullscreenchange', () => {
    dress(full, document.fullscreenElement ? 'unfull' : 'full', document.fullscreenElement ? '화면 줄이기' : '전체 화면');
    wake(); keepAwake();
  });
  share.onclick = async () => {
    let done = true;
    try {
      if (navigator.share && coarse.matches) return await navigator.share({ title: '새해 카운트다운', url: HOME });
      await navigator.clipboard.writeText(HOME);
    } catch (e) {
      if (e.name === 'AbortError') return;
      done = false;
    }
    dress(share, done ? 'done' : 'fail', done ? '복사됨' : '복사 실패');
    clearTimeout(told); told = setTimeout(() => dress(share, 'share', '공유'), 2000);
  };
  addEventListener('keydown', e => {
    if (leave.open) return;
    if (e.key === 'Escape' && opened) return show('');
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest?.('input,select,textarea')) return;
    ({ KeyF: () => full.hidden || full.click(), KeyM: () => soundButton.click(), KeyC: () => toggle('chat'), KeyD: () => toggle('more') })[e.code]?.();
  });

  /* ---------- 시작 ---------- */
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); keepAwake(); if (performance.now() - syncedAt > 60e3) sync(); } });
  setInterval(() => {   // 기기 시계를 바꾸거나 절전에서 깨어나면 서버 시각을 다시 확인
    if (Math.abs(Date.now() - performance.now() - gap) > 700) sync();
  }, 1000);
  addEventListener('online', sync);
  setInterval(sync, 3 * 60e3);
  setTimeout(begin, 2500);
  sync();

  return { now, real, newYear, seoul, talk, clock: () => ({ offset, error, state }), refresh() { phase = ''; tick(); } };
}
if ('start' in document.currentScript.dataset) startCountdown();
