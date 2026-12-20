// 엔딩: 19층 할머니 집 거실에서 온 가족이 반겨 주는 그림 + 얼굴 아이콘
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const c = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const e = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const r = (x, y, w, h, fill, rx = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${more}/>`;
const p = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, color, w) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const SKIN = '#FBD9BA', BLACK = '#2A2426';
// 얼굴은 모두 (0,0)이 가운데, 반지름 12 안팎
const eyes = (gap = 4.6, size = 1.6, y = 0.5) => [-1, 1].map((s) => c(s * gap, y, size, '#33292A') + c(s * gap + size * 0.3, y - size * 0.35, size * 0.36, '#fff')).join('');
const brows = (color, y = -4, w = 1) => line(`M-7 ${y} q2.4 -1.6 4.8 -.4 M7 ${y} q-2.4 -1.6 -4.8 -.4`, color, w);
const smile = (y = 5, w = 3.4, color = '#B5524C') => line(`M${-w} ${y} q${w} ${w * 1.05} ${w * 2} 0`, color, 1.3);
const cheeks = (y = 4) => c(-7.8, y, 2, '#F7A696', 'opacity=".6"') + c(7.8, y, 2, '#F7A696', 'opacity=".6"');
const ears = (color = SKIN) => c(-11.6, 1, 2.6, color) + c(11.6, 1, 2.6, color);
const nose = line('M-.8 3 q.8 .7 1.6 0', '#DFA885', 0.9);
const waist = 58;   // 몸은 그림 아래로 잘리게 길게

const FAMILY = {
  // 할머니: 60살 중년 여성, 검은 파마머리, 무테 안경, 작은 키
  grandma: () => `
    ${each(13, (i) => { const a = Math.PI * (0.9 + (i / 12) * 1.2); return c(Math.cos(a) * 12.4, Math.sin(a) * 12 - 1.5, 5, BLACK); })}${c(-12.4, 6, 4.2, BLACK)}${c(12.4, 6, 4.2, BLACK)}${c(0, -6, 11, BLACK)}
    ${p(`M-17 ${waist} V27 q1 -11 17 -11 q16 0 17 11 V${waist} z`, '#4E9A8E')}${p('M-6 15.5 L0 25 L6 15.5 z', '#FFF8EC')}${r(-3.6, 9, 7.2, 8, '#F0C8A4', 3)}${c(0, 24, 1.2, '#F3C34A')}
    ${e(0, 1, 11, 11.6, SKIN)}
    ${each(6, (i) => c(-8.6 + i * 3.45, -8.6 + Math.abs(i - 2.5) * 0.95, 3.1, BLACK))}${each(5, (i) => line(`M${-9 + i * 4} ${-13 + Math.abs(i - 2) * 1.2} q1.6 -2 3.2 0`, '#5A4E52', 0.9))}
    ${brows('#4A3C3C', -3.2, 0.9)}${eyes(4.6, 1.5, 1)}
    ${[-1, 1].map((s) => `<rect x="${s * 4.7 - 3.8}" y="-2.2" width="7.6" height="6.2" rx="2.8" fill="#EAF6FF" fill-opacity=".16" stroke="#C3CED6" stroke-width=".35"/>` + line(`M${s * 4.7 - 2.2} .4 l1.6 -1.6`, '#fff', 0.6) + line(`M${s * 8.4} 0 L${s * 11} -.6`, '#B9A98C', 0.6)).join('')}${line('M-1 .2 q1 -.8 2 0', '#B9A98C', 0.7)}
    ${cheeks(5.4)}${nose}${smile(6.4, 3, '#C9474F')}${c(-11, 5, 0.9, '#FFF6DC')}${c(11, 5, 0.9, '#FFF6DC')}`,
  // 할아버지: 60대, 대머리, 안경 없음
  grandpa: () => `
    ${p(`M-20 ${waist} V28 q1 -12 20 -12 q19 0 20 12 V${waist} z`, '#3F5F8F')}${p('M-7 15.5 L0 23 L7 15.5 L4 27 L0 23 L-4 27 z', '#DCE7F5')}${r(-4, 9, 8, 9, '#E5B68F', 3)}
    ${ears('#F3C9A3')}${e(0, 0, 12, 12.8, '#F6CFAB')}${e(-4.5, -8.6, 3.8, 1.9, '#fff', 'opacity=".75" transform="rotate(-22 -4.5 -8.6)"')}
    ${line('M-4 -6 q4 -1 8 0', '#E0B08A', 0.7)}${brows('#6A6262', -3, 1.5)}${eyes(4.8, 1.5, 1)}${cheeks(5)}${nose}${smile(5.8, 3.8)}${line('M-8.6 1.6 l-1.6 .8 M8.6 1.6 l1.6 .8', '#DDAA84', 0.7)}`,
  // 고모: 30대 단발머리
  aunt: () => `
    ${p('M-14 11 V-2 q0 -14 14 -14 q14 0 14 14 V11 q-3 2.4 -7 1.4 V0 H-7 V12.4 q-4 1 -7 -1.4 z', '#3A2A28')}
    ${p(`M-17 ${waist} V28 q1 -11 17 -11 q16 0 17 11 V${waist} z`, '#F08FA6')}${r(-3.4, 9, 6.8, 9, '#F2CDAE', 3)}${p('M-5 16.6 q5 6 10 0 z', '#F2CDAE')}
    ${e(0, 1, 10.8, 11.6, '#FDE0C6')}${p('M-11.4 2 Q-12 -13 0 -13 Q12 -13 11.4 2 Q9.4 -5 4 -8 Q-2 -3.4 -8.6 -3 Q-10.6 -1.6 -11.4 2 z', '#3A2A28')}${line('M-5 -11 q5 -2.4 9 -.4', '#6B5450', 1)}
    ${eyes(4.4, 1.7, 1.6)}${line('M-7 .2 l-1 -.8 M7 .2 l1 -.8', '#33292A', 0.8)}${cheeks(5.6)}${nose}${smile(6.4, 3, '#D4505A')}`,
  // 고모부: 30대, 짧은 머리, 덩치 큰 남자
  uncle: () => `
    ${p(`M-30 ${waist} V32 q1 -14 30 -15 q29 1 30 15 V${waist} z`, '#5C8A4C')}${each(2, (i) => r(-30, 36 + i * 11, 60, 4, '#79A868'))}${r(-6, 9, 12, 10, '#E3B48C', 4)}${p('M-8 17.4 q8 7 16 0 z', '#E3B48C')}
    ${ears('#EFC49D')}${r(-12.6, -12, 25.2, 25.6, '#F4CCA6', 11)}${p('M-13 -1 V-5 Q-12 -16 0 -16 Q12 -16 13 -5 V-1 L11 -6.4 Q0 -9.6 -11 -6.4 z', '#29211F')}
    ${brows('#29211F', -2.6, 1.8)}${eyes(5, 1.6, 1.4)}${cheeks(5.6)}${nose}${smile(6.2, 4.2)}`,
  // 준우: 세 살, 동글동글한 눈매
  junu: () => `
    ${p(`M-12 ${waist} V25 q1 -9 12 -9 q11 0 12 9 V${waist} z`, '#FFC94A')}${c(0, 28, 4.6, '#fff')}${p('M0 24.6 l1 2.2 2.4 .3 -1.7 1.7 .4 2.4 -2.1 -1.1 -2.1 1.1 .4 -2.4 -1.7 -1.7 2.4 -.3 z', '#F0803C')}
    ${c(-11.8, 3, 2.4, '#FFDCC0')}${c(11.8, 3, 2.4, '#FFDCC0')}${e(0, 2, 12.4, 11.8, '#FFE2CA')}${p('M-12.6 1 Q-13 -13.4 0 -13.4 Q13 -13.4 12.6 1 Q11 -3.4 9.4 -4.4 Q0 -7.4 -9.4 -4.4 Q-11 -3.4 -12.6 1 z', '#352826')}${line('M0 -13 q1 -3.4 3.4 -2.8', '#352826', 1.5)}
    ${eyes(4.9, 2.7, 2.4)}${c(-5.9, 3.6, 0.6, '#fff')}${c(3.9, 3.6, 0.6, '#fff')}${cheeks(7)}${smile(7.2, 2.6)}`
};

// 시츄: 하얀 얼굴에 갈색 귀, 긴 털, 머리 위 리본
const shihtzu = () => `
  ${e(0, 13, 12, 9, '#FFFDF8')}${e(-11, 3, 5, 10, '#A8713F', 'transform="rotate(12 -11 3)"')}${e(11, 3, 5, 10, '#A8713F', 'transform="rotate(-12 11 3)"')}${line('M-13 3 v8 M-10 5 v8 M13 3 v8 M10 5 v8', '#8A5930', 0.8)}
  ${c(0, 0, 11, '#FFFDF8')}${p('M-10.4 -4 Q-8 -11 -2.6 -11 Q-2 -4 -4 2 Q-9 4 -10.4 -4 z M10.4 -4 Q8 -11 2.6 -11 Q2 -4 4 2 Q9 4 10.4 -4 z', '#C48A52')}
  ${c(-4.8, -0.4, 2.5, '#2B2020')}${c(4.8, -0.4, 2.5, '#2B2020')}${c(-4, -1.3, 0.8, '#fff')}${c(5.6, -1.3, 0.8, '#fff')}
  ${p('M0 2 Q-5 2 -9.4 8 Q-9.6 12 -7.4 14 L-5.6 12.4 L-4 15.6 L-2 13.4 L0 16.4 L2 13.4 L4 15.6 L5.6 12.4 L7.4 14 Q9.6 12 9.4 8 Q5 2 0 2 z', '#fff', 'stroke="#E9DDCB" stroke-width=".7"')}${e(0, 3, 2, 1.4, '#2B2020')}${line('M0 4.4 v1.6 M-2.4 6.2 q1.2 1.4 2.4 -.2 q1.2 1.6 2.4 .2', '#6B5148', 0.8)}${p('M-1.3 7 h2.6 v1.4 a1.3 1.3 0 0 1 -2.6 0 z', '#F08A96')}${line('M-6.6 6.4 l-3 2.6 M6.6 6.4 l3 2.6 M-5 8.6 l-1.8 3 M5 8.6 l1.8 3', '#E4D9C8', 0.8)}
  ${line('M-1.6 -11 q-1.6 -4 -3 -4.4 M0 -11 v-5 M1.6 -11 q1.6 -4 3 -4.4', '#D9A066', 1.4)}${p('M0 -11.4 l-4.6 -2.4 v4.8 z M0 -11.4 l4.6 -2.4 v4.8 z', '#F0708C')}${c(0, -11.4, 1.2, '#D14B6C')}`;

const at = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const label = (x, text) => `<g transform="translate(${x} 113)"><rect x="${-text.length * 3.6 - 4}" y="-6.5" width="${text.length * 7.2 + 8}" height="11.5" rx="5.7" fill="#fff" opacity=".94"/><text y="2.2" text-anchor="middle" font-size="7.4" font-weight="900" fill="#5A3B44">${text}</text></g>`;

export const faceIcon = (who) => `<svg viewBox="-19 -20 38 38" aria-hidden="true">${FAMILY[who]()}</svg>`;

export const familyScene = () => `<svg viewBox="0 0 300 120" preserveAspectRatio="xMidYMid slice" role="img" aria-label="할머니 집 거실에서 할아버지, 할머니, 고모, 고모부, 준우가 반겨 주는 모습">
  ${r(0, 0, 300, 120, '#FCEBCF')}${each(19, (i) => r(i * 16, 0, 7, 96, '#F9E3BF'))}${r(0, 94, 300, 26, '#D9AE7C')}${r(0, 92, 300, 3, '#fff')}
  ${r(8, 10, 46, 42, '#A9794F', 2)}${r(11, 13, 40, 36, '#2B3A74')}${c(41, 21, 5, '#FFF1B8')}${c(43.4, 19.6, 4.2, '#2B3A74')}${each(8, (i) => c(14 + (i * 11) % 34, 16 + (i * 5) % 14, 0.6, '#fff'))}${each(4, (i) => r(12 + i * 10, 49 - [14, 20, 11, 17][i], 9, [14, 20, 11, 17][i], '#4C588E') + each(4, (k) => r(14 + i * 10 + (k % 2) * 3.4, 51 - [14, 20, 11, 17][i] + Math.floor(k / 2) * 4.4, 1.7, 2, '#FFD97A')))}${r(30.2, 13, 1.6, 36, '#A9794F')}
  ${r(133, 4, 34, 33, '#B8854F', 2)}${r(136, 7, 28, 27, '#BFE3EE')}<svg x="136" y="7" width="28" height="27" viewBox="-17 -18 34 33" preserveAspectRatio="xMidYMid slice">${shihtzu()}</svg>
  ${c(268, 22, 10, '#fff')}${c(268, 22, 10, 'none', 'stroke="#C98B5A" stroke-width="2.4"')}${line('M268 22 v-6 M268 22 l4 2.4', '#5A3B44', 1.4)}
  ${r(18, 66, 264, 40, '#8FA9C4', 10)}${r(10, 74, 20, 34, '#7D98B5', 7)}${r(270, 74, 20, 34, '#7D98B5', 7)}
  ${at(56, 57, 1.12, FAMILY.grandpa())}${at(241, 49, 1.24, FAMILY.uncle())}${at(186, 59, 1.1, FAMILY.aunt())}
  ${at(116, 68, 1.12, FAMILY.grandma())}${at(150, 88, 0.86, FAMILY.junu())}
  ${label(56, '할아버지')}${label(112, '할머니')}${label(150, '준우')}${label(190, '고모')}${label(243, '고모부')}
</svg>`;
