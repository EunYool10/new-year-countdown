// 댓글창. 공개 페이지와 테스트 페이지가 같이 씁니다.
// real: 서버에 맞춘 지금 시각을 돌려주는 함수
// admin: 테스트 페이지에서만 넘기는 관리 열쇠. 있으면 개발자로 쓰고 숨길 수 있습니다.
// 누가 무엇을 읽고 쓸 수 있는지는 저장소 쪽 규칙(database.rules.json)이 정합니다.
function createTalk(box, { real, admin }) {
  const DB = 'https://new-year-countdown-eunyool-default-rtdb.asia-southeast1.firebasedatabase.app';
  const NOW = { '.sv': 'timestamp' };              // 저장되는 순간의 서버 시각
  const BAD = /시발|씨발|씨빨|씹새|병신|좆|지랄|니애미|느금|개새끼|ㅅㅂ|ㅂㅅ|ㅄ|fuck/i;
  const LINK = /https?:|www[.]|[.](com|net|org|kr|io|gg|me|xyz)|01[016789][- .]?[0-9]{3,4}[- .]?[0-9]{4}/i;
  const TITLE = /은[^가-힣]*율|개[^가-힣]*발[^가-힣]*자|운[^가-힣]*영[^가-힣]*자|관[^가-힣]*리[^가-힣]*자/;
  // 눈에 안 보이는 글자, 글 방향을 뒤집는 글자, 풀어 쓴 자모. 이름에서는 이모지를 잇는 글자도 뺌
  const HIDDEN = /[\u0001-\u001f\u007f-\u00a0\u00ad\u034f\u061c\u1100-\u11ff\u17b4\u17b5\u180b-\u180f\u2000-\u200c\u200e\u200f\u2027-\u202f\u205f-\u206f\u2800\u3000\u3164\ua960-\ua97f\ud7b0-\ud7ff\ufeff\uffa0-\uffdc]/g, JOIN = /[\u200d\ufe00-\ufe0f]/g;
  const clean = s => s.normalize('NFC').replace(/\s+/g, ' ').replace(HIDDEN, '').trim();
  const random = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => (b % 36).toString(36)).join('');
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const make = (tag, name, text = '') => { const e = document.createElement(tag); if (name) e.className = name; e.textContent = text; return e; };

  /* ---------- 이 기기에 남기는 것: 별명, 번호, 내가 쓴 글의 지우기 열쇠 ---------- */
  const KEY = 'countdown-talk';
  const me = { name: '', who: random(6), mine: {} };
  try { Object.assign(me, JSON.parse(localStorage.getItem(KEY))); } catch {}
  const nickname = () => clean(me.name).replace(JOIN, '').trim();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch {} };
  const device = /iPad|Tablet/i.test(navigator.userAgent) ? '태블릿' : /Mobi|Android|iPhone/i.test(navigator.userAgent) ? '휴대폰' : '컴퓨터';

  /* ---------- 저장소 ---------- */
  // 바뀌는 대로 받는 연결. 이어지지 않으면 10초마다 다시 읽으며 잇기를 시도합니다.
  function live(path, changed) {
    let data = null, source = null, timer = 0;
    function write(keys, value) {
      if (!keys.length) { data = value; return; }
      let o = data ??= {};
      for (const k of keys.slice(0, -1)) o = o[k] ??= {};
      if (value === null) delete o[keys.at(-1)]; else o[keys.at(-1)] = value;
    }
    const split = p => p.split('/').filter(Boolean);
    function connect() {
      stop();
      source = new EventSource(DB + path);
      source.addEventListener('put', e => { const m = JSON.parse(e.data); write(split(m.path), m.data); changed(data ?? {}); });
      source.addEventListener('patch', e => { const m = JSON.parse(e.data); for (const k in m.data) write([...split(m.path), ...split(k)], m.data[k]); changed(data ?? {}); });
      source.onerror = async () => {
        if (source?.readyState !== EventSource.CLOSED) return;   // 저절로 다시 이어짐
        stop();
        timer = setTimeout(connect, 10000);
        try { const r = await fetch(DB + path); if (!r.ok) throw 0; data = await r.json(); changed(data ?? {}); } catch { changed(data); }
      };
    }
    function stop() { clearTimeout(timer); source?.close(); source = null; }
    const seen = () => document.hidden ? stop() : connect();      // 안 보이는 탭은 연결을 놓아줌
    document.addEventListener('visibilitychange', seen);
    seen();
    return () => { stop(); document.removeEventListener('visibilitychange', seen); };
  }
  const patch = body => fetch(`${DB}/.json?print=silent`, { method: 'PATCH', body: JSON.stringify(body) });

  async function send(text, re) {
    const id = Math.floor(real()).toString(36) + random(10), name = admin ? '은율' : nickname() || '익명';
    const comment = { name, text, at: NOW }, body = { [`comments/${id}`]: comment, [`log/${id}`]: { name, text, at: NOW, who: me.who, device } };
    if (re) comment.re = re;
    if (admin) { comment.dev = true; comment.act = random(16); body[`acts/${comment.act}`] = { key: admin, id }; }
    else { body.last = { at: NOW, id }; body[`own/${id}`] = random(32); }
    for (let i = 0; i < 5; i++) {                  // 여럿이 한꺼번에 쓰면 조금씩 기다렸다 차례로
      const r = await patch(body);
      if (r.ok) {
        if (!admin) { me.mine[id] = body[`own/${id}`]; for (const old of Object.keys(me.mine).sort().slice(0, -50)) delete me.mine[old]; save(); }
        return;
      }
      if (r.status !== 401) break;
      await sleep(550 + Math.random() * 700 * (i + 1));
    }
    throw new Error('not saved');
  }
  // 글을 공개 쪽에서 뺌. 내용은 관리 기록에만 남음
  async function remove(id, c, key, gone) {
    const act = random(16), body = { name: '익명', at: c.at, gone, act };
    if (c.re) body.re = c.re;
    if (c.dev) body.dev = true;
    const r = await patch({ [`acts/${act}`]: { key, id }, [`comments/${id}`]: body });
    if (!r.ok) throw new Error('not removed');
  }

  /* ---------- 화면 ---------- */
  box.innerHTML = `
    <div class="top"><h2>개발자에게 한마디</h2><input id="nick" type="text" maxlength="12" autocomplete="off" aria-label="별명(선택)" placeholder="별명(선택)"><button type="button" class="close"></button></div>
    <ol class="list" role="log" aria-label="댓글 목록"></ol>
    <form>
      <p class="answer" hidden><span></span><button type="button"></button></p>
      <p class="note" role="status"></p>
      <div><input id="say" type="text" maxlength="200" autocomplete="off" enterkeyhint="send" aria-label="메시지" placeholder="메시지를 입력하세요"><button type="submit"></button></div>
    </form>`;
  const list = box.querySelector('.list'), form = box.querySelector('form'), nick = box.querySelector('#nick'), say = box.querySelector('#say');
  const note = box.querySelector('.note'), answer = box.querySelector('.answer'), submit = box.querySelector('[type=submit]');
  dress(answer.lastElementChild, 'close', '취소'); dress(submit, 'send', '보내기');
  const about = make('li', 'about');
  about.innerHTML = ['여기 남긴 글은 누구나 볼 수 있어요.', '본명, 연락처, 링크는 적지 마세요.', '지운 글과 기기 종류는 관리 기록에 남아요.', '만 14세 이상만 쓸 수 있어요.',
    '글을 남기면 <a href="https://eunyool10.github.io/new-year-countdown/terms.html" target="_blank">이용약관</a>이 적용돼요.', '<a href="https://eunyool10.github.io/new-year-countdown/privacy.html" target="_blank">개인정보 처리방침</a>'].map(line => `<p>${line}</p>`).join('');
  const empty = make('li', 'about', '불러오는 중이에요');
  list.append(about, empty);
  if (admin) { nick.value = '은율'; nick.disabled = true; } else nick.value = me.name;

  const rows = new Map();
  let bottom = true;                               // 맨 아래를 보고 있으면 글이 늘거나 자판이 올라와도 맨 아래에 머묾
  list.onscroll = () => { bottom = list.scrollHeight - list.scrollTop - list.clientHeight < 60; };
  new ResizeObserver(() => { if (bottom) list.scrollTop = list.scrollHeight; }).observe(list);
  let comments = {}, replyTo = '', stop = null, clock = 0;
  const ago = at => {
    const m = Math.floor((real() - at) / 60e3), d = new Date(at + 9 * 3600e3);
    return m < 1 ? '방금' : m < 60 ? `${m}분 전` : m < 1440 ? `${Math.floor(m / 60)}시간 전` : m < 43200 ? `${Math.floor(m / 1440)}일 전` : `${d.getUTCFullYear()}. ${d.getUTCMonth() + 1}. ${d.getUTCDate()}.`;
  };
  const GONE = { dev: '검수로 삭제된 댓글입니다', me: '글쓴이가 지운 댓글입니다' };
  function build(id, c) {
    const li = make('li', c.gone ? 'gone' : c.dev ? 'dev' : ''), bubble = make('p', 'bubble');
    if (c.re && !c.gone) { const p = comments[c.re]; bubble.append(make('span', 'quote', p ? `${p.gone ? '삭제된 댓글' : `${p.name}: ${p.text}`}` : '이전 댓글에 답글')); }
    bubble.append(c.gone ? GONE[c.gone] : c.text);
    li.append(bubble);
    if (c.gone) return li;
    const meta = make('p', 'meta');
    meta.append(make('b', '', c.name + (c.dev ? ' 개발자' : me.mine[id] ? ' (나)' : '')), make('time', '', ago(c.at)));
    const button = (face, text, run) => { const b = make('button'); b.type = 'button'; dress(b, face, text); b.onclick = () => run(b); meta.append(b); };
    button('reply', '답글', () => reply(id));
    if (admin) button('hide', '숨기기', b => sure(b, () => remove(id, c, admin, 'dev')));
    else if (me.mine[id]) button('erase', '지우기', b => sure(b, () => remove(id, c, me.mine[id], 'me')));
    li.append(meta);
    return li;
  }
  function sure(b, run) {                          // 두 번 눌러야 지워짐
    const face = b.innerHTML;
    if (b.dataset.sure) { b.disabled = true; return run().catch(() => { tell('지우지 못했어요. 다시 해 보세요'); b.disabled = false; }); }
    b.dataset.sure = 1; b.querySelector('span').textContent = '한 번 더 누르기';
    setTimeout(() => { delete b.dataset.sure; b.innerHTML = face; }, 3000);
  }
  function render(data) {
    if (!data) { empty.textContent = '댓글을 불러오지 못했어요. 다시 잇는 중이에요'; empty.hidden = !!rows.size; return; }
    comments = data;
    const ids = Object.keys(data).filter(id => data[id].at).sort((a, b) => data[a].at - data[b].at);
    empty.textContent = '아직 댓글이 없어요. 첫 글을 남겨 보세요'; empty.hidden = !!ids.length;
    for (const [id, r] of rows) if (!data[id]) { r.li.remove(); rows.delete(id); }
    ids.forEach((id, i) => {
      const state = JSON.stringify([data[id], data[id].re && data[data[id].re], !!me.mine[id]]);
      let r = rows.get(id);
      if (r?.state !== state) { const li = build(id, data[id]); r?.li.replaceWith(li); rows.set(id, r = { li, state }); }
      if (list.children[i + 2] !== r.li) list.insertBefore(r.li, list.children[i + 2] ?? null);
    });
    if (replyTo && !data[replyTo]?.text) reply('');
    if (bottom) list.scrollTop = list.scrollHeight;
  }
  function reply(id) {
    replyTo = id; answer.hidden = !id;
    if (id) { answer.firstElementChild.textContent = `${comments[id].name}에게 답글: ${comments[id].text}`; say.focus(); }
  }
  let told = 0;
  function tell(text) { note.textContent = text; clearTimeout(told); if (text) told = setTimeout(() => { note.textContent = ''; }, 5000); }
  answer.lastElementChild.onclick = () => reply('');
  const ready = () => submit.classList.toggle('ready', !!say.value.trim());   // 쓸 글이 있으면 색이 켜짐
  say.oninput = ready;
  nick.oninput = () => { me.name = nick.value.trim(); save(); };
  form.onsubmit = async e => {
    e.preventDefault();
    const text = clean(say.value);
    if (!text || submit.disabled) return;
    if (!admin) {
      if (TITLE.test(nickname()) || BAD.test(nickname())) return tell('이 별명은 쓸 수 없어요');
      if (BAD.test(text)) return tell('쓸 수 없는 말이 들어 있어요');
      if (LINK.test(text)) return tell('링크와 전화번호는 남길 수 없어요');
    }
    submit.disabled = true; dress(submit, 'send', '보내는 중'); tell('');
    try {
      await send(text, replyTo);
      say.value = ''; ready(); dress(submit, 'done', '보냈어요'); reply(''); render(comments); list.scrollTop = list.scrollHeight;
      await sleep(1500);
    } catch { tell('남기지 못했어요. 잠시 뒤에 다시 보내 보세요'); }
    submit.disabled = false; dress(submit, 'send', '보내기');
  };

  return {
    open() {
      box.hidden = false; bottom = true;
      stop ??= live('/comments.json?orderBy="at"&limitToLast=60', render);
      clock = setInterval(() => { for (const [id, r] of rows) { const t = r.li.querySelector('time'); if (t) t.textContent = ago(comments[id].at); } }, 30e3);
      list.scrollTop = list.scrollHeight;
    },
    close() { box.hidden = true; clearInterval(clock); stop?.(); stop = null; },
    ago,
    // 관리 기록(테스트 페이지): 숨긴 글과 지운 글까지 최근 500개
    records(changed) {
      let log = null, shown = null;
      const tellAll = () => { if (log && shown) changed(Object.entries(log).map(([id, l]) => ({ id, ...l, gone: shown[id]?.gone ?? '', shown: shown[id] })).sort((a, b) => b.at - a.at)); };
      const a = live(`/log.json?orderBy="$key"&endAt="${admin}"&limitToLast=500`, d => { log = d; tellAll(); });
      const b = live('/comments.json?orderBy="at"&limitToLast=500', d => { shown = d; tellAll(); });
      return () => { a(); b(); };
    },
    hide: r => remove(r.id, r.shown, admin, 'dev'),
    // 관리 기록에서까지 지움. 공개 쪽에는 지운 자리만 남음
    async erase(r) {
      const act = random(16), body = { name: '익명', at: r.at, gone: r.gone || 'dev', act };
      if (r.shown.re) body.re = r.shown.re;
      if (r.shown.dev) body.dev = true;
      if (!(await patch({ [`acts/${act}`]: { key: admin, id: r.id }, [`comments/${r.id}`]: body, [`log/${r.id}`]: null })).ok) throw new Error('not erased');
    },
    async restore(r) {
      const act = random(16), body = { name: r.name, text: r.text, at: r.at, act };
      if (r.shown.re) body.re = r.shown.re;
      if (r.shown.dev) body.dev = true;
      if (!(await patch({ [`acts/${act}`]: { key: admin, id: r.id }, [`comments/${r.id}`]: body })).ok) throw new Error('not restored');
    }
  };
}
