// 체스 말 그림 (상아색 흰 말 · 흑단색 검은 말). 색 무늬는 index.html 의 #ivG·#ebG
const BASE = 'M20 90Q20 82 28 80H72Q80 82 80 90Q80 94 76 94H24Q20 94 20 90Z M28 80Q30 74 36 73H64Q70 74 72 80Z';
const SHAPES = {
  p: [BASE, 'M38 73Q44 62 41 55H59Q56 62 62 73Z', 'E50 54 13 4.5', 'C50 40 13'],
  r: [BASE, 'M34 73L37 45H63L66 73Z', 'M31 46H69V39H31Z', 'M32 39V21H40V28H46V21H54V28H60V21H68V39Z'],
  b: [BASE, 'M38 73Q45 60 42 52H58Q55 60 62 73Z', 'E50 51 13 4.5', 'M50 15Q67 30 62 44Q50 50 38 44Q33 30 50 15Z', 'C50 12 4.5'],
  n: [BASE, 'M30 73Q27 60 36 50Q43 43 41 37L30 43Q23 47 19 41Q16 36 21 31L37 17Q39 10 45 7L48 13Q63 12 71 25Q80 42 72 73Z'],
  q: [BASE, 'M35 73Q41 56 39 43H61Q59 56 65 73Z', 'E50 42 14 4.5', 'M33 40L27 20L39 30L44 14L50 28L56 14L61 30L73 20L67 40Z', 'C27 19 3.8', 'C44 13 3.8', 'C56 13 3.8', 'C73 19 3.8'],
  k: [BASE, 'M35 73Q41 56 39 43H61Q59 56 65 73Z', 'E50 42 14 4.5', 'M36 40Q31 28 38 22Q44 18 50 24Q56 18 62 22Q69 28 64 40Z', 'M47 5H53V10H58V16H53V22H47V16H42V10H47Z']
};
// 결 무늬·눈 같은 작은 선
const LINES = {
  p: '', r: 'M37 33H63', b: 'M55 25L47 36', q: 'M40 58H60', k: 'M40 58H60 M44 31H56',
  n: 'M48 13Q64 20 68 38 M60 30Q66 40 66 52'
};
const shape = (d, fill, st) => {
  const [t, ...n] = d.split(' ');
  if (t[0] === 'E') return `<ellipse cx="${t.slice(1)}" cy="${n[0]}" rx="${n[1]}" ry="${n[2]}" fill="${fill}" ${st}/>`;
  if (t[0] === 'C') return `<circle cx="${t.slice(1)}" cy="${n[0]}" r="${n[1]}" fill="${fill}" ${st}/>`;
  return `<path d="${d}" fill="${fill}" ${st}/>`;
};
export const NAMES = { p: '폰', n: '나이트', b: '비숍', r: '룩', q: '퀸', k: '킹' };
export const HOW = {
  p: '앞으로 한 칸씩! 처음엔 두 칸도 돼요. 잡을 땐 대각선으로!',
  n: 'L자로 폴짝! 다른 말을 뛰어넘을 수 있어요.',
  b: '대각선으로 쭉쭉 가요.',
  r: '앞뒤, 옆으로 쭉쭉 가요.',
  q: '어느 방향이든 쭉쭉! 제일 힘센 말이에요.',
  k: '한 칸씩 움직여요. 킹을 꼭 지켜야 해요!'
};
export function piece(pc) {
  const t = pc.toLowerCase(), w = pc !== t;
  const fill = w ? 'url(#ivG)' : 'url(#ebG)', st = `stroke="${w ? '#5C4630' : '#0D0908'}" stroke-width="2.6" stroke-linejoin="round"`;
  const hi = w ? 'rgba(255,255,255,.75)' : 'rgba(190,170,160,.55)';
  const eye = t === 'n' ? `<circle cx="42" cy="25" r="2.8" fill="${w ? '#3A2A1C' : '#E8DCCF'}"/><circle cx="24" cy="37" r="1.6" fill="${w ? '#5C4630' : '#B9AAA0'}"/>` : '';
  return `<svg class="pc" viewBox="0 0 100 100" aria-hidden="true">${SHAPES[t].map((d) => shape(d, fill, st)).join('')}${LINES[t] ? `<path d="${LINES[t]}" fill="none" stroke="${w ? '#A68A62' : '#6B5A52'}" stroke-width="2" stroke-linecap="round"/>` : ''}<path d="M30 88Q30 84 34 83" fill="none" stroke="${hi}" stroke-width="2.4" stroke-linecap="round"/>${eye}</svg>`;
}
