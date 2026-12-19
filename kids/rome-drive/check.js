/* 지도 자체 점검:  node check.js  */
'use strict';
require('./map.js');
const assert = require('assert'), M = globalThis.Rome, bad = [];
const free = (x, z, what) => { const p = { x: x, z: z }; if (M.collide(p, 1.5)) bad.push(what + ' @' + Math.round(x) + ',' + Math.round(z)); };
for (const l of M.LANDMARKS) {
  free(l.spot[0], l.spot[1], l.id + ' 도장 자리가 막힘');
  assert(M.road(l.spot[0], l.spot[1]).d < M.ROAD + 5, l.id + ' 도장 자리가 길에서 멂');
}
// 모든 길의 한가운데와 양옆 차선을 차가 지나갈 수 있어야 한다
M.ROADS.forEach(([a, b], i) => {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])), ux = (b[0] - a[0]) / n, uz = (b[1] - a[1]) / n;
  for (let k = 0; k <= n; k++) for (const s of [-3, 0, 3]) free(a[0] + ux * k - uz * s, a[1] + uz * k + ux * s, '길이 막힘 ' + M.EDGES[i].join('-'));
});
const pairs = new Set(M.EDGES.flatMap(([a, b]) => [a + b, b + a]));
for (const c of M.COURSES) {
  c.path.forEach((n, i) => assert(pairs.has(n + c.path[(i + 1) % c.path.length]), c.id + ' 코스에 없는 길: ' + n));
  const L = M.loop(c.path);
  for (let s = 0; s < L.len; s++) { const q = L.pos(s); free(q.x, q.z, c.id + ' 코스가 벽에 닿음'); }
  console.log(c.name, '길이 ' + Math.round(L.len) + ', 빨라야 ' + Math.round(L.len / 12) + '초');
}
for (const a of M.LANDMARKS) for (const b of M.LANDMARKS) { const r = M.route(...a.spot, ...b.spot); assert(r.length >= 2 && r.every((p) => p.every(Number.isFinite))); }
assert.deepStrictEqual(bad, []);
console.log('건물', M.buildings.length, '나무', M.trees.length, '— 모두 통과');
