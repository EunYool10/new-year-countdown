// 테스트 페이지: 비밀번호를 맞히면 시계를 원하는 때로 옮겨 볼 수 있습니다.
// 비밀번호는 소스에 적지 않고, 되돌릴 수 없는 값(PBKDF2)만 비교합니다.
// 같은 계산의 뒤쪽 절반은 댓글 관리 열쇠로 씁니다. 앞쪽 절반만 공개되어 있어 열쇠를 알아낼 수 없습니다.
{
  const LOCK = { salt: '34f567410770817556cce2bd8754b838', hash: '76c98c85c537a139c75442174847f447efac3d6fe1a7356913d40140a0beb431', rounds: 600000 };
  const $ = id => document.getElementById(id);
  const two = n => String(n).padStart(2, '0');
  const KEY = 'countdown-test-pass';
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');

  async function check(pass) {
    const raw = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
    const salt = Uint8Array.from(LOCK.salt.match(/../g), x => parseInt(x, 16));
    const bits = hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: LOCK.rounds }, raw, 512));
    return bits.startsWith(LOCK.hash) ? 'z' + bits.slice(64) : '';   // 맞으면 관리 열쇠
  }

  function open(admin) {
    $('gate').remove();
    $('app').hidden = $('panel').hidden = false;
    let shift = 0;
    const app = startCountdown({ shift: () => shift, admin });
    const MIN = 60e3, HOUR = 60 * MIN, DAY = 24 * HOUR;
    const soon = app.seoul(app.real()).getUTCFullYear() + 1, pick = $('pick');
    for (let y = soon; y <= YEARS.to; y++) pick.add(new Option(`${y}년 ${yearInfo(y).short}`, y));
    const next = () => app.newYear(+pick.value);   // 고른 해의 새해
    const jumps = [
      ['지금', null], ['하루 전', -DAY - 5000], ['1시간 전', -HOUR - 5000], ['1분 전', -MIN], ['15초 전', -15000],
      ['새해 순간', -3000], ['1월 1일 낮', 12 * HOUR], ['1월 2일', DAY + 9 * HOUR]
    ];
    function go(at, button) {
      shift = at === null ? 0 : at - app.real();
      for (const b of $('jumps').children) b.setAttribute('aria-pressed', b === button);
      app.refresh(); show();
    }
    for (const [name, at] of jumps) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = name; b.setAttribute('aria-pressed', at === null);
      b.onclick = () => go(at === null ? null : next() + at, b);
      $('jumps').append(b);
    }
    const stamp = t => {
      const d = app.seoul(t);
      return [`${d.getUTCFullYear()}-${two(d.getUTCMonth() + 1)}-${two(d.getUTCDate())}`, `${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())}`];
    };
    function show() { $('clock').textContent = `${shift ? '가상 시각' : '실제 시각'} ${stamp(app.now()).join(' ')}`; }
    setInterval(show, 250); show();
    $('when').value = stamp(next() - 20000).join('T');
    pick.onchange = () => {   // 해를 바꾸면 보던 장면 그대로 그해로
      const at = [...$('jumps').children].findIndex(b => b.getAttribute('aria-pressed') === 'true');
      $('jumps').children[at > 0 ? at : 1].click();
      $('when').value = stamp(next() - 20000).join('T');
    };
    $('jump').onsubmit = e => {
      e.preventDefault();
      const t = Date.parse($('when').value + '+09:00') || Date.parse($('when').value + ':00+09:00');
      if (t) go(t, null);
    };
    $('fold').onclick = () => { $('fold').textContent = $('panel').classList.toggle('small') ? '펴기' : '접기'; };
    if (innerHeight <= 520) $('fold').click();

    /* 댓글 기록: 숨긴 글과 쓴 사람이 지운 글까지 */
    const make = (tag, name, text = '') => { const e = document.createElement(tag); if (name) e.className = name; e.textContent = text; return e; };
    const STATE = { '': '보임', dev: '숨김', me: '쓴 사람이 지움' };
    let stop = null;
    function draw(rows) {
      $('logNote').textContent = rows.length ? `최근 ${rows.length}개, 숨긴 글 ${rows.filter(r => r.gone === 'dev').length}개, 쓴 사람이 지운 글 ${rows.filter(r => r.gone === 'me').length}개` : '아직 댓글이 없어요';
      $('logList').replaceChildren(...rows.map(r => {
        const li = make('li', r.gone), meta = make('p', 'meta'), acts = make('div', 'acts');
        meta.append(make('b', '', r.name), make('span', '', stamp(r.at).join(' ')), make('span', '', r.device), make('span', '', `번호 ${r.who}`), make('span', 'state', r.shown ? STATE[r.gone] : '댓글창에서 뺌'));
        li.append(meta, make('p', 'said', r.text));
        if (r.gone !== 'me' && r.shown) {
          const b = make('button');
          b.type = 'button'; dress(b, r.gone ? 'sync' : 'hide', r.gone ? '되돌리기' : '숨기기');
          b.onclick = async () => {
            b.disabled = true;
            try { await (r.gone ? app.talk.restore(r) : app.talk.hide(r)); } catch { b.disabled = false; $('logNote').textContent = '바꾸지 못했어요. 다시 해 보세요'; }
          };
          acts.append(b);
        }
        if (r.shown) {   // 지워 달라는 요청을 받았을 때: 되돌릴 수 없어서 두 번 눌러야 함
          const b = make('button', 'wipe');
          b.type = 'button'; dress(b, 'erase', '완전히 지우기');
          b.onclick = async () => {
            if (!b.dataset.sure) { b.dataset.sure = 1; dress(b, 'erase', '한 번 더 누르기'); setTimeout(() => { delete b.dataset.sure; dress(b, 'erase', '완전히 지우기'); }, 3000); return; }
            b.disabled = true;
            try { await app.talk.erase(r); } catch { b.disabled = false; $('logNote').textContent = '지우지 못했어요. 다시 해 보세요'; }
          };
          acts.append(b);
        }
        li.append(acts);
        return li;
      }));
    }
    dress($('logClose'), 'close', '닫기');
    $('logOpen').onclick = () => { $('logNote').textContent = '불러오는 중이에요'; $('log').showModal(); stop = app.talk.records(draw); };
    $('logClose').onclick = () => $('log').close();
    $('log').onclose = () => { stop?.(); stop = null; };
  }

  $('gate').onsubmit = async e => {
    e.preventDefault();
    const pass = $('pass').value.trim();
    $('wrong').textContent = '확인하는 중이에요';
    const admin = await check(pass).catch(() => '');
    if (admin) {
      try { sessionStorage.setItem(KEY, pass); } catch {}   // 이 탭을 닫으면 지워짐
      open(admin);
    } else {
      $('wrong').textContent = '비밀번호가 맞지 않아요';
      $('pass').select();
    }
  };
  let saved = null;
  try { saved = sessionStorage.getItem(KEY); } catch {}
  if (saved) check(saved).then(admin => { if (admin) open(admin); });
}
