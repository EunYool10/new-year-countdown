// '제작 은율'이 적힌 나무 팻말. 글자 칸의 실제 크기에 맞춰 판자, 결, 못, 말뚝, 쌓인 눈을 그립니다.
// 톱으로 자른 것처럼 변이 조금씩 비뚤고, 폰에서는 말뚝 대신 줄에 매달립니다.
function sign(box, seed) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'board'); svg.setAttribute('aria-hidden', 'true');
  box.prepend(svg);
  function draw() {
    const w = box.offsetWidth, h = box.offsetHeight, foot = parseFloat(getComputedStyle(box).paddingBottom);
    if (!w) return;
    let n = seed * 7919;
    const r = (a, b) => { n = n * 16807 % 2147483647; return a + (b - a) * (n / 2147483647); };
    const p = ([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1);
    const top = 3, low = h - foot, steps = Math.max(2, Math.round(w / 34)), tilt = r(-1.2, 1.2);
    const upper = [], lower = [];
    for (let i = 0; i <= steps; i++) {
      const x = w * i / steps;
      upper.push([x + (i ? i < steps ? r(-3, 3) : r(-2, 0) : r(0, 2)), top + tilt * (i / steps - .5) + r(-.8, .8)]);
      lower.push([x + (i ? i < steps ? r(-3, 3) : r(-2.5, 0) : r(0, 2.5)), low + tilt * (i / steps - .5) + r(-.9, .9)]);
    }
    const plank = d => 'M' + [...upper.map(([x, y]) => p([x, y + d])), ...lower.reverse().map(([x, y]) => p([x, y + d]))].join('L') + 'Z';
    const face = plank(0); lower.reverse();
    let grain = '';
    for (const at of [.24, .55, .8]) {
      const y = top + (low - top) * (at + r(-.07, .07)), a = w * r(.02, .22), b = w * r(.66, .98);
      grain += `M${p([a, y])}C${p([a + (b - a) * .3, y + r(-3, 3)])} ${p([a + (b - a) * .65, y + r(-3, 3)])} ${p([b, y + r(-1.5, 1.5)])}`;
    }
    const posts = (w > 92 ? [.2, .8] : [.5]).map(k => w * k + r(-3, 3));
    const a = w * r(.05, .4), b = a + Math.min(w * .52, r(30, 52)), t = top + .6, m = (a + b) / 2;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = `
      <g class="post">${posts.map(x => `<path class="dark" d="M${p([x - 3.4, low - 4])}L${p([x + 3.2, low - 4])}L${p([x + 2.8, h + 2])}L${p([x - 3, h + 2])}Z"/><path class="ground" d="M${p([x - 12, h + 3])}Q${p([x - 5, h - 3])} ${p([x, h - 2.4])}Q${p([x + 7, h - 2.6])} ${p([x + 13, h + 3])}Z"/>`).join('')}</g>
      <path class="cord" d="M${p([w * .14, top + 4])}V-60M${p([w * .86, top + 4])}V-60"/>
      <path class="dark" d="${plank(3)}"/><path class="plank" d="${face}"/><path class="grain" d="${grain}"/>
      <path class="nail" d="M${p([7.5, top + r(6.5, 8.5)])}h.1M${p([w - 7.5, low - r(6, 8)])}h.1"/>
      <path class="snow" d="M${p([a, t + 1.6])}Q${p([a + 2, t - 3.4])} ${p([m - 7, t - 3.6])}Q${p([m + 2, t - 6.4])} ${p([b - 8, t - 3.2])}Q${p([b, t - 2.6])} ${p([b + 2, t + 1])}Q${p([b - 6, t + 3.4])} ${p([m + 5, t + 1.5])}Q${p([m - 3, t + 4.4])} ${p([a + 8, t + 2])}Z"/>`;
  }
  new ResizeObserver(draw).observe(box);
}
