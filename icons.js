// 단추에 넣는 그림. 24×24 칸에 선으로 직접 그렸습니다.
const ICONS = {
  full: 'M4 9.5V4h5.5M20 9.5V4h-5.5M4 14.5V20h5.5M20 14.5V20h-5.5',
  unfull: 'M9.5 4v5.5H4M14.5 4v5.5H20M9.5 20v-5.5H4M14.5 20v-5.5H20',
  share: 'M12 15V3.8M7.8 7.6 12 3.5l4.2 4.1M8 11H5v9.5h14V11h-3',
  mute: 'M4 9.3h3.6L12.5 5v14l-4.9-4.3H4zM16.2 9.7l4.6 4.6M20.8 9.7l-4.6 4.6',
  sound: 'M4 9.3h3.6L12.5 5v14l-4.9-4.3H4zM15.8 9a4.3 4.3 0 0 1 0 6M18.3 6.4a8 8 0 0 1 0 11.2',
  chat: 'M4 4.8h16v11.4h-8.2L7.4 20v-3.8H4zM8 9h8M8 12.2h5',
  more: 'M3.5 5h17v14h-17zM13.5 5v14M16.3 9h1.5M16.3 12.2h1.5M7 10.5l3 1.8-3 1.8',
  close: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
  done: 'M5 12.6l4.8 4.8L19.2 7',
  fail: 'M12 5v8.5M12 17.6v.6',
  send: 'M3.8 11.4 20.2 4l-4.6 16.2-4.2-6.6zM11.4 13.6 20.2 4',
  reply: 'M9.6 6.8 5 11.4l4.6 4.6M5 11.4h8.6a5.4 5.4 0 0 1 5.4 5.4v1.4',
  erase: 'M5 7.2h14M9.6 7V4.4h4.8V7M6.9 7.2l.9 12.4h8.4l.9-12.4M10.4 10.8v5.4M13.6 10.8v5.4',
  hide: 'M3.5 12S7 6.3 12 6.3 20.5 12 20.5 12 17 17.7 12 17.7 3.5 12 3.5 12zM5 19.2 19 4.8',
  sync: 'M19.5 12a7.5 7.5 0 0 1-13.4 4.6M4.5 12a7.5 7.5 0 0 1 13.4-4.6M18.4 3.6v4.2h-4.2M5.6 20.4v-4.2h4.2',
  down: 'M6 9.5l6 6 6-6',
  up: 'M6 14.5l6-6 6 6',
  date: 'M4 6h16v14H4zM4 10.2h16M8.3 3.5V8M15.7 3.5V8M12 12.6v4.8M9.6 15h4.8',
  go: 'M7.5 16.5 16.8 7.2M9.2 7h7.8v7.8'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;
// 단추의 그림과 글자를 바꿈
function dress(button, name, text) {
  if (button.dataset.face === name + text) return;
  button.dataset.face = name + text;
  button.innerHTML = icon(name) + '<span></span>';
  button.querySelector('span').textContent = text;
}
