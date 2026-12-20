// 해마다 달라지는 것: 이름(간지), 색, 띠 동물. 2027년부터 2050년까지 두 바퀴를 돕니다.
const YEARS = { from: 2027, to: 2050 };

function yearInfo(y) {
  const stem = ((y - 4) % 10 + 10) % 10, branch = ((y - 4) % 12 + 12) % 12, tone = stem >> 1;
  const animal = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'][branch];
  const color = ['푸른', '붉은', '노란', '흰', '검은'][tone];
  return {
    branch, animal,
    title: `${'갑을병정무기경신임계'[stem]}${'자축인묘진사오미신유술해'[branch]}년 ${color} ${animal}의 해`,
    short: `${color} ${animal}`,
    accent: ['#8ad4ff', '#ffa08a', '#ffcf5c', '#ffffff', '#cdbfff'][tone],   // 어두운 하늘에서 읽히는 글자색
    scarf: ['#2f7fd0', '#d8453c', '#f0b02e', '#ffffff', '#23263a'][tone]       // 눈 동물의 목도리
  };
}

// 눈으로 만든 띠 동물. (x, y)는 발밑 가운데, k는 크기.
function drawSnowAnimal(c, x, y, k, info, snow, shade) {
  const T = Math.PI * 2, dark = '#262b42', pink = '#f2a59c', brown = '#8b5b3d', tan = '#e3b184', orange = '#f0913a', red = '#d8453c';
  const oval = (px, py, rx, ry, color, turn = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(px, py, rx, ry, turn, 0, T); c.fill(); };
  const shape = (color, ...p) => { c.fillStyle = color; c.beginPath(); p.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.fill(); };
  const curve = (color, w, a, b, d, e, f, g) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(d, e, f, g); c.stroke(); };
  const both = f => { f(-1); f(1); };
  // 왼쪽에서 빛을 받는 눈덩이
  const ball = (px, py, rx, ry) => {
    oval(px, py, rx, ry, shade);
    c.save(); c.beginPath(); c.ellipse(px, py, rx, ry, 0, 0, T); c.clip(); oval(px - rx * .2, py - ry * .14, rx, ry, snow); c.restore();
  };
  const eyes = (d = 5, py = -44, r = 1.7) => both(s => oval(s * d, py, r, r * 1.15, dark));
  const body = () => { ball(0, -16, 19, 17); both(s => oval(s * 9, -2.5, 6.5, 3.6, snow)); };
  const head = (rx = 13.5, ry = 12.5, py = -41) => ball(0, py, rx, ry);
  const smile = (py = -36) => curve(dark, 1.1, -3, py, 0, py + 3, 3, py);

  c.save(); c.translate(x, y); c.scale(k, k);
  ({
    쥐() {
      curve(pink, 2.4, 15, -6, 34, -4, 29, -19); body();
      both(s => { ball(s * 12, -53, 8.5, 8.5); oval(s * 12, -52.5, 5, 5, pink); });
      head(); eyes(); oval(0, -38.5, 2.4, 1.9, pink);
      both(s => { curve(dark, .8, s * 6, -38, s * 12, -40, s * 18, -39.5); curve(dark, .8, s * 6, -36.5, s * 12, -36, s * 17, -34.5); });
    },
    소() {
      body(); both(s => { oval(s * 16.5, -46, 6, 3.6, brown, s * -.3); curve('#d9c7a4', 4, s * 7, -52, s * 13, -56, s * 11, -63); });
      head(); oval(6.5, -45, 5, 5.5, brown); eyes(5.5, -45); oval(0, -35.5, 8.5, 5.6, pink); both(s => oval(s * 3, -36, 1.2, 1.5, dark));
    },
    호랑이() {
      curve(orange, 4.5, 16, -8, 32, -8, 28, -24); body(); both(s => { oval(s * 10.5, -52, 5.4, 5.4, orange); oval(s * 10.5, -51.5, 2.8, 2.8, snow); });
      head(); for (const [a, b, w] of [[-52, 4.5, 1.8], [-49, 3.6, 1.7]]) curve(dark, w, -b, a, 0, a - 1, b, a); curve(dark, 1.7, 0, -53, 0, -50, 0, -47);
      both(s => { for (const p of [-43, -39]) curve(orange, 2, s * 13, p, s * 11, p + .6, s * 8.6, p + 1); for (const p of [-21, -15, -9]) curve(orange, 2.4, s * 18.4, p, s * 14, p + 1, s * 10.5, p + 1); });
      eyes(); oval(0, -38.5, 2.4, 1.8, dark); smile(-36.5);
    },
    토끼() {
      body(); both(s => { c.save(); c.translate(s * 5.5, -50); c.rotate(s * .16); ball(0, -13, 5, 15); oval(0, -12, 2.5, 10.5, pink); c.restore(); });
      head(); eyes(); oval(0, -39, 2, 1.5, pink); smile(-37.2); both(s => oval(s * 8.5, -38, 2.4, 1.7, '#f8cfc9'));
    },
    용() {
      const green = '#3f9c74';
      curve(green, 5, 15, -7, 36, -6, 30, -26); shape(green, [27, -25], [35, -29], [32, -19]); body();
      both(s => { curve(brown, 2.6, s * 6, -51, s * 8, -60, s * 13, -66); curve(brown, 2.2, s * 8.4, -58, s * 13, -58, s * 16, -60); for (const p of [-49, -43, -37]) shape(green, [s * 11, p - 4], [s * 20, p - 1], [s * 11, p + 3]); });
      head(); both(s => curve(green, 2, s * 3, -49.5, s * 6, -51.5, s * 9, -49)); eyes(5, -45); oval(0, -37, 8, 5, snow); both(s => { oval(s * 3, -38.5, 1.2, 1, dark); curve(orange, 1.5, s * 7, -37, s * 18, -38, s * 21, -29); });
      for (const p of [-20, -15, -10]) curve(green, 1.8, -6, p, 0, p + 3, 6, p);
    },
    뱀() {
      const green = '#4f9d5d';
      ball(0, -7, 25, 8.5); ball(0, -18, 20, 8); ball(0, -28.5, 15, 7.5); ball(0, -43, 11.5, 11);
      for (const [a, b] of [[-15, -8], [0, -5], [14, -8], [-9, -18], [8, -17], [0, -28]]) shape(green, [a - 4, b], [a, b - 2.8], [a + 4, b], [a, b + 2.8]);
      eyes(4.6, -46); curve(red, 1.5, 0, -38, .5, -35, 0, -33); both(s => curve(red, 1.2, 0, -33.4, s, -32, s * 2.6, -30.6));
    },
    말() {
      curve(brown, 6, 16, -10, 30, -12, 27, -1); body(); both(s => shape(snow, [s * 4, -55], [s * 8.5, -68], [s * 11, -54])); both(s => shape(pink, [s * 6, -56], [s * 8.3, -64], [s * 9.6, -55.5]));
      ball(0, -43, 11, 16); for (const [a, b] of [[0, -59], [-3, -54], [2.5, -51]]) oval(a, b, 4.6, 5.6, brown); for (const [a, b] of [[11, -54], [13, -47], [13, -40]]) oval(a, b, 4, 5.4, brown);
      eyes(5.4, -45); oval(0, -33, 8, 5.4, tan); both(s => oval(s * 3, -33.5, 1.2, 1.5, dark));
    },
    양() {
      for (const [a, b, r] of [[-15, -10, 8], [15, -10, 8], [-18, -20, 8], [18, -20, 8], [-9, -27, 8.5], [9, -27, 8.5], [0, -14, 15]]) ball(a, b, r, r);
      both(s => oval(s * 7, -2.5, 4.4, 4, dark));
      oval(0, -40, 10, 12, tan); both(s => { c.strokeStyle = brown; c.lineWidth = 4.6; c.lineCap = 'round'; c.beginPath(); c.arc(s * 13.5, -42, 5.6, s > 0 ? -2.4 : -.75, s > 0 ? 2.6 : .55, s < 0); c.stroke(); });
      for (const [a, b, r] of [[-7, -51, 6], [7, -51, 6], [0, -54.5, 7]]) ball(a, b, r, r);
      eyes(4, -41); oval(0, -35, 2.3, 1.6, dark);
    },
    원숭이() {
      c.strokeStyle = brown; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(16, -8); c.quadraticCurveTo(33, -6, 31, -22); c.arc(26.5, -23, 4.5, 0, -4, true); c.stroke();
      body(); both(s => { ball(s * 14.5, -42, 6, 6.5); oval(s * 14.5, -42, 3.4, 4, tan); }); head();
      both(s => oval(s * 4.4, -44, 5.4, 6, tan)); oval(0, -37, 8.6, 6, tan); eyes(4.4, -44); both(s => oval(s * 1.3, -39, .8, 1, dark)); curve(dark, 1.1, -4, -35.6, 0, -32.4, 4, -35.6);
      curve(brown, 2.6, -2, -53, 0, -58, 3, -57);
    },
    닭() {
      for (const [a, b, d] of [[33, -33, brown], [35, -26, red], [32, -19, orange]]) curve(d, 5, 13, -13, 24, b + 2, a, b); both(s => { curve(orange, 2, s * 6, -2, s * 6, 0, s * 6, 1); curve(orange, 2, s * 3, 1, s * 6, .4, s * 9.5, 1); });
      ball(0, -18, 18, 16); both(s => { c.save(); c.translate(s * 15.5, -19); c.rotate(s * -.35); ball(0, 0, 5, 10); c.restore(); });
      for (const [a, b, r] of [[-5, -55, 4], [0, -58, 4.8], [5, -55, 4]]) oval(a, b, r, r, red); ball(0, -42, 12, 12); eyes(5, -44);
      both(s => oval(s * 1.8, -33.5, 2.2, 3.6, red)); shape(orange, [-4.6, -40.5], [4.6, -40.5], [0, -34.5]);
    },
    개() {
      curve(snow, 6, 15, -9, 28, -12, 26, -25); body(); head();
      both(s => oval(s * 13.5, -41, 5, 10, brown, s * -.22)); oval(-5.6, -45, 5, 5.4, tan); eyes(5.2, -45); oval(0, -37, 6.6, 4.8, snow); oval(0, -39.6, 2.8, 2.1, dark); curve(dark, 1.1, -3.6, -36, 0, -33.4, 3.6, -36); oval(1.2, -32.4, 2, 2.8, red);
    },
    돼지() {
      c.strokeStyle = pink; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(17, -13); c.quadraticCurveTo(24, -20, 25, -13); c.quadraticCurveTo(25, -8, 21.5, -11); c.quadraticCurveTo(21, -18, 30, -17); c.stroke();
      ball(0, -16, 21, 17); both(s => oval(s * 9, -2.5, 6, 3.8, pink)); both(s => shape(pink, [s * 4.5, -51], [s * 14, -59], [s * 14.5, -44]));
      head(14.5, 12.5); eyes(6.6, -44.5); oval(0, -38.5, 6, 4.5, pink); both(s => oval(s * 2.1, -38.5, 1.1, 1.8, dark)); both(s => oval(s * 10.5, -37.5, 2.2, 1.6, '#f8cfc9'));
    }
  })[info.animal]();
  // 그해 색의 목도리
  const neck = { 뱀: -32.5, 양: -28.5 }[info.animal] ?? -30.5, wide = info.animal === '뱀' ? 10 : 12.5;
  c.fillStyle = info.scarf; c.beginPath(); c.roundRect(-wide, neck - 2.4, wide * 2, 5.4, 2.7); c.roundRect(4, neck, 5.4, 15, 1.4); c.fill();
  if (info.scarf === '#ffffff') { c.strokeStyle = '#8e9cc4'; c.lineWidth = 1; c.stroke(); }
  c.restore();
}
