// 체스 친구 10명 (이 게임만의 아기 동물 친구들). 표정: idle(보통) · shock(놀람) · laugh(웃음) · cry(울음) · win(이겼다!)
// 털·입체감·반짝 눈은 index.html 의 #fur(털 가장자리) · #shade · #gloss · #eyeG · #soft 를 쓴다
import { c, e, p, ln } from '../../london-rescue/js/pen.js?v=1';

const INK = '#2B2230', MOUTH = '#8A2A3A', TONGUE = '#FF8C9A';
const O = (col, w = 2) => `stroke="${col}" stroke-width="${w}" stroke-linejoin="round"`;
const star4 = (x, y, s, fill) => p(`M${x} ${y - s}Q${x + s * 0.2} ${y - s * 0.2} ${x + s} ${y}Q${x + s * 0.2} ${y + s * 0.2} ${x} ${y + s}Q${x - s * 0.2} ${y + s * 0.2} ${x - s} ${y}Q${x - s * 0.2} ${y - s * 0.2} ${x} ${y - s}z`, fill);
const K = [-1, 1];

// ---------- 얼굴 (모두 같은 아기 얼굴 비율: 눈은 크고 낮게, 사이는 넓게) ----------
const glossyEye = (x, y, s) => e(x, y, s, s * 1.2, 'url(#eyeG)') + c(x + s * 0.36, y - s * 0.42, s * 0.5, '#fff') + c(x - s * 0.38, y + s * 0.42, s * 0.22, '#fff') + e(x, y + s * 0.8, s * 0.55, s * 0.18, '#fff', 'opacity=".22"');
function eyes(m, { gx, ey, s }) {
  const w = s * 0.55;
  if (m === 'laugh') return K.map((k) => ln(`M${k * gx - s * 1.1} ${ey + s * 0.4}Q${k * gx} ${ey - s * 1.2} ${k * gx + s * 1.1} ${ey + s * 0.4}`, INK, w)).join('');
  if (m === 'cry') return K.map((k) => ln(`M${k * gx + k * s} ${ey - s * 0.75}L${k * gx - k * s * 0.8} ${ey}L${k * gx + k * s} ${ey + s * 0.75}`, INK, w)).join('');
  if (m === 'shock') return K.map((k) => e(k * gx, ey, s * 1.15, s * 1.35, '#fff', O(INK, s * 0.3)) + c(k * gx, ey + s * 0.1, s * 0.42, INK) + c(k * gx + s * 0.18, ey - s * 0.08, s * 0.12, '#fff')).join('');
  if (m === 'win') return K.map((k) => e(k * gx, ey, s, s * 1.2, 'url(#eyeG)') + star4(k * gx - s * 0.12, ey - s * 0.25, s * 0.68, '#fff') + c(k * gx + s * 0.45, ey + s * 0.5, s * 0.2, '#fff')).join('');
  return K.map((k) => glossyEye(k * gx, ey, s)).join('');
}
function mouth(m, { my, mw }) {
  if (m === 'shock') return e(0, my + mw * 0.5, mw * 0.6, mw * 0.8, MOUTH) + e(0, my + mw * 0.95, mw * 0.36, mw * 0.2, TONGUE);
  if (m === 'laugh') return p(`M${-mw * 1.4} ${my}Q0 ${my + mw * 2.2} ${mw * 1.4} ${my}Q0 ${my + mw * 0.5} ${-mw * 1.4} ${my}z`, MOUTH) + e(0, my + mw * 1.05, mw * 0.6, mw * 0.32, TONGUE);
  if (m === 'cry') return p(`M${-mw * 1.1} ${my + mw * 1.1}Q0 ${my - mw * 0.6} ${mw * 1.1} ${my + mw * 1.1}Q0 ${my + mw * 0.7} ${-mw * 1.1} ${my + mw * 1.1}z`, MOUTH) + e(0, my + mw * 0.82, mw * 0.4, mw * 0.14, TONGUE);
  if (m === 'win') return p(`M${-mw * 1.2} ${my}Q${-mw * 0.6} ${my + mw * 1.6} 0 ${my + mw * 0.2}Q${mw * 0.6} ${my + mw * 1.6} ${mw * 1.2} ${my}Q0 ${my + mw * 0.6} ${-mw * 1.2} ${my}z`, MOUTH) + e(0, my + mw * 0.75, mw * 0.4, mw * 0.2, TONGUE);
  // 보통: 동물 입 ω
  return ln(`M${-mw * 1.1} ${my}Q${-mw * 0.55} ${my + mw * 0.95} 0 ${my}Q${mw * 0.55} ${my + mw * 0.95} ${mw * 1.1} ${my}`, '#5A3A40', 1.6);
}
function cheeks(m, { cx, cy, blush = '#FF9AAA' }) {
  const o = m === 'laugh' || m === 'win' ? 0.85 : m === 'cry' ? 0.7 : 0.55;
  return `<g filter="url(#soft)" opacity="${o}">${K.map((k) => e(k * cx, cy, 7, 4.4, blush)).join('')}</g>`;
}
function extras(m, { gx, ey, s, top = -34, side = 37 }) {
  if (m === 'shock') return `<g class="sweat">${p(`M${side + 2} ${ey - 14}q-5 7 0 10.5q5 -3.5 0 -10.5z`, '#9AD6FF', O('#5AA6E6', 1.2))}${c(side + 0.6, ey - 5.6, 1, '#fff')}</g>${ln(`M${-side + 6} ${top - 4}l-4 -6 M0 ${top - 8}v-7 M${side - 6} ${top - 4}l4 -6`, '#F2A23A', 2.6)}`;
  if (m === 'cry') return `<g class="tears">${K.map((k) => ln(`M${k * gx + k * s * 0.2} ${ey + s}Q${k * gx + k * s * 1.4} ${ey + s * 4.5} ${k * gx + k * s * 0.5} ${ey + s * 7.5}`, '#9AD6FF', s * 1.05)).join('')}${K.map((k) => p(`M${k * (side + 4)} ${ey - 4}q${k * 4} 5 0 8q${-k * 4} -3 0 -8z`, '#9AD6FF')).join('')}</g>`;
  if (m === 'win') return `<g class="sparkle">${star4(-side - 6, top + 10, 6, '#FFD23F')}${star4(side + 8, top + 4, 8, '#FFD23F')}${star4(side - 2, top - 10, 4, '#FFF3A8')}${star4(-side + 4, top - 8, 4.5, '#FFF3A8')}</g>`;
  if (m === 'laugh') return ln(`M${-side - 2} ${ey - 4}l-5 -2 M${-side - 2} ${ey + 2}l-5 1 M${side + 2} ${ey - 4}l5 -2 M${side + 2} ${ey + 2}l5 1`, '#F2A23A', 2.2);
  return '';
}
// 얼굴 자리: 머리 가운데가 (0,-14)
const F0 = { gx: 13, ey: -11, s: 4.6, my: 1, mw: 3, cx: 20, cy: -3, top: -42, side: 34 };
const face = (m, nose, more = {}) => { const F = { ...F0, ...more }; return cheeks(m, F) + eyes(m, F) + nose + mouth(m, F) + extras(m, F); };

// ---------- 마을 친구 몸 (큰 머리 + 작고 통통한 몸, 머리가 목을 덮는다) ----------
const fluff = (cx, cy, rx, ry, n, amp = 0.05) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2, b = ((i + 0.5) / n) * Math.PI * 2, d = ((i + 1) / n) * Math.PI * 2;
  const pt = (t, k) => `${(cx + Math.sin(t) * rx * k).toFixed(1)} ${(cy - Math.cos(t) * ry * k).toFixed(1)}`;
  return `${i ? '' : `M${pt(a, 1)}`}Q${pt(b, 1 + amp)} ${pt(d, 1)}`;
}).join('') + 'z';
// 매끈한 입체감: 바탕 + 아래 그늘 + 위 윤기
const soft = (d, fill, line, shine = true) => p(d, fill, O(line, 1.6)) + p(d, 'url(#shade)') + (shine ? p(d, 'url(#gloss)') : '');
const ell = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0z`;
const HEAD = 'M0 -41C22 -41 33 -30 33 -15C33 2 19 12 0 12C-19 12 -33 2 -33 -15C-33 -30 -22 -41 0 -41z';
const SHIRT = 'M-15 6Q-22 7 -23 18L-24 40Q-24 46 -18 46H18Q24 46 24 40L23 18Q22 7 15 6z';
// 팔 각도: 이기면 만세, 놀라면 번쩍, 울면 축
const ARM = { idle: 20, shock: 120, laugh: 55, cry: 6, win: 150 };
function kid(m, o) {
  const a = ARM[m] ?? 20;
  const arms = K.map((k) => `<g transform="rotate(${-k * a} ${k * 18} 15)">${p(`M${k * 18 - 5} 15V30a5 5 0 0 0 10 0V15z`, o.sleeve || o.shirt, O(o.shirtLine, 1.4))}${soft(ell(k * 18, 33, 5.6, 5.2), o.fur, o.line, false)}</g>`).join('');
  const legs = K.map((k) => p(`M${k * 9.5 - 5.5} 42V52a5.5 5.5 0 0 0 11 0V42z`, o.pants || o.fur, O(o.pantsLine || o.line, 1.4)) + soft(ell(k * 10.5, 56.5, 8, 4.4), o.foot || o.fur, o.line, false)).join('');
  return `${o.tail || ''}${legs}${soft(SHIRT, o.shirt, o.shirtLine)}${o.bodyExtra || ''}${e(0, 9, 16, 4, '#2B2230', 'opacity=".13"')}
    ${a > 90 ? '' : arms}${o.ears || ''}${soft(HEAD, o.fur, o.line)}${o.headExtra || ''}${face(m, o.nose, o.face)}${o.hat || ''}${a > 90 ? arms : ''}`;
}
const pointEars = (x, y, w, h, rot, fill, line, inner, tip) => K.map((k) => { const ear = (s) => `M${k * x - w * s} ${y}Q${k * x - w * s * 0.9} ${y - h * s * 0.85} ${k * x} ${y - h * s}Q${k * x + w * s * 0.9} ${y - h * s * 0.85} ${k * x + w * s} ${y}z`;
  return `<g transform="rotate(${k * rot} ${k * x} ${y})">${soft(ear(1), fill, line)}${tip ? p(`M${k * x - w * 0.42} ${y - h * 0.68}Q${k * x} ${y - h * 1.02} ${k * x + w * 0.42} ${y - h * 0.68}Q${k * x} ${y - h * 0.78} ${k * x - w * 0.42} ${y - h * 0.68}z`, tip) : ''}${p(ear(0.56), inner)}</g>`; }).join('');
const roundEars = (x, y, r0, fill, line, inner) => K.map((k) => soft(ell(k * x, y, r0, r0 * 0.95), fill, line) + e(k * x, y + 1.5, r0 * 0.56, r0 * 0.5, inner)).join('');
const muzzle = (fill) => e(-5.5, -1.5, 8.5, 6.5, fill) + e(5.5, -1.5, 8.5, 6.5, fill) + e(0, -5, 6, 4, fill);
const nose = (fill = '#3A2A2E', y = -5, w = 3.8) => p(`M${-w} ${y - 1.4}Q0 ${y - 3} ${w} ${y - 1.4}Q${w * 0.8} ${y + 2.2} 0 ${y + 2.6}Q${-w * 0.8} ${y + 2.2} ${-w} ${y - 1.4}z`, fill) + e(-1.1, y - 1, 1.3, 0.7, '#fff', 'opacity=".75"');
const pinkNose = (y = -5) => nose('#F58E98', y, 2.9);
const whiskers = (col) => K.map((k) => ln(`M${k * 22} -4 l${k * 11} -3 M${k * 22} 0 l${k * 11} 1.5`, col, 1)).join('');
const boltMark = (x, y, s) => `M${x + 3 * s} ${y - 9 * s} L${x - 6 * s} ${y + 2 * s} H${x - 0.5 * s} L${x - 3 * s} ${y + 10 * s} L${x + 6 * s} ${y - 2 * s} H${x + 0.8 * s} z`;
const leaf = (x, y, rot) => `<g transform="rotate(${rot} ${x} ${y})">${p(`M${x} ${y}q-3 -11 6 -15q3 10 -6 15z`, '#7AD36A', O('#3E9E5A', 1.1))}${ln(`M${x} ${y}q2 -6 5 -11`, '#3E9E5A', 0.9)}</g>`;
const buttons = (col) => c(-6, 28, 1.8, col) + c(6, 28, 1.8, col);
const overalls = (col, line) => p('M-14 26H14V44H-14z', col, O(line, 1.2)) + ln('M-12 26L-14 10M12 26L14 10', col, 3.4) + buttons('#FFE38A');

// ---------- 친구들 ----------
const rabbit = (m) => kid(m, { fur: '#fff', line: '#D9CFDC', shirt: '#FFB8CF', shirtLine: '#E58AAA', pants: '#fff', foot: '#fff',
  tail: soft(ell(20, 40, 7, 6.5), '#fff', '#D9CFDC', false),
  bodyExtra: p('M-7 6Q0 14 7 6', 'none', O('#fff', 2.6)) + c(0, 26, 4, '#fff', O('#E58AAA', 1)) + c(0, 26, 1.6, '#FF8FB0'),
  ears: K.map((k) => `<g transform="rotate(${k * 10} ${k * 12} -36)">${soft(ell(k * 12, -56, 8, 20), '#fff', '#D9CFDC')}${e(k * 12, -55, 4.2, 14, '#FFC2C4')}</g>`).join(''),
  nose: pinkNose() });

const puppy = (m) => kid(m, { fur: '#F4A660', line: '#C98242', shirt: '#FFE27A', shirtLine: '#D9B23E', pants: '#4A9BE8', pantsLine: '#2A6FB5', foot: '#FFF7EC',
  tail: p('M-30 46Q-42 16 -14 8L14 8Q42 16 30 46z', '#4A9BE8', O('#2A6FB5', 1.4)) + soft(ell(23, 36, 6, 4), '#F4A660', '#C98242', false),
  bodyExtra: p(boltMark(0, 28, 0.9), '#4A9BE8', O('#2A6FB5', 1)),
  ears: pointEars(21, -30, 11, 22, 18, '#F4A660', '#C98242', '#FFCFC0'),
  headExtra: p('M-4 -41Q0 -43 4 -41L5 -16Q0 -13 -5 -16z', '#FFF7EC') + muzzle('#FFF7EC') + p(boltMark(22, -36, 0.65), '#FFD34D', O('#E9A12E', 1)),
  nose: nose() });

const penguin = (m) => kid(m, { fur: '#5E6E92', line: '#43506B', shirt: '#5E6E92', shirtLine: '#43506B', pants: '#5E6E92', foot: '#FFA53A',
  bodyExtra: e(0, 30, 13, 15, '#fff') + p('M-20 8Q0 18 20 8L20 14Q0 24 -20 14z', '#4CC27E', O('#2A8F58', 1.2)) + p('M10 14l3 14h6l-3 -15z', '#4CC27E', O('#2A8F58', 1.2)),
  sleeve: '#5E6E92',
  headExtra: p('M-25 -12Q-27 -30 -11 -28Q0 -23 11 -28Q27 -30 25 -12Q23 8 0 9Q-23 8 -25 -12z', '#fff'),
  hat: soft('M-32 -22Q-33 -47 0 -48Q33 -47 32 -22Q0 -31 -32 -22z', '#EF5A52', '#B8322E') + p('M-34 -24Q0 -35 34 -24L34 -17Q0 -28 -34 -17z', '#D2433C', O('#B8322E', 1.2)) + ln('M-20 -37v-6M-7 -40v-6M7 -40v-6M20 -37v-6', '#F7867F', 2) + soft(fluff(0, -51, 7.5, 7, 12, 0.12), '#fff', '#E2E2EE', false),
  nose: p('M-5 -6Q0 -10 5 -6Q0 -1 -5 -6z', '#FFA53A', O('#E07A12', 1.1)), face: { my: 3 } });

const kitten = (m) => kid(m, { fur: '#FFC788', line: '#E09A58', shirt: '#7FD8C6', shirtLine: '#4FAF9C', pants: '#FFC788',
  tail: `<path d="M18 40Q38 40 34 20Q32 12 38 8" fill="none" stroke="#E09A58" stroke-width="8" stroke-linecap="round"/><path d="M18 40Q38 40 34 20Q32 12 38 8" fill="none" stroke="#FFC788" stroke-width="5.4" stroke-linecap="round"/>`,
  bodyExtra: ln('M-23 20H23M-24 32H24', '#B8EFE4', 3) + p('M-20 8Q0 15 20 8', 'none', O('#EF5A52', 3.4)) + c(0, 12, 3.6, '#FFD23F', O('#C98A1B', 1)),
  ears: pointEars(20, -30, 12, 20, 14, '#FFC788', '#E09A58', '#FFC2C4'),
  headExtra: ln('M0 -40v7M-7 -39v5M7 -39v5', '#F0A050', 2.6) + muzzle('#FFF3E2') + whiskers('#C98A5A'),
  nose: pinkNose() });

const bear = (m) => kid(m, { fur: '#B98058', line: '#8A5A35', shirt: '#FFF3D6', shirtLine: '#D9C49A', pants: '#5FAF6A', pantsLine: '#3E8A4A',
  bodyExtra: overalls('#5FAF6A', '#3E8A4A') + p('M-18 7Q0 17 18 7L19 13Q0 24 -19 13z', '#EF5A52', O('#B8322E', 1.2)),
  ears: roundEars(23, -35, 9, '#B98058', '#8A5A35', '#E8C7A0'),
  headExtra: muzzle('#F0D6B4'), nose: nose('#4A2E22') });

const panda = (m) => kid(m, { fur: '#fff', line: '#D6D3DE', shirt: '#fff', shirtLine: '#D6D3DE', sleeve: '#3A3946', pants: '#3A3946', pantsLine: '#22212A', foot: '#3A3946',
  bodyExtra: p('M-23 13Q0 22 23 13L23 19Q0 28 -23 19z', '#7AD36A', O('#3E9E5A', 1.2)),
  ears: roundEars(23, -35, 9.5, '#3A3946', '#22212A', '#55546A'),
  headExtra: K.map((k) => e(k * 13, -10, 8.5, 10, '#3A3946', `transform="rotate(${k * 24} ${k * 13} -10)"`) + e(k * 13, -11, 5.8, 6.8, '#fff')).join('') + leaf(-4, -40, -10),
  nose: nose('#3A3946'), face: { s: 4.2 } });

const fox = (m) => kid(m, { fur: '#F58C42', line: '#C9661E', shirt: '#5AB8E8', shirtLine: '#3A8FC0', pants: '#F58C42', foot: '#5A3A2E',
  tail: `<g transform="rotate(-30 20 38)">${soft(ell(32, 34, 9, 15), '#F58C42', '#C9661E')}${e(32, 22, 6, 5, '#FFF7EC')}</g>`,
  bodyExtra: p('M-6 8L0 20L6 8z', '#FFF7EC') + c(-12, 30, 3, '#FFE27A') + c(12, 30, 3, '#FFE27A'),
  ears: pointEars(21, -29, 12, 24, 13, '#F58C42', '#C9661E', '#FFE8D2', '#5A3A2E'),
  headExtra: p('M-32 -14Q-18 -20 -3 -6Q0 4 0 10Q-20 11 -30 0z M32 -14Q18 -20 3 -6Q0 4 0 10Q20 11 30 0z', '#FFF7EC') + leaf(14, -38, 30),
  nose: nose() });

const hamster = (m) => kid(m, { fur: '#F6CB93', line: '#D49A58', shirt: '#FFE27A', shirtLine: '#D9B23E', pants: '#FFF7EC',
  bodyExtra: c(0, 28, 7, '#FFB23E', O('#E08A1E', 1)) + c(0, 28, 3.4, '#8A5A35') + K.map((k) => e(k * 4.5, 22, 2, 3.4, '#FFB23E')).join(''),
  ears: roundEars(21, -36, 7.5, '#F6CB93', '#D49A58', '#FFB9B8'),
  headExtra: p('M-32 -14Q-30 9 0 11Q30 9 32 -14Q18 -24 0 -15Q-18 -24 -32 -14z', '#FFF7EC') + K.map((k) => e(k * 22, -4, 9, 8, '#FFE4DA', 'opacity=".8"')).join(''),
  nose: pinkNose() });

const lion = (m) => kid(m, { fur: '#F9CF74', line: '#D49A30', shirt: '#9B6BE8', shirtLine: '#6A40C0', pants: '#F9CF74',
  tail: `<path d="M20 40Q38 42 36 26" fill="none" stroke="#D49A30" stroke-width="4" stroke-linecap="round"/>${soft(fluff(36, 24, 5, 5, 8, 0.15), '#EE9E3A', '#C97A1E', false)}`,
  bodyExtra: p('M-6 6L0 16L6 6z', '#FFF3D6') + star4(-11, 26, 5, '#FFD23F') + ln('M0 18V44', '#6A40C0', 1.2),
  ears: soft(fluff(0, -15, 42, 37, 18, 0.1), '#EE9E3A', '#C97A1E') + roundEars(22, -36, 7.5, '#F9CF74', '#D49A30', '#F2A08A'),
  headExtra: muzzle('#FFF3D6') + soft(fluff(0, -41, 6, 5, 9, 0.16), '#EE9E3A', '#C97A1E', false),
  nose: nose('#7A4022') });

const koala = (m) => kid(m, { fur: '#AEB6C6', line: '#858EA2', shirt: '#B9A4F2', shirtLine: '#8A72D0', pants: '#B9A4F2', pantsLine: '#8A72D0',
  bodyExtra: K.map((k) => c(k * 9, 22, 2.2, '#FFF3A8')).join('') + c(0, 34, 2.2, '#FFF3A8') + star4(-12, 36, 3, '#FFF3A8'),
  ears: K.map((k) => soft(fluff(k * 29, -32, 13, 13, 14, 0.09), '#AEB6C6', '#858EA2') + p(fluff(k * 29, -31, 7.5, 7.5, 12, 0.12), '#F5F6FA')).join(''),
  headExtra: c(-24, -40, 3.6, '#FF8FB0') + c(-20, -43, 2.6, '#FFD23F'),
  nose: e(0, -5, 6, 7.4, '#3E3A48') + e(-2, -8.2, 1.9, 1.2, '#fff', 'opacity=".55"'), face: { my: 5 } });

const DRAW = { rabbit, puppy, penguin, kitten, bear, panda, fox, hamster, lion, koala };
export const CHARS = [
  ['rabbit', '토깽이', '#FF7FA8', ['토깽 토깽! 같이 체스 하자!', '냠! 당근처럼 맛있다!', '앗, 내 말이!', '깡총! 내가 이겼다!', '흑흑… 다음엔 꼭 이길 거야']],
  ['puppy', '번개 멍멍이', '#3D8FD9', ['멍! 번개처럼 한 판!', '멍멍! 번개 잡기!', '깨갱! 내 말이!', '멍멍! 이겼다!', '낑낑… 다음엔 이길래']],
  ['penguin', '펭펭이', '#E8504A', ['펭! 얼음판 체스 한 판?', '펭펭! 잡았다!', '펭?! 미끄러졌어!', '펭귄 만세!', '으앙, 콧물 나와…']],
  ['kitten', '냥냥이', '#F2994A', ['냥! 같이 놀자냥!', '냥냥! 잡았다냥!', '냐앗?! 깜짝이야!', '골골골~ 이겼다냥!', '냐앙… 흑흑']],
  ['bear', '곰돌이', '#B07A4E', ['곰곰… 체스 한 판 할까?', '꿀처럼 달콤한 한 수!', '앗, 꿀단지 떨어뜨렸다!', '곰돌이 승리! 꿀 파티!', '으아앙, 꿀이 없어…']],
  ['panda', '판다 빵빵', '#33323D', ['대나무 먹고 힘내서 한 판!', '아삭! 잡았다!', '어라라? 내 말이!', '판다 만세!', '훌쩍… 대나무 먹으러 갈래']],
  ['fox', '여우 콩콩', '#F28A3C', ['꾀돌이 여우랑 한 판!', '히히, 작전 성공!', '앗, 들켰다!', '여우 꾀가 최고야!', '꼬리가 축 처졌어…']],
  ['hamster', '햄찌', '#E3A857', ['쪼르르~ 햄찌 등장!', '해바라기씨 득템!', '찍?! 깜짝 놀랐어!', '쪼르르 승리 댄스!', '찍찍… 엉엉']],
  ['lion', '아기 사자 레오', '#7B4FD6', ['어흥! 무대 위의 체스왕!', '어흥! 이 무대는 내 거야!', '헉, 내 말이 퇴장했어!', '어흥! 앙코르!', '어흥… 엉엉']],
  ['koala', '코알라 코코', '#8A93A6', ['느릿느릿… 그래도 잘해!', '쿨쿨 하다가 잡았다!', '어, 졸다가 놓쳤어!', '코코 승리! 이제 낮잠!', '흐엉… 나무에 숨을래']]
].map(([id, name, color, [hi, cap, hit, win, lose]]) => ({
  id, name, color, lines: { hi, cap, hit, win, lose },
  face: (m = 'idle') => `<svg class="art face ${m}" viewBox="-60 -66 120 126" aria-hidden="true">${DRAW[id](m)}</svg>`
}));
export const charById = (id) => CHARS.find((x) => x.id === id) || CHARS[0];
