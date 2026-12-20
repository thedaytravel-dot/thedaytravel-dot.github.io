/* 피렌체·폼페이·오키나와의 랜드마크와 그 도시다운 집·담·먼 풍경. city.js 에 더한다 (건물 앞이 +z) */
(function () {
  'use strict';
  const { BUILD, DRESS, kit } = window.City, { C, column, statue, dome, fountain, cross } = kit, TAU = Math.PI * 2, PI = Math.PI;
  const each = (list, fn) => list.forEach((v, i) => (Array.isArray(v) ? fn(...v, i) : fn(v, i)));
  const pick = (m, x0, x1, y0, y1, z, col) => m.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1], col);    // 앞면에 붙이는 네모
  const GREEN = 0x3f6b52, PINK = 0xe3aa96, GOLD = 0xf3c34a;

  /* ================= 피렌체 ================= */
  // 다비드: 한 손을 어깨에 올린 사람
  const david = (m, x, y, z, s, col) => m.at(x, y, z, 0, () => {
    m.box(-0.28, 0, 0, 0.34, 1.7, 0.36, col).box(0.3, 0, 0.12, 0.34, 1.65, 0.36, col).ball(0, 2.3, 0.03, 0.56, 0.85, 0.36, col, 10).ball(0, 3.5, 0.05, 0.32, 0.38, 0.34, col, 10).ball(0, 3.72, -0.04, 0.38, 0.28, 0.38, col, 8);
    m.at(-0.6, 2.7, 0, 0, () => m.box(0, -1.4, 0, 0.22, 1.45, 0.24, col), { rz: -0.1 }).at(0.62, 2.7, 0, 0, () => m.box(0, -0.8, 0, 0.22, 0.85, 0.24, col), { rz: 0.35 }).at(0.8, 2, 0.15, 0, () => m.box(0, 0, 0, 0.2, 1.05, 0.22, col), { rz: 0.35 });
  }, { s: s });
  // 초록 줄무늬 대리석 앞면
  function marble(m, w, h, z, rows) {
    for (let i = 0; i < rows; i++) { const y0 = 0.6 + i * (h - 1) / rows, y1 = y0 + (h - 1) / rows - 0.5, n = Math.max(3, Math.round(w / 3)); for (let k = 0; k < n; k++) { const x0 = -w / 2 + (k + 0.12) * w / n, x1 = -w / 2 + (k + 0.88) * w / n; pick(m, x0, x1, y0, y1, z, GREEN); pick(m, x0 + 0.22, x1 - 0.22, y0 + 0.22, y1 - 0.22, z + 0.03, (i + k) % 3 ? C.white : PINK); } }
  }
  function redDome(m, x, y, z, r) {
    const T = TAU / 16, O = { a0: T, a1: TAU + T }; let y0 = y;
    for (let i = 0; i < 7; i++) { const a = i / 7 * 1.42, b = (i + 1) / 7 * 1.42, r0 = r * Math.cos(a), r1 = r * Math.cos(b), h = r * 1.12 * (Math.sin(b) - Math.sin(a)); m.cyl(x, y0, z, r0, r1, h, 8, i % 2 ? 0xcf6340 : 0xc85a38, O); for (let k = 0; k < 8; k++) { const q = T + k * TAU / 8; m.at(x + Math.cos(q) * (r0 + r1) / 2, y0, z + Math.sin(q) * (r0 + r1) / 2, -q, () => m.box(0, 0, 0, 0.5 + (r0 - r1), h + 0.1, 0.5, C.white)); } y0 += h; }
    m.cyl(x, y0 - 0.2, z, r * 0.17, r * 0.15, r * 0.3, 8, C.white).cyl(x, y0 + r * 0.28, z, r * 0.17, 0, r * 0.24, 8, C.trav).ball(x, y0 + r * 0.56, z, 0.5, 0.5, 0.5, GOLD, 8); cross(m, x, y0 + r * 0.6, z, 0.9);
  }
  Object.assign(BUILD, {
    duomo(m) {
      m.box(0, 0, 9, 13, 15, 40, 0xf1ead9).gable(0, 15, 9, 14, 3.4, 40.4, C.roof, 0xf1ead9).box(0, 0, 9, 25, 8.5, 39, 0xf1ead9).box(0, 8.5, 9, 26, 0.5, 40, C.white);
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) m.at(s * 12.5, 0, -6 + i * 7.4, s * PI / 2, () => { pick(m, -3, 3, 0.8, 7.8, 0.05, GREEN); pick(m, -2.6, 2.6, 1.2, 7.4, 0.08, C.white); m.arch(0, 2, 0.12, 1.6, 4.6, C.shade); });
      m.box(0, 0, 29.6, 25, 11, 1.4, C.white).box(0, 11, 29.6, 14, 6.5, 1.4, C.white).gable(0, 17.5, 29.6, 14.4, 3, 1.5, C.white); m.at(0, 0, 30.32, 0, () => { marble(m, 24, 11, 0, 3); pick(m, -6.4, 6.4, 11.4, 17, 0, PINK); });
      for (const [x, w, h] of [[0, 3.6, 6.4], [-8, 2.6, 4.8], [8, 2.6, 4.8]]) m.arch(x, 0, 30.5, w + 0.9, h + 0.6, GREEN).arch(x, 0, 30.56, w, h, 0x6b4a32); m.at(0, 14.2, 30.5, 0, () => m.cyl(0, 0, 0, 2, 2, 0.2, 18, GREEN).cyl(0, 0.1, 0, 1.6, 1.6, 0.2, 18, 0x6d8798), { rx: PI / 2 });
      for (const a of [0, 1, 2]) m.at(0, 0, -17, PI / 2 + a * PI / 2, () => { m.cyl(0, 0, 11, 7.4, 7.4, 9.5, 10, 0xf1ead9).ball(0, 9.5, 11, 7.2, 5, 7.2, 0xc85a38, 12, 1, 0); for (const x of [-4, 0, 4]) m.arch(x, 2, 18.2 - Math.abs(x) * 0.5, 1.4, 4.6, C.shade); });
      m.cyl(0, 0, -17, 14, 13.6, 20, 8, 0xf1ead9, { a0: PI / 8, a1: TAU + PI / 8 }).cyl(0, 19.6, -17, 14.4, 14.4, 0.8, 8, C.white, { a0: PI / 8, a1: TAU + PI / 8 });
      for (let i = 0; i < 8; i++) m.at(0, 14.4, -17, i * PI / 4, () => { m.at(0, 2, 12.78, 0, () => m.cyl(0, 0, 0, 1.7, 1.7, 0.2, 14, GREEN).cyl(0, 0.06, 0, 1.3, 1.3, 0.2, 14, 0x6d8798), { rx: PI / 2 }); }); redDome(m, 0, 20.4, -17, 13.4);
      m.at(17, 0, 25, 0, () => {                                    // 조토의 종탑
        m.box(0, 0, 0, 7.4, 33, 7.4, 0xf3ecdd).box(0, 33, 0, 8.8, 1.2, 8.8, C.white); for (const y of [6, 11, 16, 21]) m.box(0, y, 0, 7.8, 0.5, 7.8, GREEN);
        for (let f = 0; f < 4; f++) m.at(0, 0, 0, f * PI / 2, () => { for (const y of [0.8, 6.8, 11.8, 16.8]) { pick(m, -3, 3, y, y + 3.8, 3.74, PINK); pick(m, -2.4, 2.4, y + 0.5, y + 3.3, 3.78, C.white); } for (const y of [12.2, 17.2]) for (const x of [-1.3, 1.3]) m.arch(x, y, 3.83, 1.1, 3, C.shade); m.arch(0, 22.4, 3.78, 3.8, 9, GREEN).arch(0, 22.6, 3.84, 2.8, 8, C.shade); });
      });
    },
    battistero(m) {
      const O = { a0: PI / 8, a1: TAU + PI / 8 }; m.cyl(0, 0, 0, 11, 11, 10, 8, 0xf4efe2, O).cyl(0, 10, 0, 11.4, 11.4, 0.6, 8, C.white, O).cyl(0, 10.6, 0, 10.6, 10.2, 2.2, 8, 0xf4efe2, O).cyl(0, 12.8, 0, 10.8, 1.4, 4.4, 8, 0xe9e4d6, O).cyl(0, 17.2, 0, 1.2, 1.1, 1.6, 8, C.white, O).cyl(0, 18.8, 0, 1.3, 0, 1.3, 8, 0xe9e4d6, O);
      for (let f = 0; f < 8; f++) m.at(0, 0, 0, f * PI / 4, () => { m.at(0, 0, 10.18, 0, () => { for (const y of [4.7, 9.2]) pick(m, -4, 4, y, y + 0.5, 0.04, GREEN); for (const x of [-2.6, 0, 2.6]) { m.arch(x, 5.4, 0.05, 2, 3.5, GREEN).arch(x, 5.5, 0.09, 1.5, 3, f % 2 ? C.white : C.shade); if (x || f % 2) { pick(m, x - 1, x + 1, 0.6, 4.4, 0.05, GREEN); pick(m, x - 0.7, x + 0.7, 0.9, 4.1, 0.09, C.white); } }
        if (f % 2 === 0) { pick(m, -1.5, 1.5, 0, 4.6, 0.12, 0x8a6a2a); for (let i = 0; i < 2; i++) for (let k = 0; k < 5; k++) pick(m, -1.3 + i * 1.35, -0.05 + i * 1.35, 0.2 + k * 0.86, 0.95 + k * 0.86, 0.16, GOLD); } }); });   // 황금 문 열 칸
    },
    accademia(m) {
      m.box(0, 0, -7, 25, 8, 14, 0xf0d9a8).box(0, 8, -7, 26, 0.6, 15, C.trav).hip(0, 8.6, -7, 26, 2.4, 15, C.roof); for (const x of [-10, -6.6, 6.6, 10]) { m.arch(x, 0, 0.06, 2, 4, C.shade); pick(m, x - 0.8, x + 0.8, 5, 7, 0.06, 0x5f7f94); }
      m.box(0, 0, 0.6, 9, 10.5, 1.6, C.white).arch(0, 0, 1.45, 6, 9.6, 0x9fb7c4); m.ball(0, 10, -5, 4.6, 3.6, 4.6, 0xbfe3ee, 14, 1, 0);
      m.cyl(0, 0, 9, 3.2, 3.2, 0.4, 20, C.travD).box(0, 0.4, 9, 2.6, 1.6, 2.6, C.white); david(m, 0, 2, 9, 1.7, 0xfbf9f2);
      for (const s of [-1, 1]) { m.box(s * 9, 0, 8, 4, 0.5, 1.2, C.travD); m.cyl(s * 9, 0, 12, 0.8, 1, 0.9, 10, C.brick).ball(s * 9, 1.7, 12, 1.1, 1.1, 1.1, C.green, 8); }
    },
    lorenzo(m) {
      m.box(0, 0, -6, 13, 12, 18, 0xb98e68).gable(0, 12, -6, 14, 3, 18.4, C.roof, 0xb98e68).box(0, 0, -6, 20, 7.5, 17, 0xb98e68).box(0, 7.5, -6, 20.6, 0.4, 17.6, C.travD); for (let i = 0; i < 9; i++) pick(m, -6.3, 6.3, 1 + i * 1.2, 1.12 + i * 1.2, 3.06, 0x9a7350);
      each([[0, 2.4, 5], [-7.6, 1.8, 3.8], [7.6, 1.8, 3.8]], (x, w, h) => m.arch(x, 0, x ? 2.6 : 3.1, w, h, 0x5a4030)); m.cyl(0, 10, -11, 5, 5, 4, 12, 0xe9d3a8); dome(m, 0, 14, -11, 5.2, C.roof, C.white);
      each([[-9, 0xd9483b, 0xb5713c], [0, 0x2f8f5b, 0x8a4f3a], [9, 0xe9a12e, 0xd98a9a]], (x, a, bag) => m.at(x, 0, 10, 0, () => {
        m.box(0, 0, 0, 5.4, 1.2, 3, 0x9a6a38); for (const s of [-1, 1]) for (const z of [-1.6, 1.8]) m.box(s * 2.7, 0, z, 0.15, 3.1, 0.15, C.white); for (let i = 0; i < 6; i++) m.quad([-3 + i, 2.7, 2.5], [-2 + i, 2.7, 2.5], [-2 + i, 3.6, -1.8], [-3 + i, 3.6, -1.8], [0, 1, 0.3], i % 2 ? C.white : a);
        for (let i = 0; i < 4; i++) m.box(-1.9 + i * 1.25, 1.2, 0.5, 0.9, 0.75, 0.4, i % 2 ? bag : 0xc9a06a).box(-1.9 + i * 1.25, 1.95, 0.5, 0.5, 0.3, 0.1, bag);
      }));
    },
    novella(m) {
      m.box(0, 0, -4, 11, 13, 25, 0xeadfc8).gable(0, 13, -4, 12, 3, 25.4, C.roof).box(0, 0, -4, 18, 7.5, 24, 0xeadfc8).box(0, 7.5, -4, 18.6, 0.4, 24.4, C.roof); m.box(0, 0, 9.4, 18.6, 9, 1.4, C.white).box(0, 9, 9.4, 10.4, 5.2, 1.4, C.white).gable(0, 14.2, 9.4, 11, 3, 1.5, GREEN).gable(0, 14.5, 10.16, 8.6, 2.2, 0.1, C.white);
      for (const s of [-1, 1]) m.at(s * 5.2, 9, 9.4, 0, () => m.slab([[0, 0], [s * 4, 0], [s * 3, 0.9], [s * 1.2, 1.6], [0, 4]], 0, 1.3, C.white).slab([[s * 0.3, 0.3], [s * 2.9, 0.3], [s * 0.3, 2.8]], 0.72, 0.1, GREEN)); m.at(0, 0, 10.12, 0, () => marble(m, 18, 8.6, 0, 2));
      for (let i = 0; i < 6; i++) pick(m, -4.6 + i * 1.6, -3.6 + i * 1.6, 9.4, 13.6, 10.14, i % 2 ? GREEN : PINK); m.at(0, 11.8, 10.2, 0, () => m.cyl(0, 0, 0, 1.7, 1.7, 0.2, 18, GREEN).cyl(0, 0.08, 0, 1.3, 1.3, 0.2, 18, 0x6d8798), { rx: PI / 2 });
      m.arch(0, 0, 10.22, 3.4, 6.4, GREEN).arch(0, 0, 10.28, 2.5, 5.6, 0x6b432c); for (const x of [-6.6, 6.6]) m.arch(x, 0, 10.22, 2.2, 4.4, GREEN).arch(x, 0, 10.28, 1.5, 3.8, 0x6b432c); m.box(-10, 0, -12, 4.4, 19, 4.4, 0xc99a6c).cyl(-10, 19, -12, 3.1, 0, 7, 4, C.roof, { a0: PI / 4, a1: TAU + PI / 4 }); for (let f = 0; f < 4; f++) m.at(-10, 14, -12, f * PI / 2, () => m.arch(0, 0, 2.24, 1.8, 3.8, C.dark));
    },
    porcellino(m) {
      m.box(0, 0, -2, 18, 0.5, 10, C.travD); for (let i = 0; i < 4; i++) for (const z of [-6, 2]) m.at(-7.5 + i * 5, 0.5, z, 0, () => column(m, 0, 0, 4.4, 0.42, 0xbcb3a6)); m.box(0, 4.9, -2, 18, 1.6, 10, 0xd9ccb4).box(0, 6.5, -2, 18.8, 0.4, 10.8, C.trav).hip(0, 6.9, -2, 18.6, 1.6, 10.6, C.roof);
      for (const [x, c] of [[-5, 0xd9483b], [5, 0x3d7fc4]]) m.box(x, 0.5, -2, 3.6, 1.2, 2, 0x9a6a38).box(x, 1.7, -2, 3, 0.5, 1.5, c);
      m.box(0, 0, 4.6, 3, 0.9, 3.4, C.trav).at(0, 0.9, 4.4, 0, () => {   // 앉아 있는 멧돼지, 코만 황금색
        const b = 0x6f9484; m.ball(0, 0.85, -0.5, 0.75, 0.8, 1, b, 10).ball(0, 1.35, 0.35, 0.66, 0.72, 0.72, b, 10).ball(0, 1.75, 0.95, 0.5, 0.48, 0.6, b, 10).cyl(0, 1.35, 1.35, 0.1, 0.1, 0.1, 4, b).ball(0, 1.62, 1.5, 0.26, 0.24, 0.34, 0xffd23f, 10);
        for (const s of [-1, 1]) m.box(s * 0.42, 0, 0.75, 0.24, 1.2, 0.26, b).ball(s * 0.36, 2.25, 0.75, 0.16, 0.34, 0.1, b, 6).ball(s * 0.24, 1.95, 1.4, 0.07, 0.08, 0.05, C.dark, 6).ball(s * 0.2, 1.45, 1.6, 0.05, 0.16, 0.05, C.white, 5);
      });
    },
    vecchio(m) {
      const S = 0xcfa676, T = 0xe0bd8c, teeth = (w, d, y, n) => { for (let f = 0; f < 4; f++) m.at(0, y, 0, f * PI / 2, () => { const L = f % 2 ? d : w, z = (f % 2 ? w : d) / 2 - 0.35; for (let i = 0; i < n; i++) m.box(-L / 2 + (i + 0.5) * L / n, 0, z, L / n * 0.55, 1.1, 0.7, T); }); };
      m.at(0, 0, -2, 0, () => {
        m.box(0, 0, 0, 18, 17, 21, S).box(0, 16, 0, 20, 4, 23, T); teeth(20, 23, 20, 9);
        for (let f = 0; f < 4; f++) m.at(0, 0, 0, f * PI / 2, () => { const L = f % 2 ? 21 : 18, z = (f % 2 ? 18 : 21) / 2; for (let i = 0; i < 5; i++) { const x = -L / 2 + (i + 0.5) * L / 5; for (const y of [5.4, 10.6]) m.arch(x, y, z + 0.06, 1.7, 3, C.white).arch(x, y + 0.1, z + 0.1, 1.2, 2.5, C.dark); m.arch(x, 16.4, z + 1.06, 1.5, 2.2, C.shade); } if (!f) { m.arch(0, 0, z + 0.1, 3, 4.6, 0x6b432c); for (let i = 0; i < 6; i++) pick(m, -8 + i * 2.8, -6.6 + i * 2.8, 14, 15.6, z + 0.1, [0xd9483b, 0xf7f3e8, 0x3d7fc4][i % 3]); } });
      });
      m.box(1.5, 20, 5.6, 5, 15, 5, S).box(1.5, 33, 5.6, 6.4, 3, 6.4, T).at(1.5, 0, 5.6, 0, () => { teeth(6.4, 6.4, 36, 3); for (const x of [-1.6, 1.6]) for (const z of [-1.6, 1.6]) m.cyl(x, 36, z, 0.5, 0.5, 4, 8, S); m.box(0, 40, 0, 4.6, 0.8, 4.6, T).cyl(0, 40.8, 0, 3, 0, 3.4, 4, C.bronze, { a0: PI / 4, a1: TAU + PI / 4 }).ball(0, 44.4, 0, 0.5, 0.5, 0.5, GOLD, 8); for (let f = 0; f < 4; f++) m.at(0, 0, 0, f * PI / 2, () => m.at(0, 27, 2.55, 0, () => m.cyl(0, 0, 0, 1.6, 1.6, 0.1, 18, f ? S : C.white), { rx: PI / 2 })); });
      for (const s of [-1, 1]) m.box(s * 6, 0, 11.4, 2, 1.2, 2, C.trav); david(m, -6, 1.2, 11.4, 0.95, C.white); statue(m, 6, 1.2, 11.4, 2, C.white);
    },
    uffizi(m) {
      const W = 0xefe2c6, G = 0xa9a59a;
      for (const s of [-1, 1]) m.at(s * 8.6, 0, 0, -s * PI / 2, () => { m.box(0, 3.4, 0, 27, 8.4, 6.4, W).box(0, 0, -1.6, 27, 3.4, 3.2, 0xcbbfa5).box(0, 11.8, 0, 28, 0.6, 7.4, C.trav).hip(0, 12.4, 0, 28, 1.5, 7.4, C.roof); for (let i = 0; i < 8; i++) { const x = -11.9 + i * 3.4; column(m, x, 2.8, 3.5, 0.34, G); pick(m, x - 0.85, x + 0.85, 4.6, 7.6, 3.25, G); pick(m, x - 0.6, x + 0.6, 4.8, 7.3, 3.29, 0x5f7f94); pick(m, x - 0.8, x + 0.8, 9, 10.6, 3.25, 0x5f7f94); } });
      m.box(0, 3.4, -11, 12, 8.4, 5, W).box(0, 11.8, -11, 12, 0.6, 6, C.trav); m.arch(0, 4.6, -8.44, 5, 6.4, G).arch(0, 4.8, -8.4, 4, 5.6, 0xbfe3ee); for (const x of [-4.6, 0, 4.6]) m.box(x, 0, -11, 1, 3.4, 5, W);
      for (const x of [-4.6, 4.6]) for (const z of [-4, 4, 11]) { m.box(x, 0, z, 1, 0.9, 1, C.trav); statue(m, x, 0.9, z, 1, C.white); } each([[0xd9483b, -2], [0xf2c53d, 1], [0x3d7fc4, 4]], (c, z) => m.at(0, 0, z, 0, () => m.box(0, 0.8, 0, 1.7, 1.3, 0.12, 0xc9a24a).box(0, 0.95, 0.07, 1.4, 1, 0.06, c).box(-0.6, 0, -0.1, 0.1, 0.9, 0.1, 0x6b432c).box(0.6, 0, -0.1, 0.1, 0.9, 0.1, 0x6b432c)));   // 마당의 그림들
    },
    croce(m) {
      m.box(0, 0, -5, 10, 14, 23, 0xeadfc8).gable(0, 14, -5, 11, 3, 23.4, C.roof).box(0, 0, -5, 19, 8.5, 23, 0xeadfc8).box(0, 8.5, -5, 19.6, 0.4, 23.4, C.roof); m.box(0, 0, 7.6, 20, 9, 1.4, C.white).box(0, 9, 7.6, 8, 5.6, 1.4, C.white).gable(0, 14.6, 7.6, 9, 4.2, 1.5, C.white); for (const s of [-1, 1]) m.gable(s * 7, 9, 7.6, 6.4, 3.4, 1.5, C.white).cyl(s * 10, 0, 7.8, 0.6, 0.5, 11, 8, C.white).cyl(s * 10, 11, 7.8, 0.6, 0, 2, 8, C.trav).cyl(s * 4, 9, 7.8, 0.5, 0.4, 7.4, 8, C.white).cyl(s * 4, 16.4, 7.8, 0.5, 0, 1.8, 8, C.trav);
      m.at(0, 0, 8.32, 0, () => { marble(m, 19, 9, 0, 2); pick(m, -3.4, 3.4, 9.6, 14, 0, GREEN); pick(m, -3, 3, 10, 13.6, 0.04, C.white); m.at(0, 11.8, 0.1, 0, () => m.cyl(0, 0, 0, 1.4, 1.4, 0.1, 18, GREEN).cyl(0, 0.06, 0, 1.1, 1.1, 0.1, 18, 0x6d8798), { rx: PI / 2 }); for (const a of [0, PI]) m.at(0, 16, 0.12, 0, () => m.tri([-1.1, -0.6, 0], [1.1, -0.6, 0], [0, 1.2, 0], [0, 0, 1], 0x2f6fe0), { rz: a }); for (const [x, w, h] of [[0, 2.8, 6], [-7, 2, 4.4], [7, 2, 4.4]]) m.arch(x, 0, 0.08, w + 0.8, h + 0.7, GREEN).arch(x, 0, 0.13, w, h, 0x6b432c); });
      m.box(6, 8, -14, 3.4, 13, 3.4, 0xeadfc8).cyl(6, 21, -14, 2.4, 0, 6, 4, C.roof, { a0: PI / 4, a1: TAU + PI / 4 }); m.box(-9.5, 0, 14, 2, 1.8, 2, C.trav); statue(m, -9.5, 1.8, 14, 2, C.white);
    },
    ponte(m) {
      const W = [0xf0b65a, 0xe59a5a, 0xf5d48a, 0xe8a98a, 0xf0c070]; for (const s of [-1, 1]) m.at(s * 9, 0, 0, s * PI / 2, () => {
        for (let i = 0; i < 6; i++) { const x = -11 + i * 4.4, h = 3.6 + (i * 7 % 3) * 0.9; m.box(x, -0.2, 0, 4.3, h, 3.4, W[(i + (s > 0 ? 2 : 0)) % 5]).gable(x, h - 0.2, 0, 3.7, 0.9, 4.4, C.roof); pick(m, x - 0.6, x + 0.6, 1.3, 2.7, 1.75, 0x5f7f94); for (const q of [-1, 1]) pick(m, x + q * 0.9 - 0.2, x + q * 0.9 + 0.2, 1.2, 2.8, 1.76, C.green); m.box(x, -0.5, 1.9, 2.6, 0.3, 0.6, 0x9a6a38); m.at(x, 0, -1.72, PI, () => { m.arch(0, 0, 0.02, 2.4, 2.7, 0x6b432c); for (const q of [-0.6, 0, 0.6]) m.ball(q, 0.9, 0.12, 0.16, 0.16, 0.12, q ? GOLD : 0x6fd0e0, 6); }); }
      }); m.at(0, 0, 0, PI / 2, () => { for (const z of [-7.4, 7.4]) { m.box(0, -0.9, z, 26, 0.8, 2, C.trav); for (const x of [-4.4, 4.4]) m.box(x, -3, z, 2, 2.4, 2.6, C.travD); } });
    },
    pitti(m) {
      const S = 0xd6b27e, rows = (w, x0, y, n) => { for (let i = 0; i < n; i++) { const x = x0 - w / 2 + (i + 0.5) * w / n; m.arch(x, y, 2.06, 1.9, 3.4, 0xb98f5c).arch(x, y + 0.1, 2.1, 1.2, 2.8, y ? 0x5f7f94 : C.shade); } };
      m.at(0, 0, -5, 0, () => { m.box(0, 0, 0, 41, 8.6, 4, S).box(0, 8.6, 0, 26, 4.2, 4, S).box(0, 4.2, 0, 41.6, 0.4, 4.8, C.trav).box(0, 8.5, 0, 41.6, 0.4, 4.8, C.trav).box(0, 12.8, 0, 26.6, 0.5, 4.8, C.trav).box(0, 0, -4.5, 38, 8, 5, 0xc9a470); rows(40, 0, 0, 11); rows(40, 0, 4.7, 11); rows(25, 0, 8.9, 7); m.arch(0, 0, 2.14, 2.6, 3.9, 0x6b432c); });
      m.box(0, 12.8, -5, 3.4, 2.2, 1, C.white).at(0, 15, -5, 0, () => m.ball(0, 0.5, 0, 1, 0.5, 0.6, GOLD, 10).cyl(-0.8, 0.6, 0, 0.12, 0, 1, 6, GOLD).cyl(0, 0.6, 0, 0.12, 0, 1.3, 6, GOLD).cyl(0.8, 0.6, 0, 0.12, 0, 1, 6, GOLD));
      for (const s of [-1, 1]) { m.box(s * 17, 0, 3, 6, 1.2, 0.8, C.travD); for (const z of [1, 5, 9]) m.cyl(s * 13, 0, z, 0.5, 0.7, 0.8, 8, C.brick).ball(s * 13, 1.5, z, 0.9, 0.9, 0.9, C.green, 8).ball(s * 13.4, 1.7, z + 0.5, 0.2, 0.2, 0.2, 0xffa52e, 6); }
    },
    michelangelo(m) {
      m.box(0, 0, -2, 34, 1.2, 24, 0xe3d4b4).box(0, 1.2, -2, 33, 0.1, 23, 0xd6c3a0); for (let i = 0; i < 16; i++) for (const z of [-13.6, 9.6]) m.cyl(-16 + i * 2.13, 1.2, z, 0.2, 0.16, 0.8, 6, C.white); for (const z of [-13.6, 9.6]) m.box(0, 2, z, 34, 0.25, 0.6, C.white); for (const x of [-16.7, 16.7]) m.box(x, 1.2, -2, 0.6, 1, 23, C.white);
      m.box(0, 1.2, 0, 5, 0.8, 5, C.trav).box(0, 2, 0, 2.6, 3, 2.6, C.white); david(m, 0, 5, 0, 1.7, C.bronze); for (let i = 0; i < 4; i++) m.at(0, 2, 0, i * PI / 2, () => m.ball(0, 0.4, 2, 1.1, 0.4, 0.4, C.bronze, 8).ball(0.9, 0.75, 2, 0.25, 0.28, 0.25, C.bronze, 6));
      m.box(0, 1.2, -10, 18, 5.4, 5, 0xf2e2bd).box(0, 6.6, -10, 19, 0.5, 6, C.white); for (let i = 0; i < 5; i++) m.arch(-7 + i * 3.5, 1.2, -7.44, 2.2, 4.6, C.shade); for (const x of [-12, -6, 6, 12]) m.at(x, 1.2, 8, 0, () => m.cyl(0, 0, 0, 0.12, 0.12, 1.2, 6, 0x5a6470).at(0, 1.4, 0, 0, () => m.cyl(0, -0.5, 0, 0.16, 0.24, 1.1, 8, 0x3d7fc4), { rx: 1.4 })); for (const x of [-13, 13]) m.cyl(x, 1.2, -10, 0.9, 1.1, 1, 10, C.brick).ball(x, 3, -10, 1.2, 1.2, 1.2, C.green, 8);
    }
  });
  DRESS.firenze = {
    tones: [0xf0c878, 0xe9b070, 0xf5deb0, 0xe8c08a, 0xf2d8a0, 0xd9a066, 0xf3cf98, 0xefc49a], flower: 0.5,
    wall: [0xc9ab82, 0xdcc7a2, 0xbc9d74],
    far(far, B) { for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, r = 250 + (i * 53) % 44, x = B.cx + Math.cos(a) * r, z = B.cz + Math.sin(a) * r; far.cyl(x, 0, z, 1.6, 0, 13 + i % 5, 6, 0x2f6a43); if (i % 4 === 0) far.box(x + 9, 0, z, 9, 6, 8, 0xf0c878).hip(x + 9, 6, z, 10, 2.6, 9, C.roof); } }
  };

  /* ================= 폼페이 ================= */
  const RED = 0xc2442f, OCHRE = 0xe0a94e, PLAS = 0xe9d8b4, BRK = 0xb98a62, LAVA = 0x8b8278;
  // 세월에 이가 빠진 담: 위가 들쭉날쭉하고 아래에는 빨간 칠이 남아 있다
  function ruin(m, x, z, w, h, ry, paint, seed) {
    m.at(x, 0, z, ry || 0, () => { const n = Math.max(2, Math.round(w / 2.2)); for (let i = 0; i < n; i++) { const k = 0.62 + 0.38 * Math.abs(Math.sin((i + (seed || 0)) * 2.3)), X = -w / 2 + (i + 0.5) * w / n; m.box(X, 0, 0, w / n + 0.02, h * k, 0.8, BRK); for (const f of [1, -1]) m.at(X, 0, 0, f > 0 ? 0 : PI, () => { const q = w / n / 2; pick(m, -q, q, 0, h * k * 0.75, 0.43, paint || RED); pick(m, -q, q, h * 0.3, h * 0.35, 0.46, GOLD); }); } });
  }
  const broken = (m, x, z, h, r, col) => m.box(x, 0, z, r * 3, 0.3, r * 3, col).cyl(x, 0.3, z, r, r * 0.92, h, 9, col).cyl(x, 0.3, z, r * 1.04, r * 1.02, h * 0.35, 9, RED);
  // 계단 좌석: 바깥이 높은 고리들
  function tiers(m, rIn, rOut, h, n, a0, a1, sz, col) {
    const seg = Math.round((a1 - a0) / TAU * 40); for (let t = 0; t < n; t++) { const r0 = rIn + (rOut - rIn) * t / n, r1 = rIn + (rOut - rIn) * (t + 1) / n, y0 = h * t / n, y1 = h * (t + 1) / n; for (let i = 0; i < seg; i++) { const a = a0 + (a1 - a0) * i / seg, b = a0 + (a1 - a0) * (i + 1) / seg, P = (r, q, y) => [Math.cos(q) * r, y, Math.sin(q) * r * sz], c = (i % 7 === 3) ? C.trav : t % 2 ? col : 0xcdbd9c; m.quad(P(r0, a, y1), P(r0, b, y1), P(r1, b, y1), P(r1, a, y1), [0, 1, 0], c).quad(P(r0, b, y0), P(r0, a, y0), P(r0, a, y1), P(r0, b, y1), [-Math.cos(a), 0, -Math.sin(a)], 0xb6a584); } }
  }
  Object.assign(BUILD, {
    forum(m) {
      m.box(0, 0, -18, 17, 2.6, 15, C.travD); for (let i = 0; i < 5; i++) m.box(0, 0, -9.6 + i * 0.8, 9, 2.4 - i * 0.48, 1, C.trav); each([[-7, 7], [-4.2, 7], [-1.4, 4], [1.4, 7], [4.2, 2.6], [7, 5.4]], (x, h) => m.at(x, 2.6, -12.4, 0, () => broken(m, 0, 0, h, 0.62, C.trav))); m.box(-5.6, 9.9, -12.4, 5, 0.9, 1.6, C.trav); ruin(m, 0, -24, 16, 7, 0, OCHRE, 2);
      for (const s of [-1, 1]) { m.box(s * 16, 0, 0, 3, 0.4, 48, C.travD); for (let i = 0; i < 12; i++) { const z = -22 + i * 4, up = (i * 5) % 7 < 4; up ? m.at(s * 16, 0.4, z, 0, () => column(m, 0, 0, 5, 0.42, C.white)) : broken(m, s * 16, z, 1 + i % 3, 0.45, C.trav); } m.box(s * 16, 5.4, -14, 1.2, 0.7, 13, C.trav); }
      m.box(0, 0, 12, 3, 2.6, 4, C.trav).at(0, 2.6, 12, 0, () => { const b = C.bronze; m.ball(0, 1.5, -0.4, 0.5, 0.55, 1.1, b, 8).ball(0, 2.5, 0.6, 0.42, 0.75, 0.32, b, 8).ball(0, 3.5, 0.65, 0.28, 0.32, 0.28, b, 8); for (const x of [-0.3, 0.3]) for (const z of [-1.1, 0.4]) m.box(x, 0, z, 0.2, 1.3, 0.2, b); m.at(0.5, 2.8, 0.6, 0, () => m.box(0, 0, 0, 0.16, 1.2, 0.16, b).box(0, 1.1, 0, 0.1, 0.1, 3, b), { rz: -0.5 }); });   // 켄타우로스
    },
    apollo(m) {
      m.box(0, 0, -7, 13, 2, 11, C.travD); for (let i = 0; i < 4; i++) m.box(0, 0, -1.2 + i * 0.8, 7, 1.8 - i * 0.45, 1, C.trav); for (const x of [-5, 5]) m.at(x, 2, -2.6, 0, () => column(m, 0, 0, 7, 0.6, C.white)); for (const x of [-2, 2]) m.at(x, 2, -2.6, 0, () => broken(m, 0, 0, 1.6, 0.6, C.white)); ruin(m, 0, -11, 11, 5, 0, OCHRE, 1);
      for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) m.at(s * 14, 0, -12 + i * 3.6, 0, () => column(m, 0, 0, 4.6, 0.36, i % 3 ? PLAS : C.white)); m.box(s * 14, 4.6, 0, 1, 0.6, 27, PLAS); }
      m.box(-6, 0, 9, 1.8, 1.5, 1.8, C.trav).at(-6, 1.5, 9, 0, () => { const b = C.bronze; m.box(-0.25, 0, -0.3, 0.26, 1.5, 0.3, b).box(0.25, 0, 0.35, 0.26, 1.5, 0.3, b).ball(0, 2.1, 0, 0.42, 0.72, 0.32, b, 8).ball(0, 3.1, 0.05, 0.3, 0.34, 0.3, b, 8).box(0.9, 2.4, 0.2, 1.5, 0.18, 0.18, b).box(-0.6, 2.4, 0.1, 0.8, 0.18, 0.18, b); for (let i = 0; i < 8; i++) { const a = -1.2 + i * 0.34; m.box(1.1 + Math.cos(a) * 0.75, 2.4 + Math.sin(a) * 1.3, 0.2, 0.14, 0.42, 0.14, GOLD); } }, { s: 1.25 }); m.box(6, 0, 8, 3, 1.4, 1.8, C.white);
    },
    fauno(m) {
      m.box(0, 0, 0, 31, 0.15, 31, 0xd8cbb0); for (const s of [-1, 1]) { ruin(m, s * 14.5, 0, 28, 4.4, PI / 2, RED, s + 2); ruin(m, s * 9, 14, 10, 4.4, 0, OCHRE, s + 5); column(m, s * 3.4, 14.4, 5, 0.5, C.white); } ruin(m, 0, -14, 28, 4.6, 0, RED, 4); m.box(0, 5, 14.4, 8.6, 0.7, 1.4, PLAS).gable(0, 5.7, 14.4, 8.6, 1.4, 1.4, PLAS);
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) m.at(s * 9, 0, -9 + i * 4.4, 0, () => (i + s) % 3 ? column(m, 0, 0, 4, 0.34, PLAS) : broken(m, 0, 0, 1.4, 0.38, PLAS)); m.box(0, 0, 3, 8, 0.6, 6, C.white).box(0, 0.6, 3, 7, 0.05, 5, 0x59c4da).box(0, 0, 3, 1.8, 1.4, 1.8, C.white);
      m.at(0, 1.4, 3, 0, () => { const b = C.bronze; m.at(-0.2, 1.2, 0, 0, () => m.box(0, -1.2, 0, 0.22, 1.3, 0.24, b), { rz: 0.15 }).at(0.25, 1.2, 0.2, 0, () => m.box(0, -1.2, 0, 0.22, 1.3, 0.24, b), { rx: -0.6 }).ball(0, 1.7, 0, 0.34, 0.6, 0.28, b, 8).ball(0.05, 2.6, 0.05, 0.26, 0.3, 0.26, b, 8); for (const s of [-1, 1]) m.at(s * 0.3, 2.1, 0, 0, () => m.box(0, 0, 0, 0.16, 1.1, 0.16, b), { rz: -s * 0.7 }).cyl(s * 0.14, 2.84, 0.1, 0.06, 0, 0.22, 5, b); }, { s: 1.5 });
      m.box(0, 0.15, -8, 14, 0.06, 5, 0x3d5f6f); for (let i = 0; i < 24; i++) m.box(-6.4 + (i % 12) * 1.16, 0.2, -9 + Math.floor(i / 12) * 2, 0.8, 0.05, 1.4, [0xd9b46a, 0xf7f3e8, 0xa8543a][i % 3]);
    },
    cane(m) {
      m.box(0, 0, -5, 22, 4.6, 15, PLAS).box(0, 0, -5, 22.1, 1.6, 15.1, RED).box(0, 4.6, -5, 22.6, 0.4, 15.6, C.trav).hip(0, 5, -5, 23.4, 2, 16.4, C.roof); m.arch(0, 0, 2.6, 3.4, 4.2, C.dark); for (const s of [-1, 1]) { column(m, s * 2.6, 3.2, 4.4, 0.36, C.white); pick(m, s * 7 - 1.4, s * 7 + 1.4, 2, 3.8, 2.6, GOLD); pick(m, s * 7 - 1.2, s * 7 + 1.2, 2.2, 3.6, 2.64, 0x3d7fc4); }
      m.at(0, 0.35, 8.6, 0, () => {                                  // 크게 세워 보여 주는 강아지 모자이크
        m.box(0, 0, -0.2, 10.4, 5.8, 0.3, 0x8a6a48).box(0, 0.2, -0.1, 9.9, 5.4, 0.3, 0xf4efe2); const d = (x, y, w, h, c) => pick(m, x, x + w, y, y + h, 0.08, c == null ? 0x2b2b33 : c), K = 0x2b2b33;
        for (let i = 0; i < 22; i++) { d(-4.9 + i * 0.45, 0.25, 0.3, 0.2); d(-4.9 + i * 0.45, 5.3, 0.3, 0.2); } m.at(0, 0, 0.12, 0, () => m.ball(-0.3, 2.9, 0, 1.9, 0.85, 0.05, K, 14).ball(2.1, 3.9, 0, 0.8, 0.7, 0.06, K, 12).ball(2.9, 3.7, 0, 0.55, 0.32, 0.06, K, 8).ball(-2.5, 3.7, 0, 0.22, 0.9, 0.05, K, 8)); d(1.2, 3, 0.8, 1); for (const [x, t] of [[-1.9, 0.9], [-1.1, 1], [0.8, 0.9], [1.5, 1.1]]) d(x, t, 0.42, 1.7); d(1.55, 4.3, 0.3, 0.8); d(2.15, 4.3, 0.3, 0.7);
        m.ball(2.3, 4.05, 0.2, 0.15, 0.15, 0.05, 0xffffff, 8).ball(3.3, 3.85, 0.2, 0.12, 0.1, 0.05, 0xd9483b, 6); d(1.1, 3.1, 1, 0.28, 0xd9483b); m.ball(1.6, 2.95, 0.2, 0.16, 0.16, 0.05, GOLD, 8);
      }, { rx: -0.12 });
    },
    terme(m) {
      const vault = (x, z, w, d, h) => { m.box(x, 0, z, w, h, d, PLAS).box(x, 0, z, w + 0.1, 1.4, d + 0.1, RED).at(x, h, z, PI / 2, () => m.at(0, 0, 0, 0, () => m.cyl(0, -d / 2, 0, w / 2, w / 2, d, 20, 0xd9c7a2, { top: PLAS }), { rz: PI / 2 })); };
      vault(-9, -5, 11, 19, 4.4); m.at(-9, 0, 4.56, 0, () => { m.arch(0, 0, 0.06, 3, 4, C.shade); m.ball(0, 6.6, 0, 0.9, 0.9, 0.12, 0x6d8798, 12); }); vault(5, -11, 8, 8, 4); m.box(11, 0, -11, 4, 5, 8, PLAS);
      m.box(6, 0, 4, 13, 0.8, 10, C.white).box(6, 0.8, 4, 11.4, 0.06, 8.4, 0x59c4da); for (const [x, z] of [[-0.6, -1], [12.6, -1], [-0.6, 9], [12.6, 9]]) m.at(x, 0, z, 0, () => column(m, 0, 0, 5, 0.42, C.white)); m.box(6, 5, -1, 14, 0.6, 1, PLAS).box(6, 5, 9, 14, 0.6, 1, PLAS);
      each([[4, 1.8, 3], [8, 2.4, 5], [6, 3.6, 2], [9, 4.2, 3], [3.4, 4.6, 5]], (x, y, z) => m.ball(x, y, z, 0.8 + y * 0.12, 0.5, 0.7, 0xffffff, 8)); m.at(7, 0.85, 3, 0, () => m.ball(0, 0, 0, 0.7, 0.35, 0.95, 0xffd23f, 10).ball(0, 0.5, 0.6, 0.36, 0.36, 0.36, 0xffd23f, 8).ball(0, 0.45, 0.98, 0.18, 0.08, 0.16, 0xff8a2b, 6));   // 목욕 오리
    },
    forno(m) {
      ruin(m, 0, -12.6, 28, 5.4, 0, OCHRE, 3); m.box(0, 0, -8.4, 12, 5, 8, BRK).box(0, 5, -8.4, 12.6, 0.4, 8.6, C.trav).cyl(0, 5.4, -8.4, 2, 1.2, 3, 8, BRK).arch(0, 1.2, -4.34, 3.6, 3, 0x3a1f14).arch(0, 1.2, -4.28, 2.6, 2, 0xff8a2b); for (const s of [-1, 1]) m.box(s * 10.4, 0, -8, 7, 4, 8, PLAS).box(s * 10.4, 0, -8, 7.1, 1.4, 8.1, RED).box(s * 10.4, 4, -8, 7.4, 0.3, 8.4, C.roof);
      for (const x of [-9, -3, 3]) m.cyl(x, 0, 4, 1.9, 1.9, 0.7, 14, LAVA).cyl(x, 0.7, 4, 1.4, 0.6, 1.4, 12, 0x9a9088).cyl(x, 2.1, 4, 0.6, 1.5, 1.6, 12, 0x9a9088, { top: 0xf3e2b4 }).box(x, 2.1, 4, 4.4, 0.3, 0.3, 0x8a5a38);   // 모래시계 모양 맷돌
      m.box(10.5, 0, 5, 5.4, 1.4, 4, 0x9a6a38); for (const [x, y, z, s] of [[9.2, 1.4, 4.2, 1], [11.8, 1.4, 4.4, 1], [10.4, 1.4, 6, 1], [10.6, 2, 4.8, 1.25]]) m.at(x, y, z, x, () => { m.ball(0, 0.22, 0, 1, 0.42, 1, 0xc98a44, 14); for (let i = 0; i < 4; i++) m.at(0, 0.44, 0, i * PI / 4, () => m.box(0, 0, 0, 1.8, 0.16, 0.1, 0x8f5a28)); }, { s: s });
    },
    teatro(m) {
      m.at(0, 0, 2, 0, () => { tiers(m, 6.5, 17.5, 9.5, 9, PI * 0.98, TAU * 1.01, 1, 0xe2d3b4); m.cyl(0, 0, 0, 18.2, 18, 10, 30, BRK, { a0: PI, a1: TAU, open: true }).cyl(0, 10, 0, 18.4, 18.4, 0.01, 1, BRK, { a0: 0, a1: 0.001, open: true }).cyl(0, 0, 0, 6.4, 6.4, 0.2, 24, 0xd9c08c, {}); for (let i = 0; i < 9; i++) { const a = PI + (i + 0.5) / 9 * PI; m.at(Math.cos(a) * 18.2, 0, Math.sin(a) * 18.2, PI / 2 - a, () => m.arch(0, 0, 0.06, 3, 4.6, C.shade).arch(0, 5.6, 0.06, 2, 3, C.shade)); } });
      m.box(0, 0, 12.6, 25, 1.3, 4.6, C.trav).box(0, 1.3, 14.2, 25, 4.4, 1.2, RED); for (let i = 0; i < 7; i++) m.at(-11 + i * 3.67, 1.3, 13, 0, () => column(m, 0, 0, 4.6, 0.32, C.white)); m.box(0, 5.8, 13.4, 25.6, 0.6, 2, C.trav).at(0, 0, 14.82, 0, () => { for (const x of [-7.4, 0, 7.4]) m.arch(x, 1.3, 0.06, 2.2, 3.6, C.dark); });
      for (const s of [-1, 1]) m.at(s * 3, 8.2, 14.9, 0, () => { const c = s < 0 ? 0xfff1c4 : 0xdfe8f7; m.ball(0, 0, 0, 1.7, 2, 0.4, c, 14).ball(-0.6, 0.5, 0.36, 0.3, 0.4, 0.12, C.dark, 8).ball(0.6, 0.5, 0.36, 0.3, 0.4, 0.12, C.dark, 8); for (let i = 0; i < 7; i++) { const q = (i - 3) / 3; m.ball(q * 0.85, -0.8 - s * 0.28 * (1 - q * q) * -1 * 1.2, 0.38, 0.17, 0.17, 0.1, 0xc0392b, 6); } });   // 웃는 가면과 우는 가면
    },
    vettii(m) {
      m.box(0, 0, -14, 30, 5.4, 7, PLAS).box(0, 0, -14, 30.1, 1.6, 7.1, RED).box(0, 5.4, -14, 30.6, 0.3, 7.6, C.trav).hip(0, 5.7, -14, 31, 2, 8, C.roof); for (const s of [-1, 1]) { m.box(s * 13.6, 0, 2, 3, 4.6, 25, PLAS).box(s * 13.6, 0, 2, 3.1, 1.5, 25.1, RED).quad([s * 10.4, 4.2, -10.5], [s * 10.4, 4.2, 14.6], [s * 15.4, 5.8, 14.6], [s * 15.4, 5.8, -10.5], [-s * 0.3, 1, 0], C.roof); for (let i = 0; i < 6; i++) column(m, s * 10.4, -8 + i * 4.4, 4.2, 0.32, C.white); m.at(s * 13.6, 0, 14.56, 0, () => { pick(m, -1.2, 1.2, 2, 4, 0.05, GOLD); pick(m, -1, 1, 2.2, 3.8, 0.08, s < 0 ? 0x3d7fc4 : 0x2f8f5b); }); }
      for (let i = 0; i < 4; i++) m.at(-9 + i * 6, 0, -10.46, 0, () => { pick(m, -2, 2, 1.9, 4.8, 0.04, GOLD); pick(m, -1.7, 1.7, 2.1, 4.6, 0.08, [0x3d7fc4, RED, 0x2f8f5b, 0xe9a12e][i]); m.ball(0, 3.6, 0.12, 0.35, 0.4, 0.06, 0xffd9b8, 8).ball(0, 2.8, 0.12, 0.6, 0.55, 0.06, 0xf7f3e8, 8); });
      fountain(m, 0, 0, 2.8, 3); for (const [x, z] of [[-6, -5], [6, -5], [-6, 6], [6, 6], [-6, 0], [6, 0]]) { m.box(x, 0, z, 3.4, 0.8, 2.6, 0x4f9a55); for (let i = 0; i < 4; i++) m.ball(x - 1.1 + i * 0.75, 1, z + (i % 2 ? 0.6 : -0.5), 0.26, 0.26, 0.26, [0xee5f93, 0xf2c53d, 0xffffff, 0xd9483b][i], 5); }
    },
    anfiteatro(m) {
      tiers(m, 11.5, 26.5, 8, 9, 0, TAU, 0.82, 0xe0d0ae); m.cyl(0, 0, 0, 11.8, 11.8, 0.2, 28, 0xe8d2a0, { sz: 0.82 }); const N = 30; for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * TAU, x = Math.cos(a) * 27, z = Math.sin(a) * 27 * 0.82, ry = Math.atan2(Math.cos(a) * 0.82, Math.sin(a)), w = 2 * Math.hypot(Math.sin(PI / N) * Math.sin(a) * 27, Math.sin(PI / N) * Math.cos(a) * 22.1) + 0.15; m.at(x, 0, z, ry, () => m.box(0, 0, -0.5, w, 8.4, 1, BRK).box(0, 8.4, -0.5, w, 0.4, 1.4, C.trav).arch(0, 0, 0.04, w * 0.62, 5.4, C.shade).box(0, 8.8, -0.5, w * 0.5, 0.8, 0.8, PLAS)); }
      for (const s of [-1, 1]) m.at(s * 7, 0, 22.3, 0, () => { m.slab([[-s * 7, 0], [s * 0.5, 8], [s * 2.5, 8], [s * 2.5, 0]], 0, 2.4, 0xc9ab80); for (let i = 0; i < 8; i++) m.box(-s * (6.2 - i * 0.93), i, 0, 0.95, 0.5, 2.6, C.trav); });   // 바깥 계단
      for (const [x, c] of [[-3, 0x3d7fc4], [3, 0xd9483b]]) m.at(x, 0.2, 0, x > 0 ? -PI / 2 : PI / 2, () => m.cyl(0, 0, 0, 0.5, 0.35, 1.4, 8, c).ball(0, 1.9, 0, 0.45, 0.5, 0.45, GOLD, 8).box(0, 2.3, 0, 0.12, 0.5, 0.8, c).ball(0.55, 1, 0.4, 0.45, 0.45, 0.12, C.travD, 8));
    },
    palestra(m) {
      m.box(0, 0, 1, 22, 0.7, 14, C.white).box(0, 0.7, 1, 20, 0.06, 12, 0x3fb4d0); for (let i = 1; i < 4; i++) m.box(0, 0.78, -5 + i * 3, 19, 0.04, 0.25, C.white); for (const [x, z, c] of [[-5, -2.4, 0xff8fb8], [3, 0.6, 0x2f6fe0], [-1, 4, 0xffd23f]]) m.ball(x, 1.1, z, 0.45, 0.42, 0.45, 0xffd9b8, 8).cyl(x, 1, z, 1, 1, 0.3, 12, c).cyl(x, 1.02, z, 0.6, 0.6, 0.32, 12, 0x3fb4d0).ball(x, 1.6, z, 0.42, 0.45, 0.42, 0xffd9b8, 8);
      for (let i = 0; i < 13; i++) m.at(-24 + i * 4, 0, -21, 0, () => column(m, 0, 0, 4.4, 0.36, PLAS)); m.box(0, 0, -23.6, 52, 5, 1, BRK).quad([-26, 4.4, -20.4], [26, 4.4, -20.4], [26, 5.6, -24.2], [-26, 5.6, -24.2], [0, 1, 0.3], C.roof);
      for (const s of [-1, 1]) { for (let i = 0; i < 11; i++) m.at(s * 23, 0, -20 + i * 4, 0, () => column(m, 0, 0, 4.4, 0.36, PLAS)); m.box(s * 25.6, 0, 0, 1, 5, 44, BRK).quad([s * 22.4, 4.4, -22], [s * 22.4, 4.4, 22], [s * 26.2, 5.6, 22], [s * 26.2, 5.6, -22], [-s * 0.3, 1, 0], C.roof); for (const z of [-12, -2, 8, 17]) m.cyl(s * 16, 0, z, 0.35, 0.3, 2.4, 6, 0x8a6142).ball(s * 16, 3.8, z, 2, 1.7, 2, 0x5da04f, 9); }
      for (const [x, z] of [[-8, 15], [8, 15]]) m.cyl(x, 0, z, 0.3, 0.3, 0.8, 6, LAVA).ball(x, 1, z, 0.5, 0.5, 0.5, 0xe8622c, 8);
    },
    misteri(m) {
      m.box(0, 0, -4, 30, 1.4, 16, C.travD).box(0, 1.4, -4, 26, 4.6, 12, RED).box(0, 6, -4, 27, 0.4, 13, C.trav).hip(0, 6.4, -4, 28.6, 2.6, 14.6, C.roof); m.cyl(0, 0, 4, 8, 8, 1.4, 18, C.travD, { a0: 0, a1: PI }); for (let i = 0; i < 7; i++) { const a = (i + 0.5) / 7 * PI; m.at(Math.cos(a) * 7, 1.4, 4 + Math.sin(a) * 5.4, 0, () => column(m, 0, 0, 4.2, 0.32, C.white)); } m.cyl(0, 5.6, 4, 8, 2, 2, 18, C.roof, { a0: 0, a1: PI, sz: 0.85 });
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) m.at(s * (8.4 + i * 3.2) - 0, 1.4, 2.06, 0, () => { pick(m, -1.5, 1.5, 0.3, 4.3, 0.03, GOLD); pick(m, -1.3, 1.3, 0.5, 4.1, 0.06, 0xa83226); const c = [0xf7f3e8, 0xb98ad0, 0xe9a12e, 0x8fc6a0][i + (s > 0 ? 2 : 0)]; m.ball(0, 3.3, 0.1, 0.32, 0.36, 0.05, 0xffd9b8, 8).ball(0, 2, 0.1, 0.55, 1, 0.05, c, 10).ball(s * 0.6, 2.6, 0.1, 0.14, 0.5, 0.05, 0xffd9b8, 6); });
      for (const x of [-12, 12]) m.cyl(x, 0, 9, 0.5, 0.9, 1.6, 10, C.brick).cyl(x, 1.6, 9, 0.9, 0.5, 0.5, 10, C.brick).ball(x, 2.8, 9, 1, 0.9, 1, C.green, 8);
    },
    vesuvio(m) {
      m.box(0, 0, 0, 20, 1.6, 13, 0xc9a878).box(0, 1.6, 0, 19.4, 0.1, 12.4, 0xb58a5c); for (const z of [-6.3, 6.3]) for (let i = 0; i < 9; i++) m.box(-9.6 + i * 2.4, 1.6, z, 0.25, 1.2, 0.25, 0x8a5a38); for (const z of [-6.3, 6.3]) m.box(0, 2.6, z, 19.6, 0.25, 0.3, 0x8a5a38);
      for (const x of [-5, 5]) m.at(x, 1.6, 4.4, 0, () => m.cyl(0, 0, 0, 0.5, 0.2, 1.5, 8, 0x5a6470).at(0, 1.9, 0, 0, () => m.cyl(0, -0.9, 0, 0.32, 0.45, 1.8, 10, 0x3d7fc4), { rx: 1.2 }));
      m.at(0, 1.6, -2, 0, () => { m.box(0, 0, 0, 6, 1, 4, 0x8a5a38).cyl(0, 1, 0, 2.4, 0.6, 2.4, 14, 0x7a8f5a, { top: 0xe8502c }).cyl(0, 2.5, 0, 1.2, 0.7, 0.95, 14, 0x8a6a58, { top: 0xff7a2e }); for (const [a, l] of [[0.4, 1.4], [1.6, 1], [2.7, 1.3]]) m.at(0, 3.2, 0, a, () => m.at(0, 0, 0.7, 0, () => m.box(0, -l, 0, 0.35, l, 0.14, 0xff7a2e), { rx: -0.62 })); m.ball(0, 4.1, 0, 0.6, 0.5, 0.6, 0xd9d4cf, 8).ball(0.5, 4.8, 0, 0.8, 0.6, 0.7, 0xe8e4df, 8); });
    }
  });
  DRESS.pompei = {
    // 지붕이 사라진 집: 담과 기둥만 남고, 가끔 한 채는 고쳐 지은 집
    house(m, b, R) {
      const w = b.hw * 2 - 0.8, d = b.hd * 2 - 0.8, h = b.h, paint = [RED, OCHRE, PLAS, 0xa8543a][b.tone % 4], s = b.seed * 50;
      m.at(b.x, 0, b.z, b.ry, () => {
        if (R() < 0.22) { m.box(0, 0, 0, w, h + 1.2, d, PLAS).box(0, 0, 0, w + 0.1, 1.3, d + 0.1, RED).box(0, h + 1.2, 0, w + 0.6, 0.3, d + 0.6, C.trav).hip(0, h + 1.5, 0, w + 1.2, 1.5, d + 1.2, C.roof); for (let f = 0; f < 4; f++) m.at(0, 0, 0, f * PI / 2, () => { const z = (f % 2 ? w : d) / 2 + 0.06; m.arch(-1.8, 0, z, 1.5, 2.6, C.shade).arch(1.8, 0, z, 1.5, 2.6, C.shade); }); return; }
        m.box(0, 0, 0, w, 0.12, d, 0xcdbb98); for (const k of [-1, 1]) { ruin(m, k * w / 2, 0, d, h, PI / 2, paint, s + k); ruin(m, k * (w / 4 + 0.6), d / 2, w / 2 - 1.6, h, 0, paint, s + 3 * k); } ruin(m, 0, -d / 2, w, h * 1.15, 0, paint, s + 7); ruin(m, 0, 0, w * 0.5, h * 0.8, 0, OCHRE, s + 9);
        for (const k of [-1, 1]) broken(m, k * w * 0.26, d * 0.26, 0.8 + R() * 1.8, 0.3, C.trav); if (R() < 0.5) m.cyl(w * 0.1, 0, -d * 0.28, 0.3, 0.55, 0.8, 8, C.brick).cyl(w * 0.1, 0.8, -d * 0.28, 0.55, 0.25, 0.6, 8, C.brick); else m.ball(0, 0.4, -d * 0.28, 0.9, 0.7, 0.8, 0x6fae5a, 7);
      });
    },
    wall: [0xa89a86, 0xbfb19a, 0x9a8c78],
    // 북쪽에 우뚝 선 베수비오 화산 (늘 또렷하게 보이도록 조명 없이 칠한다)
    glow(m, B) {
      const x = B.cx + 25, z = B.cz - 362, rows = [[152, 0], [112, 24], [76, 52], [44, 82], [25, 98]], col = [0x8da08c, 0x84938f, 0x7c8590, 0x757a8c];
      for (let i = 0; i < 4; i++) for (let k = 0; k < 24; k++) { const a = k / 24 * TAU, l = 0.86 + 0.2 * Math.max(0, Math.cos(a - 0.8)), c = col[i], q = [16, 8, 0].reduce((s, b) => s | Math.min(255, (c >> b & 255) * l) << b, 0); m.cyl(x, rows[i][1] - 4, z, rows[i][0], rows[i + 1][0], rows[i + 1][1] - rows[i][1], 1, q, { a0: a, a1: a + TAU / 24, open: true }); }
      each([[0, 104, 16, 0xd0ccd0], [10, 117, 21, 0xd9d6d8], [27, 131, 25, 0xe2e0e0], [50, 143, 27, 0xe8e6e4], [78, 152, 24, 0xeceae6]], (dx, y, r, c) => m.ball(x + dx, y, z, r, r * 0.62, r * 0.8, c, 12));
    }
  };

  /* ================= 오키나와 ================= */
  const SEA = 0x2fa8d0, RT = 0xd0553a, CORAL = 0xd8d2c0;
  function shisa(m, x, y, z, s, open, col) {
    m.at(x, y, z, 0, () => {
      m.ball(0, 1, -0.3, 0.85, 1, 1, col, 10).ball(0, 2.5, 0.35, 0.95, 0.85, 0.85, col, 12); for (const k of [-1, 1]) m.box(k * 0.5, 0, 0.7, 0.42, 1.5, 0.45, col).ball(k * 0.5, 0.15, 0.95, 0.34, 0.2, 0.4, col, 7).ball(k * 0.4, 2.75, 1.05, 0.26, 0.28, 0.16, 0xffffff, 8).ball(k * 0.38, 2.74, 1.2, 0.12, 0.14, 0.06, 0x2a2133, 6).ball(k * 0.75, 3.15, 0.2, 0.22, 0.3, 0.16, 0xffd23f, 6).ball(k * 0.42, 3.05, 1.06, 0.3, 0.1, 0.12, 0x6fae5a, 6);
      for (let i = 0; i < 9; i++) { const a = -0.5 + i * 0.52; m.ball(Math.cos(a) * 1.02, 2.5 + Math.sin(a) * 0.95, -0.05, 0.34, 0.34, 0.3, i % 2 ? 0xffd23f : 0x3d9fc4, 7); } m.ball(0, 2.45, 1.2, 0.24, 0.17, 0.18, 0x5a2c20, 7);
      if (open) { m.ball(0, 2.02, 1.02, 0.5, 0.34, 0.2, 0x8a1f24, 10); for (const k of [-0.26, 0.26]) m.box(k, 2.12, 1.14, 0.13, 0.2, 0.1, 0xffffff); } else m.ball(0, 2.05, 1.08, 0.46, 0.1, 0.14, 0x5a2c20, 8); m.ball(0, 1.9, -1.3, 0.4, 0.75, 0.3, 0xffd23f, 8);
    }, { s: s });
  }
  // 빨간 기와 지붕 (하얀 줄)
  function tileRoof(m, x, y, z, w, d, h) { m.hip(x, y, z, w, h, d, RT); for (const s of [-1, 1]) for (let i = 1; i < Math.floor(w / 1.4); i++) { const X = x - w / 2 + i * 1.4, k = Math.min(w, d) / 2, t = Math.min(1, Math.min(X - x + w / 2, x + w / 2 - X) / k); m.quad([X - 0.12, y + 0.06, z + s * d / 2], [X + 0.12, y + 0.06, z + s * d / 2], [X + 0.12, y + 0.06 + h * t, z + s * (d / 2 - k * t)], [X - 0.12, y + 0.06 + h * t, z + s * (d / 2 - k * t)], [0, 1, s * 0.4], 0xf4efe2); } m.box(x, y + h - 0.1, z, Math.max(0.4, w - Math.min(w, d)), 0.3, 0.5, 0xf4efe2); }
  Object.assign(BUILD, {
    churaumi(m) {
      m.box(0, 0, -5, 30, 7, 8, 0xe6e2d6).box(0, 7, -5, 31, 0.6, 9, C.white); for (let i = 0; i < 6; i++) { m.box(-14.4 + i * 5.76, 0, 0.4, 1, 9.4, 1, CORAL).box(-14.4 + i * 5.76, 8.4, -4, 1, 1, 9, CORAL); } m.box(0, 9.2, 0.4, 31, 0.8, 1.2, CORAL);
      pick(m, -9.4, 9.4, 0.5, 7, -0.9, 0x123f66); pick(m, -9, 9, 0.8, 6.7, -0.86, SEA); for (let i = 0; i < 5; i++) pick(m, -8 + i * 3.6, -7.2 + i * 3.6, 0.8, 6.7, -0.84, 0x54c4e2);
      m.at(0, 4, -0.4, 0, () => {                                    // 고래상어
        const B = 0x4f6f8f; m.ball(0, 0, 0, 4, 1.15, 0.7, B, 18).ball(0.5, -0.5, 0.12, 3.2, 0.62, 0.66, 0xf4f7f8, 14).slab([[-3.4, 0], [-5.6, 1.9], [-4.8, 0.1], [-5.4, -1.3]], 0, 0.3, B).slab([[-0.6, 0.8], [-1.4, 2.1], [-1.9, 0.7]], 0, 0.3, B).slab([[1.4, -0.4], [-0.2, -1.8], [0.2, -0.3]], 0.7, 0.2, B).ball(3.3, 0.3, 0.45, 0.16, 0.18, 0.12, 0x1c2430, 7).ball(3.5, -0.28, 0.4, 0.4, 0.07, 0.2, 0x2b3c4c, 6); for (let i = 0; i < 18; i++) m.ball(-2.6 + (i % 6) * 0.95, 0.3 + Math.floor(i / 6) * 0.28, 0.66 - Math.floor(i / 6) * 0.1, 0.11, 0.1, 0.07, 0xffffff, 5);
      }); for (const [x, y, c] of [[-6.6, 2, 0xffa52e], [6.4, 5.8, 0xffd23f], [6.8, 2, 0xff6f9f], [-6.8, 5.8, 0xffa52e], [2.6, 1.6, 0xffd23f]]) m.ball(x, y, -0.6, 0.5, 0.3, 0.16, c, 8).tri([x - 0.4, y, -0.5], [x - 0.85, y - 0.3, -0.5], [x - 0.85, y + 0.3, -0.5], [0, 0, 1], c);
      m.box(-11, 0, 8.6, 5, 0.8, 3.4, C.white).box(-11, 0.8, 8.6, 4.4, 0.06, 2.8, SEA).at(-11, 2.6, 8.6, 0, () => m.ball(0, 0, 0, 1.5, 0.5, 0.45, 0x7f9fc0, 12).ball(1.4, -0.35, 0, 0.5, 0.14, 0.16, 0x7f9fc0, 7).ball(0, -0.2, 0.05, 1.2, 0.34, 0.42, 0xf4f7f8, 10).slab([[-0.2, 0.4], [-0.7, 1], [-0.8, 0.3]], 0, 0.16, 0x7f9fc0).slab([[-1.2, -0.1], [-2, 0.35], [-1.9, -0.5]], 0, 0.2, 0x7f9fc0).ball(0.9, 0.08, 0.4, 0.09, 0.1, 0.06, 0x1c2430, 6), { rz: 0.5 });
    },
    kouri(m) {
      m.cyl(-6, 0, -2, 3.4, 2.6, 9, 14, C.white).cyl(-6, 9, -2, 4.6, 4.6, 0.6, 16, C.white).cyl(-6, 9.6, -2, 3.8, 3.8, 2.2, 16, 0x8fd6ee).cyl(-6, 11.8, -2, 4.8, 4.4, 0.6, 16, C.white).ball(-6, 12.4, -2, 3.4, 1.6, 3.4, 0x58b8dc, 14, 1, 0); for (let i = 0; i < 4; i++) m.at(-6, 0, -2, i * PI / 2 + 0.3, () => m.arch(0, 0.4 + (i % 2) * 3.6, 3.1, 1.2, 2.2, 0x6fbfd8));
      m.at(6, 0, 1, 0, () => { m.cyl(0, 0, 0, 3.8, 3.2, 0.6, 14, 0xf3e2b4); const P = []; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; P.push([Math.pow(Math.sin(a), 3) * 2.9, 4.1 + (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 0.185]); } m.slab(P.reverse(), 0, 1.5, 0xb59a7c).slab(P.map(([x, y]) => [x * 0.8, 4.2 + (y - 4.2) * 0.8]), 0.1, 1.5, 0xff8fb0); for (const s of [-1, 1]) m.ball(s * 2.6, 0.8, 0.8, 0.9, 0.7, 0.8, 0x9a8468, 7); });
    },
    kuina(m) {
      const B = 0x6b5a42; m.cyl(0, 0, 0, 5, 4.6, 0.8, 16, 0x6fae5a); for (const s of [-1, 1]) m.cyl(s * 1.3, 0.8, 0.2, 0.34, 0.34, 3, 8, 0xe8462c).box(s * 1.3, 0.8, 1, 0.5, 0.3, 2.2, 0xe8462c).box(s * 1.3 - 0.5, 0.8, 1.5, 0.3, 0.25, 1.4, 0xe8462c).box(s * 1.3 + 0.5, 0.8, 1.5, 0.3, 0.25, 1.4, 0xe8462c);
      m.ball(0, 6, -0.3, 3, 2.9, 3.7, B, 18).ball(0, 5.8, 0.6, 2.7, 2.6, 3.1, 0x2f2c33, 16); for (let i = 0; i < 5; i++) m.ball(0, 4.3 + i * 0.72, 1 + Math.sin((i + 1) / 6 * PI) * 0.2, 2.45 - Math.abs(i - 2) * 0.3, 0.17, 2.85 - Math.abs(i - 1.6) * 0.28, 0xffffff, 16); for (const s of [-1, 1]) m.ball(s * 2.8, 6.2, -0.6, 0.6, 1.8, 2.5, 0x7a6648, 10);
      m.ball(0, 9.6, 1.2, 2, 1.9, 2, B, 16).ball(0, 9.3, 1.7, 1.75, 1.5, 1.75, 0x2f2c33, 14).at(0, 9.3, 3.2, 0, () => m.cyl(0, 0, 0, 0.75, 0.05, 2.4, 10, 0xe8462c), { rx: PI / 2 }); for (const s of [-1, 1]) m.ball(s * 1.15, 10, 2.6, 0.5, 0.55, 0.4, 0xe8462c, 10).ball(s * 1.2, 10.05, 2.9, 0.28, 0.32, 0.2, 0x1c1a20, 8).ball(s * 1.3, 10.2, 3.06, 0.1, 0.1, 0.06, 0xffffff, 5).ball(s * 1.7, 9.5, 2, 0.16, 0.2, 0.9, 0xffffff, 6); m.ball(0, 6.6, -3.8, 1, 0.8, 1, B, 8);
    },
    pine(m) {
      m.cyl(0, 0, -3, 5, 4.6, 0.8, 16, C.white).ball(0, 5.2, -3, 3.8, 4.8, 3.8, 0xf2ac2e, 20); for (let i = 0; i < 9; i++) { const u = -0.95 + i * 0.235, r = Math.cos(u) * 3.8, n = 12; for (let k = 0; k < n; k++) { const a = (k + (i % 2) / 2) / n * TAU; m.ball(Math.cos(a) * r, 5.2 + Math.sin(u) * 4.8, -3 + Math.sin(a) * r, 0.5, 0.42, 0.5, k % 2 ? 0xd98a1e : 0xc97a18, 5); } }
      for (let t = 0; t < 3; t++) for (let i = 0; i < 8 - t * 2; i++) m.at(0, 9.4 + t * 0.7, -3, i * TAU / (8 - t * 2) + t, () => m.slab([[-0.55, 0], [0.55, 0], [0, 3.4]], 0, 0.14, t % 2 ? 0x4f9a45 : 0x3f8a4a), { rx: 0.95 - t * 0.35 });
      for (const s of [-1, 1]) m.ball(s * 1.3, 5.9, 0.75, 0.5, 0.62, 0.2, 0x2a2133, 10).ball(s * 1.18, 6.15, 0.95, 0.16, 0.2, 0.08, 0xffffff, 6).ball(s * 2.1, 4.9, 0.35, 0.5, 0.3, 0.2, 0xff8f7a, 8); m.ball(0, 4.75, 1, 0.7, 0.4, 0.18, 0x8a2a20, 10).ball(0, 4.95, 1.02, 0.75, 0.25, 0.2, 0xf2ac2e, 10);
      for (const s of [-1, 1]) { m.box(s * 10, 0, -2, 7, 0.4, 20, 0x9a6a44); for (let i = 0; i < 12; i++) m.at(s * 10 + (i % 2 ? 1.8 : -1.8), 0.4, -10 + Math.floor(i / 2) * 3.2, i, () => { m.ball(0, 1, 0, 0.5, 0.65, 0.5, 0xf2ac2e, 7); for (let k = 0; k < 6; k++) m.at(0, 0, 0, k * TAU / 6, () => m.slab([[-0.15, 0], [0.15, 0], [0, 1.6]], 0, 0.06, 0x4f9a45), { rx: 0.9 }); for (let k = 0; k < 4; k++) m.at(0, 1.5, 0, k * TAU / 4, () => m.slab([[-0.12, 0], [0.12, 0], [0, 0.6]], 0, 0.05, 0x3f8a4a), { rx: 0.4 }); }); }
    },
    manzamo(m) {
      const K = 0xb8aa90, D = 0x9a8c74; m.ball(2, 4, -1, 6.6, 5, 5.4, K, 12, 0.75).ball(-3.6, 6, -1, 3.6, 3.6, 3.6, K, 12, 0.8).ball(2, 8.4, -1, 6, 0.9, 4.8, 0x6fae5a, 12).ball(-3.4, 9.2, -1, 3, 0.7, 2.8, 0x7fbb62, 10); each([[-6, 6.8, 1.6], [-7.2, 5.4, 1.4], [-7.8, 3.6, 1.25], [-7.9, 1.8, 1.15], [-7.4, 0.4, 1.2]], (x, y, r) => m.ball(x, y, -1, r, 1.4, r, K, 9));
      m.ball(-1.4, 6, 2.2, 2, 2.6, 0.7, D, 12).ball(-4.6, 7, 2.1, 0.42, 0.5, 0.25, 0x2a2133, 8).ball(-4.5, 7.2, 2.3, 0.14, 0.15, 0.08, 0xffffff, 5); m.slab([[-5.6, 5], [-6.8, 3.4], [-5.2, 4.2]], 1.8, 0.5, 0xfff8ea); for (const [x, z] of [[0, 3.4], [5, 3], [8, 0]]) m.ball(x, 0.8, z, 1.4, 1, 1.1, D, 7); for (let i = 0; i < 5; i++) m.ball(5 + (i % 3), 2 + i * 1.2, 4 - i * 0.15, 1.2, 0.2, 0.4, D, 7);
      each([[-8.6, 0.3], [-7.4, 2], [-9, -2]], (x, z) => m.ball(x, 0.2, z, 0.8, 0.3, 0.6, 0xffffff, 7));
    },
    shisa(m) {
      for (const s of [-1, 1]) { m.box(s * 7.5, 0, 5, 5, 1.6, 5, 0xe6dcc4).box(s * 7.5, 1.6, 5, 5.4, 0.3, 5.4, C.white); shisa(m, s * 7.5, 1.9, 5, 1.65, s < 0, s < 0 ? 0xe07a3c : 0x3f9fb8); }
      m.box(0, 0, -6, 23, 3.8, 7, 0xd9b98a).box(0, 0, -2.4, 23, 0.6, 1.4, 0x9a6a38); for (let i = 0; i < 6; i++) { m.box(-10 + i * 4, 0.6, -2.2, 0.35, 3.4, 0.35, 0x7a4a2c); if (i < 5) pick(m, -9.4 + i * 4, -6.8 + i * 4, 0.6, 3.2, -2.46, i % 2 ? 0xf4efe2 : 0x8a5a38); } tileRoof(m, 0, 3.9, -5.4, 26, 10.4, 3.2); shisa(m, 0, 6.6, -2.6, 0.5, true, 0xe07a3c); for (let i = 0; i < 3; i++) m.ball(-2 + i * 2, 0.5, 2, 0.9, 0.7, 0.8, 0x5da04f, 7).ball(-2 + i * 2, 1.1, 2.4, 0.4, 0.36, 0.3, 0xee3f5f, 7);
    },
    gusuku(m) {
      const wave = (x0, x1, z0, h, amp, ph) => { const n = Math.round((x1 - x0) / 1.5), P = (i) => [x0 + (x1 - x0) * i / n, z0 + Math.sin(i / n * PI * 2 + ph) * amp]; for (let i = 0; i < n; i++) { const a = P(i), b = P(i + 1), ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.2, H = h * (0.9 + 0.1 * Math.sin(i)); m.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, ry, () => { m.box(0, 0, 0, L, H, 2.6, CORAL).box(0, H, 0, L, 0.3, 3, 0xe8e3d2); for (let k = 0; k < 4; k++) for (const f of [1, -1]) m.at(0, 0, 0, f > 0 ? 0 : PI, () => pick(m, -L / 2 + 0.1 + (k % 2) * 0.5, L / 2 - 0.15 - ((k + 1) % 2) * 0.4, 0.2 + k * H / 4, H / 4 * (k + 1) - 0.1, 1.33, k % 2 ? 0xc8bfa8 : 0xd0c8b2)); }); } };
      wave(-15, -3.4, 4, 5.6, 1.4, 0); wave(3.4, 15, 4, 5.6, 1.4, PI); wave(-15, 15, -5, 7.6, 2, 1); m.box(0, 0, 4, 8, 6.6, 3.4, CORAL).box(0, 6.6, 4, 8.6, 0.5, 4, 0xe8e3d2); for (const f of [1, -1]) m.at(0, 0, 4, f > 0 ? 0 : PI, () => m.arch(0, 0, 1.74, 3.8, 5, C.dark)); m.box(0, 0, -5, 9, 8.8, 5, CORAL).box(0, 8.8, -5, 9.6, 0.5, 5.6, 0xe8e3d2);
      for (const [x, z] of [[-12, -0.6], [12, -0.6], [-7, -1], [7, -1]]) m.ball(x, 0.7, z, 1.6, 1.1, 1.3, 0x5da04f, 8).ball(x + 0.6, 1.5, z + 0.6, 0.4, 0.36, 0.3, 0xee3f5f, 6); for (const x of [-3, 3]) m.box(x, 9.3, -5, 0.2, 4, 0.2, C.white).tri([x + 0.1, 13.2, -5], [x + 2.4, 12.6, -5], [x + 0.1, 11.8, -5], [0, 0, 1], x < 0 ? 0xd9483b : 0xffd23f).tri([x + 0.1, 13.2, -5], [x + 0.1, 11.8, -5], [x + 2.4, 12.6, -5], [0, 0, -1], x < 0 ? 0xd9483b : 0xffd23f);
    },
    village(m) {
      const N = 12, R = 8.4, col = [0xff5f8f, 0xffd23f, 0x4fb4ff, 0x6fd06a, 0xff9a3c, 0xb98ad0]; m.at(-9, 10.6, -1, 0, () => {     // 관람차
        for (const z of [-0.9, 0.9]) for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; m.at(Math.cos(a) * R, Math.sin(a) * R, z, 0, () => m.box(0, -1.15, 0, 0.3, 2.3, 0.3, i % 2 ? 0xffffff : 0xff5f8f), { rz: a }); } for (let i = 0; i < N; i++) { const a = i / N * TAU; m.at(0, 0, 0, 0, () => m.box(0, 0, 0, 0.16, R, 0.16, C.white), { rz: a }); m.at(Math.cos(a + 0.26) * R, Math.sin(a + 0.26) * R - 1.2, 0, 0, () => m.ball(0, 0, 0, 1, 0.95, 0.85, col[i % 6], 9, 0.6).ball(0, 0.15, 0.1, 0.82, 0.45, 0.85, 0xd9f2fb, 8, 0.6)); } m.ball(0, 0, 0, 1.2, 1.2, 1.4, 0xffd23f, 12);
      }); for (const s of [-1, 1]) for (const z of [-2.6, 0.6]) m.at(-9 + s * 4.6, 0, z, 0, () => m.box(0, 0, 0, 0.7, 11.6, 0.6, 0xf4efe2), { rz: s * 0.4 }); m.box(-9, 0, -1, 13, 0.7, 5, 0x58b8dc);
      each([[4.4, 0xff9fb8, 6], [8.8, 0xffe08a, 8], [13.2, 0x8fd6ee, 6.6]], (x, c, h, i) => m.at(x, 0, -2, 0, () => { m.box(0, 0, 0, 4.3, h, 10, c).box(0, h, 0, 4.6, 0.4, 10.4, C.white).arch(0, 0, 5.06, 2, 2.8, 0x6b432c); for (const y of [3.6, 5.6]) if (y < h - 1) for (const q of [-1.1, 1.1]) pick(m, q - 0.5, q + 0.5, y, y + 1.2, 5.06, 0x5f7f94); for (let k = 0; k < 4; k++) m.quad([-2.1 + k * 1.05, 2.7, 6.4], [-1.05 + k * 1.05, 2.7, 6.4], [-1.05 + k * 1.05, 3.3, 5], [-2.1 + k * 1.05, 3.3, 5], [0, 1, 0.4], k % 2 ? C.white : col[i * 2]); })); m.at(8.8, 8.4, 0, 0, () => m.cyl(0, 0, 0, 0.9, 1.3, 2.4, 10, 0xf2c27a).ball(0, 3, 0, 1.5, 1.2, 1.5, 0xff9fb8, 10).ball(0, 4, 0, 1.1, 0.9, 1.1, 0xfff4e0, 10).ball(0, 4.9, 0, 0.3, 0.3, 0.3, 0xd9483b, 7));   // 아이스크림 간판
    },
    cave(m) {
      const K = 0x8f8a80; m.ball(0, 2, -3.4, 13.6, 6.6, 6.6, K, 14, 0.8).ball(0, 7.4, -3.4, 12, 1.6, 5.6, 0x5fa64f, 14).ball(-10.5, 1.6, 4, 3.4, 3.6, 3.6, 0x9a958a, 10, 0.8).ball(10.5, 1.6, 4, 3.4, 3.4, 3.6, 0x9a958a, 10, 0.8).ball(0, 6.6, 3.4, 8.4, 1.9, 3, 0x9a958a, 12, 0.8); m.at(0, 0, 3.3, 0, () => m.arch(0, 0, 0, 13, 6.6, 0x1f1a2c).arch(0, 0, 0.05, 10.4, 5.2, 0x2c2444).arch(0, 0, 0.1, 7, 3.8, 0x3f3a6a));
      for (let i = 0; i < 13; i++) { const x = -6 + i, h = 1.2 + (i * 7 % 5) * 0.5; m.cyl(x, 6.2 - h - Math.abs(x) * 0.14, 4 + (i % 3) * 0.4, 0.02, 0.36, h, 7, i % 2 ? 0xf0dfc0 : 0xe2cda8); if (i % 3 === 1) m.cyl(x, 0, 4.6, 0.5, 0.05, 1 + (i % 2) * 0.7, 7, 0xe8d6b4); } m.box(0, 0, 4, 9, 0.12, 2.2, 0x3fc4d8); for (const [x, c] of [[-4, 0xffd23f], [0, 0xb98ad0], [4, 0x6fd0e0]]) m.ball(x, 0.6, 5.4, 0.35, 0.35, 0.35, c, 7);
      each([[-5, 8.4], [4, 9], [8, 7.6]], (x, y) => m.ball(x, y, 0, 1.8, 1.2, 1.5, 0x4f9a45, 8)); m.at(2.6, 4.4, 4.8, 0, () => m.ball(0, 0, 0, 0.35, 0.4, 0.3, 0x6b4a9c, 8).slab([[0.2, 0], [1.3, 0.5], [1, -0.2], [0.6, -0.1]], 0, 0.06, 0x6b4a9c).slab([[-0.2, 0], [-0.6, -0.1], [-1, -0.2], [-1.3, 0.5]], 0, 0.06, 0x6b4a9c));
    },
    kokusai(m) {
      for (const s of [-1, 1]) m.at(s * 11, 0, -1, -s * PI / 2, () => each([[-5.4, 0xffb0a0, 6.4, 0xd9483b], [0, 0x9fdcc8, 8, 0xe9a12e], [5.4, 0xffe08a, 5.8, 0x3d7fc4]], (x, c, h, a) => { m.box(x, 0, 0, 5.2, h, 8.4, c).box(x, h, 0, 5.5, 0.4, 8.8, C.white); pick(m, x - 2, x + 2, 0.4, 2.6, 4.26, 0x6b432c); pick(m, x - 1.8, x + 1.8, 0.6, 2.4, 4.3, 0xffe9a0); for (const q of [-1.2, 1.2]) pick(m, x + q - 0.6, x + q + 0.6, 4.2, 5.4, 4.26, 0x5f7f94); for (let k = 0; k < 5; k++) m.quad([x - 2.5 + k, 2.7, 5.8], [x - 1.5 + k, 2.7, 5.8], [x - 1.5 + k, 3.5, 4.2], [x - 2.5 + k, 3.5, 4.2], [0, 1, 0.4], k % 2 ? C.white : a); m.ball(x + 2.2, 2, 5.4, 0.36, 0.5, 0.36, 0xe8462c, 8); }));
      for (const s of [-1, 1]) { for (const q of [-2.6, 0, 2.6]) { pick(m, s * 11 + q - 0.8, s * 11 + q + 0.8, 3.7, 5.1, 7.06, C.white); pick(m, s * 11 + q - 0.65, s * 11 + q + 0.65, 3.85, 4.95, 7.1, 0x5f7f94); } pick(m, s * 11 - 3.4, s * 11 + 3.4, 0.4, 2.8, 7.06, s < 0 ? 0xe9a12e : 0x2f8fb8); pick(m, s * 11 - 3.1, s * 11 + 3.1, 0.6, 2.6, 7.1, 0xfff4e0); for (let i = 0; i < 5; i++) m.ball(s * 11 - 2.4 + i * 1.2, 1.6, 7.14, 0.45, 0.45, 0.06, [0xff5f8f, 0xffb52e, 0x4fb4ff, 0x6fd06a, 0xb98ad0][i], 8); }
      for (const s of [-1, 1]) m.cyl(s * 6, 0, 8, 0.5, 0.45, 8, 10, 0xd9483b); m.box(0, 8, 8, 14, 1.8, 1, 0xd9483b).box(0, 8.3, 8.52, 12.6, 1.2, 0.06, 0xfff4e0); for (let i = 0; i < 8; i++) m.ball(-5.4 + i * 1.55, 8.9, 8.6, 0.42, 0.42, 0.12, [0xff5f8f, 0xffb52e, 0x4fb4ff, 0x6fd06a][i % 4], 8); tileRoof(m, 0, 9.8, 8, 15, 2.6, 1.1);
      m.at(0, 0, -7, 0, () => { m.box(0, 0, 0, 7, 1.4, 4, 0x58b8dc).cyl(0, 1.4, 0, 1.3, 2.4, 2, 14, 0xffffff).ball(0, 3.6, 0, 2.6, 2.3, 2.6, 0xf2fbff, 14).ball(0, 5, 0, 1.6, 1.2, 1.6, 0xff6f9f, 12).ball(-0.9, 4.5, 1.2, 0.9, 0.8, 0.8, 0x4fb4ff, 9).ball(1, 4.4, 1.2, 0.9, 0.8, 0.8, 0xffd23f, 9).ball(0, 6.3, 0, 0.45, 0.45, 0.45, 0xd9483b, 8).box(1.7, 4.4, -0.4, 0.2, 2.6, 0.2, 0xe9a12e); });   // 커다란 빙수
    },
    shuri(m) {
      const V = 0xc23a2c; m.box(0, 0, -3, 28, 1.4, 14, CORAL).box(0, 1.4, -4, 26, 4.2, 9, V); for (let i = 0; i < 9; i++) { m.cyl(-12 + i * 3, 1.4, 1.2, 0.34, 0.34, 4.2, 8, V); if (i < 8) pick(m, -11.4 + i * 3, -9.6 + i * 3, 1.9, 4.6, 0.56, i % 2 ? 0x8a241c : 0xe8c86a); } m.box(0, 5.5, -3.4, 28.4, 0.5, 11, 0x2f7f6a); tileRoof(m, 0, 6, -3.4, 30, 12.4, 2.4);
      m.box(0, 7.4, -3.8, 18, 2.6, 6.4, V); for (let i = 0; i < 6; i++) pick(m, -8 + i * 2.8, -6 + i * 2.8, 7.8, 9.6, -0.56, 0xe8c86a); tileRoof(m, 0, 10, -3.8, 22, 9.4, 2.8);
      m.box(0, 1.4, 2.6, 7.6, 4.4, 3, V).arch(0, 1.4, 4.14, 3.6, 3.8, 0x5a1c16).box(0, 5.8, 2.6, 8.4, 0.4, 3.8, 0x2f7f6a); m.at(0, 6.2, 2.8, 0, () => { const P = []; for (let i = 0; i <= 10; i++) { const x = -5 + i; P.push([x, 1.9 * Math.exp(-x * x / 5) + (Math.abs(x) > 4 ? 0.3 : 0)]); } m.slab([...P.reverse(), [-5, -0.35], [5, -0.35]], 0, 4.2, RT).ball(0, 0.9, 2.2, 0.8, 0.6, 0.1, GOLD, 10); });
      for (const s of [-1, 1]) { m.at(s * 10.6, 12.6, -3.8, 0, () => m.ball(0, 0.2, 0, 0.7, 0.5, 0.35, GOLD, 8).slab([[0, 0.4], [s * 1.2, 1.5], [s * 0.6, 0]], 0, 0.3, GOLD)); m.at(s * 3.6, 1.4, 4.9, 0, () => { for (let i = 0; i < 8; i++) m.ball(Math.sin(i * 1.1) * 0.35, 0.3 + i * 0.5, Math.cos(i * 1.1) * 0.35, 0.36, 0.34, 0.36, i % 2 ? 0x2f9a7a : 0x58c29a, 7); m.ball(0, 4.5, 0.3, 0.55, 0.45, 0.65, 0x58c29a, 8).ball(0.22, 4.7, 0.75, 0.12, 0.12, 0.08, 0xffffff, 5).ball(-0.22, 4.7, 0.75, 0.12, 0.12, 0.08, 0xffffff, 5); for (const q of [-0.3, 0.3]) m.cyl(q, 4.8, 0.1, 0.09, 0.02, 0.8, 5, GOLD); }); }   // 용 기둥
      for (let i = 0; i < 4; i++) m.box(0, 0, 4.6 + i * 0.9, 6, 1.2 - i * 0.3, 1, C.white); for (let i = 0; i < 7; i++) m.box(-9 + i * 3, 0.02, 9, 1.5, 0.04, 4.4, i % 2 ? 0xd98a70 : 0xf0e2cc);
    },
    airport(m) {
      m.at(-2, 1.9, -1, PI / 2 - 0.1, () => {                        // 비행기 (머리가 옆을 본다)
        const W = 0xf8fafc; m.ball(0, 1, 0, 1.6, 1.6, 8, W, 16).ball(0, 0.55, 0.1, 1.5, 1.2, 7.4, 0xdfe8f0, 14).ball(0, 1.6, 6.3, 1, 0.5, 0.9, 0x2b4a6a, 9); for (const s of [-1, 1]) { m.quad([s * 1.2, 0.8, 2], [s * 1.2, 0.8, -1.4], [s * 8, 1.3, -3.4], [s * 8, 1.3, -2], [0, 1, 0], W).quad([s * 8, 1.1, -2], [s * 8, 1.1, -3.4], [s * 1.2, 0.6, -1.4], [s * 1.2, 0.6, 2], [0, -1, 0], 0xc9d4de).quad([s * 1.2, 0.7, 2], [s * 8, 1.2, -2], [s * 8, 1.3, -2], [s * 1.2, 0.8, 2], [0, 0, 1], W).quad([s * 0.5, 1.8, -6], [s * 0.5, 1.8, -7.4], [s * 3.2, 2, -8.2], [s * 3.2, 2, -7.4], [0, 1, 0], 0x2f8fd0); m.ball(s * 3.4, 0.2, 0.4, 0.6, 0.6, 1.2, 0x2f8fd0, 10); for (let i = 0; i < 9; i++) m.ball(s * 1.52, 1.35, -4 + i * 1.05, 0.1, 0.2, 0.18, 0x2b4a6a, 6); m.box(s * 1.1, -1.6, -0.6, 0.2, 1.4, 0.2, 0x5a6470).ball(s * 1.1, -1.5, -0.6, 0.25, 0.42, 0.42, 0x2b2b33, 8); }
        m.box(0, -1.6, 5, 0.2, 1.4, 0.2, 0x5a6470).ball(0, -1.5, 5, 0.25, 0.42, 0.42, 0x2b2b33, 8).at(0, 2, -6.4, PI / 2, () => m.slab([[-1, 0], [1.7, 0], [2.4, 3.2], [1.2, 3.2]], 0, 0.3, 0xff6f5a)); m.ball(0, 1.2, -1, 1.62, 0.18, 6.6, 0xff6f5a, 14);
      }, { s: 0.92 });
      m.cyl(9, 0, -5, 1.5, 1.1, 8, 10, C.white).cyl(9, 8, -5, 1.6, 2.4, 1, 10, C.white).cyl(9, 9, -5, 2.4, 2.6, 1.8, 10, 0x6fbfd8).cyl(9, 10.8, -5, 2.8, 2.4, 0.5, 10, C.white).cyl(9, 11.3, -5, 0.1, 0.05, 2, 5, 0xd9483b); m.box(0, 0, -8, 17, 3.4, 3.4, 0xe6e2d6).box(0, 3.4, -8, 18, 0.4, 4.4, C.white); for (let i = 0; i < 7; i++) pick(m, -7.6 + i * 2.2, -5.8 + i * 2.2, 0.7, 2.7, -6.26, 0x6fbfd8);
    }
  });
  DRESS.okinawa = {
    // 하얀 집 + 빨간 기와 + 지붕 위 시사, 또는 알록달록한 콘크리트 가게
    house(m, b, R) {
      const w = b.hw * 2, d = b.hd * 2, h = b.h, shop = R() < 0.5, wall = shop ? [0xffc9b8, 0xfbe3a0, 0xbfe6dc, 0xf7f3e8, 0xcfe4f4][b.tone % 5] : [0xfaf6ec, 0xf1e8d4, 0xfff1dc][b.tone % 3], F = Math.max(1, Math.round(h / 3.2)), fh = h / F;
      m.at(b.x, 0, b.z, b.ry, () => {
        m.box(0, 0, 0, w, h, d, wall).box(0, 0, 0, w + 0.1, 0.5, d + 0.1, 0xb8b2a4); if (shop) { m.box(0, h, 0, w + 0.4, 0.5, d + 0.4, C.white).box(w * 0.2, h + 0.5, -d * 0.2, 2.4, 1.6, 2.4, 0xd9dfe2).cyl(w * 0.2, h + 2.1, -d * 0.2, 0.9, 0.9, 1.4, 10, 0x8fb8c9); } else { tileRoof(m, 0, h, 0, w + 1.4, d + 1.4, 2.2); shisa(m, 0, h + 1, d / 2 - 1, 0.42, R() < 0.5, 0xe07a3c); }
        for (let side = 0; side < 4; side++) m.at(0, 0, 0, side * PI / 2, () => { const len = side % 2 ? d : w, z = (side % 2 ? w : d) / 2 + 0.06, n = Math.max(2, Math.floor(len / 3)); for (let f = 0; f < F; f++) for (let i = 0; i < n; i++) { const x = (i + 0.5) / n * len - len / 2, y = f * fh + 1; if (!f && !side && i === n >> 1) { pick(m, x - 0.7, x + 0.7, 0, 2.5, z, 0x8a5a38); continue; } pick(m, x - 0.8, x + 0.8, y - 0.1, y + 1.5, z, C.white); pick(m, x - 0.66, x + 0.66, y, y + 1.4, z + 0.04, 0x6f9fb8); } if (!side && shop) { const a = [0xd9483b, 0x2f8fb8, 0xe9a12e][b.tone % 3], k = Math.round(len); for (let i = 0; i < k; i++) m.quad([-len / 2 + i * len / k, 2.6, z + 1.4], [-len / 2 + (i + 1) * len / k, 2.6, z + 1.4], [-len / 2 + (i + 1) * len / k, 3.1, z], [-len / 2 + i * len / k, 3.1, z], [0, 1, 0.4], i % 2 ? C.white : a); } });
        for (const s of [-1, 1]) { m.ball(s * (w / 2 - 0.8), 0.6, d / 2 + 0.6, 0.6, 0.5, 0.45, 0x5da04f, 6).ball(s * (w / 2 - 0.8), 1, d / 2 + 0.85, 0.25, 0.24, 0.18, 0xee3f5f, 6); }
      });
    },
    flower: 1, wall: null,
    glow(m, B) { each([[-330, -60, 60, 14], [-300, 190, 44, 10], [240, 250, 50, 12], [310, -110, 46, 11]], (x, z, r, h) => m.ball(B.cx + x, -3, B.cz + z, r, h, r * 0.6, 0x86b79a, 14, 1, 0).ball(B.cx + x, -3, B.cz + z, r * 1.15, h * 0.24, r * 0.7, 0xe6dcb6, 14, 1, 0)); }
  };
})();
