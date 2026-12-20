/* 도시 모양 만들기: 땅 그림, 건물, 로마 랜드마크 12곳, 자동차와 토깽이·번개맨 (다른 도시의 랜드마크는 places.js) */
(function () {
  'use strict';
  // 고른 도시 하나만 만든다 (태블릿 메모리를 아끼려고, 도시를 바꾸면 새로 연다)
  let pick = 'rome'; try { pick = localStorage.getItem('romeDrive.town.v1'); } catch (e) { /* 저장이 막혀 있으면 로마 */ }
  const T = window.Towns, M = window.Town = window.makeTown(Object.prototype.hasOwnProperty.call(T, pick) ? T[pick] : T.rome), { Mesh, TAU } = window.Engine, PI = Math.PI;
  const DRESS = { rome: {} }, dress = () => DRESS[M.id];            // 도시마다 다른 꾸밈: house·tones·flower·wall(성벽 색, null 이면 없음)·far·glow
  const C = { trav: 0xeadfc6, travD: 0xcdbd9c, white: 0xf7f3e8, brick: 0xc07a50, roof: 0xc8643c, dark: 0x4a3b34, shade: 0x6d5a4c, water: 0x6fd0e0, grass: 0x8fbf5a, gold: 0xf3c34a, stone: 0xbcae94, green: 0x3f7d4a, bronze: 0x7fa08c };

  /* ---------- 자주 쓰는 조각 ---------- */
  const column = (m, x, z, h, r, col) => m.box(x, 0, z, r * 3, 0.35, r * 3, col).cyl(x, 0.35, z, r, r * 0.86, h - 0.8, 8, col).box(x, h - 0.45, z, r * 2.9, 0.45, r * 2.9, col);
  const statue = (m, x, y, z, s, col) => m.at(x, y, z, 0, () => m.cyl(0, 0, 0, 0.42, 0.22, 1.3, 6, col).ball(0, 1.55, 0, 0.22, 0.25, 0.22, col, 6).box(0.3, 0.85, 0.1, 0.5, 0.16, 0.16, col), { s: s });
  const obelisk = (m, x, z, h) => m.box(x, 0, z, 3.4, 0.6, 3.4, C.travD).box(x, 0.6, z, 2.2, 1.8, 2.2, C.trav).cyl(x, 2.4, z, 0.95, 0.6, h, 4, 0xd08a5c, { a0: PI / 4, a1: TAU + PI / 4 }).cyl(x, 2.4 + h, z, 0.6, 0, 0.9, 4, C.gold, { a0: PI / 4, a1: TAU + PI / 4 });
  const fountain = (m, x, z, r, h) => {
    m.cyl(x, 0, z, r, r, 0.7, 20, C.trav, { top: C.water }).cyl(x, 0.66, z, r * 0.86, r * 0.86, 0.1, 20, C.water);
    m.cyl(x, 0.7, z, r * 0.16, r * 0.12, h * 0.6, 8, C.trav).cyl(x, h * 0.6, z, r * 0.12, r * 0.42, 0.5, 12, C.white, { top: C.water });
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; m.ball(x + Math.cos(a) * r * 0.5, 0.95, z + Math.sin(a) * r * 0.5, 0.28, 0.3, 0.28, 0xe9fbff, 6); }
  };
  const cross = (m, x, y, z, s) => m.box(x, y, z, 0.16 * s, 1.3 * s, 0.16 * s, C.gold).box(x, y + 0.75 * s, z, 0.8 * s, 0.16 * s, 0.16 * s, C.gold);
  function dome(m, x, y, z, r, col, rib) {
    m.ball(x, y, z, r, r * 1.08, r, col, 20, 1, 0);
    if (rib) for (let i = 0; i < 12; i++) m.at(x, y, z, i / 12 * TAU, () => { for (let k = 0; k < 6; k++) { const a = k / 6 * PI / 2, b = (k + 1) / 6 * PI / 2, R = r * 1.015; m.quad([-0.14, Math.sin(a) * R * 1.08, Math.cos(a) * R], [0.14, Math.sin(a) * R * 1.08, Math.cos(a) * R], [0.14, Math.sin(b) * R * 1.08, Math.cos(b) * R], [-0.14, Math.sin(b) * R * 1.08, Math.cos(b) * R], [0, Math.sin(a), Math.cos(a)], rib); } });
    m.cyl(x, y + r * 1.04, z, r * 0.17, r * 0.15, r * 0.26, 10, C.trav).cyl(x, y + r * 1.3, z, r * 0.17, 0, r * 0.18, 10, col);
    cross(m, x, y + r * 1.46, z, r * 0.13);
  }

  /* ---------- 보통 건물: 로마의 알록달록한 집 ---------- */
  const TONES = [0xe9b872, 0xe08e5f, 0xf0cf98, 0xd9785a, 0xf2ddb8, 0xe5a36b, 0xefc0a0, 0xdcae6a], SHUT = [0x4f7d5b, 0x6b4f3c, 0x3f6f7d, 0x8a4f3a], AWN = [0xd9483b, 0x2f8f5b, 0xe9a12e, 0x3d7fc4];
  function house(m, b) {
    const w = b.hw * 2, d = b.hd * 2, h = b.h, R = M.rng(Math.floor(b.seed * 1e9)); if (dress().house) { dress().house(m, b, R); return; }
    const wall = (dress().tones || TONES)[b.tone], shut = SHUT[Math.floor(R() * 4)], floors = Math.max(2, Math.round((h - 3.4) / 2.7) + 1), fh = (h - 3.4) / (floors - 1);
    m.at(b.x, 0, b.z, b.ry, () => {
      m.box(0, 0, 0, w, h, d, wall).box(0, 0, 0, w + 0.14, 0.7, d + 0.14, C.travD).box(0, 3.1, 0, w + 0.2, 0.26, d + 0.2, C.trav).box(0, h - 0.3, 0, w + 0.7, 0.36, d + 0.7, C.trav);
      if (R() < 0.78) m.hip(0, h + 0.05, 0, w + 1, 1.5 + R(), d + 1, R() < 0.5 ? C.roof : 0xb9583a);
      else { m.box(0, h + 0.05, d / 2, w, 0.7, 0.25, C.trav).box(0, h + 0.05, -d / 2, w, 0.7, 0.25, C.trav); for (let i = 0; i < 4; i++) m.ball(-w / 2 + 1.3 + i * (w - 2.6) / 3, h + 0.8, 0, 0.8, 0.8, 0.8, C.green, 6); }
      for (let side = 0; side < 4; side++) m.at(0, 0, 0, side * PI / 2, () => {
        const len = side % 2 ? d : w, z = (side % 2 ? w : d) / 2 + 0.06, n = Math.max(2, Math.floor(len / 2.9)), shop = side === 0 && R() < 0.5;
        for (let i = 0; i < n; i++) {
          const x = (i + 0.5) / n * len - len / 2;
          for (let f = 1; f < floors; f++) {
            const y = 3.75 + (f - 1) * fh;
            m.quad([x - 0.55, y - 0.1, z], [x + 0.55, y - 0.1, z], [x + 0.55, y + 1.6, z], [x - 0.55, y + 1.6, z], [0, 0, 1], C.white);
            m.quad([x - 0.42, y, z + 0.04], [x + 0.42, y, z + 0.04], [x + 0.42, y + 1.48, z + 0.04], [x - 0.42, y + 1.48, z + 0.04], [0, 0, 1], 0x5f7f94);
            for (const s of [-1, 1]) m.quad([x + s * 0.8 - 0.24, y - 0.04, z + 0.05], [x + s * 0.8 + 0.24, y - 0.04, z + 0.05], [x + s * 0.8 + 0.24, y + 1.52, z + 0.05], [x + s * 0.8 - 0.24, y + 1.52, z + 0.05], [0, 0, 1], shut);
            if (side === 0 && f === 1 && R() < (dress().flower || 0.35)) { m.box(x, y - 0.5, z + 0.3, 1.5, 0.35, 0.5, C.travD); for (const q of [-0.45, 0, 0.45]) m.ball(x + q, y - 0.05, z + 0.32, 0.22, 0.2, 0.2, R() < 0.5 ? 0xe8517a : 0xf2c53d, 5); }
          }
          if (side < 2) m.arch(x, 0, z + 0.03, shop ? 1.9 : 1.2, 2.5, side === 0 && i === Math.floor(n / 2) ? 0x6b432c : C.shade);
        }
        if (shop) { const a = AWN[Math.floor(R() * 4)], k = Math.round(len / 0.9); for (let i = 0; i < k; i++) { const x0 = -len / 2 + i * len / k, x1 = x0 + len / k; m.quad([x0, 2.35, z + 1.5], [x1, 2.35, z + 1.5], [x1, 3, z], [x0, 3, z], [0, 1, 0.4], i % 2 ? C.white : a); } }
      });
    });
  }
  function tree(m, t) {
    m.at(t.x, 0, t.z, t.x, () => {
      if (t.kind === 'pine') { m.cyl(0, 0, 0, 0.34, 0.2, 5.6, 6, 0x8a6142); for (const [x, y, z, r] of [[0, 6.1, 0, 2.7], [1.3, 5.8, 0.8, 1.8], [-1.2, 5.8, -0.9, 1.9]]) m.ball(x, y, z, r, r * 0.42, r, r > 2 ? 0x4c8c4a : 0x43803f, 9); }
      else if (t.kind === 'palm') {
        for (let i = 0; i < 5; i++) m.cyl(i * i * 0.05, i * 1.15, 0, 0.3 - i * 0.02, 0.24 - i * 0.02, 1.2, 6, i % 2 ? 0xa9825a : 0x97714b);
        for (let i = 0; i < 7; i++) m.at(1, 5.8, 0, i * TAU / 7, () => { const c = i % 2 ? 0x4ea653 : 0x3f9350, L = [[0.1, 0, 0], [0.75, 0.5, 1.3], [0.6, 0.15, 2.5], [0.06, -0.9, 3.4]]; for (let k = 0; k < 3; k++) for (const u of [1, -1]) { const [a, y, z] = L[k], [b, v, w] = L[k + 1], P = [[-a, y, z], [a, y, z], [b, v, w], [-b, v, w]]; m.quad(...(u > 0 ? P : P.reverse()), [0, u, 0.3], c); } });
        for (const q of [0, 2, 4]) m.ball(1 + Math.cos(q) * 0.3, 5.5, Math.sin(q) * 0.3, 0.24, 0.26, 0.24, 0x8a5a34, 6);
      } else if (t.kind === 'cypress') m.cyl(0, 0, 0, 0.22, 0.2, 0.8, 5, 0x7a5638).cyl(0, 0.6, 0, 0.55, 1, 1.6, 7, 0x2f6a43, { open: true }).cyl(0, 2.2, 0, 1, 0, 5.8, 7, 0x2f6a43);
      else m.ball(0, 0.5, 0, 1.1, 0.8, 1, 0x5da04f, 7).ball(0.8, 0.4, 0.5, 0.7, 0.6, 0.7, 0x6cb05a, 6);
    }, { s: t.s });
  }

  /* ---------- 랜드마크 (앞이 +z) ---------- */
  const BUILD = {
    venezia(m) {
      for (let i = 0; i < 9; i++) m.box(0, i * 0.5, 11.5 - i * 0.9 - 4, 24, 0.5, 8, i % 2 ? C.white : 0xefe9d8);
      m.box(0, 0, -5, 36, 5, 13, C.white).box(0, 5, -6, 37, 0.5, 12, C.trav).box(0, 5.5, -8, 33, 7.5, 5, 0xe9e3d2);
      for (let i = 0; i < 14; i++) m.at(-15.6 + i * 2.4, 5.5, -3.6 - Math.abs(i - 6.5) * -0.12, 0, () => column(m, 0, 0, 7, 0.5, C.white));
      m.box(0, 12.5, -5.8, 35, 1.5, 7.5, C.white).box(0, 14, -6.5, 33, 0.6, 6, C.trav);
      for (const s of [-1, 1]) {
        m.box(s * 14.5, 5.5, -5.6, 6, 9.5, 7, C.white).gable(s * 14.5, 15, -5.6, 6.6, 1.6, 7.4, C.trav);
        m.at(s * 14.5, 16, -4, 0, () => { m.box(0, 0.4, 0, 3, 0.4, 2, C.bronze); for (const q of [-0.9, 0, 0.9]) m.ball(q, 1.5, 1.2, 0.35, 0.5, 0.9, C.bronze, 6).ball(q, 2.2, 2, 0.22, 0.5, 0.3, C.bronze, 6); statue(m, 0, 0.8, -0.4, 1.7, C.bronze); });
        m.box(s * 8, 4.6, 1.6, 1, 5, 1, C.trav); statue(m, s * 8, 9.6, 1.6, 1.3, C.gold);
      }
      m.box(0, 4.5, 1, 4, 3, 5, C.trav); m.at(0, 7.5, 1, 0, () => m.ball(0, 1.6, 0, 0.6, 0.75, 1.6, C.bronze, 8).ball(0, 2.7, 1.5, 0.35, 0.8, 0.45, C.bronze, 6).box(-0.3, 0, 1, 0.25, 1.3, 0.25, C.bronze).box(0.3, 0, -1, 0.25, 1.3, 0.25, C.bronze)); statue(m, 0, 9.6, 1, 1, C.bronze);
    },
    foro(m) {
      m.at(-14, 0, -6, 0, () => {                                   // 개선문
        m.box(-3.2, 0, 0, 2, 7, 3.4, C.trav).box(3.2, 0, 0, 2, 7, 3.4, C.trav).box(0, 5.4, 0, 8.4, 3.2, 3.4, C.trav).box(0, 8.6, 0, 9, 0.5, 4, C.travD);
        for (const z of [1.75, -1.75]) m.at(0, 0, z, z < 0 ? PI : 0, () => m.arch(0, 0, 0.02, 4.4, 5.9, 0x8d7a64)); for (const x of [-4, -2.3, 2.3, 4]) column(m, x, 2, 6.2, 0.28, C.white);
      });
      m.at(10, 0, -8, 0, () => { for (const x of [-2, 0, 2]) column(m, x, 0, 8, 0.48, C.white); m.box(0, 8, 0, 5.6, 1, 1.5, C.trav); });
      m.at(-2, 0, 8, 0, () => { m.box(0, 0, 0, 8.5, 0.8, 5, C.travD); for (const x of [-3, -1, 1, 3]) m.at(x, 0.8, 1.5, 0, () => column(m, 0, 0, 5.5, 0.4, C.white)); m.box(0, 6.3, 1.5, 7.6, 0.8, 1.2, C.trav).gable(0, 7.1, 1.5, 7.8, 1.6, 1.2, C.trav); });
      for (const [x, z, h] of [[-16, 10, 2.4], [-13, 9, 4.5], [-17, 12, 1.4], [12, 8, 5], [14, 10, 2], [10, 10, 1.2]]) column(m, x, z, h, 0.45, C.trav);
      for (const [x, z] of [[4, -2], [-6, 0], [2, 13], [16, 1], [-9, 14], [7, 3]]) m.box(x, 0, z, 1.6, 0.7, 1.1, C.travD).cyl(x + 1.6, 0, z + 0.4, 0.5, 0.5, 0.6, 8, C.trav);
    },
    colosseo(m) {
      const N = 32, rx = 22, k = 0.86, T = [0, 5.2, 10.2, 14.8];
      for (let i = 0; i < N; i++) {
        const a = (i + 0.5) / N * TAU, high = i > 13 && i < 29, tiers = high ? 4 : (i === 13 || i === 29 || i < 5 ? 3 : 2), x = Math.cos(a) * rx, z = Math.sin(a) * rx * k, ry = Math.atan2(Math.cos(a) * k, Math.sin(a));
        const da = TAU / N, w = 2 * Math.hypot(Math.sin(da / 2) * Math.sin(a) * rx, Math.sin(da / 2) * Math.cos(a) * rx * k) + 0.15;
        m.at(x, 0, z, ry, () => {
          for (let t = 0; t < tiers; t++) {
            const y = T[t], h = t === 3 ? 3.8 : T[t + 1] - y, col = [0xe6cfa0, 0xe2c796, 0xdcbf8c, 0xd9ba86][t];
            m.box(0, y, -1.8, w, h, 3.6, col).box(0, y + h - 0.55, -1.7, w, 0.5, 4.1, C.trav);
            if (t < 3) for (const f of [1, -1]) m.at(0, 0, f > 0 ? 0.02 : -3.62, f > 0 ? 0 : PI, () => m.arch(0, y + (t ? 0.5 : 0), 0.02, w * 0.56, h - 1.3, t ? 0x6e5440 : 0x5a4334));
            else m.quad([-0.5, y + 1.2, 0.05], [0.5, y + 1.2, 0.05], [0.5, y + 2.3, 0.05], [-0.5, y + 2.3, 0.05], [0, 0, 1], 0x6e5440);
            m.cyl(w / 2, y, 0.05, 0.3, 0.28, h - 0.5, 6, C.trav);
          }
          if (!high) m.box(0, T[tiers], -1.8, w * 0.6, 0.9, 2.6, C.travD);
        });
      }
      m.cyl(0, 0, 0, 17.5, 10.5, 4.6, 32, 0xd0b88c, { sz: k, open: true }).cyl(0, 0, 0, 11, 11, 0.4, 24, 0xe8d2a0, { sz: k });
    },
    circo(m) {
      m.cyl(0, 0, 0, 3.2, 3.2, 1, 12, C.travD, { a0: 0, a1: TAU });
      m.box(0, 0, 0, 58, 1, 3, C.trav, C.grass).cyl(-29, 0, 0, 1.5, 1.5, 1.4, 10, C.trav).cyl(29, 0, 0, 1.5, 1.5, 1.4, 10, C.trav); obelisk(m, 0, 0, 8);
      for (const x of [-20, -10, 10, 20]) statue(m, x, 1, 0, 1.4, C.white);
      for (const x of [-14, 14]) m.cyl(x, 1, 0, 0.3, 0.3, 2.4, 6, C.white).cyl(x, 3.4, 0, 0.3, 1.1, 0.4, 8, C.gold);
      for (const s of [-1, 1]) for (const [y, o] of [[0, 12.2], [0.7, 13.1]]) m.box(0, 0, s * o, 74, y + 0.7, 0.9, y ? C.travD : C.trav);
      [[-24, 6], [12, -6.5]].forEach(([x, z], i) => m.at(x, 0, z, i ? -PI / 2 : PI / 2, () => {   // 장난감 전차
        m.box(0, 0.7, -1.2, 1.5, 1, 1.1, i ? 0x3d7fc4 : 0xd9483b); for (const s of [-1, 1]) m.at(s * 0.85, 0.65, -1.2, PI / 2, () => m.cyl(0, 0, 0, 0.65, 0.65, 0.16, 10, C.gold), { rz: 0, rx: PI / 2 });
        for (const s of [-0.5, 0.5]) { m.ball(s, 1.3, 1.5, 0.36, 0.45, 0.95, i ? 0xf2efe6 : 0x8a5a38, 7).ball(s, 2, 2.4, 0.22, 0.5, 0.36, i ? 0xf2efe6 : 0x8a5a38, 6); for (const q of [0.9, 2.1]) m.box(s, 0, q, 0.18, 1, 0.18, i ? 0xd9d4c6 : 0x6f4529); }
      }));
    },
    bocca(m) {
      m.box(0, 0, -3, 15, 6.5, 11, 0xd99a6a).gable(0, 6.5, -3, 16, 3, 11.6, C.roof, 0xd99a6a).box(0, 0, 3.6, 15, 0.4, 3, C.travD);
      for (let i = 0; i < 6; i++) if (i !== 2 && i !== 3) column(m, -6.6 + i * 2.64, 4.4, 4, 0.3, C.white);
      m.box(0, 4, 3.6, 15.4, 0.7, 3.2, 0xcf8c5c).quad([-7.9, 5.6, 2], [7.9, 5.6, 2], [7.9, 4.6, 5.6], [-7.9, 4.6, 5.6], [0, 1, 0.3], C.roof);
      m.at(0, 2.2, 5.2, 0, () => {                                  // 커다란 돌 얼굴
        m.at(0, 0, 0, 0, () => m.cyl(0, -0.3, 0, 2.2, 2.1, 0.6, 24, 0xd8d0bf), { rx: PI / 2 });
        for (const s of [-1, 1]) m.ball(s * 0.75, 0.55, 0.32, 0.38, 0.26, 0.14, C.dark, 10).ball(s * 0.75, 0.98, 0.32, 0.5, 0.14, 0.16, 0xc3b9a4, 8).ball(s * 1.1, -0.35, 0.28, 0.42, 0.4, 0.16, 0xe2dac9, 8);
        m.ball(0, 0.1, 0.36, 0.26, 0.55, 0.3, 0xc9bfab, 8).ball(0, -0.85, 0.32, 0.62, 0.34, 0.14, 0x2e2420, 12).ball(0, -1.5, 0.28, 0.6, 0.3, 0.18, 0xc9bfab, 8);
      });
      m.box(-5.2, 0, -5, 3.4, 14, 3.4, C.brick); for (let t = 0; t < 4; t++) for (let f = 0; f < 4; f++) m.at(-5.2, 5 + t * 2.2, -5, f * PI / 2, () => { for (const s of [-0.7, 0.7]) m.arch(s, 0, 1.73, 0.8, 1.5, C.dark); }); m.hip(-5.2, 14, -5, 3.9, 1.3, 3.9, C.roof);
    },
    pantheon(m) {
      m.cyl(0, 0, -4, 10, 10, 9.4, 32, 0xcf9d74, { open: true }).cyl(0, 4.6, -4, 10.25, 10.25, 0.5, 32, C.trav).cyl(0, 9.2, -4, 10.4, 10.4, 0.6, 32, C.trav);
      for (let i = 0; i < 4; i++) m.cyl(0, 9.8 + i * 0.5, -4, 9.6 - i * 0.65, 9.6 - i * 0.65, 0.5, 32, 0xb9ad9c);
      m.ball(0, 11.2, -4, 7.8, 3.8, 7.8, 0xc6bbaa, 26, 1, 0).cyl(0, 14.75, -4, 1.7, 1.7, 0.3, 14, C.travD, { top: 0x3b2f2a });
      m.box(0, 0, 8, 16, 0.5, 9, C.travD).box(0, 0, 5, 15, 8, 3, 0xd8c3a0);
      for (let i = 0; i < 8; i++) m.at(-7 + i * 2, 0.5, 11.6, 0, () => column(m, 0, 0, 7, 0.52, i % 2 ? 0xd9cfc0 : 0xcbb9a8));
      for (const x of [-7, -3, 3, 7]) m.at(x, 0.5, 8.6, 0, () => column(m, 0, 0, 7, 0.5, 0xd9cfc0));
      m.box(0, 7.5, 8.4, 16.2, 1.3, 8, C.trav).gable(0, 8.8, 8.4, 17, 3.4, 8.4, 0xb9ad9c, C.trav).arch(0, 0.5, 6.56, 3.4, 6, 0x6b5a3c);
      for (let i = 0; i < 11; i++) m.box(-5 + i, 7.85, 12.43, 0.5, 0.6, 0.06, 0x8a7350);
      m.at(0, 0, 18, 0, () => fountain(m, 0, 0, 2.2, 3));
    },
    navona(m) {
      m.box(0, 0, -10, 30, 9, 6, 0xeadbc0).box(0, 9, -10, 31, 0.6, 6.6, C.trav).box(0, 0, -6.9, 12, 10, 1.6, C.trav).gable(0, 10, -6.9, 6, 1.8, 1.8, C.trav);
      m.cyl(0, 9.6, -10, 4, 4, 3.4, 16, C.trav); dome(m, 0, 13, -10, 4.2, 0x9fb3ad, C.trav);
      for (const s of [-1, 1]) { m.box(s * 8.2, 9.6, -8, 3, 4, 3, C.trav).cyl(s * 8.2, 13.6, -8, 1.5, 0, 2.4, 8, 0x9fb3ad); for (let f = 0; f < 4; f++) m.at(s * 8.2, 10.2, -8, f * PI / 2, () => m.arch(0, 0, 1.53, 1.3, 2.6, C.dark)); for (const x of [3.4, 5.2]) column(m, s * x, -5.9, 8.4, 0.38, C.white); for (const x of [9.5, 12.5]) for (const y of [1, 5]) m.arch(s * x, y, -6.97, 1.4, 2.6, C.shade); }
      m.arch(0, 0, -6.07, 2.6, 5, 0x6b432c);
      m.cyl(0, 0, 0, 3.9, 3.9, 0.7, 22, C.trav, { top: C.water }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; m.ball(Math.cos(a) * 1.3, 1, Math.sin(a) * 1.3, 1.1, 1.3, 1.1, C.stone, 7); statue(m, Math.cos(a + 0.6) * 2, 1.3, Math.sin(a + 0.6) * 2, 1, C.white); } m.at(0, 1.4, 0, 0, () => obelisk(m, 0, 0, 7), { s: 0.8 });
      for (const x of [-15, 15]) fountain(m, x, 0, 2.3, 3);
    },
    trevi(m) {
      m.box(0, 0, -5, 26, 12.5, 8, 0xeddcb8).box(0, 12.5, -5, 27, 0.7, 9, C.trav).box(0, 0, -0.6, 9.5, 13.4, 1.4, C.trav).box(0, 13.4, -0.6, 10.4, 0.6, 2, C.white).box(0, 14, -0.9, 7, 2, 1, C.trav);
      for (const x of [-4.2, -2.6, 2.6, 4.2]) m.at(x, 3, 0.5, 0, () => column(m, 0, 0, 8.2, 0.45, C.white)); for (const x of [-11.8, -6.6, 6.6, 11.8]) m.cyl(x, 2.5, -0.95, 0.5, 0.45, 9, 8, C.white);
      m.arch(0, 3.2, 0.14, 3.6, 7.2, 0xa98f6c); statue(m, 0, 4.6, 0.9, 2.4, C.white);
      for (const s of [-1, 1]) { statue(m, s * 3.4, 4.2, 1, 1.4, C.white); statue(m, s * 3, 16, -0.9, 1.1, C.white); for (const x of [8, 10.4]) for (const y of [3.4, 8]) m.quad([s * x - 0.7, y, -0.95], [s * x + 0.7, y, -0.95], [s * x + 0.7, y + 2.5, -0.95], [s * x - 0.7, y + 2.5, -0.95], [0, 0, 1], 0x6d8798); }
      for (const [x, y, z, r] of [[0, 1.4, 1.6, 2.4], [-4, 1, 1.6, 2], [4, 1, 1.6, 2], [-7.5, 0.8, 1.2, 1.6], [7.5, 0.8, 1.2, 1.6], [2, 0.8, 3, 1.4], [-2, 0.8, 3, 1.4]]) m.ball(x, y, z, r, r * 0.8, r * 0.8, 0xe3d6ba, 7, 0.8);
      for (let i = 0; i < 4; i++) m.box(0, 2.6 - i * 0.6, 2.4 + i * 0.8, 3 + i * 1.4, 0.18, 1, 0xd9f6fb);
      m.box(0, 0, 6.5, 21, 0.5, 9, 0x49bcd6).box(0, 0, 11.2, 22, 0.9, 0.7, C.trav); for (const s of [-1, 1]) m.box(s * 10.8, 0, 6.6, 0.7, 0.9, 9.4, C.trav);
      for (let i = 0; i < 16; i++) m.cyl(-9 + (i * 5.3) % 18, 0.5, 5 + (i * 2.7) % 5.5, 0.2, 0.2, 0.05, 6, C.gold);
    },
    spagna(m) {
      for (let i = 0; i < 18; i++) { const w = i < 6 ? 12 : i < 12 ? 18 : 14; m.box(0, 0, 10 - i * 0.95 - 3, w, 0.42 * (i + 1), 6, i % 2 ? C.white : 0xeee2c8); }
      for (const s of [-1, 1]) for (const [z, h, x] of [[8, 1.6, 6.6], [2.5, 4.2, 9.6], [-3.4, 6.8, 7.8]]) { m.box(s * x, 0, z, 1.2, h, 5.6, C.trav); for (const q of [-2, 0, 2]) m.ball(s * x, h + 0.35, z + q, 0.6, 0.5, 0.6, (q + z) % 2 ? 0xee5f93 : 0xf7a1c0, 6); }
      m.box(0, 0, -14, 30, 7.6, 12, 0xe2c99f).at(0, 7.6, 0, 0, () => {
        m.box(0, 0, -14.5, 12, 9, 10, 0xf2e4cc).box(0, 9, -14.5, 13, 0.6, 10.8, C.trav).arch(0, 0, -9.45, 2.6, 5, 0x6b432c); for (const x of [-4.6, -2.4, 2.4, 4.6]) m.cyl(x, 0, -9.4, 0.36, 0.32, 8.8, 7, C.white);
        for (const s of [-1, 1]) { m.box(s * 4.2, 9.6, -11.5, 3.2, 5, 3.2, 0xf2e4cc); for (let f = 0; f < 4; f++) m.at(s * 4.2, 10.6, -11.5, f * PI / 2, () => m.arch(0, 0, 1.63, 1.4, 2.8, C.dark)); dome(m, s * 4.2, 14.6, -11.5, 1.7, 0x9fb3ad); }
      });
      m.at(0, 0, -5.5, 0, () => obelisk(m, 0, 0, 5), {});
      m.at(0, 0, 16, 0, () => { m.cyl(0, 0, 0, 2.6, 2.6, 0.35, 18, C.trav, { top: C.water }).ball(0, 0.75, 0, 1.9, 0.6, 0.85, C.white, 12).ball(0, 1.05, 0, 1.6, 0.35, 0.6, 0x59c4da, 10).cyl(0, 1, 0, 0.16, 0.14, 1, 6, C.white).ball(0, 2.1, 0, 0.3, 0.35, 0.3, 0xe9fbff, 6); });
    },
    popolo(m) {
      obelisk(m, 0, 2, 12); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; m.at(Math.cos(a) * 2.6, 0, 2 + Math.sin(a) * 2.6, PI / 2 - a, () => m.box(0, 0, 0, 1, 0.7, 1.4, C.trav).ball(0, 1.2, 0.1, 0.45, 0.5, 0.8, C.white, 7).ball(0, 1.7, 0.75, 0.42, 0.45, 0.4, C.white, 7)); }
      for (const s of [-1, 1]) m.at(s * 16, 0, -11, 0, () => {           // 쌍둥이 성당
        m.box(0, 0, 0, 11, 7, 10, 0xeacfa4).box(0, 7, 0, 11.6, 0.6, 10.6, C.trav); for (const x of [-3.4, -1.2, 1.2, 3.4]) column(m, x, 5.9, 5.8, 0.42, C.white); m.box(0, 5.8, 5.6, 8.6, 0.9, 1.8, C.trav).gable(0, 6.7, 5.6, 8.8, 1.8, 2, C.trav).arch(0, 0, 5.06, 1.8, 4, 0x6b432c).cyl(0, 7.6, -0.5, 4.2, 4.2, 2.6, 16, 0xeacfa4); dome(m, 0, 10.2, -0.5, 4.4, 0x8b93a0, C.travD);
      });
    },
    castel(m) {
      m.box(0, 0, 0, 24, 4.4, 24, 0xcfa274).box(0, 4.4, 0, 25, 0.6, 25, C.trav); for (const [x, z] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) { m.cyl(x, 0, z, 2.6, 2.4, 6, 12, 0xc59466).cyl(x, 6, z, 2.8, 2.8, 0.6, 12, C.trav); for (let i = 0; i < 6; i++) m.box(x + Math.cos(i * TAU / 6) * 2.3, 6.6, z + Math.sin(i * TAU / 6) * 2.3, 0.8, 0.8, 0.8, C.trav); }
      m.cyl(0, 5, 0, 9.4, 9, 9.5, 28, 0xd6aa7a).cyl(0, 14, 0, 9.6, 9.8, 1.1, 28, C.trav); for (let i = 0; i < 20; i++) m.at(Math.cos(i * TAU / 20) * 9.3, 15.1, Math.sin(i * TAU / 20) * 9.3, -i * TAU / 20, () => m.box(0, 0, 0, 0.8, 1, 1.4, C.trav));
      for (let i = 0; i < 10; i++) m.at(0, 0, 0, i * TAU / 10, () => m.arch(0, 10.4, 9.3, 1, 1.8, C.dark)); m.arch(0, 0, 12.04, 3.4, 3.8, 0x5a4334);
      m.box(0, 15, 0, 8, 4, 8, 0xe2be8f).box(0, 19, 0, 8.6, 0.5, 8.6, C.trav).cyl(0, 19.5, 0, 1.6, 1.2, 1.6, 8, C.trav);
      statue(m, 0, 21, 0, 2.2, 0x6f9484); for (const s of [-1, 1]) m.at(s * 0.4, 23, -0.4, 0, () => m.slab([[0, 0], [s * 2.6, 1.8], [s * 2.4, 0.3], [s * 1.2, -0.9]], 0, 0.22, 0x6f9484));
    },
    vatican(m) {
      m.box(0, 0, -3, 38, 11, 18, 0xf0e4c8).box(0, 11, -3, 39, 1, 19, C.white).box(0, 12, 5.4, 34, 2.4, 1.4, C.trav);
      for (let i = 0; i < 10; i++) m.at(-16.2 + i * 3.6, 0.4, 6.7, 0, () => column(m, 0, 0, 10.6, 0.7, C.white)); m.box(0, 10.8, 6.5, 14, 1.2, 2.2, C.white).gable(0, 12, 6.5, 14.4, 2.6, 2.2, C.trav); for (let i = 0; i < 11; i++) statue(m, -15 + i * 3, 14.4, 5.4, 1.3, C.white);
      for (const x of [-12.6, -5.4, 0, 5.4, 12.6]) m.arch(x, 0.4, 6.05, x ? 2 : 2.8, x ? 5.4 : 6.6, 0x7a6248); for (const x of [-12.6, -5.4, 5.4, 12.6]) m.arch(x, 7, 6.05, 1.7, 2.6, 0x6d8798);
      m.cyl(0, 12, -5, 8.4, 8.4, 5.4, 24, C.white); for (let i = 0; i < 16; i++) m.at(0, 0, -5, i * TAU / 16, () => { m.cyl(0.9, 12.2, 8.5, 0.34, 0.34, 4.6, 6, C.trav).quad([-0.6, 12.9, 8.46], [0.2, 12.9, 8.46], [0.2, 16, 8.46], [-0.6, 16, 8.46], [0, 0, 1], 0x6d8798); }); m.cyl(0, 17.2, -5, 8.9, 8.9, 0.6, 24, C.trav); dome(m, 0, 17.8, -5, 8.2, 0x9db4bd, C.white);
      for (const s of [-1, 1]) { m.cyl(s * 12.5, 12, -3, 2.6, 2.6, 2.4, 12, C.white); dome(m, s * 12.5, 14.4, -3, 2.7, 0x9db4bd); }
      m.box(0, 0, 9, 26, 0.4, 5, C.travD);
      for (const s of [-1, 1]) for (let i = 0; i < 13; i++) {            // 두 팔처럼 감싸는 기둥들
        const a = s * (0.62 + i * 0.1), x = Math.sin(a) * 21 * 1.05, z = 26 - Math.cos(a) * 21; if (z < 12) continue;
        column(m, x, z, 6, 0.5, C.white); column(m, x * 1.11, 26 + (z - 26) * 1.11, 6, 0.5, C.white); m.at(x * 1.055, 6, 26 + (z - 26) * 1.055, PI / 2 - a, () => m.box(0, 0, 0, 3, 0.9, 4, C.trav)); if (i % 2) statue(m, x * 1.05, 6.9, 26 + (z - 26) * 1.05, 1, C.white);
      }
      obelisk(m, 0, 25, 10); for (const x of [-8, 8]) fountain(m, x, 25, 1.7, 3);
    }
  };

  /* ---------- 땅 그림 ---------- */
  const HALF = 208, ORG = [M.BOUND.cx - HALF, M.BOUND.cz - HALF];
  function paintGround(N) {
    const c = document.createElement('canvas'); c.width = c.height = N;
    const g = c.getContext('2d'), k = N / (HALF * 2), R = M.rng(21);
    g.scale(k, k); g.translate(-ORG[0], -ORG[1]); g.lineJoin = g.lineCap = 'round';
    const path = (pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); };
    const disc = (x, z, r, col, sz) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, z, r, r * (sz || 1), 0, 0, TAU); g.fill(); };
    const rect = (x, z, w, d, col) => { g.fillStyle = col; g.fillRect(x - w / 2, z - d / 2, w, d); };
    const [walk, kerb, tar] = M.spec.road || ['#e3d6bb', '#b9aa92', '#9a918a'], shape = (P) => { path(P); g.closePath(); };
    // 섬이면 바다는 비워 두고 모래밭 → 잔디, 아니면 온통 잔디. 강 자리는 뚫는다
    const dig = () => { if (!M.riverPts) return; g.globalCompositeOperation = 'destination-out'; path(M.riverPts); g.lineWidth = M.RIVER * 2; g.stroke(); g.globalCompositeOperation = 'source-over'; };
    const beach = () => { if (!M.land) return; g.globalCompositeOperation = 'destination-in'; g.beginPath(); M.land.forEach((P) => { P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); }); g.fill(); g.globalCompositeOperation = 'source-over'; };
    g.fillStyle = M.spec.grass || '#93bd62'; g.fillRect(ORG[0], ORG[1], HALF * 2, HALF * 2);
    for (let i = 0; i < 900; i++) disc(ORG[0] + R() * HALF * 2, ORG[1] + R() * HALF * 2, 2 + R() * 7, R() < 0.5 ? 'rgba(120,170,80,.35)' : 'rgba(190,205,120,.3)', 0.6);
    if (M.land) for (const [w, col] of [[17, '#e9dcae'], [13, '#f6ebc6'], [4, '#e6d9b0']]) { g.strokeStyle = col; g.lineWidth = w; M.land.forEach((P) => { shape(P); g.stroke(); }); }
    // 건물 둘레는 돌바닥 마당
    g.fillStyle = '#dccbab'; M.buildings.forEach((b) => { path(M.corners(b, 2.6)); g.fill(); });
    M.LANDMARKS.forEach((l) => { if (!(M.spec.bare || []).includes(l.id)) rect(l.keep[0], l.keep[1], l.keep[2] * 2, l.keep[3] * 2, '#e2d3b4'); });
    if (M.id === 'rome') {
    disc(40, 127, 42, '#d9b57a', 0.3); rect(60, 70, 42, 36, '#d3c193'); g.strokeStyle = '#c3ad7d'; g.lineWidth = 5; path([[42, 56], [60, 68], [78, 86]]); g.stroke(); disc(127, 70, 28, '#dccba6');
    disc(-158, -75, 20, '#e9dcc0'); g.strokeStyle = '#cbb892'; g.lineWidth = 0.5; for (let i = 0; i < 8; i++) { const a = i * PI / 4; path([[-158, -75], [-158 + Math.cos(a) * 19, -75 + Math.sin(a) * 19]]); g.stroke(); } for (const r of [7, 13, 19]) { g.beginPath(); g.arc(-158, -75, r, 0, TAU); g.stroke(); }
    disc(15, -162, 24, '#e2d3b4'); g.strokeStyle = '#c9b48c'; for (const r of [8, 15, 22]) { g.beginPath(); g.arc(15, -164, r, 0, TAU); g.stroke(); }
    }
    dig(); beach();                                                // 아래로 물이 보인다
    // 길: 인도 → 돌길
    const roads = (w, col) => { g.strokeStyle = col; g.lineWidth = w; for (const [a, b] of M.ROADS) { path([a, b]); g.stroke(); } };
    roads(M.ROAD * 2 + 4.6, walk); g.lineCap = 'butt'; dig(); beach(); g.lineCap = 'round';
    roads(M.ROAD * 2 + 0.8, kerb); roads(M.ROAD * 2, tar);
    const Z = M.spec.plaza; if (Z) disc(Z[0], Z[1], Z[2], tar, Z[3] / Z[2]);
    g.globalAlpha = 0.16; for (const [a, b] of M.ROADS) for (const s of [-3.2, 3.2]) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d * s, nz = (b[0] - a[0]) / d * s; path([[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz]]); g.strokeStyle = '#5a5350'; g.lineWidth = 2.2; g.stroke(); } g.globalAlpha = 1;
    // 햇빛 그림자: 한 장에 모아서 한 번에 얹으면 겹쳐도 더 어두워지지 않는다
    const s = document.createElement('canvas'); s.width = s.height = N / 2; const h = s.getContext('2d'); h.scale(k / 2, k / 2); h.translate(-ORG[0], -ORG[1]); h.fillStyle = '#2b2440';
    const SX = -0.6, SZ = -0.65, poly = (P) => { h.beginPath(); P.forEach((p, i) => (i ? h.lineTo(p[0], p[1]) : h.moveTo(p[0], p[1]))); h.fill(); };
    const cast = (P, H) => { const Q = P.map((p) => [p[0] + SX * H * 0.75, p[1] + SZ * H * 0.75]); poly(P); poly(Q); P.forEach((p, i) => { const j = (i + 1) % P.length; poly([p, P[j], Q[j], Q[i]]); }); };
    const ring = (x, z, r, sz) => Array.from({ length: 16 }, (_, i) => [x + Math.cos(i / 16 * TAU) * r, z + Math.sin(i / 16 * TAU) * r * (sz || 1)]), sq = (x, z, w, d) => [[x - w, z - d], [x + w, z - d], [x + w, z + d], [x - w, z + d]];
    M.buildings.forEach((b) => cast(M.corners(b), b.h));
    M.trees.forEach((t) => { const r = (t.kind === 'pine' || t.kind === 'palm' ? 2.8 : 1.1) * t.s, H = (t.kind === 'pine' || t.kind === 'palm' ? 6 : t.kind === 'cypress' ? 4 : 0.6) * t.s; t.kind === 'cypress' ? cast(ring(t.x, t.z, r), H) : poly(ring(t.x + SX * H * 0.75, t.z + SZ * H * 0.75, r)); });
    cast(sq(15, 54, 18, 8), 13); cast(ring(127, 70, 22, 0.86), 14); cast(sq(5, 84, 6, 7.5), 7); cast(ring(-10, -22, 10), 11); cast(sq(-10, -34, 8, 5), 9); cast(sq(-68, -36, 3, 15), 9); cast(sq(81, -33, 4, 13), 12); cast(sq(92, -98, 6, 15), 10); cast(sq(-1, -177, 5, 5), 10); cast(sq(31, -177, 5, 5), 10); cast(ring(-108, -121, 10), 16); cast(sq(-108, -121, 12, 12), 5); cast(sq(-186, -75, 9, 19), 12); cast(ring(15, -164, 1), 11); cast(ring(-158, -75, 1), 10);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.27; g.drawImage(s, 0, 0, N, N);
    return c;
  }
  // 로마의 네모난 돌길 무늬 (가까이에서만 보인다)
  function cobbles() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), R = M.rng(5);
    g.fillStyle = '#5c5a58'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = 122 + R() * 34 | 0; g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; g.beginPath(); const X = x * 32 + (y % 2) * 16, w = 27; for (const ox of [0, -256]) g.rect(X + 2 + ox, y * 32 + 2, w, w); g.fill(); }
    return c;
  }

  /* ---------- 도시 전체를 덩어리로 ---------- */
  function build() {
    const CELL = 66, D = dress(), Z = M.spec.plaza, chunks = new Map();
    const at = (x, z) => { const k = Math.floor(x / CELL) + ',' + Math.floor(z / CELL); if (!chunks.has(k)) chunks.set(k, new Mesh()); return chunks.get(k); };
    M.buildings.forEach((b) => house(at(b.x, b.z), b));
    M.trees.forEach((t) => tree(at(t.x, t.z), t));
    const marks = M.LANDMARKS.map((l) => { const m = new Mesh(); m.at(l.x, 0, l.z, l.ry, () => BUILD[l.id](m)); return m; });
    // 길: 보도블록 턱, 가운데 점선, 다리 난간
    M.ROADS.forEach(([a, b], e) => {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len, n = Math.round(len / 2), st = len / n, ry = Math.atan2(ux, uz);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) * st, cx = a[0] + ux * t, cz = a[1] + uz * t, m = at(cx, cz), wet = M.wet(cx, cz).d < 1.4;
        if (i % 3 === 1 && t > 8 && t < len - 8) m.at(cx, 0.03, cz, ry, () => m.quad([-0.13, 0, 1.2], [0.13, 0, 1.2], [0.13, 0, -1.2], [-0.13, 0, -1.2], [0, 1, 0], 0xf6f0de));
        for (const s of [-1, 1]) {
          const x = cx - uz * s * M.ROAD, z = cz + ux * s * M.ROAD;
          if (M.road(x, z, e).d < M.ROAD + 0.2 || (Z && Math.hypot((x - Z[0]) / Z[2], (z - Z[1]) / Z[3]) < 1)) continue;
          if (wet) m.at(x, 0, z, ry, () => { m.box(s * -0.1, 0, 0, 0.6, 1.05, st + 0.05, C.trav).box(s * -0.1, 1.05, 0, 0.8, 0.2, st + 0.05, C.white).box(s * 0.3, -2.6, 0, 0.5, 2.6, st + 0.05, C.travD); if (i % 4 === 0 && M.spec.rail === 'statue') { m.box(s * -0.1, 1.2, 0, 1, 0.9, 1, C.white); statue(m, s * -0.1, 2.1, 0, 1.1, C.white); } });
          else m.at(x, 0, z, ry, () => m.box(0, 0, 0, 0.36, 0.14, st, i % 2 ? 0xf1e8d6 : 0xd8cbb2));
        }
      }
    });
    // 강둑 돌담
    const RP = M.riverPts || [];
    for (let i = 1; i < RP.length; i++) {
      const a = RP[i - 1], b = RP[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(b[0] - a[0], b[1] - a[1]), n = Math.ceil(len / 2);
      for (let k = 0; k < n; k++) for (const s of [-1, 1]) {
        const t = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * t + Math.cos(ry) * s * (M.RIVER + 0.2), z = a[1] + (b[1] - a[1]) * t - Math.sin(ry) * s * (M.RIVER + 0.2);
        if (Math.abs(x - M.BOUND.cx) > 206 || Math.abs(z - M.BOUND.cz) > 206 || M.road(x, z).d < M.ROAD + 0.6) continue;
        const m = at(x, z); m.at(x, 0, z, ry, () => m.box(0, -2.6, 0, 0.7, 3.4, len / n + 0.5, 0xd6c49f).box(0, 0.8, 0, 0.9, 0.18, len / n + 0.5, C.trav));
      }
    }
    // 바닷가 모래 비탈과 하얀 물거품
    for (const L of M.land || []) { let area = 0; L.forEach((a, i) => { const b = L[(i + 1) % L.length]; area += a[0] * b[1] - b[0] * a[1]; }); const s = area > 0 ? 1 : -1, n = L.map((_, i) => { const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l * s, -(b[0] - a[0]) / l * s]; });
      const row = (i, j, d0, y0, d1, y1, c) => { const p = (k, d, y) => [L[k][0] + n[k][0] * d, y, L[k][1] + n[k][1] * d]; at(L[i][0], L[i][1]).quad(p(i, d0, y0), p(j, d0, y0), p(j, d1, y1), p(i, d1, y1), [0, 1, 0], c); };
      L.forEach((_, i) => { const j = (i + 1) % L.length; row(i, j, -0.3, 0, 5, -2.6, 0xf0e2b8); row(i, j, 4, -2.12, 4.9, -2.12, 0xffffff); row(i, j, 5.6, -2.14, 5.9, -2.14, 0xd9f6fb); }); }
    // 도시를 두른 성벽 (로마는 아우렐리아누스 성벽)
    const B = M.BOUND, [w0, w1, w2] = D.wall || [C.brick, 0xd39468, 0xb87049];
    if (D.wall !== null) for (let side = 0; side < 4; side++) for (let i = 0; i < 28; i++) {
      const t = -196 + 7 + i * 14, a = side * PI / 2, x = B.cx + Math.cos(a) * t + Math.sin(a) * 197, z = B.cz - Math.sin(a) * t + Math.cos(a) * 197; if (M.wet(x, z).d < 5) continue;
      const m = at(x, z); m.at(x, 0, z, a, () => { m.box(0, 0, 0, 14.1, 6, 1.8, w0).box(0, 6, 0, 14.1, 0.4, 2.2, w1); for (let k = 0; k < 7; k++) m.box(-6 + k * 2, 6.4, 0, 1, 0.9, 1.8, w0); if (i % 3 === 1) { m.box(0, 0, 0, 5, 8.6, 4.4, w2).box(0, 8.6, 0, 5.4, 0.5, 4.8, w1).arch(0, 4, -2.23, 1, 2, C.dark); m.at(0, 0, 0, PI, () => m.arch(0, 4.4, 2.23, 1, 2, C.dark)); } });
    }
    // 성벽 너머 언덕과 바깥 잔디
    const far = new Mesh(); if (!M.land) { for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = 305 + (i * 37) % 40; far.ball(B.cx + Math.cos(a) * r, -6, B.cz + Math.sin(a) * r, 48 + (i * 13) % 20, 18 + (i * 29) % 24, 40, i % 2 ? 0x8ab56a : 0x7aa862, 12, 1, 0); }
    for (const [x, z, w, d] of [[0, -330, 900, 244], [0, 330, 900, 244], [-330, 0, 244, 416], [330, 0, 244, 416]]) far.quad([B.cx + x - w / 2, -0.05, B.cz + z + d / 2], [B.cx + x + w / 2, -0.05, B.cz + z + d / 2], [B.cx + x + w / 2, -0.05, B.cz + z - d / 2], [B.cx + x - w / 2, -0.05, B.cz + z - d / 2], [0, 1, 0], parseInt((M.spec.grass || '#93bd62').slice(1), 16)); }
    if (D.far) D.far(far, B);
    let glow = null; if (D.glow) { glow = new Mesh(); D.glow(glow, B); }
    const S = 620, water = M.land ? [-S, -2.2, -S, S, -2.2, -S, S, -2.2, S, -S, -2.2, -S, S, -2.2, S, -S, -2.2, S] : []; for (let i = 1; i < RP.length; i++) { const a = RP[i - 1], b = RP[i], e = (p, q, s) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l * s, (q[0] - p[0]) / l * s]; }, n0 = e(RP[Math.max(0, i - 2)], b, 14), n1 = e(a, RP[Math.min(RP.length - 1, i + 1)], 14), P = [[a[0] - n0[0], a[1] - n0[1]], [a[0] + n0[0], a[1] + n0[1]], [b[0] + n1[0], b[1] + n1[1]], [b[0] - n1[0], b[1] - n1[1]]]; for (const j of [0, 1, 2, 0, 2, 3]) water.push(P[j][0], -2.2, P[j][1]); }
    const x0 = ORG[0], x1 = ORG[0] + HALF * 2, z0 = ORG[1], z1 = ORG[1] + HALF * 2;
    return { solid: [...chunks.values(), ...marks, ...(far.n ? [far] : [])], glow: glow, water: water, ground: [x0, 0, z0, x1, 0, z0, x1, 0, z1, x0, 0, z0, x1, 0, z1, x0, 0, z1], map: [ORG[0], ORG[1], 1 / (HALF * 2), 0] };
  }

  /* ---------- 자동차 (앞이 +z) ---------- */
  function car(hero) {
    const m = new Mesh(), pink = hero === 'rabbit', body = pink ? 0xff8fb8 : 0x2f6fe0, trim = pink ? 0xffffff : 0xffd23f;
    m.ball(0, 0.78, 0, 1.08, 0.5, 1.95, body, 20, 0.45).ball(0, 0.62, 0, 1.13, 0.2, 2.02, trim, 20, 0.4).ball(0, 1.1, 1.15, 0.86, 0.32, 0.8, body, 16, 0.6).ball(0, 1.14, -1.3, 0.92, 0.34, 0.65, body, 16, 0.55);
    for (const s of [-1, 1]) {
      for (const z of [1.2, -1.2]) m.ball(s * 0.95, 0.66, z, 0.3, 0.5, 0.62, body, 12);
      m.ball(s * 0.64, 0.98, 1.84, 0.25, 0.25, 0.16, 0xffffff, 10).ball(s * 0.64, 0.98, 1.95, 0.15, 0.15, 0.1, 0xfff1a8, 8).ball(s * 0.72, 0.95, -1.9, 0.17, 0.13, 0.1, 0xe8323a, 8).ball(s * 1.2, 1.35, 0.62, 0.16, 0.13, 0.09, trim, 8);
    }
    m.ball(0, 0.5, 2, 0.9, 0.12, 0.14, 0xe9eef2, 10, 0.5).ball(0, 0.5, -2, 0.9, 0.12, 0.14, 0xe9eef2, 10, 0.5).box(0, 0.64, -2.06, 0.66, 0.24, 0.06, 0xffffff);
    m.box(0, 1.12, -0.15, 1.6, 0.16, 1.5, 0x6b4a3a).ball(0, 1.45, -0.82, 0.72, 0.42, 0.16, pink ? 0xfff0f5 : 0xffe9a3, 12, 0.5);
    m.at(0, 1.3, 0.72, 0, () => { m.quad([-0.72, 0, 0], [0.72, 0, 0], [0.62, 0.62, 0], [-0.62, 0.62, 0], [0, 0.4, 1], 0xcdeffa); for (const s of [-1, 1]) m.box(s * 0.68, 0, 0, 0.08, 0.66, 0.08, 0xffffff); m.box(0, 0.62, 0, 1.34, 0.07, 0.08, 0xffffff); }, { rx: -0.38 });
    if (pink) { m.ball(0, 1.22, -1.98, 0.3, 0.3, 0.26, 0xffffff, 10); for (const s of [-1, 1]) m.ball(s * 1.07, 0.92, 0, 0.05, 0.16, 0.16, 0xffffff, 8).ball(s * 1.07, 1.12, 0.12, 0.05, 0.1, 0.06, 0xffffff, 6).ball(s * 1.07, 1.12, -0.12, 0.05, 0.1, 0.06, 0xffffff, 6); }
    else for (const s of [-1, 1]) m.at(s * 1.09, 0.92, 0, s * PI / 2, () => m.slab([[-0.5, 0.06], [0.1, 0.3], [0.02, 0.07], [0.5, 0.04], [-0.12, -0.3], [0, -0.04]], 0, 0.06, 0xffd23f));
    return m;
  }
  // 운전하는 친구. 머리는 따로 흔들리게 따로 만든다
  function driver(hero) {
    const m = new Mesh();
    if (hero === 'rabbit') {
      m.ball(0, -0.36, 0, 0.4, 0.42, 0.34, 0xffffff, 12).ball(0, 0.42, 0, 0.64, 0.58, 0.58, 0xffffff, 18);
      for (const s of [-1, 1]) {
        m.at(s * 0.26, 0.86, -0.04, 0, () => m.ball(0, 0.52, 0, 0.17, 0.62, 0.12, 0xffffff, 12).ball(0, 0.5, 0.075, 0.1, 0.48, 0.07, 0xf7a8c4, 10), { rz: -s * 0.16, rx: -0.12 });
        m.ball(s * 0.24, 0.46, 0.5, 0.1, 0.14, 0.08, 0x2a2133, 10).ball(s * 0.21, 0.52, 0.57, 0.035, 0.045, 0.03, 0xffffff, 6).ball(s * 0.42, 0.28, 0.44, 0.12, 0.08, 0.07, 0xffb3c9, 8).ball(s * 0.36, -0.3, 0.36, 0.14, 0.14, 0.24, 0xffffff, 8);
      }
      m.ball(0, 0.34, 0.575, 0.065, 0.045, 0.05, 0xf27fa5, 8).ball(0, -0.06, 0.04, 0.42, 0.12, 0.36, 0xee5f93, 12);
    } else {
      m.ball(0, -0.36, 0, 0.42, 0.44, 0.34, 0x2f6fe0, 12).ball(0, 0.4, 0.04, 0.54, 0.5, 0.52, 0xffd3ad, 16).ball(0, 0.5, -0.04, 0.64, 0.58, 0.6, 0x2a62d4, 18, 1, 0.05).ball(0, 0.44, -0.2, 0.62, 0.5, 0.48, 0x2a62d4, 16);
      m.ball(0, 0.5, 0.06, 0.62, 0.1, 0.56, 0xffd23f, 18);
      for (const s of [-1, 1]) m.ball(s * 0.22, 0.36, 0.5, 0.1, 0.13, 0.08, 0x2a2133, 10).ball(s * 0.19, 0.41, 0.57, 0.035, 0.045, 0.03, 0xffffff, 6).ball(s * 0.64, 0.42, 0, 0.1, 0.22, 0.22, 0xffd23f, 12).ball(s * 0.7, 0.42, 0, 0.08, 0.12, 0.12, 0xee6a3a, 10).ball(s * 0.36, -0.3, 0.36, 0.14, 0.14, 0.24, 0xffffff, 8);
      m.ball(0, 0.16, 0.53, 0.13, 0.05, 0.05, 0xc0504a, 8);
      m.at(0, 1, -0.02, PI / 2, () => m.slab([[-0.2, 0], [0.12, 0.3], [0.02, 0.32], [0.3, 0.78], [-0.1, 0.42], [0.02, 0.4], [-0.3, 0.05]], 0, 0.12, 0xffd23f));
      m.quad([-0.36, -0.1, -0.3], [0.36, -0.1, -0.3], [0.5, -0.35, -1.15], [-0.5, -0.35, -1.15], [0, 1, -0.3], 0xe0453a);
    }
    return m;
  }
  const wheel = (hero) => new Mesh().at(0, 0, 0, 0, function (m) { m.cyl(0, -0.17, 0, 0.46, 0.46, 0.34, 16, 0x33302f).cyl(0, -0.19, 0, 0.28, 0.28, 0.38, 12, 0xf2f2f2); for (let i = 0; i < 5; i++) m.box(Math.cos(i * TAU / 5) * 0.16, -0.2, Math.sin(i * TAU / 5) * 0.16, 0.09, 0.4, 0.09, hero === 'rabbit' ? 0xf08ab0 : 0xffc21a); }, { rz: PI / 2 });

  const props = {
    cone: () => new Mesh().box(0, 0, 0, 0.9, 0.1, 0.9, 0xe8622c).cyl(0, 0.1, 0, 0.34, 0.08, 1, 10, 0xff7a2e).cyl(0, 0.42, 0, 0.27, 0.2, 0.24, 10, 0xffffff),
    crate: () => { const m = new Mesh().box(0, 0, 0, 1.3, 0.8, 1.1, 0xc08a4e); for (let i = 0; i < 5; i++) m.ball(-0.4 + (i % 3) * 0.4, 0.9, i < 3 ? 0.22 : -0.25, 0.26, 0.25, 0.26, 0xf28c28, 8); return m.box(0, 0.25, 0, 1.36, 0.12, 1.16, 0x9a6a38); },
    barrel: () => new Mesh().cyl(0, 0, 0, 0.42, 0.52, 0.55, 12, 0x9a6238).cyl(0, 0.55, 0, 0.52, 0.42, 0.55, 12, 0x9a6238, { top: 0xb87a4a }).cyl(0, 0.2, 0, 0.5, 0.5, 0.1, 12, 0xd9b46a).cyl(0, 0.82, 0, 0.5, 0.5, 0.1, 12, 0xd9b46a),
    pigeon: () => new Mesh().ball(0, 0.32, 0, 0.17, 0.17, 0.3, 0x9aa5b5, 8).ball(0, 0.56, 0.24, 0.11, 0.12, 0.11, 0x6c7a92, 7).ball(0, 0.54, 0.37, 0.03, 0.03, 0.08, 0xf0a030, 5).quad([-0.5, 0.42, 0.1], [0.5, 0.42, 0.1], [0.4, 0.42, -0.2], [-0.4, 0.42, -0.2], [0, 1, 0], 0x7f8ca0),
    coin: () => new Mesh().at(0, 0, 0, 0, (m) => m.cyl(0, -0.09, 0, 0.55, 0.55, 0.18, 16, 0xf2b01c).cyl(0, -0.11, 0, 0.36, 0.36, 0.22, 12, 0xc98a10), { rx: PI / 2 }),
    arrow: () => new Mesh().slab([[0, 0.9], [0.95, -0.1], [0.4, -0.1], [0.4, -0.9], [-0.4, -0.9], [-0.4, -0.1], [-0.95, -0.1]], 0, 0.3, 0xf5b800).slab([[0, 1.12], [1.28, -0.24], [0.54, -0.24], [0.54, -1.04], [-0.54, -1.04], [-0.54, -0.24], [-1.28, -0.24]], 0, 0.16, 0x7a3b12),
    gate: () => { const m = new Mesh(); for (const s of [-1, 1]) m.cyl(s * 5.6, 0, 0, 0.3, 0.3, 5.4, 10, 0xffffff).cyl(s * 5.6, 1.2, 0, 0.33, 0.33, 0.9, 10, 0xe8517a).cyl(s * 5.6, 3.2, 0, 0.33, 0.33, 0.9, 10, 0xe8517a).ball(s * 5.6, 5.6, 0, 0.5, 0.5, 0.5, 0xffd23f, 10); for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) m.box(-4.95 + i * 0.9, 4.2 + j * 0.6, 0, 0.9, 0.6, 0.2, (i + j) % 2 ? 0x2b2b33 : 0xffffff); return m; },
    cloud: () => new Mesh().ball(0, 0, 0, 9, 4, 6, 0xffffff, 10).ball(7, -0.6, 1, 6, 3, 4.4, 0xffffff, 10).ball(-7, -0.8, 0, 6, 2.8, 4.2, 0xfdfbf6, 10).ball(2, 2.4, -1, 5, 3.4, 4, 0xffffff, 10),
    confetti: (c) => new Mesh().box(0, 0, 0, 0.3, 0.05, 0.22, c)
  };
  window.City = { BUILD: BUILD, DRESS: DRESS, kit: { C, column, statue, obelisk, fountain, cross, dome }, build: build, paintGround: paintGround, cobbles: cobbles, car: car, driver: driver, wheel: wheel, props: props };
})();
