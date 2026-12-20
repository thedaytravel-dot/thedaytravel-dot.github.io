// SVG 를 짧게 쓰기 위한 붓 모음
export const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
export const c = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
export const e = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
export const r = (x, y, w, h, fill, rx = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${more}/>`;
export const p = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
export const ln = (d, color, w) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const g = (x, y, s, body, more = '') => `<g transform="translate(${x} ${y}) scale(${s})" ${more}>${body}</g>`;
export const text = (x, y, size, fill, t, more = '') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="900" fill="${fill}" text-anchor="middle" ${more}>${t}</text>`;
export const boltPath = (x, y, s) => `M${x + 3 * s} ${y - 9 * s} L${x - 6 * s} ${y + 2 * s} H${x - 0.5 * s} L${x - 3 * s} ${y + 10 * s} L${x + 6 * s} ${y - 2 * s} H${x + 0.8 * s} z`;
