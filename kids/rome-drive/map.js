/* 작은 도시 지도 만들기 (x 동쪽, z 남쪽). 도시마다 다른 자료는 towns.js 에 있다.
   길(nodes·edges)만 고치면 건물·나무·동전이 알아서 길을 피해 놓인다. 화면 없이도 돌아간다 (check.js) */
(function (root) {
  'use strict';
  const ROAD = 6.5, RIVER = 11;                                     // 길·강 폭의 절반
  const BOUND = { cx: -5, cz: -5, half: 196 };                      // 도시 가장자리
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

  // 점들을 부드럽게 잇기 (loop: 처음과 끝도 잇는다)
  function spline(P, n, closed) {
    const out = [], N = P.length, g = (i) => P[closed ? (i + N) % N : i];
    for (let i = closed ? 0 : 1; i < (closed ? N : N - 2); i++) for (let k = 0; k < n; k++) {
      const t = k / n;
      out.push([0, 1].map((c) => {
        const a = g(i - 1)[c], b = g(i)[c], d = g(i + 1)[c], e = g(i + 2)[c];
        return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
      }));
    }
    return out;
  }
  const chain = (P, closed) => P.slice(closed ? 0 : 1).map((p, i) => (closed ? [p, P[(i + 1) % P.length]] : [P[i], p]));

  function makeTown(spec) {
    const NODES = spec.nodes, EDGES = spec.edges.split(' ').map((e) => e.split('-')), ROADS = EDGES.map(([a, b]) => [NODES[a], NODES[b]]);
    // keep 를 안 적으면 크기(size)와 방향으로, 부딪히는 자리(solid)는 건물 앞을 +z 로 보고 돌려서 정한다
    const LANDMARKS = spec.landmarks.map((l) => Object.assign({}, l, { keep: l.keep || (Math.abs(Math.sin(l.ry)) > 0.5 ? [l.x, l.z, l.size[1], l.size[0]] : [l.x, l.z, l.size[0], l.size[1]]) }));
    const COURSES = spec.courses.map((c) => Object.assign({}, c, { path: c.path.split(' ') }));
    const road = (x, z, skip) => nearest(x, z, ROADS, skip);
    // 물: 강(river)은 굵은 선, 바다(land)는 섬 테두리 바깥. wet 은 물가까지의 거리(물속이면 음수)와 뭍 쪽 방향
    const riverPts = spec.river && [...(spec.river.head || []), ...spline(spec.river.points, 10), ...(spec.river.tail || [])];
    const land = spec.land && spec.land.map((P) => spline(P, 8, true));
    const SHORE = riverPts ? chain(riverPts) : land ? land.flatMap((P) => chain(P, true)) : [];
    const onLand = (x, z) => land.some((P) => { let hit = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) hit = !hit; return hit; });
    function wet(x, z) {
      if (!SHORE.length) return { d: 1e9, nx: 0, nz: 0 };
      const q = nearest(x, z, SHORE), k = land && !onLand(x, z) ? -1 : 1, d = q.d || 1;
      return { d: land ? q.d * k : q.d - RIVER, nx: (x - q.x) / d * k, nz: (z - q.z) / d * k };
    }

    /* ---------- 건물·나무 놓기 (항상 같은 모양이 나오게 정해진 난수) ---------- */
    const KEEP = LANDMARKS.map((l) => ({ x: l.keep[0], z: l.keep[1], hw: l.keep[2], hd: l.keep[3], ry: 0 })), BEACH = land ? 8 : 0;
    const inside = (o, x, z, grow) => { const c = Math.cos(o.ry), s = Math.sin(o.ry), dx = x - o.x, dz = z - o.z; return Math.abs(dx * c - dz * s) < o.hw + grow && Math.abs(dx * s + dz * c) < o.hd + grow; };
    const inBound = (x, z, m) => Math.abs(x - BOUND.cx) < BOUND.half - m && Math.abs(z - BOUND.cz) < BOUND.half - m;

    const R = rng(spec.seed);
    const buildings = [], trees = [];
    function tryBuilding(x, z, ry, w, d, h) {
      const o = { x: x, z: z, ry: ry, hw: w / 2, hd: d / 2, h: h, tone: Math.floor(R() * 8), seed: R() };
      const pts = corners(o);
      for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[(i + 1) % 4]; for (let k = 1; k < 4; k++) pts.push([a[0] + (b[0] - a[0]) * k / 4, a[1] + (b[1] - a[1]) * k / 4]); }
      if (pts.some((p) => !inBound(p[0], p[1], 4) || road(p[0], p[1]).d < ROAD + 2.4 || wet(p[0], p[1]).d < 3 + BEACH)) return;
      if (KEEP.some((k) => overlap(k, o)) || buildings.some((b) => Math.hypot(b.x - x, b.z - z) < 22 && overlap(b, o))) return;
      buildings.push(o);
    }
    for (const row of [0, 1]) for (const [a, b] of ROADS) {          // 길가에 한 줄, 그 뒤에 한 줄 더
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len;
      for (const side of [-1, 1]) for (let t = 5; t < len - 4;) {
        const w = 9 + R() * 5, d = 8.5 + R() * 3, off = ROAD + 2.8 + d / 2 + row * 15;
        tryBuilding(a[0] + ux * (t + w / 2) - uz * side * off, a[1] + uz * (t + w / 2) + ux * side * off, Math.atan2(uz * side, -ux * side), w, d, (7.5 + R() * 5 + row * 2) * (spec.tall || 1));
        t += w + 0.8 + (R() < 0.18 ? 5 : 0);
      }
    }
    for (let i = 0; i < 1500 && trees.length < 330; i++) {
      const x = BOUND.cx + (R() * 2 - 1) * 190, z = BOUND.cz + (R() * 2 - 1) * 190;
      if (road(x, z).d < ROAD + 1.8 || wet(x, z).d < 2.5 + BEACH / 2 || KEEP.some((k) => inside(k, x, z, 1)) || buildings.some((b) => inside(b, x, z, 1.8)) || trees.some((t) => Math.hypot(t.x - x, t.z - z) < 4)) continue;
      trees.push({ x: x, z: z, kind: spec.tree(R), s: 0.8 + R() * 0.5 });
    }


    // 첫 화면과 랜드마크 구경 화면을 큰 나무가 가리지 않게 (로마는 원래 배치 그대로)
    const blocks = (t) => t.kind !== 'bush' && (Math.hypot(t.x - spec.title[0], t.z - spec.title[1]) < 19 || LANDMARKS.some((l) => { const dx = t.x - l.keep[0], dz = t.z - l.keep[1], d = Math.atan2(dx, dz) - (l.view == null ? l.ry : l.view); return Math.hypot(dx, dz) < l.look[0] + 5 && Math.cos(d) > 0.6; }));
    if (spec.id !== 'rome') trees.splice(0, trees.length, ...trees.filter((t) => !blocks(t)));
    /* ---------- 부딪히는 것 ---------- */
    const solids = [], casts = spec.casts ? spec.casts.slice() : [];    // casts: 그림자 [모양, x, z, 크기…, 높이]
    const block = (x, z, hw, hd, ry) => solids.push({ x: x, z: z, hw: hw, hd: hd, ry: ry || 0 }), post = (x, z, r) => solids.push({ x: x, z: z, r: r });
    buildings.forEach((b) => block(b.x, b.z, b.hw, b.hd, b.ry));
    trees.forEach((t) => { if (t.kind !== 'bush') post(t.x, t.z, 0.7); });
    for (const s of spec.solids || []) s.length > 3 ? block(...s) : post(...s);
    for (const l of LANDMARKS) for (const s of l.solid || []) {           // [x, z, 반폭, 반깊이, 높이] 또는 [x, z, 반지름, 높이]
      const c = Math.cos(l.ry), n = Math.sin(l.ry), x = l.x + s[0] * c + s[1] * n, z = l.z - s[0] * n + s[1] * c;
      if (s.length === 5) { block(x, z, s[2], s[3], l.ry); casts.push(['box', { x: x, z: z, hw: s[2], hd: s[3], ry: l.ry }, s[4]]); } else { post(x, z, s[2]); casts.push(['ring', x, z, s[2], s[3]]); }
    }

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
      // 물: 다리 위라면 난간 안쪽으로, 아니면 물가 밖으로
      const w = wet(p.x, p.z);
      if (w.d < 1 + r) {
        const q = road(p.x, p.z), lim = ROAD - 0.4 - r;
        if (q.d < ROAD + 0.5) { if (q.d > lim && w.d < 1) push((q.x - p.x) / q.d, (q.z - p.z) / q.d, q.d - lim); }
        else push(w.nx, w.nz, 1 + r - w.d);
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

    return { id: spec.id, spec, ROAD, RIVER, BOUND, NODES, EDGES, ROADS, LANDMARKS, COURSES, riverPts, land, buildings, trees, solids, casts, road, wet, corners, collide, route, loop, rng };
  }

  root.makeTown = makeTown;
})(typeof window === 'undefined' ? globalThis : window);
