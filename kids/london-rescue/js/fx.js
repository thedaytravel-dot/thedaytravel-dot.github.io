// 무대 위 특수 효과 (캔버스 한 장). fx(길이ms, (붓, 0~1, 지난ms) => 그리기) 를 쌓아 두고 있을 때만 돈다
let cv = null, g = null, list = [], raf = 0, rate = 1;
export const setRate = (r) => { rate = r; };
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);

export function attach(canvas) { cv = canvas; g = cv.getContext('2d'); list = []; fit(); }
export function fit() {
  if (!cv) return;
  const d = Math.min(2, devicePixelRatio || 1), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  g.setTransform(d, 0, 0, d, 0, 0);
}
export function fx(dur, draw) { list.push({ t0: performance.now(), dur: dur / rate, draw }); raf ||= requestAnimationFrame(loop); }
function loop(now) {
  raf = 0;
  if (!cv?.isConnected) { list = []; return; }
  g.clearRect(0, 0, cv.clientWidth, cv.clientHeight);
  list = list.filter((f) => now - f.t0 < f.dur);
  for (const f of list) { g.save(); const k = Math.max(0, (now - f.t0) / f.dur); f.draw(g, k, now - f.t0); g.restore(); }
  if (list.length) raf = requestAnimationFrame(loop);
}

const RAINBOW = ['#FF5E7A', '#FFA53D', '#FFE14D', '#5FD38A', '#4FA8FF', '#A56BE8'];
function star(c, x, y, r, fill, rot = 0) {
  c.fillStyle = fill; c.beginPath();
  for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  c.closePath(); c.fill();
}
const dot = (c, x, y, r, fill) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); };
const at = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

export function burst(p, u, colors = RAINBOW, n = 22, dur = 700) {
  const bits = Array.from({ length: n }, () => ({ a: rnd(0, TAU), v: rnd(30, 120) * u, r: rnd(3, 7) * u, c: colors[Math.floor(Math.random() * colors.length)], s: Math.random() < 0.5 }));
  fx(dur, (c, k) => {
    c.globalAlpha = 1 - k * k;
    for (const b of bits) { const d = b.v * (1 - (1 - k) ** 2), x = p[0] + Math.cos(b.a) * d, y = p[1] + Math.sin(b.a) * d + 40 * u * k * k; b.s ? star(c, x, y, b.r * 1.3, b.c, k * 5) : dot(c, x, y, b.r * (1 - k * 0.5), b.c); }
  });
}
export function shoot(a, b, u, tier, dur) {
  fx(dur, (c, k) => {
    for (let i = 0; i < 4; i++) {
      const q = k * 1.5 - i * 0.16;
      if (q < 0 || q > 1) continue;
      const [x, y] = at(a, b, q), w = Math.sin(q * 9 + i) * 7 * u;
      if (tier === 0) { dot(c, x, y + w * 0.3, 6 * u, '#C98B5A'); dot(c, x - 2 * u, y - 2 * u + w * 0.3, 2.4 * u, '#F3D2A8'); }
      else if (tier === 1) { c.globalAlpha = 0.85; dot(c, x, y + w, (8 + i) * u, '#9FE4FA'); dot(c, x - 3 * u, y + w - 3 * u, 2.6 * u, '#fff'); c.globalAlpha = 1; }
      else if (tier === 2) star(c, x, y + w, 10 * u, i % 2 ? '#FFD34D' : '#FF8AC0', q * 8);
      else RAINBOW.forEach((col, j) => { const [x2, y2] = at(a, b, Math.max(0, q - 0.12)); c.strokeStyle = col; c.lineWidth = 3 * u; c.beginPath(); c.moveTo(x2, y2 + (j - 2.5) * 3 * u); c.lineTo(x, y + (j - 2.5) * 3 * u); c.stroke(); });
    }
  });
}
export function kick(a, b, u, tier, dur) {
  fx(dur, (c, k) => {
    const pos = (q) => { const [x, y] = at(a, b, q); return [x, y - Math.sin(q * Math.PI) * 46 * u]; };
    for (let i = 7; i > 0 && tier; i--) { const q = k - i * 0.03; if (q > 0) { const [x, y] = pos(q); c.globalAlpha = 0.55 - i * 0.06; dot(c, x, y, (11 - i) * u, ['', '#FFE66B', '#FF7A2E', RAINBOW[i % 6]][tier]); } }
    c.globalAlpha = 1;
    const [x, y] = pos(k);
    c.translate(x, y); c.rotate(k * 12);
    dot(c, 0, 0, 11 * u, '#33364A'); dot(c, 0, 0, 9.8 * u, tier === 3 ? '#FFC93C' : '#fff');
    const ink = tier === 3 ? '#B5731A' : '#33364A';
    dot(c, 0, 0, 3.6 * u, ink);
    for (let i = 0; i < 5; i++) dot(c, Math.cos(i * TAU / 5) * 8 * u, Math.sin(i * TAU / 5) * 8 * u, 2.2 * u, ink);
  });
}
function zigzag(c, a, b, u, color, w, amp = 14) {
  c.strokeStyle = color; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); c.moveTo(a[0], a[1]);
  for (let i = 1; i < 8; i++) { const [x, y] = at(a, b, i / 8); c.lineTo(x + rnd(-amp, amp) * u, y + rnd(-amp, amp) * 0.5 * u); }
  c.lineTo(b[0], b[1]); c.stroke();
}
export function thunder(p, u) {
  fx(420, (c, k) => { c.globalAlpha = 1 - k; zigzag(c, [p[0] + 20 * u, -10], p, u, '#FFD34D', 10 * u); zigzag(c, [p[0] + 20 * u, -10], p, u, '#fff', 4 * u); });
}
export function hearts(points, u) {
  const bits = points.flatMap((p) => [0, 1, 2].map(() => [p[0] + rnd(-18, 18) * u, p[1] + rnd(-10, 20) * u, rnd(0, 0.35)]));
  fx(1000, (c, k) => { c.font = `${18 * u}px sans-serif`; c.textAlign = 'center'; for (const [x, y, d] of bits) { const q = (k - d) / 0.65; if (q > 0 && q < 1) { c.globalAlpha = 1 - q; c.fillText('💗', x, y - q * 50 * u); } } });
}
export function fogShot(a, b, u, dur) {
  fx(dur, (c, k) => { for (let i = 0; i < 6; i++) { const q = Math.min(1, Math.max(0, k * 1.3 - i * 0.05)), [x, y] = at(a, b, q); c.globalAlpha = 0.75; dot(c, x + Math.sin(i * 2 + k * 8) * 8 * u, y + Math.cos(i * 3 + k * 8) * 7 * u, (13 - i) * u, i % 2 ? '#8E94B8' : '#B9BEDB'); } });
}
// 힘 모으기 → 빛 구슬
export function charge(p, u, dur) {
  const bits = Array.from({ length: 46 }, () => [rnd(0, TAU), rnd(80, 190) * u, rnd(0, 0.7), RAINBOW[Math.floor(rnd(0, 6))]]);
  fx(dur, (c, k) => {
    for (const [a, d, t, col] of bits) { const q = (k - t) / 0.3; if (q > 0 && q < 1) dot(c, p[0] + Math.cos(a + q) * d * (1 - q), p[1] + Math.sin(a + q) * d * (1 - q), 4 * u * (1 - q * 0.4), col); }
    orb(c, p, u, k);
  });
}
function orb(c, p, u, k) {
  const r = (6 + 24 * k + Math.sin(k * 60) * 2) * u, gr = c.createRadialGradient(p[0], p[1], 1, p[0], p[1], r * 2);
  gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, '#FFF3A0'); gr.addColorStop(0.65, 'rgba(255,130,190,.6)'); gr.addColorStop(1, 'rgba(120,160,255,0)');
  dot(c, p[0], p[1], r * 2, gr);
}
// 토깽이(분홍) + 번개맨(노랑) 무지개 에너지 빔
export function beam(a, b, u, dur) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
  const bits = Array.from({ length: 34 }, () => [rnd(0, 1), rnd(-1, 1), rnd(0.8, 2.2)]);
  fx(dur, (c, k, ms) => {
    const grow = Math.min(1, k * 6), fade = k > 0.85 ? (1 - k) / 0.15 : 1, L = len * grow, w = (34 + Math.sin(ms / 35) * 5) * u * fade;
    c.save(); c.translate(a[0], a[1]); c.rotate(ang); c.lineCap = 'round';
    c.globalAlpha = 0.35; c.strokeStyle = '#FFD6F0'; c.lineWidth = w * 1.9; c.beginPath(); c.moveTo(0, 0); c.lineTo(L, 0); c.stroke();
    c.globalAlpha = 0.95;
    RAINBOW.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = w / 4.6; c.beginPath(); for (let x = 0; x <= L; x += 14) c.lineTo(x, (i - 2.5) * w / 5 + Math.sin(x / 30 - ms / 45 + i) * 4 * u); c.stroke(); });
    c.strokeStyle = '#fff'; c.lineWidth = w * 0.42; c.beginPath(); c.moveTo(0, 0); c.lineTo(L, 0); c.stroke();
    for (const [x, y, v] of bits) { const X = ((x + k * v) % 1) * L; star(c, X, y * w * 0.8, 6 * u * fade, '#FFF7C0', X / 20); }
    c.restore();
    zigzag(c, a, at(a, b, grow), u, 'rgba(255,225,77,.9)', 3 * u, 26);
    orb(c, a, u, 1);
    if (grow === 1) { const q = (ms % 260) / 260; c.globalAlpha = (1 - q) * fade; c.strokeStyle = '#fff'; c.lineWidth = 6 * u; c.beginPath(); c.arc(b[0], b[1], (20 + q * 70) * u, 0, TAU); c.stroke(); }
  });
}
