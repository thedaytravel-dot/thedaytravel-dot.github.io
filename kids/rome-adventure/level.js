/* =========================================================
   level.js — 챕터 목록 + 맵 만들기 도구 + 배경 레이어 + 타일
   (챕터별 맵은 levels/ch*.js 에 있어요)
   ========================================================= */
(function (global) {
  'use strict';

  const TILE = 48, ROWS = 12, VIEW_W = 960, VIEW_H = 540;
  const GROUND_TOP_ROW = 10;                     // 지면 윗면 y = 480
  const T = { EMPTY: 0, GROUND: 1, PLAT: 2, BRICK: 3, QBLOCK: 4, USED: 5, HARD: 6, COINBRICK: 7, CRUMBLE: 8 };

  /* =========================================================
     챕터 목록 — 맵(build)이 등록된 챕터만 플레이할 수 있어요
     ========================================================= */
  const chapters = [
    { id: 'colosseum', no: 1, icon: '🏛️', place: '콜로세움' },
    { id: 'foro', no: 2, icon: '🏺', place: '포로 로마노' },
    { id: 'trevi', no: 3, icon: '⛲', place: '트레비 분수' },
    { id: 'pantheon', no: 4, icon: '🌞', place: '판테온' },
    { id: 'spagna', no: 5, icon: '🌸', place: '스페인 광장' },
    { id: 'vaticano', no: 6, icon: '🕯️', place: '바티칸 · 카타콤' }
  ];
  // def: { title, clearTitle, rev, cols, rows, layers, build(b) } — 예시는 levels/ch01-colosseum.js
  function defineChapter(id, def) {
    Object.assign(chapters.find((c) => c.id === id), def);
  }

  /* =========================================================
     맵 만들기 (rows 가 12보다 크면 위아래로도 움직이는 맵)
     ========================================================= */
  function buildLevel(chapter) {
    const cols = chapter.cols, rows = chapter.rows || ROWS;
    const G0 = rows - 2;             // 기본 지면 윗면 줄
    const grid = new Uint8Array(cols * rows);
    const contents = new Map();      // qblock 타일 인덱스 -> 'coin' | 'fire' | 'gelato'
    const coins = [];
    const items = [];                // 별도 아이템 (젤라또 등)
    const enemies = [];
    const chests = [];
    const checkpoints = [];
    const secrets = [];              // 비밀 방 (겉은 벽처럼 보이지만 들어갈 수 있는 곳)
    const springs = [], lamps = [];   // 튀어 오르는 곳, 횃불 (어두운 챕터)
    let boss = null;
    let startX = 3.5 * TILE, startY = G0 * TILE, finishX = 0, finishY = G0 * TILE;

    const idx = (c, r) => r * cols + c;
    function set(c, r, v) { if (c >= 0 && c < cols && r >= 0 && r < rows) grid[idx(c, r)] = v; }
    function ground(c0, c1, r0) { for (let c = c0; c <= c1; c++) for (let r = r0 == null ? G0 : r0; r < rows; r++) set(c, r, T.GROUND); }
    function plat(c0, c1, r) { for (let c = c0; c <= c1; c++) set(c, r, T.PLAT); }
    function crumble(c0, c1, r) { for (let c = c0; c <= c1; c++) set(c, r, T.CRUMBLE); }   // 밟으면 무너졌다가 다시 생긴다
    function fill(c0, c1, r0, r1) { for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) set(c, r, T.GROUND); }
    function spring(c, row) { springs.push({ x: (c + 0.5) * TILE, y: row * TILE, t: 9 }); }
    function lamp(c, r) { lamps.push({ x: (c + 0.5) * TILE, y: r * TILE }); }
    function brick(c, r) { set(c, r, T.BRICK); }
    function coinbrick(c, r) { set(c, r, T.COINBRICK); }
    function qblock(c, r, content) { set(c, r, T.QBLOCK); contents.set(idx(c, r), content || 'coin'); }
    function hard(c, r) { set(c, r, T.HARD); }
    function tileCoin(c, r) { coins.push({ x: (c + 0.5) * TILE, y: (r + 0.5) * TILE, taken: false }); }
    function pxCoin(x, y) { coins.push({ x: x, y: y, taken: false }); }
    function gelato(c, rTop) { items.push({ type: 'gelato', x: (c + 0.5) * TILE, y: rTop * TILE - 30, taken: false, baseY: rTop * TILE - 30 }); }
    // 아래 row: 서 있을 바닥 줄 (안 적으면 기본 지면)
    function soldier(c, cMin, cMax, row, skin) {
      enemies.push({ type: 'soldier', skin: skin || 'soldier', x: (c + 0.5) * TILE, y: (row == null ? G0 : row) * TILE, w: 38, h: 58, vx: 62, dir: 1, minX: cMin * TILE + 14, maxX: cMax * TILE - 14, defeated: false, state: 'walk', stateT: 0, walk: Math.random() * 6 });
    }
    function pigeon(c, r, rangeT, amp, skin) {
      const ax = (c + 0.5) * TILE, ay = (r + 0.5) * TILE;
      enemies.push({ type: 'pigeon', skin: skin || 'pigeon', ax: ax, ay: ay, x: ax, y: ay, w: 34, h: 30, range: rangeT * TILE, amp: amp, phase: Math.random() * 6.28, dir: 1, defeated: false, state: 'fly', stateT: 0 });
    }
    function stone(c, cMin, cMax, row) {
      enemies.push({ type: 'stone', x: (c + 0.5) * TILE, y: (row == null ? G0 : row) * TILE, w: 44, h: 44, vx: 150, dir: 1, minX: cMin * TILE + 22, maxX: cMax * TILE - 22, roll: 0, defeated: false, state: 'roll', stateT: 0 });
    }
    function chest(c, rTop) {
      chests.push({ x: (c + 0.5) * TILE, y: rTop * TILE, w: 56, h: 46, open: 0, opened: false, sparkle: 0 });
    }
    function checkpoint(c, row) { checkpoints.push({ x: (c + 0.5) * TILE, y: (row == null ? G0 : row) * TILE, active: false }); }
    function start(c, row) { startX = (c + 0.5) * TILE; startY = (row == null ? G0 : row) * TILE; }
    function finish(c, row) { finishX = (c + 0.5) * TILE - 10; finishY = (row == null ? G0 : row) * TILE; }

    // 지면 덩어리 안을 비워 비밀 방을 만든다. side: 들어가는 쪽 'L' | 'R' (ground 를 먼저 깔고 부를 것)
    function secret(c0, r0, c1, r1, side) {
      for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) set(c, r, T.EMPTY);
      secrets.push({ c0: c0, r0: r0, c1: c1, r1: r1, side: side, found: false, cover: 1 });
    }
    // 보스 방: cL·cR 칸에 철문이 서고, 안으로 들어가면 왼쪽 문이 닫힌다
    function bossRoom(cL, cR) {
      boss = { cL: cL, cR: cR, maxHp: (chapter.boss && chapter.boss.hp) || 15 };
    }

    chapter.build({
      G0, ground, plat, brick, coinbrick, qblock, hard, tileCoin, pxCoin, gelato,
      soldier, pigeon, stone, chest, checkpoint, start, finish, secret, bossRoom, crumble, fill, spring, lamp
    });

    function tileAt(c, r) {
      if (c < 0 || c >= cols || r < 0 || r >= rows) return c < 0 || c >= cols ? T.HARD : T.EMPTY;
      return grid[idx(c, r)];
    }
    function isSolid(t) { return t !== T.EMPTY; }

    return {
      cols, rows, grid, grid0: grid.slice(), contents, coins, items, enemies, chests, checkpoints, secrets, boss, springs, lamps,
      startX, startY, finishX, finishY, groundY: G0 * TILE, tileAt, isSolid,
      idx, width: cols * TILE, height: rows * TILE,
      totalCoins: coins.length, totalChests: chests.length
    };
  }

  /* =========================================================
     캔버스 도우미
     ========================================================= */
  function mk(w, h, s) {
    const c = document.createElement('canvas');
    c.width = Math.round(w * s); c.height = Math.round(h * s);
    const g = c.getContext('2d');
    g.scale(s, s);
    g.lineJoin = 'round'; g.lineCap = 'round';
    return { c: c, g: g };
  }
  function rnd(seed) { // 간단한 결정적 난수
    let s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  /* =========================================================
     배경 레이어 ① — 콜로세움 (원경)
     ========================================================= */
  function makeColosseum() {
    const W = 1920, H = 420, S = 1.5;
    const o = mk(W, H, S), g = o.g;
    const baseY = 420;
    const x0 = 360, x1 = 1560, bays = 15, bw = (x1 - x0) / bays;

    // 외벽 전체 실루엣 (나중에 오른쪽 윗부분을 부서진 폐허로 깎아낸다)
    function wallFill(x, y, w, h, top, bottom) {
      const gr = g.createLinearGradient(x, 0, x + w, 0);
      gr.addColorStop(0, top); gr.addColorStop(1, bottom);
      g.fillStyle = gr; g.fillRect(x, y, w, h);
    }
    // tiers: [yTop, yBot, archTopOffset, archH, archW]
    const tiers = [
      { t: 308, b: 420, at: 336, ah: 84, aw: 44, lit: '#e6b278', mid: '#d39a62', sh: '#b57c4a' },
      { t: 215, b: 308, at: 240, ah: 68, aw: 42, lit: '#ebbb85', mid: '#d8a169', sh: '#b9814f' },
      { t: 134, b: 215, at: 158, ah: 57, aw: 40, lit: '#f0c591', mid: '#dea873', sh: '#bf8856' }
    ];
    const attic = { t: 98, b: 134 };

    // 벽면 (좌→우 햇살 그라데이션)
    wallFill(x0, attic.t, x1 - x0, baseY - attic.t, '#dba36b', '#f1c894');

    // 석재 가로 줄눈 텍스처
    const rr = rnd(7);
    g.strokeStyle = 'rgba(120,80,45,.16)'; g.lineWidth = 1.2;
    for (let y = attic.t + 12; y < baseY; y += 16) {
      g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
    }
    g.fillStyle = 'rgba(255,235,200,.10)';
    for (let i = 0; i < 90; i++) {
      g.fillRect(x0 + rr() * (x1 - x0), attic.t + rr() * 300, 14 + rr() * 30, 3);
    }

    // 각 층의 아치 + 기둥
    for (let ti = 0; ti < tiers.length; ti++) {
      const tr = tiers[ti];
      for (let i = 0; i < bays; i++) {
        const cx = x0 + bw * (i + 0.5);
        // 아치 안쪽 (어두운 내부)
        const ag = g.createLinearGradient(0, tr.at, 0, tr.b);
        ag.addColorStop(0, ti === 0 ? '#4a3226' : '#5a3d2c');
        ag.addColorStop(0.55, ti === 0 ? '#6a4a35' : '#7a5740');
        ag.addColorStop(1, '#947055');
        g.fillStyle = ag;
        g.beginPath();
        g.roundRect(cx - tr.aw / 2, tr.at, tr.aw, tr.b - tr.at - 4, [tr.aw / 2, tr.aw / 2, 0, 0]);
        g.fill();
        // 아치 테두리 하이라이트 (왼쪽 위)
        g.strokeStyle = 'rgba(255,232,190,.55)'; g.lineWidth = 2;
        g.beginPath();
        g.arc(cx, tr.at + tr.aw / 2, tr.aw / 2 - 1, Math.PI * 1.05, Math.PI * 1.95);
        g.stroke();
        // 아치 안쪽 위 그늘
        g.fillStyle = 'rgba(30,16,10,.25)';
        g.beginPath();
        g.roundRect(cx - tr.aw / 2 + 2, tr.at + 2, tr.aw - 4, 16, [tr.aw / 2 - 2, tr.aw / 2 - 2, 0, 0]);
        g.fill();
        // 기둥 (베이 사이)
        const px = x0 + bw * i;
        if (i > 0) {
          g.fillStyle = 'rgba(255,238,205,.34)';
          g.fillRect(px - 4, tr.t + 4, 8, tr.b - tr.t - 8);
          g.fillStyle = 'rgba(110,70,40,.28)';
          g.fillRect(px + 2, tr.t + 4, 4, tr.b - tr.t - 8);
        }
      }
      // 엔타블라처 (층 구분 띠)
      g.fillStyle = 'rgba(255,236,200,.65)'; g.fillRect(x0 - 6, tr.t - 6, x1 - x0 + 12, 5);
      g.fillStyle = 'rgba(105,65,35,.45)'; g.fillRect(x0 - 4, tr.t, x1 - x0 + 8, 5);
      g.fillStyle = 'rgba(255,240,210,.30)'; g.fillRect(x0 - 2, tr.t + 5, x1 - x0 + 4, 3);
    }
    // 꼭대기 처마
    g.fillStyle = 'rgba(255,236,200,.7)'; g.fillRect(x0 - 8, attic.t - 5, x1 - x0 + 16, 5);
    g.fillStyle = 'rgba(112,70,38,.5)'; g.fillRect(x0 - 6, attic.t, x1 - x0 + 12, 4);
    // 다락벽 작은 창문
    for (let i = 0; i < bays; i++) {
      if (i % 2 === 0) continue;
      const cx = x0 + bw * (i + 0.5);
      g.fillStyle = '#5a3d2c';
      g.beginPath(); g.roundRect(cx - 9, 108, 18, 17, [9, 9, 0, 0]); g.fill();
      g.strokeStyle = 'rgba(255,230,185,.5)'; g.lineWidth = 1.6;
      g.beginPath(); g.roundRect(cx - 9, 108, 18, 17, [9, 9, 0, 0]); g.stroke();
    }
    // 다락벽 기둥
    for (let i = 0; i <= bays; i++) {
      const px = x0 + bw * i;
      g.fillStyle = 'rgba(255,238,205,.30)'; g.fillRect(px - 3, attic.t + 4, 6, 32);
      g.fillStyle = 'rgba(110,70,40,.25)'; g.fillRect(px + 1, attic.t + 4, 3, 32);
    }
    // 바닥 기단
    g.fillStyle = '#9c6a42'; g.fillRect(x0 - 10, baseY - 12, x1 - x0 + 20, 12);
    g.fillStyle = 'rgba(255,236,200,.4)'; g.fillRect(x0 - 10, baseY - 14, x1 - x0 + 20, 3);

    // ---- 부서진 폐허 실루엣 (오른쪽 위 깎아내기) ----
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    // 오른쪽 큰 계단식 붕괴
    g.beginPath();
    g.moveTo(1338, 80);
    g.lineTo(1338, 134); g.lineTo(1392, 134); g.lineTo(1392, 172);
    g.lineTo(1444, 172); g.lineTo(1444, 215); g.lineTo(1496, 215);
    g.lineTo(1496, 308); g.lineTo(1560, 308); g.lineTo(1560, 80);
    g.closePath(); g.fill();
    // 작은 금 간 자국 (다락벽 한 곳)
    g.beginPath();
    g.moveTo(812, 88); g.lineTo(812, 126); g.lineTo(852, 126); g.lineTo(852, 104); g.lineTo(838, 104); g.lineTo(838, 88);
    g.closePath(); g.fill();
    // 왼쪽 모서리 살짝
    g.beginPath(); g.moveTo(330, 80); g.lineTo(330, 134); g.lineTo(380, 134); g.lineTo(380, 118); g.lineTo(360, 118); g.lineTo(360, 80); g.closePath(); g.fill();
    g.restore();

    // ---- 폐허 위 풀 · 덩굴 ----
    function bush(bx, by, s2) {
      g.fillStyle = '#3f8455';
      g.beginPath(); g.ellipse(bx, by, 16 * s2, 8 * s2, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#56a56c';
      g.beginPath(); g.ellipse(bx - 5 * s2, by - 3 * s2, 9 * s2, 5 * s2, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#2c6540';
      g.beginPath(); g.ellipse(bx + 6 * s2, by + 2 * s2, 8 * s2, 4 * s2, 0, 0, Math.PI * 2); g.fill();
    }
    bush(470, 98, 1.2); bush(656, 98, 0.9); bush(1010, 98, 1.0); bush(1260, 98, 1.15);
    bush(1392, 134, 1.0); bush(1444, 172, 0.9); bush(1496, 215, 0.95); bush(370, 134, 0.8);
    // 덩굴
    g.strokeStyle = '#3f8455'; g.lineWidth = 3.4;
    for (const vx of [1338, 1392, 1444, 812]) {
      for (let k = 0; k < 3; k++) {
        g.beginPath();
        g.moveTo(vx + 4 + k * 7, 136);
        g.quadraticCurveTo(vx + 10 + k * 8 + (k % 2 ? 8 : -8), 158 + k * 4, vx + 5 + k * 8, 176 + k * 6);
        g.stroke();
      }
    }
    return o.c;
  }

  /* =========================================================
     배경 레이어 ② — 로마 소나무 · 사이프러스 · 지붕 (중경)
     ========================================================= */
  function makePines() {
    const W = 1920, H = 460, S = 1.5;
    const o = mk(W, H, S), g = o.g;
    const baseY = 458;

    function rooftop(x, w, h, roofColor) {
      g.fillStyle = '#e3b489';
      g.fillRect(x, baseY - h, w, h);
      g.fillStyle = 'rgba(140,90,55,.35)';
      g.fillRect(x + w - 8, baseY - h, 8, h);
      // 지붕
      g.fillStyle = roofColor || '#c2603f';
      g.beginPath(); g.moveTo(x - 5, baseY - h); g.lineTo(x + w / 2, baseY - h - 16); g.lineTo(x + w + 5, baseY - h); g.closePath(); g.fill();
      // 창문
      g.fillStyle = '#7a5136';
      for (let wx = x + 8; wx < x + w - 8; wx += 16) {
        g.beginPath(); g.roundRect(wx, baseY - h + 10, 6, 10, [3, 3, 0, 0]); g.fill();
      }
    }
    function dome(x, r, h) {
      g.fillStyle = '#d39a6c'; g.fillRect(x - r, baseY - h, r * 2, h);
      g.fillStyle = '#c2603f';
      g.beginPath(); g.arc(x, baseY - h, r, Math.PI, Math.PI * 2); g.fill();
      g.fillStyle = '#8a3f26'; g.fillRect(x - 2, baseY - h - r - 12, 4, 14);
    }
    // 멀리 보이는 로마 지붕들
    rooftop(240, 96, 46); rooftop(560, 70, 38, '#b8532f'); rooftop(880, 110, 52);
    rooftop(1210, 84, 42, '#b8573a'); rooftop(1540, 100, 48);
    dome(1040, 26, 52); dome(700, 20, 40); dome(1730, 22, 44);

    function cypress(x, h) {
      const gr = g.createLinearGradient(x - 14, 0, x + 14, 0);
      gr.addColorStop(0, '#2f6a4c'); gr.addColorStop(0.5, '#245540'); gr.addColorStop(1, '#193d2e');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(x, baseY - h);
      g.quadraticCurveTo(x + 17, baseY - h * 0.55, x + 12, baseY - 6);
      g.lineTo(x - 12, baseY - 6);
      g.quadraticCurveTo(x - 17, baseY - h * 0.55, x, baseY - h);
      g.closePath(); g.fill();
    }

    function pine(x, h, lean, canopyScale) {
      // 줄기
      const topX = x + lean, topY = baseY - h;
      g.fillStyle = '#7c5233';
      g.beginPath();
      g.moveTo(x - 9, baseY);
      g.quadraticCurveTo(x - 5 + lean * 0.4, baseY - h * 0.5, topX - 4, topY);
      g.lineTo(topX + 4, topY);
      g.quadraticCurveTo(x + 6 + lean * 0.4, baseY - h * 0.5, x + 9, baseY);
      g.closePath(); g.fill();
      g.fillStyle = 'rgba(70,40,20,.5)';
      g.beginPath();
      g.moveTo(x + 1, baseY);
      g.quadraticCurveTo(x + 3 + lean * 0.4, baseY - h * 0.5, topX + 1, topY);
      g.lineTo(topX + 4, topY);
      g.quadraticCurveTo(x + 6 + lean * 0.4, baseY - h * 0.5, x + 9, baseY);
      g.closePath(); g.fill();
      // 가지
      g.strokeStyle = '#6b452a'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(topX, topY + 26); g.lineTo(topX - 30 * canopyScale, topY - 6); g.stroke();
      g.beginPath(); g.moveTo(topX, topY + 22); g.lineTo(topX + 34 * canopyScale, topY - 2); g.stroke();

      // 우산 모양 잎 무리
      const c = canopyScale;
      const blobs = [
        [0, -10, 70, 30, '#2f6b4a'],
        [-44, -2, 46, 24, '#2a6044'],
        [44, 0, 46, 24, '#357a54'],
        [-18, -22, 44, 22, '#3f8c60'],
        [22, -20, 40, 20, '#4a9c6c'],
        [-52, 12, 34, 16, '#245239'],
        [52, 13, 34, 16, '#2b5f42'],
        [0, 10, 56, 20, '#2a6044']
      ];
      for (const b of blobs) {
        g.fillStyle = b[4];
        g.beginPath(); g.ellipse(topX + b[0] * c, topY + b[1] * c, b[2] * c, b[3] * c, 0, 0, Math.PI * 2); g.fill();
      }
      // 잎 하이라이트
      g.fillStyle = 'rgba(150,215,150,.28)';
      g.beginPath(); g.ellipse(topX - 20 * c, topY - 24 * c, 26 * c, 10 * c, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(topX + 18 * c, topY - 22 * c, 20 * c, 8 * c, 0, 0, Math.PI * 2); g.fill();
    }

    cypress(60, 150); cypress(360, 120); cypress(800, 170); cypress(1120, 130); cypress(1420, 160); cypress(1760, 140); cypress(1890, 120);
    pine(150, 280, 14, 1.15);
    pine(540, 240, -16, 1.0);
    pine(1010, 300, 18, 1.22);
    pine(1310, 235, -12, 0.95);
    pine(1650, 270, -14, 1.1);
    return o.c;
  }

  /* =========================================================
     배경 레이어 ③ — 가까운 유적 · 기둥 · 부쉬 · 가로등 (근경)
     ========================================================= */
  function makeNear() {
    const W = 1440, H = 280, S = 1.5;
    const o = mk(W, H, S), g = o.g;
    const baseY = 278;

    function bush2(x, s) {
      g.fillStyle = '#2f6b45';
      g.beginPath(); g.ellipse(x, baseY - 18 * s, 30 * s, 20 * s, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#3f8557';
      g.beginPath(); g.ellipse(x - 8 * s, baseY - 26 * s, 20 * s, 14 * s, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#56a56c';
      g.beginPath(); g.ellipse(x + 10 * s, baseY - 30 * s, 14 * s, 10 * s, 0, 0, Math.PI * 2); g.fill();
      // 작은 꽃
      g.fillStyle = '#ff9ec2';
      g.beginPath(); g.arc(x - 4 * s, baseY - 36 * s, 3 * s, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffe27a';
      g.beginPath(); g.arc(x + 16 * s, baseY - 22 * s, 2.6 * s, 0, Math.PI * 2); g.fill();
    }

    function column(x, h, broken) {
      const w = 30;
      // 기단
      g.fillStyle = '#b9a385'; g.fillRect(x - w / 2 - 6, baseY - 12, w + 12, 12);
      g.fillStyle = 'rgba(255,244,220,.5)'; g.fillRect(x - w / 2 - 6, baseY - 12, w + 12, 3);
      // 몸통
      const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      gr.addColorStop(0, '#f3e6cb'); gr.addColorStop(0.5, '#dcc7a4'); gr.addColorStop(1, '#b79f7e');
      g.fillStyle = gr;
      g.fillRect(x - w / 2, baseY - h, w, h - 12);
      // 세로 홈
      g.strokeStyle = 'rgba(120,95,65,.45)'; g.lineWidth = 2;
      for (let fx = x - w / 2 + 7; fx < x + w / 2; fx += 8) {
        g.beginPath(); g.moveTo(fx, baseY - h + 4); g.lineTo(fx, baseY - 12); g.stroke();
      }
      // 부러진 윗면 / 머리장식
      if (broken) {
        g.fillStyle = '#cbb492';
        g.beginPath(); g.moveTo(x - w / 2, baseY - h); g.lineTo(x - 2, baseY - h - 12); g.lineTo(x + 6, baseY - h + 4); g.lineTo(x + w / 2, baseY - h - 4); g.lineTo(x + w / 2, baseY - h); g.closePath(); g.fill();
        g.strokeStyle = '#8e7a5c'; g.lineWidth = 2; g.stroke();
      } else {
        g.fillStyle = '#e9d9bb'; g.fillRect(x - w / 2 - 8, baseY - h - 10, w + 16, 12);
        g.fillStyle = 'rgba(120,95,65,.4)'; g.fillRect(x - w / 2 - 8, baseY - h + 2, w + 16, 3);
      }
    }

    function ruinWall(x, w, h) {
      // 오래된 돌담 + 아치
      const gr = g.createLinearGradient(0, baseY - h, 0, baseY);
      gr.addColorStop(0, '#e2cfae'); gr.addColorStop(1, '#bfa585');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(x, baseY); g.lineTo(x, baseY - h * 0.7); g.lineTo(x + w * 0.16, baseY - h * 0.7);
      g.lineTo(x + w * 0.16, baseY - h); g.lineTo(x + w * 0.78, baseY - h);
      g.lineTo(x + w * 0.78, baseY - h * 0.85); g.lineTo(x + w, baseY - h * 0.85);
      g.lineTo(x + w, baseY); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(120,90,60,.35)'; g.lineWidth = 1.6;
      for (let yy = baseY - h + 14; yy < baseY; yy += 14) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); }
      // 아치문
      g.fillStyle = 'rgba(56,34,24,.85)';
      g.beginPath(); g.roundRect(x + w * 0.36, baseY - h * 0.55, w * 0.3, h * 0.55, [w * 0.15, w * 0.15, 0, 0]); g.fill();
      g.strokeStyle = 'rgba(255,240,210,.5)'; g.lineWidth = 3;
      g.beginPath(); g.arc(x + w * 0.51, baseY - h * 0.55 + w * 0.15, w * 0.15, Math.PI, Math.PI * 2); g.stroke();
    }

    function lamp(x) {
      const h = 148;
      g.strokeStyle = '#3a3f4f'; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, baseY); g.lineTo(x, baseY - h); g.stroke();
      g.lineWidth = 5;
      g.beginPath(); g.moveTo(x, baseY - h + 6); g.quadraticCurveTo(x, baseY - h - 14, x + 18, baseY - h - 10); g.stroke();
      // 등불
      g.save();
      g.shadowColor = 'rgba(255,200,90,.9)'; g.shadowBlur = 22;
      g.fillStyle = '#fff1b8';
      g.beginPath(); g.roundRect(x + 10, baseY - h - 8, 18, 22, 6); g.fill();
      g.restore();
      g.strokeStyle = '#3a3f4f'; g.lineWidth = 3.5;
      g.beginPath(); g.roundRect(x + 10, baseY - h - 8, 18, 22, 6); g.stroke();
      g.fillStyle = '#3a3f4f'; g.fillRect(x + 8, baseY - h - 12, 22, 5);
    }

    function bunting(x, w) {
      // 알록달록 깃발 줄
      g.strokeStyle = 'rgba(80,50,30,.75)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, baseY - 150); g.quadraticCurveTo(x + w / 2, baseY - 118, x + w, baseY - 150); g.stroke();
      const cols = ['#ff6b6b', '#ffd34d', '#5fc9f3', '#8be07a', '#ff9ec2'];
      for (let i = 1; i < 9; i++) {
        const t = i / 9;
        const fx = x + w * t;
        const fy = baseY - 150 + 32 * (1 - Math.pow(2 * t - 1, 2)) * 0.8 + 24 * (1 - Math.sin(t * Math.PI)) * 0.3;
        const py = baseY - 150 + (150 - 118) * 2 * t * (1 - t) * 1.0 + 0;
        const cy = baseY - 150 + (2 * t * (1 - t)) * (150 - 118) * 2;
        g.fillStyle = cols[i % cols.length];
        g.beginPath(); g.moveTo(fx - 8, cy); g.lineTo(fx + 8, cy); g.lineTo(fx, cy + 18); g.closePath(); g.fill();
      }
    }

    ruinWall(40, 150, 128); bush2(230, 1.0); column(322, 150, true); bush2(400, 1.15);
    ruinWall(470, 120, 112); lamp(650); bush2(730, 0.9);
    column(830, 168, false); column(880, 168, false); // 쌍둥이 기둥
    g.fillStyle = '#d8c3a1'; g.fillRect(816, baseY - 190, 78, 14);
    g.fillStyle = 'rgba(120,95,65,.4)'; g.fillRect(816, baseY - 180, 78, 3);
    bush2(980, 1.0); ruinWall(1030, 140, 120); column(1220, 140, true); bush2(1290, 1.1);
    lamp(1380);
    bunting(1030, 140);
    bunting(40, 150);
    return o.c;
  }

  /* =========================================================
     타일 캔버스들
     ========================================================= */
  function makeTiles(tint) {
    const S = 2, T0 = 48;
    const tiles = {};
    function tile(name, draw) {
      const o = mk(T0, T0, S);
      draw(o.g);
      if (tint && /ground|plat|hard|crumble/.test(name)) {       // 챕터마다 돌 색을 조금씩 다르게
        o.g.globalCompositeOperation = 'multiply'; o.g.fillStyle = tint; o.g.beginPath(); o.g.roundRect(0, 0, T0, name === 'crumble' ? 27 : T0, name.startsWith('ground') ? 0 : 6); o.g.fill();
      }
      tiles[name] = o.c;
    }
    const OUT = '#6e4526';

    // 지면 윗면 (코블스톤 + 이끼)
    tile('groundTop', function (g) {
      const bg = g.createLinearGradient(0, 0, 0, T0);
      bg.addColorStop(0, '#d3a373'); bg.addColorStop(1, '#b2835a');
      g.fillStyle = bg; g.fillRect(0, 0, T0, T0);
      // 돌블록 2줄
      const rr = rnd(11);
      function stone(x, y, w, h, c) {
        g.fillStyle = c;
        g.beginPath(); g.roundRect(x + 1.5, y + 1.5, w - 3, h - 3, 5); g.fill();
        g.strokeStyle = 'rgba(110,69,38,.55)'; g.lineWidth = 1.6; g.stroke();
        g.fillStyle = 'rgba(255,240,210,.22)';
        g.beginPath(); g.roundRect(x + 4, y + 3.5, w - 8, 4, 2); g.fill();
      }
      stone(0, 14, 24, 16, '#d8a878'); stone(24, 14, 24, 16, '#cfa072');
      stone(0, 30, 16, 16, '#c99a6c'); stone(16, 30, 18, 16, '#d8aa79'); stone(34, 30, 14, 16, '#c49467');
      // 이끼 윗면
      const mg = g.createLinearGradient(0, 0, 0, 12);
      mg.addColorStop(0, '#8fd164'); mg.addColorStop(1, '#5ea546');
      g.fillStyle = mg;
      g.beginPath(); g.roundRect(0, 0, T0, 9, 3); g.fill();
      g.fillStyle = '#4c8f3b';
      g.beginPath(); g.arc(8, 10, 4.5, 0, Math.PI); g.fill();
      g.beginPath(); g.arc(27, 11, 5.5, 0, Math.PI); g.fill();
      g.beginPath(); g.arc(42, 10, 4, 0, Math.PI); g.fill();
      g.fillStyle = 'rgba(220,255,170,.75)';
      g.fillRect(2, 1.5, T0 - 4, 2.4);
      // 작은 풀꽃
      g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(15 + rr() * 10, 4.5, 1.8, 0, 7); g.fill();
    });

    // 지면 속 (건축 석재)
    tile('groundFill', function (g) {
      g.fillStyle = '#a67b54'; g.fillRect(0, 0, T0, T0);
      g.fillStyle = 'rgba(80,50,28,.28)'; g.fillRect(0, 0, T0, 2);
      const rr = rnd(23);
      for (let row = 0; row < 2; row++) {
        for (let i = 0; i < 2; i++) {
          const x = i * 24 + (row % 2 ? 12 : 0);
          const c = rr() > 0.5 ? '#b88a61' : '#9f7650';
          g.fillStyle = c;
          g.fillRect(x + 1, row * 24 + 2, Math.min(22, T0 - x - 1), 21);
          g.fillStyle = 'rgba(255,235,200,.14)';
          g.fillRect(x + 1, row * 24 + 2, Math.min(22, T0 - x - 1), 3);
        }
      }
      g.strokeStyle = 'rgba(70,45,25,.42)'; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(0, 24); g.lineTo(T0, 24); g.moveTo(24, 0); g.lineTo(24, 24); g.moveTo(0, 48); g.lineTo(0, 24); g.stroke();
    });

    // 떠 있는 대리석 발판
    tile('plat', function (g) {
      // 바닥 그림자
      g.fillStyle = 'rgba(40,20,10,.35)'; g.beginPath(); g.roundRect(2, 6, T0 - 4, T0 - 8, 8); g.fill();
      // 몸체
      const gr = g.createLinearGradient(0, 0, 0, T0);
      gr.addColorStop(0, '#f5e7cb'); gr.addColorStop(0.22, '#e3cca4'); gr.addColorStop(0.8, '#c2a07a'); gr.addColorStop(1, '#9a7a58');
      g.fillStyle = gr;
      g.beginPath(); g.roundRect(0, 0, T0, T0 - 4, [6, 6, 8, 8]); g.fill();
      g.strokeStyle = OUT; g.lineWidth = 2.6; g.stroke();
      // 윗면 하이라이트
      g.fillStyle = 'rgba(255,252,240,.75)'; g.beginPath(); g.roundRect(3, 2.5, T0 - 6, 5, 3); g.fill();
      // 세로 홈 장식
      g.strokeStyle = 'rgba(110,80,50,.4)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(16, 12); g.lineTo(16, T0 - 12); g.moveTo(32, 12); g.lineTo(32, T0 - 12); g.stroke();
      // 금 장식 점
      g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(24, 24, 3.4, 0, 7); g.fill();
      g.strokeStyle = '#8a5312'; g.lineWidth = 1.2; g.stroke();
    });

    // 금이 간 발판
    tile('crumble', function (g) {
      g.fillStyle = '#d9b98c'; g.beginPath(); g.roundRect(1, 1, T0 - 2, 26, 6); g.fill(); g.strokeStyle = OUT; g.lineWidth = 2.6; g.stroke();
      g.fillStyle = 'rgba(255,250,235,.6)'; g.fillRect(5, 4, T0 - 10, 3);
      g.strokeStyle = '#6e4526'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(14, 2); g.lineTo(20, 11); g.lineTo(13, 18); g.lineTo(18, 26); g.moveTo(34, 2); g.lineTo(29, 12); g.lineTo(36, 26); g.stroke();
    });

    // 벽돌 (테라코타)
    function drawBrick(g, withCoin) {
      const gr = g.createLinearGradient(0, 0, 0, T0);
      gr.addColorStop(0, '#d58048'); gr.addColorStop(1, '#a8552a');
      g.fillStyle = gr;
      g.beginPath(); g.roundRect(1.5, 1.5, T0 - 3, T0 - 3, 6); g.fill();
      g.strokeStyle = '#5f2f14'; g.lineWidth = 2.6; g.stroke();
      // 벽돌 줄눈
      g.strokeStyle = 'rgba(80,35,12,.65)'; g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(2, 24.5); g.lineTo(T0 - 2, 24.5);
      g.moveTo(24, 2.5); g.lineTo(24, 24);
      g.moveTo(12, 25); g.lineTo(12, T0 - 2);
      g.moveTo(36, 25); g.lineTo(36, T0 - 2);
      g.stroke();
      // 하이라이트
      g.fillStyle = 'rgba(255,215,170,.35)';
      g.beginPath(); g.roundRect(5, 4.5, 17, 3.5, 2); g.fill();
      g.beginPath(); g.roundRect(27, 4.5, 16, 3.5, 2); g.fill();
      g.beginPath(); g.roundRect(14, 27.5, 20, 3.5, 2); g.fill();
      if (withCoin) {
        g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(24, 36, 6.5, 0, 7); g.fill();
        g.strokeStyle = '#8a5312'; g.lineWidth = 1.8; g.stroke();
        g.fillStyle = '#b9740e'; g.beginPath(); g.arc(24, 36, 2.4, 0, 7); g.fill();
      }
    }
    tile('brick', function (g) { drawBrick(g, false); });
    tile('coinbrick', function (g) { drawBrick(g, true); });

    // ? 보물 상자 블록
    tile('qblock', function (g) {
      const gr = g.createLinearGradient(0, 0, 0, T0);
      gr.addColorStop(0, '#ffe680'); gr.addColorStop(0.5, '#ffc63a'); gr.addColorStop(1, '#e8941a');
      g.fillStyle = gr;
      g.beginPath(); g.roundRect(2, 2, T0 - 4, T0 - 4, 8); g.fill();
      g.strokeStyle = '#7a4708'; g.lineWidth = 3; g.stroke();
      // 안쪽 베벨
      g.strokeStyle = 'rgba(255,248,200,.85)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(6, 14); g.lineTo(6, 6); g.lineTo(14, 6); g.stroke();
      g.strokeStyle = 'rgba(150,84,10,.55)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(T0 - 6, T0 - 14); g.lineTo(T0 - 6, T0 - 6); g.lineTo(T0 - 14, T0 - 6); g.stroke();
      // 모서리 리벳
      g.fillStyle = '#fff0b0';
      for (const [rx, ry] of [[9, 9], [T0 - 9, 9], [9, T0 - 9], [T0 - 9, T0 - 9]]) {
        g.beginPath(); g.arc(rx, ry, 2.2, 0, 7); g.fill();
      }
      // ?
      g.font = '900 30px "Malgun Gothic","Apple SD Gothic Neo",Arial,sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = 'rgba(122,71,8,.55)';
      g.fillText('?', 24.5, 26.5);
      g.fillStyle = '#fffdf0';
      g.fillText('?', 24, 25.5);
    });

    // 다 쓴 블록
    tile('used', function (g) {
      const gr = g.createLinearGradient(0, 0, 0, T0);
      gr.addColorStop(0, '#b3a48c'); gr.addColorStop(1, '#857662');
      g.fillStyle = gr;
      g.beginPath(); g.roundRect(2, 2, T0 - 4, T0 - 4, 8); g.fill();
      g.strokeStyle = '#4f4436'; g.lineWidth = 3; g.stroke();
      g.strokeStyle = 'rgba(255,250,235,.35)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(6, 14); g.lineTo(6, 6); g.lineTo(14, 6); g.stroke();
      g.fillStyle = 'rgba(70,60,45,.6)';
      for (const [rx, ry] of [[9, 9], [T0 - 9, 9], [9, T0 - 9], [T0 - 9, T0 - 9]]) {
        g.beginPath(); g.arc(rx, ry, 2.2, 0, 7); g.fill();
      }
    });

    // 단단한 돌 블록
    tile('hard', function (g) {
      const gr = g.createLinearGradient(0, 0, 0, T0);
      gr.addColorStop(0, '#e6dac2'); gr.addColorStop(1, '#b5a488');
      g.fillStyle = gr;
      g.beginPath(); g.roundRect(1.5, 1.5, T0 - 3, T0 - 3, 5); g.fill();
      g.strokeStyle = '#6a5a42'; g.lineWidth = 2.6; g.stroke();
      g.strokeStyle = 'rgba(120,100,70,.35)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(4, 24); g.lineTo(T0 - 4, 24); g.moveTo(24, 4); g.lineTo(24, 24); g.stroke();
      g.fillStyle = 'rgba(255,250,235,.55)'; g.fillRect(4, 4, T0 - 8, 3);
    });

    return tiles;
  }

  /* =========================================================
     구름 정의
     ========================================================= */
  const clouds = [
    { x: 120, y: 70, s: 1.0, v: 6 }, { x: 560, y: 130, s: 1.35, v: 4 },
    { x: 900, y: 52, s: 0.8, v: 8 }, { x: 1350, y: 100, s: 1.15, v: 5 },
    { x: 1750, y: 150, s: 0.9, v: 7 }, { x: 2200, y: 80, s: 1.2, v: 5 }
  ];

  global.Level = {
    TILE, ROWS, VIEW_W, VIEW_H, GROUND_TOP_ROW, T, buildLevel, chapters, defineChapter,
    makeColosseum, makePines, makeNear, makeTiles, clouds, mk, rnd
  };
})(window);
