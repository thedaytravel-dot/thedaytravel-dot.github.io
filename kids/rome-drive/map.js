/* 작은 로마 지도 (x 동쪽, z 남쪽). 실제 로마의 방향·이웃 관계를 그대로 줄였다.
   길(NODES·EDGES)만 고치면 건물·나무·동전이 알아서 길을 피해 놓인다. 화면 없이도 돌아간다 (check.js) */
(function (root) {
  'use strict';
  const ROAD = 6.5, RIVER = 11;                                     // 길·강 폭의 절반
  const BOUND = { cx: -5, cz: -5, half: 196 };                      // 성벽 안쪽
  const NODES = {
    pop: [15, -150], n1: [15, -100], spa: [50, -100], s2: [60, -138], e0: [118, -120], cor2: [15, -62], tr1: [50, -62], e1: [115, -60],
    cor3: [15, -2], ven: [15, 16], tr2: [50, -6], e2: [118, 2], f1: [50, 32], col1: [91, 42], col2: [125, 33], col3: [168, 62], col4: [136, 106], c1: [91, 98],
    cs2: [102, 150], cs1: [-10, 152], b2: [-20, 103], b1: [-20, 68], vw: [-18, 22], nv2: [-36, -2], nv1: [-36, -66], lt1: [-78, -70], lt2: [-81, -25], lt3: [-60, 22],
    cas: [-122, -92], nw: [-140, -130], np: [-108, -157], w1: [-130, -72], w2: [-132, -20], w3: [-118, 35], w4: [-94, 88], sw: [-95, 138], vp: [-152, -75]
  };
  const EDGES = ('pop-n1 n1-cor2 cor2-cor3 cor3-ven n1-spa pop-s2 spa-s2 s2-e0 spa-tr1 tr1-cor2 tr1-e1 e0-e1 e1-e2 tr1-tr2 tr2-cor3 tr2-e2 ven-f1 f1-tr2 f1-col1 col1-col2 col2-e2 col2-col3 col3-col4 ' +
    'col4-c1 c1-col1 col4-cs2 cs2-cs1 cs1-b2 c1-b2 b2-b1 b1-vw vw-ven vw-nv2 nv2-cor3 nv2-nv1 nv1-cor2 nv1-lt1 lt1-lt2 lt2-lt3 lt3-b1 lt3-nv2 lt1-cas cas-nw nw-np np-pop cas-w1 w1-vp w1-w2 w2-w3 w3-lt3 w3-w4 w4-b2 w4-sw sw-cs1')
    .split(' ').map((e) => e.split('-'));

  // spot: 도장 찍는 자리 · keep: 건물 금지 [x, z, 반폭, 반깊이] · look: 구경할 때 [멀리, 높이]
  const LANDMARKS = [
    { id: 'venezia', name: '베네치아 광장', icon: '🏛️', x: 15, z: 50, ry: Math.PI, spot: [15, 20], keep: [15, 47, 21, 18], look: [44, 20], fact: '하얗고 커다란 기념관이야! 이탈리아가 하나의 나라가 된 걸 기념해서 지었어.' },
    { id: 'foro', name: '포로 로마노', icon: '🏺', x: 60, z: 70, ry: 0, spot: [52, 34], keep: [59, 70, 22, 19], look: [38, 18], fact: '옛날 로마 사람들이 모여서 회의도 하고 장도 보던 곳이야.' },
    { id: 'colosseo', name: '콜로세움', icon: '🏟️', x: 127, z: 70, ry: 0, spot: [93, 62], keep: [127, 70, 25, 25], look: [56, 24], fact: '거의 2천 년 전에 지은 둥근 경기장이야. 5만 명쯤 들어갈 수 있었대!' },
    { id: 'circo', name: '대전차 경기장', icon: '🐎', x: 40, z: 127, ry: 0, spot: [40, 101], keep: [40, 127, 44, 14], look: [52, 26], fact: '말이 끄는 전차들이 쌩쌩 달리던 아주 큰 경주장이었어.' },
    { id: 'bocca', name: '진실의 입', icon: '😮', x: 2, z: 84, ry: -Math.PI / 2, spot: [-20, 86], keep: [2, 84, 13, 10], look: [26, 8], fact: '거짓말쟁이가 손을 넣으면 앙! 하고 문다는 전설이 있는 돌 얼굴이야.' },
    { id: 'pantheon', name: '판테온', icon: '⭕', x: -10, z: -26, ry: Math.PI, spot: [-10, -62], keep: [-10, -32, 13, 21], look: [38, 20], fact: '지붕 한가운데에 동그란 구멍이 뚫려 있어. 비가 오면 안으로 비가 들어와!' },
    { id: 'navona', name: '나보나 광장', icon: '⛲', x: -58, z: -36, ry: Math.PI / 2, spot: [-38, -36], keep: [-57, -37, 13, 23], look: [34, 18], fact: '옛날에는 달리기 경기장이었어. 그래서 광장이 길쭉해!' },
    { id: 'trevi', name: '트레비 분수', icon: '🪙', x: 76, z: -33, ry: -Math.PI / 2, spot: [52, -33], keep: [72, -33, 15, 15], look: [30, 12], fact: '뒤로 돌아서 동전을 퐁당 던지면, 로마에 다시 온다는 이야기가 있어.' },
    { id: 'spagna', name: '스페인 계단', icon: '🚤', x: 78, z: -98, ry: -Math.PI / 2, spot: [52, -98], keep: [78, -98, 22, 15], look: [40, 18], fact: '계단이 130개도 넘어! 앞에는 조각배 모양 분수가 있어.' },
    { id: 'popolo', name: '포폴로 광장', icon: '🗿', x: 15, z: -166, ry: 0, spot: [15, -146], keep: [15, -166, 25, 17], look: [40, 18], fact: '가운데 뾰족한 돌기둥은 이집트에서 배를 타고 온 오벨리스크야.' },
    { id: 'castel', name: '천사의 성', icon: '👼', x: -108, z: -121, ry: 0, spot: [-119, -93], keep: [-108, -121, 15, 15], look: [44, 20], fact: '황제의 무덤으로 지었다가 튼튼한 성으로 변신했어. 꼭대기에 천사가 있어!' },
    { id: 'vatican', name: '성 베드로 대성당', icon: '⛪', x: -183, z: -75, ry: Math.PI / 2, spot: [-141, -74], keep: [-170, -75, 33, 27], look: [56, 26], fact: '세계에서 가장 작은 나라, 바티칸에 있는 아주 큰 성당이야.' }
  ];
  const COURSES = [
    { id: 'colosseo', name: '콜로세움 코스', icon: '🏟️', level: '쉬워요', path: 'ven f1 col1 col2 col3 col4 c1 b2 b1 vw' },
    { id: 'vatican', name: '바티칸 코스', icon: '⛪', level: '보통', path: 'ven cor3 cor2 nv1 lt1 cas w1 w2 w3 lt3 nv2 vw' },
    { id: 'roma', name: '로마 한 바퀴', icon: '🗺️', level: '길어요', path: 'ven f1 tr2 tr1 spa s2 pop np nw cas w1 w2 w3 w4 b2 cs1 cs2 col4 col3 col2 col1 c1 b2 b1 vw' }
  ].map((c) => Object.assign(c, { path: c.path.split(' ') }));

  /* ---------- 거리 재기 ---------- */
  function segDist(px, pz, a, b) {
    const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz)));
    const x = a[0] + dx * t, z = a[1] + dz * t;
    return { d: Math.hypot(px - x, pz - z), x: x, z: z };
  }
  function nearest(px, pz, segs, skip) {
    let best = { d: 1e9 };
    for (let i = 0; i < segs.length; i++) {
      if (i === skip) continue;
      const q = segDist(px, pz, segs[i][0], segs[i][1]);
      if (q.d < best.d) { best = q; best.i = i; }
    }
    return best;
  }
  const ROADS = EDGES.map(([a, b]) => [NODES[a], NODES[b]]);
  // 테베레 강: 꺾인 점들을 부드럽게 잇기
  const RP = [[-20, -240], [-30, -195], [-45, -130], [-96, -88], [-105, -32], [-80, 25], [-55, 70], [-52, 120], [-64, 175], [-70, 230]];
  const riverPts = [[-22, -215]];
  for (let i = 1; i < RP.length - 2; i++) for (let k = 0; k < 10; k++) {
    const t = k / 10;
    riverPts.push([0, 1].map((c) => {
      const a = RP[i - 1][c], b = RP[i][c], d = RP[i + 1][c], e = RP[i + 2][c];
      return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
    }));
  }
  riverPts.push([-64, 175], [-70, 215]);
  const RIVERS = riverPts.slice(1).map((p, i) => [riverPts[i], p]);
  const road = (x, z, skip) => nearest(x, z, ROADS, skip), river = (x, z) => nearest(x, z, RIVERS);

  /* ---------- 건물·나무 놓기 (항상 같은 모양이 나오게 정해진 난수) ---------- */
  function rng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function corners(o, grow) {
    const c = Math.cos(o.ry), s = Math.sin(o.ry), w = o.hw + (grow || 0), d = o.hd + (grow || 0);
    return [[-w, -d], [w, -d], [w, d], [-w, d]].map(([x, z]) => [o.x + x * c + z * s, o.z - x * s + z * c]);
  }
  function overlap(a, b) {
    const A = corners(a, 0.4), B = corners(b, 0.4);
    for (const o of [a, b]) for (const ax of [[Math.cos(o.ry), -Math.sin(o.ry)], [Math.sin(o.ry), Math.cos(o.ry)]]) {
      const pr = (P) => { const v = P.map((p) => p[0] * ax[0] + p[1] * ax[1]); return [Math.min(...v), Math.max(...v)]; }, u = pr(A), w = pr(B);
      if (u[1] <= w[0] || w[1] <= u[0]) return false;
    }
    return true;
  }
  const KEEP = LANDMARKS.map((l) => ({ x: l.keep[0], z: l.keep[1], hw: l.keep[2], hd: l.keep[3], ry: 0 }));
  const inside = (o, x, z, grow) => { const c = Math.cos(o.ry), s = Math.sin(o.ry), dx = x - o.x, dz = z - o.z; return Math.abs(dx * c - dz * s) < o.hw + grow && Math.abs(dx * s + dz * c) < o.hd + grow; };
  const inBound = (x, z, m) => Math.abs(x - BOUND.cx) < BOUND.half - m && Math.abs(z - BOUND.cz) < BOUND.half - m;

  const R = rng(753);                                              // 로마가 세워졌다는 해
  const buildings = [], trees = [];
  function tryBuilding(x, z, ry, w, d, h) {
    const o = { x: x, z: z, ry: ry, hw: w / 2, hd: d / 2, h: h, tone: Math.floor(R() * 8), seed: R() };
    const pts = corners(o);
    for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[(i + 1) % 4]; for (let k = 1; k < 4; k++) pts.push([a[0] + (b[0] - a[0]) * k / 4, a[1] + (b[1] - a[1]) * k / 4]); }
    if (pts.some((p) => !inBound(p[0], p[1], 4) || road(p[0], p[1]).d < ROAD + 2.4 || river(p[0], p[1]).d < RIVER + 3)) return;
    if (KEEP.some((k) => overlap(k, o)) || buildings.some((b) => Math.hypot(b.x - x, b.z - z) < 22 && overlap(b, o))) return;
    buildings.push(o);
  }
  for (const row of [0, 1]) for (const [a, b] of ROADS) {          // 길가에 한 줄, 그 뒤에 한 줄 더
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len;
    for (const side of [-1, 1]) for (let t = 5; t < len - 4;) {
      const w = 9 + R() * 5, d = 8.5 + R() * 3, off = ROAD + 2.8 + d / 2 + row * 15;
      tryBuilding(a[0] + ux * (t + w / 2) - uz * side * off, a[1] + uz * (t + w / 2) + ux * side * off, Math.atan2(uz * side, -ux * side), w, d, 7.5 + R() * 5 + row * 2);
      t += w + 0.8 + (R() < 0.18 ? 5 : 0);
    }
  }
  for (let i = 0; i < 1500 && trees.length < 330; i++) {
    const x = BOUND.cx + (R() * 2 - 1) * 190, z = BOUND.cz + (R() * 2 - 1) * 190;
    if (road(x, z).d < ROAD + 1.8 || river(x, z).d < RIVER + 2.5 || KEEP.some((k) => inside(k, x, z, 1)) || buildings.some((b) => inside(b, x, z, 1.8)) || trees.some((t) => Math.hypot(t.x - x, t.z - z) < 4)) continue;
    trees.push({ x: x, z: z, kind: R() < 0.45 ? 'pine' : R() < 0.6 ? 'cypress' : 'bush', s: 0.8 + R() * 0.5 });
  }

  /* ---------- 부딪히는 것 ---------- */
  const solids = [];
  const block = (x, z, hw, hd, ry) => solids.push({ x: x, z: z, hw: hw, hd: hd, ry: ry || 0 });
  const post = (x, z, r) => solids.push({ x: x, z: z, r: r });
  buildings.forEach((b) => block(b.x, b.z, b.hw, b.hd, b.ry));
  trees.forEach((t) => { if (t.kind !== 'bush') post(t.x, t.z, 0.7); });
  block(15, 51, 18, 13); post(127, 70, 22.5); block(5, 84, 8, 8.5); post(-10, -22, 10.5); block(-10, -36.5, 8, 5);
  post(-58, -36, 4); post(-58, -51, 2.4); post(-58, -21, 2.4); block(-68, -36, 3, 16);
  block(79, -33, 6, 13); block(69.5, -33, 5, 11); block(84, -98, 16, 12); post(62, -98, 2.6);
  post(15, -164, 3.2); block(-1, -177, 5.5, 5.5); block(31, -177, 5.5, 5.5);
  block(-108, -121, 12, 12); block(-187, -75, 13, 19); post(-158, -75, 1.8);
  [[46, 64], [58, 78], [70, 62], [44, 80], [72, 78]].forEach(([x, z]) => post(x, z, 4));
  block(40, 127, 30, 1.6); block(40, 114.5, 37, 1.2); block(40, 139.5, 37, 1.2); post(-10, -44, 2.4); post(-158, -83, 1.8); post(-158, -67, 1.8);
  for (const s of [-1, 1]) for (let i = 1; i < 13; i += 2) { const a = 0.62 + i * 0.1; post(-157 - Math.cos(a) * 22, -75 + s * Math.sin(a) * 23, 1.7); }   // 바티칸 광장을 감싸는 기둥

  // 원(차)을 벽 밖으로 밀어낸다. 밀린 방향을 돌려준다 (안 부딪혔으면 null)
  function collide(p, r) {
    let hit = null;
    const push = (nx, nz, d) => { p.x += nx * d; p.z += nz * d; hit = { nx: nx, nz: nz }; };
    for (const s of solids) {
      const dx = p.x - s.x, dz = p.z - s.z;
      if (s.r) { const d = Math.hypot(dx, dz); if (d < s.r + r) push(d ? dx / d : 1, d ? dz / d : 0, s.r + r - d); continue; }
      if (Math.abs(dx) + Math.abs(dz) > (s.hw + s.hd + r) * 1.5) continue;
      const c = Math.cos(s.ry), n = Math.sin(s.ry), lx = dx * c - dz * n, lz = dx * n + dz * c;
      const qx = Math.max(-s.hw, Math.min(s.hw, lx)), qz = Math.max(-s.hd, Math.min(s.hd, lz));
      let ex = lx - qx, ez = lz - qz, depth;
      const d = Math.hypot(ex, ez);
      if (d >= r) continue;
      if (d > 1e-6) { ex /= d; ez /= d; depth = r - d; }
      else if (s.hw - Math.abs(lx) < s.hd - Math.abs(lz)) { ex = Math.sign(lx) || 1; ez = 0; depth = s.hw - Math.abs(lx) + r; }
      else { ex = 0; ez = Math.sign(lz) || 1; depth = s.hd - Math.abs(lz) + r; }
      push(ex * c + ez * n, -ex * n + ez * c, depth);
    }
    // 강: 다리 위라면 난간 안쪽으로, 아니면 강둑 밖으로
    const w = river(p.x, p.z);
    if (w.d < RIVER + 1 + r) {
      const q = road(p.x, p.z), lim = ROAD - 0.4 - r;
      if (q.d < ROAD + 0.5) { if (q.d > lim && w.d < RIVER + 1) push((q.x - p.x) / q.d, (q.z - p.z) / q.d, q.d - lim); }
      else push((p.x - w.x) / (w.d || 1), (p.z - w.z) / (w.d || 1), RIVER + 1 + r - w.d);
    }
    for (const [k, c] of [['x', BOUND.cx], ['z', BOUND.cz]]) {
      const lim = BOUND.half - 2 - r, d = p[k] - c;
      if (Math.abs(d) > lim) { p[k] = c + Math.sign(d) * lim; hit = { nx: k === 'x' ? -Math.sign(d) : 0, nz: k === 'z' ? -Math.sign(d) : 0 }; }
    }
    return hit;
  }

  /* ---------- 길 찾기 ---------- */
  const links = {};
  for (const [a, b] of EDGES) {
    const d = Math.hypot(NODES[a][0] - NODES[b][0], NODES[a][1] - NODES[b][1]);
    (links[a] = links[a] || []).push([b, d]); (links[b] = links[b] || []).push([a, d]);
  }
  // 지금 자리에서 목적지까지 길을 따라가는 점 목록
  function route(x, z, tx, tz) {
    const s = road(x, z), t = road(tx, tz), out = [[x, z]];
    if (s.i !== t.i) {
      const cost = {}, from = {}, open = new Set(), hyp = (n, q) => Math.hypot(NODES[n][0] - q.x, NODES[n][1] - q.z);
      for (const n of EDGES[s.i]) { cost[n] = hyp(n, s); open.add(n); }
      while (open.size) {
        let n = null; for (const k of open) if (n === null || cost[k] < cost[n]) n = k;
        open.delete(n);
        for (const [m, d] of links[n]) if (cost[m] == null || cost[n] + d < cost[m]) { cost[m] = cost[n] + d; from[m] = n; open.add(m); }
      }
      let n = EDGES[t.i].reduce((a, b) => (cost[a] + hyp(a, t) <= cost[b] + hyp(b, t) ? a : b));
      const back = [];
      for (; n; n = from[n]) back.unshift(NODES[n]);
      out.push(...back);
    }
    out.push([t.x, t.z]);
    return out;
  }
  // 코스를 한 바퀴 도는 부드러운 길 (모퉁이를 둥글게)
  function loop(path) {
    const P = path.map((n) => NODES[n]), raw = [];
    P.forEach((p, i) => {
      const cut = (q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(9, d * 0.45) / d; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
      const s = cut(P[(i + P.length - 1) % P.length]), e = cut(P[(i + 1) % P.length]);
      for (let k = 0; k <= 8; k++) { const t = k / 8; raw.push([0, 1].map((c) => (1 - t) * (1 - t) * s[c] + 2 * t * (1 - t) * p[c] + t * t * e[c])); }
    });
    const pts = []; let len = 0;
    raw.forEach((p, i) => { const q = raw[(i + 1) % raw.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]); pts.push({ x: p[0], z: p[1], at: len, d: d }); len += d; });
    return {
      len: len,
      pos(s) {
        s = ((s % len) + len) % len;
        let lo = 0, hi = pts.length - 1;
        while (lo < hi) { const m = lo + hi + 1 >> 1; if (pts[m].at <= s) lo = m; else hi = m - 1; }
        const p = pts[lo], q = pts[(lo + 1) % pts.length], t = p.d ? (s - p.at) / p.d : 0;
        return { x: p.x + (q.x - p.x) * t, z: p.z + (q.z - p.z) * t, h: Math.atan2(q.x - p.x, q.z - p.z) };
      }
    };
  }

  root.Rome = { ROAD, RIVER, BOUND, NODES, EDGES, ROADS, LANDMARKS, COURSES, riverPts, buildings, trees, solids, road, river, corners, collide, route, loop, rng };
})(typeof window === 'undefined' ? globalThis : window);
