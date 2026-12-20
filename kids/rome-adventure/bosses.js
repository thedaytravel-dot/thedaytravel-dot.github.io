/* 챕터 2~6 대장과 새 친구들 그림. window.Foes 에 더한다
   대장: 원점은 발 바닥 중앙, 키 약 125, 오른쪽을 본다. (g, t, walk, state)
   작은 적: bat·fish·ghost 는 비둘기처럼 (0,-18) 가운데, bone 은 병사처럼 발 바닥 중앙 */
(function (global) {
  'use strict';
  const TAU = Math.PI * 2, F = global.Foes;
  function shape(g, fill, path, lw, line) {
    g.beginPath(); path(g); g.fillStyle = fill; g.fill();
    if (lw !== 0) { g.lineWidth = lw || 3; g.strokeStyle = line || '#2c1b33'; g.lineJoin = 'round'; g.stroke(); }
  }
  const oval = (x, y, rx, ry, r) => (c) => c.ellipse(x, y, rx, ry, r || 0, 0, TAU);
  const box = (x, y, w, h, r) => (c) => c.roundRect(x, y, w, h, r || 4);
  const poly = (...p) => (c) => { p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };
  const isDizzy = (s) => s === 'stun' || s === 'hurt' || s === 'dead';
  // 눈 두 개: 평소엔 화난 눈썹, 어지러우면 X
  function eyes(g, x1, x2, y, r, dizzy, pupil) {
    for (const [x, s] of [[x1, 1], [x2, -1]]) {
      if (dizzy) { g.strokeStyle = '#2c1b33'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x - r * 0.7, y - r * 0.7); g.lineTo(x + r * 0.7, y + r * 0.7); g.moveTo(x + r * 0.7, y - r * 0.7); g.lineTo(x - r * 0.7, y + r * 0.7); g.stroke(); continue; }
      shape(g, '#fff', oval(x, y, r, r), 2.4); g.fillStyle = pupil || '#2c1b33'; g.beginPath(); g.arc(x + r * 0.25, y + 1, r * 0.5, 0, TAU); g.fill();
      g.strokeStyle = '#2c1b33'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s * r * 1.1, y - r * 1.5); g.lineTo(x + s * r * 0.9, y - r * 0.9); g.stroke();
    }
  }
  function stars(g, t, y) {
    for (let i = 0; i < 4; i++) { const a = t * 5 + i * TAU / 4; shape(g, '#ffe04a', oval(Math.cos(a) * 38, y + Math.sin(a) * 9, 6, 6), 2, '#a8650a'); }
  }
  function pose(g, t, walk, state, body) {
    const dizzy = isDizzy(state), step = state === 'walk' ? Math.sin(walk * 8) : state === 'charge' ? Math.sin(t * 34) : 0;
    const lean = state === 'charge' ? 0.2 : state === 'warn' ? -0.12 + Math.sin(t * 50) * 0.025 : dizzy ? Math.sin(t * 4) * 0.08 : 0;
    g.save(); g.save();
    body.feet(step, state); g.translate(0, Math.abs(step) * -3 + Math.sin(t * 3) * 1.4); g.rotate(lean); body.main(step, dizzy);
    g.restore(); if (state === 'stun') stars(g, t, -140); g.restore();
  }

  // 챕터 2 · 거대 비둘기 왕
  F.bird = (g, t, walk, state) => pose(g, t, walk, state, {
    feet(st) { for (const s of [-1, 1]) { const x = s * 15 + st * s * 8; shape(g, '#ff9a2e', box(x - 4, -24, 8, 20, 3)); shape(g, '#ff9a2e', poly([x - 12, 0], [x + 16, 0], [x + 4, -9])); } },
    main(st, dz) {
      const fly = state === 'dive' || state === 'jump', flap = Math.sin(t * (fly ? 24 : 4)) * (fly ? 0.8 : 0.1);
      shape(g, '#5f7090', poly([-30, -56], [-72, -40], [-66, -22], [-28, -30]));
      shape(g, '#93a5c4', oval(0, -58, 42, 38)); shape(g, '#d5deee', oval(12, -48, 24, 24), 0);
      g.save(); g.translate(-10, -70); g.rotate(-flap - (fly ? 0.7 : 0)); shape(g, '#6d7fa2', (c) => { c.moveTo(6, -8); c.quadraticCurveTo(-50, -22, -62, 22); c.quadraticCurveTo(-34, 20, 4, 24); c.closePath(); }); g.restore();
      shape(g, '#7f93b6', oval(16, -100, 25, 23)); shape(g, '#58c29a', box(-6, -86, 42, 10, 5), 2);
      shape(g, '#ff9a2e', poly([36, -104], [62, -95], [36, -87])); eyes(g, 10, 28, -103, 7, dz);
      shape(g, '#ffd23f', poly([-4, -118], [-8, -144], [5, -131], [15, -150], [25, -131], [39, -144], [35, -118]));
    }
  });
  // 챕터 3 · 분수의 수호자 (물로 된 왕)
  F.triton = (g, t, walk, state) => pose(g, t, walk, state, {
    feet() { for (let i = 0; i < 3; i++) shape(g, ['#3aa7cf', '#5cc4e2', '#8fe0f2'][i], oval(0, -9 - i * 9, 44 - i * 9 + Math.sin(t * 6 + i) * 3, 12)); },
    main(st, dz) {
      const up = state === 'rain' ? -1.2 : state === 'warn' ? -0.6 : 0;
      shape(g, '#4fb8da', (c) => { c.moveTo(-26, -24); c.quadraticCurveTo(-44, -70, -20, -88); c.lineTo(20, -88); c.quadraticCurveTo(44, -70, 26, -24); c.closePath(); });
      shape(g, '#8fe0f2', oval(8, -60, 14, 18), 0);
      g.save(); g.translate(30, -74); g.rotate(up); shape(g, '#4fb8da', box(-6, -6, 14, 34, 7)); shape(g, '#ffd23f', box(4, -62, 6, 110, 3)); shape(g, '#ffd23f', poly([-10, -82], [-6, -58], [20, -58], [24, -82], [15, -68], [10, -92], [2, -68])); g.restore();
      shape(g, '#4fb8da', box(-42, -76, 14, 34, 7)); shape(g, '#74cfe8', oval(2, -102, 24, 22));
      shape(g, '#e9fbff', (c) => { c.moveTo(-20, -96); c.quadraticCurveTo(-22, -62, 4, -56 + Math.sin(t * 4) * 3); c.quadraticCurveTo(28, -62, 24, -96); c.quadraticCurveTo(2, -80, -20, -96); c.closePath(); });
      eyes(g, -6, 13, -106, 7, dz); for (const x of [-16, 0, 16]) shape(g, '#ff8f6b', poly([x - 7, -119], [x, -138 + Math.abs(x) * 0.4], [x + 7, -119]), 2.6); shape(g, '#ffd23f', box(-23, -123, 50, 8, 3));
    }
  });
  // 챕터 4 · 장난꾸러기 그림자
  F.shadow = (g, t, walk, state) => pose(g, t, walk, state, {
    feet() {},
    main(st, dz) {
      const w = (i) => Math.sin(t * 5 + i * 1.3) * 6;
      g.globalAlpha *= 0.94;
      shape(g, '#3b2a63', (c) => { c.moveTo(-44, -4); c.quadraticCurveTo(-52, -118, 0, -126); c.quadraticCurveTo(52, -118, 44, -4); for (let i = 0; i < 4; i++) c.quadraticCurveTo(33 - i * 22, -22 + w(i), 22 - i * 22, -4); c.closePath(); }, 4, '#1b1133');
      shape(g, '#5a4391', oval(-16, -92, 12, 20, 0.4), 0);
      for (const s of [-1, 1]) { g.save(); g.translate(s * 42, -62); g.rotate(s * (state === 'throw' ? -1.5 : -0.5 + Math.sin(t * 4) * 0.2)); shape(g, '#3b2a63', oval(0, 14, 10, 22), 4, '#1b1133'); g.restore(); }
      eyes(g, -10, 18, -84, 11, dz, '#ffb52e'); shape(g, '#ff7f9f', (c) => { c.arc(5, -60, 13, 0, Math.PI); c.closePath(); }, 2.6); shape(g, '#fff', poly([-3, -60], [4, -60], [0, -52]), 0);
      for (const s of [-1, 1]) shape(g, '#3b2a63', poly([s * 14, -120], [s * 34, -142], [s * 34, -106]), 4, '#1b1133');
    }
  });
  // 챕터 5 · 스쿠터 대장
  F.rider = (g, t, walk, state) => pose(g, t, walk, state, {
    feet() { for (const x of [-36, 38]) { shape(g, '#34323c', oval(x, -15, 15, 15)); shape(g, '#e8e8ee', oval(x, -15, 7, 7), 2); g.strokeStyle = '#34323c'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { const a = t * (state === 'charge' ? 30 : 4) + k * TAU / 3; g.beginPath(); g.moveTo(x, -15); g.lineTo(x + Math.cos(a) * 7, -15 + Math.sin(a) * 7); g.stroke(); } } },
    main(st, dz) {
      shape(g, '#e2413f', (c) => { c.moveTo(-56, -26); c.quadraticCurveTo(-54, -54, -18, -50); c.lineTo(-8, -26); c.lineTo(18, -26); c.lineTo(26, -70); c.lineTo(40, -70); c.lineTo(48, -24); c.lineTo(30, -16); c.lineTo(-40, -14); c.closePath(); });
      shape(g, '#ffe27a', oval(41, -62, 8, 8)); shape(g, '#5a3a2a', box(-44, -60, 34, 9, 4)); g.strokeStyle = '#34323c'; g.lineWidth = 6; g.beginPath(); g.moveTo(32, -70); g.lineTo(22, -84); g.stroke();
      shape(g, '#35518f', box(-32, -98, 32, 42, 12)); shape(g, '#35518f', box(-14, -62, 26, 12, 6)); shape(g, '#ffd9b8', oval(22, -82, 8, 8));
      g.save(); g.translate(-10, -90); g.rotate(1.2); shape(g, '#35518f', box(-6, -30, 12, 32, 6)); g.restore();
      shape(g, '#ffd9b8', oval(-12, -112, 22, 20)); shape(g, '#2f8f5b', (c) => { c.arc(-12, -116, 25, Math.PI, TAU); c.closePath(); }); shape(g, '#fff', box(-16, -141, 8, 25, 2), 0); shape(g, '#e2413f', box(-8, -140, 8, 24, 2), 0);
      eyes(g, -12, 4, -108, 6, dz); shape(g, '#4a2c1a', oval(-2, -96, 14, 4), 0);
      shape(g, '#ffd23f', poly([-32, -96], [-66 - Math.sin(t * 14) * 6, -90], [-60, -76], [-30, -84]));
    }
  });
  // 챕터 6 · 몰라 박사와 거대 로봇
  F.robot = (g, t, walk, state) => pose(g, t, walk, state, {
    feet(st) { for (const s of [-1, 1]) { const x = s * 20 + st * s * 8; shape(g, '#7d6aa6', box(x - 8, -32, 16, 24, 4)); shape(g, '#4b3a73', box(x - 16, -12, 32, 12, 5)); } },
    main(st, dz) {
      const arm = state === 'rain' ? -1.4 : state === 'warn' ? -0.8 : state === 'throw' ? -1.1 : Math.sin(t * 3) * 0.12;
      for (const s of [-1, 1]) { g.save(); g.translate(s * 40, -72); g.rotate(s * -Math.abs(arm) + arm * 0.1); shape(g, '#9c88c9', box(-8, 0, 16, 32, 7)); shape(g, '#ffb52e', oval(0, 38, 13, 12)); g.restore(); }
      shape(g, '#8a74bd', box(-40, -92, 80, 66, 16)); shape(g, '#b5a3dd', box(-32, -86, 30, 12, 6), 0);
      shape(g, dz ? '#8a8a96' : '#ff5a4a', oval(0, -54, 13 + Math.sin(t * 6), 13 + Math.sin(t * 6))); shape(g, '#ffd9a0', oval(-4, -58, 4, 4), 0);
      for (const x of [-30, 30]) for (const y of [-80, -38]) shape(g, '#ffd23f', oval(x, y, 3.5, 3.5), 1.6);
      shape(g, 'rgba(190,240,255,.55)', (c) => { c.arc(0, -92, 34, Math.PI, TAU); c.closePath(); });   // 유리 조종석 속 몰라 박사
      for (const s of [-1, 1]) shape(g, '#e8e3f2', oval(s * 19, -102, 8, 8), 2); shape(g, '#ffd9b8', oval(0, -102, 17, 15), 2.4); eyes(g, -6, 7, -105, 5, dz); shape(g, '#e8e3f2', oval(0, -93, 12, 3.5), 1.8); shape(g, '#4b2a78', box(-11, -134, 22, 18, 3)); shape(g, '#4b2a78', box(-19, -119, 38, 5, 2));
    }
  });

  F.bat = (g, t) => {
    const f = Math.sin(t * 18) * 0.6;
    for (const s of [-1, 1]) { g.save(); g.translate(s * 8, -20); g.rotate(s * f); shape(g, '#6b4a9c', poly([0, -5], [s * 24, -14], [s * 27, 4], [s * 18, -1], [s * 12, 7], [s * 5, 2], [0, 7]), 2.4); g.restore(); }
    shape(g, '#8560bd', oval(0, -18, 13, 13), 2.6); for (const s of [-1, 1]) shape(g, '#8560bd', poly([s * 4, -28], [s * 12, -38], [s * 12, -24]), 2.4);
    eyes(g, -5, 6, -20, 4, false); shape(g, '#fff', poly([-2, -11], [2, -11], [0, -6]), 0);
  };
  F.fish = (g, t) => {
    shape(g, '#ff8f3a', poly([-14, -18], [-30, -30], [-30 + Math.sin(t * 20) * 3, -18], [-30, -6]), 2.6);
    shape(g, '#ffa94d', oval(0, -18, 18, 13), 2.8); shape(g, '#fff0d0', oval(2, -12, 12, 6), 0); shape(g, '#ff8f3a', poly([-6, -30], [2, -40], [8, -29]), 2.4); eyes(g, 8, 15, -21, 4, false);
  };
  F.ghost = (g, t) => {
    shape(g, '#eef4ff', (c) => { c.moveTo(-15, 0); c.quadraticCurveTo(-18, -38, 0, -38); c.quadraticCurveTo(18, -38, 15, 0); for (let i = 0; i < 3; i++) c.quadraticCurveTo(10 - i * 10, -9 + Math.sin(t * 8 + i) * 3, 5 - i * 10, 0); c.closePath(); }, 2.6, '#7486b5');
    for (const s of [-4, 8]) { g.fillStyle = '#2c3560'; g.beginPath(); g.ellipse(s, -22, 3, 4.5, 0, 0, TAU); g.fill(); } g.beginPath(); g.ellipse(2, -12, 3.5, 4.5, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,140,170,.6)'; for (const s of [-9, 13]) { g.beginPath(); g.arc(s, -15, 3, 0, TAU); g.fill(); }
  };
  // 달그락 뼈다귀 친구 (병사 대신)
  F.bone = (g, t, walk, dir, state) => {
    g.save(); g.scale(dir < 0 ? -1 : 1, 1); if (state === 'squash') g.scale(1.3, 0.35);
    const st = Math.sin(walk * 9) * 5, W = '#fbf4e2', L = '#5d4a5c';
    for (const s of [-1, 1]) shape(g, W, box(s * 7 - 3 + st * s, -15, 7, 15, 3), 2.2, L);
    for (let i = 0; i < 3; i++) shape(g, W, box(-11 + i, -31 + i * 6, 22 - i * 2, 5, 2.5), 2, L);
    for (const s of [-1, 1]) shape(g, W, box(s * 15 - 3, -32 + st * s * 0.5, 6, 16, 3), 2, L);
    shape(g, W, oval(1, -45, 15, 13), 2.6, L); g.fillStyle = L; for (const x of [-4, 8]) { g.beginPath(); g.arc(x, -46, 4, 0, TAU); g.fill(); } for (let i = 0; i < 3; i++) g.fillRect(-3 + i * 4, -38, 2, 5);
    shape(g, '#c0392b', (c) => { c.arc(1, -51, 14, Math.PI, TAU); c.closePath(); }, 2.4, L); g.restore();
  };
})(window);
