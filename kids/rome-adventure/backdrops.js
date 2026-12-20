/* 챕터 2~6 배경 그림 (모두 1920×420, 옆으로 이어 붙는다). level.js 의 Level 에 더한다 */
(function (global) {
  'use strict';
  const L = global.Level, TAU = Math.PI * 2, W = 1920, H = 420;
  const scene = (h, draw) => () => { const o = L.mk(W, h, 1.5); draw(o.g, L.rnd(5)); return o.c; };
  const grad = (g, y0, y1, a, b) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
  const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const tri = (g, x0, x1, y, h, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x0, y); g.lineTo((x0 + x1) / 2, y - h); g.lineTo(x1, y); g.closePath(); g.fill(); };
  const arch = (g, x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x - w / 2, y - h, w, h, [w / 2, w / 2, 0, 0]); g.fill(); };
  function column(g, x, base, h, w, lit, dark) {
    const q = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); q.addColorStop(0, lit); q.addColorStop(1, dark);
    g.fillStyle = q; g.fillRect(x - w / 2, base - h, w, h);
    g.fillStyle = 'rgba(90,60,40,.18)'; for (let k = 1; k < 4; k++) g.fillRect(x - w / 2 + w * k / 4, base - h, 1.6, h);
    rect(g, x - w * 0.75, base - h - w * 0.3, w * 1.5, w * 0.35, lit); rect(g, x - w * 0.75, base - w * 0.3, w * 1.5, w * 0.3, lit);
  }
  function domeShape(g, x, base, r, c, rib) {
    g.fillStyle = c; g.beginPath(); g.ellipse(x, base, r, r * 1.1, 0, Math.PI, TAU); g.fill();
    g.strokeStyle = rib; g.lineWidth = 3; for (const k of [-0.75, -0.4, 0, 0.4, 0.75]) { g.beginPath(); g.ellipse(x, base, Math.abs(r * k), r * 1.1, 0, k < 0 ? Math.PI : -Math.PI / 2, k < 0 ? Math.PI * 1.5 : 0); g.stroke(); }
    rect(g, x - r * 0.13, base - r * 1.36, r * 0.26, r * 0.28, '#f2e6cc'); tri(g, x - r * 0.16, x + r * 0.16, base - r * 1.35, r * 0.2, c);
  }
  function statue(g, x, y, s, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y - 34 * s, 6 * s, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - 10 * s, y); g.lineTo(x - 7 * s, y - 28 * s); g.lineTo(x + 7 * s, y - 28 * s); g.lineTo(x + 10 * s, y); g.closePath(); g.fill(); g.fillRect(x + 4 * s, y - 27 * s, 14 * s, 4 * s); }
  function houses(g, R, x0, x1, hMin, cols) {
    for (let x = x0; x < x1;) {
      const w = 70 + R() * 60, h = hMin + R() * 70, c = cols[Math.floor(R() * cols.length)]; rect(g, x, H - h, w, h, c); tri(g, x - 6, x + w + 6, H - h, 16, '#b9583a');
      for (let wy = H - h + 18; wy < H - 30; wy += 34) for (let wx = x + 12; wx < x + w - 14; wx += 24) { rect(g, wx - 2, wy, 14, 18, '#f6ead2'); rect(g, wx, wy + 2, 10, 15, '#6d8592'); }
      rect(g, x + w - 7, H - h, 7, h, 'rgba(90,50,30,.18)'); x += w + 2;
    }
  }

  L.makeForo = scene(H, (g, R) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#8fae72' : '#a3bd7c'; g.beginPath(); g.ellipse(i * 260, H, 210, 120 + (i * 37) % 60, 0, Math.PI, TAU); g.fill(); }
    // 새턴 신전
    rect(g, 170, 372, 420, 48, '#c9ab80'); for (let i = 0; i < 6; i++) column(g, 205 + i * 70, 372, 210, 34, '#f7e6c4', '#c9a577');
    rect(g, 175, 118, 410, 34, '#e8d0a4'); rect(g, 165, 110, 430, 10, '#f9ecd0'); tri(g, 175, 585, 110, 56, '#e2c698');
    // 개선문
    rect(g, 760, 160, 330, 260, grad(g, 160, 420, '#f3dfb8', '#cfac7c')); rect(g, 748, 150, 354, 16, '#fbefd4'); rect(g, 760, 218, 330, 10, '#b98f61'); rect(g, 800, 174, 250, 34, '#dcc091');
    arch(g, 925, 420, 92, 170, '#6f5240'); arch(g, 812, 420, 46, 104, '#6f5240'); arch(g, 1038, 420, 46, 104, '#6f5240'); for (const x of [776, 852, 998, 1074]) column(g, x, 420, 186, 16, '#fff3d8', '#cfb083');
    // 남은 세 기둥과 부러진 기둥들
    for (let i = 0; i < 3; i++) column(g, 1230 + i * 62, 420, 290, 30, '#fbebcb', '#caa679'); rect(g, 1206, 100, 172, 26, '#ecd5aa');
    for (const [x, h] of [[1470, 90], [1530, 150], [1590, 60], [660, 110], [80, 130], [1680, 190], [1750, 120], [1850, 70]]) column(g, x, 420, h, 28, '#f3dfb9', '#c29d70');
    for (let i = 0; i < 24; i++) rect(g, R() * W, 400 + R() * 12, 20 + R() * 26, 16, R() < 0.5 ? '#dcc193' : '#c5a375');
  });

  L.makeTrevi = scene(H, (g, R) => {
    houses(g, R, 0, 470, 210, ['#e8b98a', '#e0a072', '#f0d2a2']); houses(g, R, 1430, W, 210, ['#e8b98a', '#dd9a76', '#f0d2a2']);
    rect(g, 470, 90, 960, 330, grad(g, 90, 420, '#f8ebd2', '#dcc29a')); rect(g, 456, 76, 988, 18, '#fff6e2'); rect(g, 470, 236, 960, 8, '#c9ab80');
    for (let i = 0; i < 10; i++) { if (i > 3 && i < 6) continue; const x = 520 + i * 96; for (const y of [130, 262]) { rect(g, x - 6, y - 6, 50, 72, '#fff4dc'); rect(g, x, y, 38, 60, '#7893a0'); } column(g, x - 24, 350, 250, 16, '#fffaf0', '#d5bd94'); }
    rect(g, 820, 30, 260, 390, '#f6e6c6'); rect(g, 806, 20, 288, 16, '#fff8e6'); tri(g, 830, 1070, 20, 18, '#ead3aa'); arch(g, 950, 330, 130, 220, '#b89a72'); for (const x of [846, 876, 1024, 1054]) column(g, x, 330, 240, 20, '#fffaf0', '#d5bd94');
    statue(g, 950, 318, 3, '#fffaf0'); statue(g, 861, 170, 1.4, '#fff'); statue(g, 1039, 170, 1.4, '#fff');
    for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? '#d9c39c' : '#c4a97f'; g.beginPath(); g.ellipse(640 + i * 25, 356 + R() * 24, 34, 24, 0, 0, TAU); g.fill(); }
    for (let i = 0; i < 9; i++) { const x = 760 + i * 46; rect(g, x, 336, 18, 66, 'rgba(230,250,255,.85)'); }
    rect(g, 500, 384, 900, 36, '#49b9d4'); g.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 30; i++) g.fillRect(510 + R() * 860, 390 + R() * 22, 24, 2.5); rect(g, 490, 410, 920, 10, '#f2e2c2');
  });

  L.makePantheon = scene(H, (g, R) => {
    rect(g, 0, 0, W, H, grad(g, 0, H, '#5b4a6a', '#8a6a62'));
    for (let y = 0; y < 4; y++) for (let x = 0; x < 24; x++) { const s = 60 - y * 4; rect(g, x * 80 + 10, 6 + y * 40, s, 32, '#4a3b5a'); rect(g, x * 80 + 16, 12 + y * 40, s - 12, 20, '#6d5a7a'); }
    rect(g, 0, 168, W, 14, '#d9b98a'); rect(g, 0, 182, W, 8, '#8a6a52');
    for (let i = 0; i < 8; i++) {
      const x = 120 + i * 240; arch(g, x, 400, 110, 190, '#3c2f46'); if (i % 2) statue(g, x, 396, 2.6, '#cbb8c9'); else { rect(g, x - 34, 372, 68, 28, '#b79a7c'); g.fillStyle = '#ffcf6a'; for (const k of [-20, 0, 20]) { g.beginPath(); g.ellipse(x + k, 360, 4, 9, 0, 0, TAU); g.fill(); rect(g, x + k - 3, 366, 6, 10, '#fff1d0'); } }
      for (const s of [-74, 74]) column(g, x + s, 400, 208, 24, '#e2a98c', '#8f5f5a');
    }
    rect(g, 0, 398, W, 22, '#a37d63');
    // 천창에서 내려오는 빛
    g.globalCompositeOperation = 'lighter'; for (const x of [480, 1440]) { g.fillStyle = grad(g, 0, H, 'rgba(255,236,180,.55)', 'rgba(255,220,150,.10)'); g.beginPath(); g.moveTo(x - 40, 0); g.lineTo(x + 40, 0); g.lineTo(x + 190, H); g.lineTo(x - 30, H); g.closePath(); g.fill(); }
  });

  L.makeSpagna = scene(H, (g, R) => {
    const C = ['#f0b98d', '#e9a07e', '#f5d7a6', '#e8c3a0', '#f2cbb4']; houses(g, R, 0, 560, 190, C); houses(g, R, 1360, W, 190, C);
    rect(g, 560, 150, 800, 270, '#e6cda4');
    rect(g, 830, 40, 260, 120, '#f7e9cf'); rect(g, 820, 32, 280, 12, '#fff6e2'); arch(g, 960, 160, 46, 84, '#7a5a44'); for (const x of [850, 1070]) { rect(g, x - 32, -2, 64, 60, '#f2e0c0'); arch(g, x, 50, 24, 40, '#6f5240'); domeShape(g, x, 2, 26, '#8fa9a6', '#6f8a88'); }
    rect(g, 953, 60, 14, 110, '#d8a27a'); tri(g, 951, 969, 60, 14, '#ffd23f');
    for (let i = 0; i < 26; i++) { const y = 160 + i * 10, w = 250 + (i < 9 ? i * 16 : i < 17 ? 300 - i * 4 : 150 + i * 14); rect(g, 960 - w / 2, y, w, 10, i % 2 ? '#fdf3dd' : '#e8d6b3'); }
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = 960 + s * (170 + i * 13), y = 190 + i * 25; g.fillStyle = '#4f9a55'; g.beginPath(); g.arc(x, y, 17, 0, TAU); g.fill(); for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? '#ff6fa3' : '#ffb3cf'; g.beginPath(); g.arc(x - 13 + R() * 26, y - 11 + R() * 20, 5, 0, TAU); g.fill(); } }
  });

  L.makeVaticano = scene(H, (g, R) => {
    for (let i = 0; i < 46; i++) { const x = 10 + i * 42, d = Math.abs(x - 960); if (d < 330) continue; column(g, x, 420, 130, 18, '#f6e9cf', '#c9b18a'); if (i % 2) statue(g, x, 268, 0.9, '#efe2c8'); } rect(g, 0, 268, 640, 22, '#eddcb9'); rect(g, 1280, 268, 640, 22, '#eddcb9');
    rect(g, 860, 110, 200, 70, '#f0e2c4'); for (let i = 0; i < 9; i++) { column(g, 872 + i * 22, 178, 58, 8, '#fffaf0', '#cdb892'); } domeShape(g, 960, 116, 94, '#8fa9b5', '#dfe6e6'); for (const x of [740, 1180]) { rect(g, x - 34, 150, 68, 40, '#f0e2c4'); domeShape(g, x, 152, 34, '#8fa9b5', '#dfe6e6'); }
    rect(g, 640, 176, 640, 244, grad(g, 176, 420, '#faf0da', '#dcc7a0')); rect(g, 628, 168, 664, 12, '#fffaf0'); tri(g, 850, 1070, 214, 34, '#fff6e4'); for (let i = 0; i < 13; i++) statue(g, 664 + i * 49, 168, 0.8, '#f3e7cf');
    for (let i = 0; i < 10; i++) column(g, 672 + i * 64, 420, 196, 22, '#fffaf0', '#d2bb92'); for (let i = 0; i < 9; i++) { arch(g, 704 + i * 64, 420, 30, i === 4 ? 140 : 100, '#7a6250'); rect(g, 692 + i * 64, 250, 24, 34, '#8aa2ad'); }
  });

  // 카타콤: 화면 전체를 덮는 지하 굴
  L.makeCatacomb = scene(540, (g, R) => {
    rect(g, 0, 0, W, 540, grad(g, 0, 540, '#3a2c3c', '#6a4a3c'));
    for (let i = 0; i < 260; i++) { g.fillStyle = R() < 0.5 ? 'rgba(255,220,180,.06)' : 'rgba(20,8,20,.14)'; g.beginPath(); g.ellipse(R() * W, R() * 540, 14 + R() * 34, 8 + R() * 14, 0, 0, TAU); g.fill(); }
    for (let i = 0; i < 8; i++) {
      const x = 120 + i * 240;
      if (i % 2) { arch(g, x, 520, 130, 250, '#1f1522'); arch(g, x, 520, 96, 205, '#140d18'); }
      else for (let k = 0; k < 3; k++) {
        const y = 190 + k * 108; g.fillStyle = '#241826'; g.beginPath(); g.roundRect(x - 76, y, 152, 76, 22); g.fill();
        if (k === 1) { for (const q of [-40, 0, 40]) { rect(g, x + q - 5, y + 46, 10, 24, '#fff1d0'); g.fillStyle = '#ffb52e'; g.beginPath(); g.ellipse(x + q, y + 36, 5, 11, 0, 0, TAU); g.fill(); } }
        else for (const q of [-38, 8, 46]) { g.fillStyle = '#b87a52'; g.beginPath(); g.ellipse(x + q, y + 52, 13, 19, 0, 0, TAU); g.fill(); rect(g, x + q - 6, y + 24, 12, 14, '#cf9468'); }
      }
      rect(g, x + 112, 120, 18, 420, '#4c3838'); rect(g, x + 100, 112, 42, 14, '#65494a');
    }
    rect(g, 0, 522, W, 18, '#4c3630');
  });
})(window);
