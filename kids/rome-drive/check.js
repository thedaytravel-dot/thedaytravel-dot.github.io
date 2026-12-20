/* 지도 자체 점검:  node check.js  (도시 네 곳을 모두 본다) */
'use strict';
require('./map.js'); require('./towns.js');
const assert = require('assert'), bad = [];
for (const id in globalThis.Towns) {
  const M = globalThis.makeTown(globalThis.Towns[id]), say = (w) => bad.push(id + ': ' + w);
  const free = (x, z, what) => { const p = { x: x, z: z }; if (M.collide(p, 1.5)) say(what + ' @' + Math.round(x) + ',' + Math.round(z)); };
  for (const l of M.LANDMARKS) {
    free(l.spot[0], l.spot[1], l.id + ' 도장 자리가 막힘');
    if (M.road(l.spot[0], l.spot[1]).d > M.ROAD + 5) say(l.id + ' 도장 자리가 길에서 멂');
    const [x, z, w, d] = l.keep;                                   // 랜드마크가 길이나 서로를 침범하지 않게
    if (l.size) for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const q = M.road(x + w * i / 4, z + d * j / 4).d; if (q < M.ROAD + 1) say(l.id + ' 이(가) 길을 침범 ' + M.EDGES[M.road(x + w * i / 4, z + d * j / 4).i].join('-') + ' ' + q.toFixed(1)); }
    for (const k of M.LANDMARKS) if (k.id < l.id && Math.abs(k.keep[0] - x) < k.keep[2] + w && Math.abs(k.keep[1] - z) < k.keep[3] + d) say(k.id + ' 와(과) ' + l.id + ' 이(가) 겹침');
    for (const k of M.LANDMARKS) if (k.id < l.id && Math.hypot(k.spot[0] - l.spot[0], k.spot[1] - l.spot[1]) < 13) say(k.id + '·' + l.id + ' 도장 자리가 너무 가까움');
  }
  // 모든 길의 한가운데와 양옆 차선을 차가 지나갈 수 있어야 한다
  M.ROADS.forEach(([a, b], i) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])), ux = (b[0] - a[0]) / n, uz = (b[1] - a[1]) / n;
    for (let k = 0; k <= n; k++) for (const s of [-3, 0, 3]) free(a[0] + ux * k - uz * s, a[1] + uz * k + ux * s, '길이 막힘 ' + M.EDGES[i].join('-'));
  });
  const pairs = new Set(M.EDGES.flatMap(([a, b]) => [a + b, b + a]));
  for (const c of M.COURSES) {
    c.path.forEach((n, i) => assert(pairs.has(n + c.path[(i + 1) % c.path.length]), id + ' ' + c.id + ' 코스에 없는 길: ' + n));
    const L = M.loop(c.path);
    for (let s = 0; s < L.len; s++) { const q = L.pos(s); free(q.x, q.z, c.id + ' 코스가 벽에 닿음'); }
    console.log(c.name, '길이 ' + Math.round(L.len) + ', 빨라야 ' + Math.round(L.len / 12) + '초');
  }
  for (const a of M.LANDMARKS) for (const b of M.LANDMARKS) { const r = M.route(...a.spot, ...b.spot); assert(r.length >= 2 && r.every((p) => p.every(Number.isFinite))); }
  free(M.spec.start[0], M.spec.start[1], '출발 자리'); free(M.spec.title[0], M.spec.title[1], '첫 화면 자리');
  console.log(M.spec.name, '건물', M.buildings.length, '나무', M.trees.length);
}
assert.deepStrictEqual([...new Set(bad)], []);
console.log('모두 통과');
