// 체스 친구 10명. 표정: idle(보통) · shock(놀람) · laugh(웃음) · cry(울음) · win(이겼다!)
// 토깽이·번개맨은 놀이방의 그 친구, 나머지 여덟은 이 게임만의 새 친구
import { c, e, p, ln } from '../../london-rescue/js/pen.js?v=1';

const INK = '#2B2230', MOUTH = '#7A2233', TONGUE = '#FF8C9A';
const O = (col, w = 2) => `stroke="${col}" stroke-width="${w}" stroke-linejoin="round"`;
const star4 = (x, y, s, fill) => p(`M${x} ${y - s}Q${x + s * 0.2} ${y - s * 0.2} ${x + s} ${y}Q${x + s * 0.2} ${y + s * 0.2} ${x} ${y + s}Q${x - s * 0.2} ${y + s * 0.2} ${x - s} ${y}Q${x - s * 0.2} ${y - s * 0.2} ${x} ${y - s}z`, fill);
const K = [-1, 1];

function eyes(m, { gx, ey, s, ink = INK, screen }) {
  const w = s * 0.62, hi = screen ? '' : '#fff';
  if (m === 'laugh') return K.map((k) => ln(`M${k * gx - s * 1.2} ${ey + s * 0.45}Q${k * gx} ${ey - s * 1.3} ${k * gx + s * 1.2} ${ey + s * 0.45}`, ink, w)).join('');
  if (m === 'cry') return K.map((k) => ln(`M${k * gx + k * s * 1.1} ${ey - s * 0.8}L${k * gx - k * s * 0.9} ${ey}L${k * gx + k * s * 1.1} ${ey + s * 0.8}`, ink, w)).join('');
  if (m === 'shock') return K.map((k) => (screen ? e(k * gx, ey, s * 1.3, s * 1.5, 'none', O(ink, s * 0.45)) + c(k * gx, ey, s * 0.45, ink) : e(k * gx, ey, s * 1.3, s * 1.5, '#fff', O(ink, s * 0.4)) + c(k * gx, ey + s * 0.15, s * 0.5, ink))).join('');
  if (m === 'win') return K.map((k) => e(k * gx, ey, s, s * 1.25, ink) + (hi ? star4(k * gx - s * 0.25, ey - s * 0.35, s * 0.62, hi) + c(k * gx + s * 0.4, ey + s * 0.5, s * 0.2, hi) : '')).join('');
  return K.map((k) => e(k * gx, ey, s, s * 1.25, ink) + (hi ? c(k * gx + s * 0.35, ey - s * 0.5, s * 0.42, hi) + c(k * gx - s * 0.35, ey + s * 0.45, s * 0.18, hi) : '')).join('');
}
function brows(m, { gx, by, bw = 5, bc = INK }) {
  if (by === undefined) return '';
  return K.map((k) => {
    const x = k * gx;
    if (m === 'cry') return ln(`M${x + k * bw} ${by + 1}L${x - k * bw} ${by - 3.5}`, bc, 2);
    const y = m === 'shock' ? by - 4 : m === 'idle' ? by : by - 1.5;
    return ln(`M${x - bw} ${y + 1}Q${x} ${y - (m === 'shock' ? 4 : 2.5)} ${x + bw} ${y + 1}`, bc, 2);
  }).join('');
}
function mouth(m, { my, mw, ink = INK, screen }) {
  const f = screen ? 'none' : MOUTH, st = screen ? O(ink, 2.2) : '';
  if (m === 'shock') return e(0, my + mw * 0.35, mw * 0.55, mw * 0.75, f, st) + (screen ? '' : e(0, my + mw * 0.75, mw * 0.32, mw * 0.2, TONGUE));
  if (m === 'laugh') return p(`M${-mw * 1.3} ${my - mw * 0.1}Q0 ${my + mw * 2} ${mw * 1.3} ${my - mw * 0.1}z`, f, st) + (screen ? '' : e(0, my + mw * 0.78, mw * 0.58, mw * 0.3, TONGUE) + p(`M${-mw * 1.1} ${my}Q0 ${my + mw * 0.4} ${mw * 1.1} ${my}L${mw * 1.2} ${my - mw * 0.05}Q0 ${my + mw * 0.12} ${-mw * 1.2} ${my - mw * 0.05}z`, '#fff'));
  if (m === 'cry') return p(`M${-mw * 1.1} ${my + mw * 0.9}Q0 ${my - mw * 0.7} ${mw * 1.1} ${my + mw * 0.9}Q0 ${my + mw * 0.5} ${-mw * 1.1} ${my + mw * 0.9}z`, f, st) + (screen ? '' : e(0, my + mw * 0.62, mw * 0.42, mw * 0.14, TONGUE));
  if (m === 'win') return p(`M${-mw * 1.45} ${my - mw * 0.2}Q0 ${my + mw * 1.7} ${mw * 1.45} ${my - mw * 0.2}Q0 ${my + mw * 0.2} ${-mw * 1.45} ${my - mw * 0.2}z`, f, st) + (screen ? '' : p(`M${-mw * 1.2} ${my - mw * 0.02}Q0 ${my + mw * 0.45} ${mw * 1.2} ${my - mw * 0.02}Q0 ${my + mw * 0.2} ${-mw * 1.2} ${my - mw * 0.02}z`, '#fff'));
  return ln(`M${-mw} ${my}Q0 ${my + mw * 0.85} ${mw} ${my}`, ink, 2.3);
}
function cheeks(m, { cx, cy, cr = 4.6, blush = '#FF8FA0' }) {
  if (cx === undefined) return '';
  const o = m === 'laugh' || m === 'win' ? 0.75 : m === 'cry' ? 0.6 : 0.42;
  return K.map((k) => e(k * cx, cy, cr * 1.25, cr * 0.75, blush, `opacity="${o}"`) + (m === 'win' ? ln(`M${k * cx - 2} ${cy + 1}l1.5 -2.4 M${k * cx + 1} ${cy + 1}l1.5 -2.4`, '#fff', 0.9) : '')).join('');
}
function extras(m, F) {
  const { gx, ey, s, top = -40, side = 34, ink = INK, screen } = F;
  if (m === 'shock') return `<g class="sweat">${p(`M${side + 2} ${ey - 12}q-5 7 0 10.5q5 -3.5 0 -10.5z`, '#7CC8FF', O('#4B92D6', 1.2))}${c(side + 0.6, ey - 3.6, 1, '#fff')}</g>${ln(`M${-side + 4} ${top - 2}l-4 -6 M0 ${top - 6}v-7 M${side - 4} ${top - 2}l4 -6`, '#F2A23A', 2.6)}`;
  if (m === 'cry') {
    const tear = screen ? '#6FC8FF' : '#8FD3FF';
    return `<g class="tears">${K.map((k) => ln(`M${k * gx + k * s * 0.3} ${ey + s * 1.1}Q${k * gx + k * s * 1.4} ${ey + s * 5} ${k * gx + k * s * 0.6} ${ey + s * 8.5}`, tear, s * 1.15)).join('')}${K.map((k) => p(`M${k * (side + 4)} ${ey - 2}q${k * 4} 5 0 8q${-k * 4} -3 0 -8z`, tear, 'opacity=".9"')).join('')}</g>`;
  }
  if (m === 'win') return `<g class="sparkle">${star4(-side - 6, top + 8, 6, '#FFD23F')}${star4(side + 8, top + 2, 8, '#FFD23F')}${star4(side - 2, top - 12, 4, '#FFF3A8')}${star4(-side + 4, top - 10, 4.5, '#FFF3A8')}</g>`;
  if (m === 'laugh') return ln(`M${-side - 2} ${ey - 4}l-5 -2 M${-side - 2} ${ey + 2}l-5 1 M${side + 2} ${ey - 4}l5 -2 M${side + 2} ${ey + 2}l5 1`, ink === INK ? '#F2A23A' : ink, 2.2);
  return '';
}
const face = (m, F) => brows(m, F) + cheeks(m, F) + eyes(m, F) + (F.nose || '') + mouth(m, F) + extras(m, F);

// ---------- 아기 동물 친구들 (얼굴 가운데가 0,4 근처, 몸이 아래 y=60) ----------
// 보송보송한 털 가장자리
const fluff = (cx, cy, rx, ry, n, amp) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2, b = ((i + 0.5) / n) * Math.PI * 2, d = ((i + 1) / n) * Math.PI * 2;
  const pt = (t, k) => `${(cx + Math.sin(t) * rx * k).toFixed(1)} ${(cy - Math.cos(t) * ry * k).toFixed(1)}`;
  return `${i ? '' : `M${pt(a, 1)}`}Q${pt(b, 1 + amp)} ${pt(d, 1)}`;
}).join('') + 'z';
const furLine = (col) => `stroke="${col}" stroke-width="1.4" stroke-linejoin="round"`;
// 모든 친구가 같은 크고 반짝이는 눈
const BASE_F = { gx: 15, ey: 4, s: 4.8, my: 16, mw: 3.2, cx: 22, cy: 13, cr: 6, blush: '#FFA3AE', side: 37, top: -34 };
const body = (fill, line, belly) => p(fluff(0, 64, 40, 36, 16, 0.05), fill, furLine(line)) + (belly ? e(0, 54, 20, 16, belly) : '');
const head = (fill, line, n = 22) => p(fluff(0, 4, 37, 32, n, 0.045), fill, furLine(line)) + e(-11, -15, 13, 7, '#fff', 'opacity=".35"');
const muzzle = (fill, ry = 10) => e(-7, 15, 10, ry, fill) + e(7, 15, 10, ry, fill);
const tri = (x, y, w, h, rot, fill, line, inner) => `<g transform="rotate(${rot} ${x} ${y})">${p(`M${x - w} ${y} Q${x - w * 0.4} ${y - h * 1.05} ${x} ${y - h} Q${x + w * 0.4} ${y - h * 1.05} ${x + w} ${y} z`, fill, furLine(line))}${inner ? p(`M${x - w * 0.55} ${y - 2} Q${x - w * 0.2} ${y - h * 0.8} ${x} ${y - h * 0.78} Q${x + w * 0.2} ${y - h * 0.8} ${x + w * 0.55} ${y - 2} z`, inner) : ''}</g>`;
const roundEars = (x, y, r0, fill, line, inner) => K.map((k) => c(k * x, y, r0, fill, furLine(line)) + c(k * x, y + 1, r0 * 0.55, inner)).join('');
const dotNose = (fill = '#3A2A2E', y = 10) => e(0, y, 4.6, 3.4, fill) + e(-1.4, y - 1.2, 1.4, 0.8, '#fff', 'opacity=".7"');
const pinkNose = (y = 10) => p(`M-3.4 ${y - 0.5} Q0 ${y - 2} 3.4 ${y - 0.5} Q1.6 ${y + 3} 0 ${y + 3} Q-1.6 ${y + 3} -3.4 ${y - 0.5} z`, '#F59AA0');
const whiskers = (col) => K.map((k) => ln(`M${k * 24} 12 l${k * 12} -3 M${k * 24} 16 l${k * 12} 2`, col, 1.2)).join('');

const rabbit = (m) => `${body('#fff', '#EEE7F0')}${e(0, 52, 26, 18, '#F4F0F6', 'opacity=".8"')}
  <g transform="rotate(-14 -15 -30)">${p(fluff(-15, -48, 10, 26, 12, 0.06), '#fff', furLine('#EEE7F0'))}${e(-15, -46, 5.5, 18, '#FFB9B4')}</g>
  <g transform="rotate(9 15 -30)">${p(fluff(15, -50, 10, 26, 12, 0.06), '#fff', furLine('#EEE7F0'))}${e(15, -48, 5.5, 18, '#FFB9B4')}</g>
  ${head('#fff', '#EEE7F0')}${e(0, 20, 26, 12, '#F3EFF5', 'opacity=".75"')}${face(m, { ...BASE_F, nose: pinkNose() })}`;

const puppy = (m) => `${p('M-34 64 Q-48 30 -20 26 L0 40 L20 26 Q48 30 34 64 z', '#3D8FD9', furLine('#2A6FB5'))}${body('#F2A65A', '#D9853A', '#FFF6EA')}${p(boltMark(0, 50, 0.9), '#FFD34D', furLine('#E9A12E'))}
  ${tri(-22, -18, 12, 26, -18, '#F2A65A', '#D9853A', '#FFC6B8')}${tri(22, -18, 12, 26, 18, '#F2A65A', '#D9853A', '#FFC6B8')}
  ${head('#F2A65A', '#D9853A')}${p('M-6 -28 Q0 -32 6 -28 L4 2 Q0 4 -4 2 z', '#FFF6EA')}${muzzle('#FFF6EA', 11)}
  ${p(boltMark(24, -26, 0.9), '#FFD34D', furLine('#E9A12E'))}${face(m, { ...BASE_F, nose: dotNose() })}`;

const penguin = (m) => `${body('#5B6B8C', '#43506B', '#fff')}
  ${head('#5B6B8C', '#43506B')}${p(fluff(0, 10, 28, 22, 16, 0.05), '#fff')}
  ${p('M-35 -10 Q-36 -42 0 -43 Q36 -42 35 -10 Q0 -20 -35 -10 z', '#E8504A', furLine('#B8322E'))}${p('M-37 -12 Q0 -24 37 -12 L37 -4 Q0 -16 -37 -4 z', '#C93B36')}${ln('M-20 -30 v-6 M-7 -34 v-6 M7 -34 v-6 M20 -30 v-6', '#F06A63', 2)}
  ${p(fluff(0, -48, 9, 9, 10, 0.12), '#fff', furLine('#E2E2EE'))}
  ${face(m, { ...BASE_F, nose: p('M-5 9 Q0 6 5 9 Q0 14 -5 9 z', '#FF9F2E', furLine('#E07A12')) })}`;

const kitten = (m) => `${body('#FFC07A', '#E89A4A', '#FFF3E2')}${p('M-18 30 Q0 38 18 30', 'none', furLine('#E8504A').replace('1.4', '4'))}${c(0, 37, 4.5, '#FFD23F', furLine('#C98A1B'))}
  ${tri(-22, -16, 13, 28, -16, '#FFC07A', '#E89A4A', '#FFB9B4')}${tri(22, -16, 13, 28, 16, '#FFC07A', '#E89A4A', '#FFB9B4')}
  ${head('#FFC07A', '#E89A4A')}${ln('M0 -27 v8 M-8 -25 v6 M8 -25 v6', '#E8873A', 3)}${muzzle('#FFF3E2', 9)}${whiskers('#C98A5A')}
  ${face(m, { ...BASE_F, nose: pinkNose() })}`;

const bear = (m) => `${body('#B07A4E', '#8A5A35', '#E8C7A0')}${p('M-28 30 Q0 42 28 30 L30 38 Q0 50 -30 38 z', '#E8504A', furLine('#B8322E'))}
  ${roundEars(26, -22, 11, '#B07A4E', '#8A5A35', '#E8C7A0')}
  ${head('#B07A4E', '#8A5A35')}${e(0, 15, 15, 11, '#EED4B0')}
  ${face(m, { ...BASE_F, nose: dotNose('#4A2E22', 9) })}`;

const panda = (m) => `${body('#fff', '#E3E1EA')}${p('M-40 60 Q-40 34 -20 30 L-14 60 z M40 60 Q40 34 20 30 L14 60 z', '#33323D')}
  ${roundEars(25, -22, 11, '#33323D', '#22212A', '#4A4956')}
  ${head('#fff', '#E3E1EA')}${K.map((k) => e(k * 15, 5, 9.5, 11.5, '#33323D', `transform="rotate(${k * 22} ${k * 15} 5)"`) + e(k * 15, 4, 6.2, 7.4, '#fff')).join('')}
  ${p('M-6 -30 q-6 -14 4 -18 q2 10 -4 18 z', '#6CCB5F', furLine('#3E9E5A'))}
  ${face(m, { ...BASE_F, s: 4.4, nose: dotNose('#33323D', 11) })}`;

const fox = (m) => `${body('#F28A3C', '#D46A1E', '#FFF6EA')}
  ${tri(-23, -14, 13, 32, -14, '#F28A3C', '#D46A1E', '#FFF0E0')}${tri(23, -14, 13, 32, 14, '#F28A3C', '#D46A1E', '#FFF0E0')}
  ${head('#F28A3C', '#D46A1E')}${p('M-36 6 Q-20 0 -4 12 Q0 26 0 34 Q-22 36 -34 22 z M36 6 Q20 0 4 12 Q0 26 0 34 Q22 36 34 22 z', '#FFF6EA')}
  ${p('M14 -32 q8 -6 14 0 q-6 6 -14 0 z', '#6CCB5F', furLine('#3E9E5A'))}
  ${face(m, { ...BASE_F, nose: dotNose('#3A2A2E', 11) })}`;

const hamster = (m) => `${body('#F3C78E', '#D9A562', '#FFF6EA')}${e(0, 40, 6, 8, '#8A5A35')}${e(0, 38, 3, 4, '#B07A4E')}
  ${roundEars(22, -24, 8, '#F3C78E', '#D9A562', '#FFB9B4')}
  ${head('#F3C78E', '#D9A562')}${p('M-37 8 Q-34 34 0 36 Q34 34 37 8 Q20 -4 0 6 Q-20 -4 -37 8 z', '#FFF6EA')}${K.map((k) => e(k * 26, 14, 10, 9, '#FFE8DC')).join('')}
  ${face(m, { ...BASE_F, nose: pinkNose(11) })}`;

const lion = (m) => `${body('#7B4FD6', '#5432A8')}${p('M-12 32 L0 38 L12 32 L12 42 L0 38 L-12 42 z', '#FFD23F', furLine('#C98A1B'))}
  ${p(fluff(0, 2, 50, 46, 18, 0.1), '#E8962E', furLine('#C9781A'))}${roundEars(24, -24, 9, '#F7C96A', '#D9A23A', '#F2A08A')}
  ${head('#F7C96A', '#D9A23A')}${muzzle('#FFF3D6', 9)}${p(fluff(0, -32, 7, 6, 8, 0.15), '#E8962E')}
  ${star4(-26, -22, 5, '#FFD23F')}${face(m, { ...BASE_F, nose: dotNose('#6A3A22', 10) })}`;

const koala = (m) => `${body('#A7AFBF', '#858EA2', '#E9ECF2')}
  ${K.map((k) => p(fluff(k * 32, -14, 15, 15, 12, 0.08), '#A7AFBF', furLine('#858EA2')) + p(fluff(k * 32, -13, 8.5, 8.5, 10, 0.1), '#F3F4F8')).join('')}
  ${head('#A7AFBF', '#858EA2')}${c(-30, -32, 4, '#FF8FB0')}${c(-26, -36, 3, '#FFD23F')}
  ${face(m, { ...BASE_F, gx: 16, nose: e(0, 10, 6.5, 8, '#3E3A48') + e(-2, 6, 2, 1.4, '#fff', 'opacity=".5"'), my: 21 })}`;

const boltMark = (x, y, s) => `M${x + 3 * s} ${y - 9 * s} L${x - 6 * s} ${y + 2 * s} H${x - 0.5 * s} L${x - 3 * s} ${y + 10 * s} L${x + 6 * s} ${y - 2 * s} H${x + 0.8 * s} z`;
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
