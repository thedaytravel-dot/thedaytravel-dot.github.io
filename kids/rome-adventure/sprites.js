/* =========================================================
   sprites.js — 토깽이 · 번개맨 스프라이트 + 적 · 아이템 드로잉
   ========================================================= */
(function (global) {
  'use strict';

  /* ---------- 그리기 도우미 ---------- */
  // 외곽선을 먼저 그리고(굵게) 그 위에 색을 채워 깔끔한 외곽선을 만든다.
  function paint(g, outline, shapes, lw) {
    lw = lw == null ? 3.2 : lw;
    g.save();
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.strokeStyle = outline;
    g.lineWidth = lw * 2;
    for (let i = 0; i < shapes.length; i++) { shapes[i].path(g); g.stroke(); }
    for (let i = 0; i < shapes.length; i++) {
      const s = shapes[i];
      g.fillStyle = typeof s.fill === 'function' ? s.fill(g) : s.fill;
      s.path(g); g.fill();
    }
    g.restore();
  }
  function ell(cx, cy, rx, ry, rot) {
    return function (c) { c.beginPath(); c.ellipse(cx, cy, rx, ry, rot || 0, 0, Math.PI * 2); };
  }
  function rrect(x, y, w, h, r) {
    return function (c) { c.beginPath(); c.roundRect(x, y, w, h, r); };
  }
  function poly(pts) {
    return function (c) {
      c.beginPath();
      c.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
      c.closePath();
    };
  }
  function circle(g, x, y, r, fill, stroke, lw) {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); }
    if (fill) { g.fillStyle = fill; g.fill(); }
  }

  const TAU = Math.PI * 2;
  const mix = (p, q, k) => p + (q - p) * k;
  // 동작별 그림 수 (많을수록 부드러움). jump: 박차기→정점, fire: 반동→제자리, 나머지는 반복
  const POSES = { idle: 12, walk: 12, jump: 5, fall: 4, fire: 4, hurt: 4, win: 8 };
  const wave = (pose, f) => Math.sin((f / POSES[pose]) * TAU);

  /* =========================================================
     토깽이 (리안) — 하얗고 복슬복슬한 토끼 (앱 프로필 hero-rian.jpg 모습: 큰 머리 · 통통한 볼 · 벌어진 귀)
     ========================================================= */
  function drawRabbit(g, pose, f, powered) {
    const OUT = '#6a5272';
    const PINK = '#ffb3c9', PINK_D = '#f58cb0';
    const EYE = '#2a1e33';

    let bob = 0, lean = 0, earL = -0.27, earR = 0.27;
    let eyeK = 1, eyeMode = 'open', mouth = 'smile';
    let armL = { x: -10, y: -31, a: -0.95 }, armR = { x: 10, y: -31, a: 0.95 };   // 앞으로 모은 손
    let footL = { x: -12, y: -7, lift: 0 }, footR = { x: 12, y: -7, lift: 0 };

    const w = wave(pose, f), k = f / (POSES[pose] - 1);
    if (pose === 'idle') {
      bob = -1 - w;
      earL += w * 0.05; earR -= wave(pose, f + 2) * 0.05;
      if (f === 9) eyeK = 0.14;
      armL.y += 0.8 + w; armR.y += 0.8 + w;
    } else if (pose === 'walk') {
      const ph = (f / POSES.walk) * TAU, c = Math.cos(ph);
      bob = -Math.abs(w) * 5 - 1;
      lean = 0.09;
      footL.x = -12 + c * 12; footL.lift = Math.max(0, -w) * 10;
      footR.x = 12 - c * 12; footR.lift = Math.max(0, w) * 10;
      armL = { x: -21 - c * 6, y: -31 - Math.abs(w) * 3, a: 0.5 + c * 0.35 };
      armR = { x: 21 - c * 6, y: -31 - Math.abs(c) * 3, a: -0.5 + c * 0.35 };
      earL = -0.36 + Math.sin(ph * 2) * 0.12;
      earR = 0.16 + Math.sin(ph * 2 + 0.7) * 0.12;
    } else if (pose === 'jump') {
      footL = { x: -12, y: mix(-3, -14, k), lift: 0 }; footR = { x: 12, y: mix(-5, -11, k), lift: 0 };
      armL = { x: -33, y: mix(-34, -47, k), a: mix(0.5, -1, k) }; armR = { x: 33, y: mix(-34, -47, k), a: mix(-0.5, 1, k) };
      earL = mix(-0.75, -0.3, k); earR = mix(-0.2, 0.2, k); mouth = 'o';
    } else if (pose === 'fall') {
      footL = { x: -15, y: -7 + w * 2, lift: 0 }; footR = { x: 15, y: -7 - w * 2, lift: 0 };
      armL = { x: -33, y: -43 + w * 4, a: -1.15 + w * 0.2 }; armR = { x: 33, y: -43 + w * 4, a: 1.15 - w * 0.2 };
      earL = -0.12 + w * 0.1; earR = 0.4 - w * 0.1; mouth = 'o';
    } else if (pose === 'fire') {
      armR = { x: mix(27, 35, k), y: -38, a: 1.35 }; armL = { x: -21, y: -31, a: 0.5 };
      lean = mix(-0.12, 0.05, k); mouth = 'open'; earL = mix(-0.1, -0.35, k); earR = mix(0.45, 0.12, k);
    } else if (pose === 'hurt') {
      eyeMode = 'x'; mouth = 'o'; lean = -0.1 + w * 0.07;
      earL = -0.42 + w * 0.12; earR = 0.34 + w * 0.12;
      armL = { x: -33, y: -42 + w * 4, a: -1.0 }; armR = { x: 33, y: -42 - w * 4, a: 1.0 };
    } else if (pose === 'win') {
      bob = -3;
      armL = { x: -37, y: -50 + w * 5, a: -0.7 + w * 0.25 }; armR = { x: 37, y: -50 - w * 5, a: 0.7 + w * 0.25 };
      eyeMode = 'happy'; mouth = 'open';
      earL = -0.2 + w * 0.1; earR = 0.2 + w * 0.1;
      footL = { x: -13, y: -10, lift: 0 }; footR = { x: 13, y: -10, lift: 0 };
    }

    g.save();
    g.translate(0, bob);
    g.rotate(lean);

    const furGrad = function (c2) {
      const gr = c2.createLinearGradient(0, -60, 0, -2);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.72, '#fbf8ff'); gr.addColorStop(1, '#e6dff3');
      return gr;
    };

    // 꼬리
    paint(g, OUT, [{ path: ell(-23, -17, 9.5, 9), fill: '#ffffff' }], 3);

    // 발
    paint(g, OUT, [
      { path: ell(footL.x, footL.y - footL.lift, 11, 7.5), fill: '#f6f1ff' },
      { path: ell(footR.x, footR.y - footR.lift, 11, 7.5), fill: '#f6f1ff' }
    ], 3);
    // 발가락 핑크 패드
    g.fillStyle = 'rgba(255,170,196,.75)';
    for (const ft of [footL, footR]) {
      g.beginPath(); g.ellipse(ft.x + 2.5, ft.y - ft.lift + 1.5, 4.2, 2.6, 0, 0, TAU); g.fill();
    }

    // 몸통 (작고 동글)
    paint(g, OUT, [{ path: ell(0, -27, 23, 23), fill: furGrad }], 3);
    g.fillStyle = 'rgba(255,240,247,.95)';
    g.beginPath(); g.ellipse(0, -22, 14, 14, 0, 0, TAU); g.fill();

    // 팔(앞발)
    function arm(a) {
      g.save();
      g.translate(a.x, a.y);
      g.rotate(a.a);
      paint(g, OUT, [{ path: ell(0, 0, 7.2, 10), fill: '#ffffff' }], 2.6);
      g.restore();
    }
    arm(armL); arm(armR);

    // 귀 (끝이 둥근 잎 모양, 머리 뒤에 그려서 뿌리가 자연스럽게)
    function leaf(w, top, bottom) {
      return function (c2) {
        c2.beginPath(); c2.moveTo(0, bottom);
        c2.bezierCurveTo(-w * 1.25, bottom - 14, -w * 1.2, top, 0, top);
        c2.bezierCurveTo(w * 1.2, top, w * 1.25, bottom - 14, 0, bottom);
        c2.closePath();
      };
    }
    function ear(bx, by, ang) {
      g.save();
      g.translate(bx, by); g.rotate(ang);
      paint(g, OUT, [{ path: leaf(14, -54, 12), fill: '#ffffff' }], 3);
      g.fillStyle = PINK; leaf(8, -46, 4)(g); g.fill();
      g.restore();
    }
    ear(-15, -88, earL); ear(15, -88, earR);

    // 머리 (크고 납작한 찹쌀떡 모양 + 통통한 볼)
    paint(g, OUT, [
      { path: ell(0, -68, 33, 28), fill: furGrad },
      { path: ell(-24, -57, 13, 12), fill: furGrad },
      { path: ell(24, -57, 13, 12), fill: furGrad },
      { path: ell(-3, -95, 6, 4.5, -0.4), fill: '#ffffff' },
      { path: ell(4, -95, 5, 4, 0.3), fill: '#ffffff' }
    ], 3);

    // 볼터치
    g.fillStyle = 'rgba(255,150,180,.6)';
    for (const bx of [-26, 26]) { g.beginPath(); g.ellipse(bx, -55, 7, 4.8, 0, 0, TAU); g.fill(); }

    // 눈
    function eye(ex, ey) {
      if (eyeMode === 'open') {
        g.save(); g.translate(ex, ey); g.scale(1, eyeK);
        g.fillStyle = EYE; g.beginPath(); g.ellipse(0, 0, 6.8, 8.4, 0, 0, TAU); g.fill();
        g.restore();
        if (eyeK > 0.5) {
          g.fillStyle = '#ffffff';
          g.beginPath(); g.arc(ex - 2.2, ey - 3, 2.9, 0, TAU); g.fill();
          g.fillStyle = 'rgba(255,255,255,.85)';
          g.beginPath(); g.arc(ex + 2.2, ey + 3.4, 1.5, 0, TAU); g.fill();
        } else {
          g.strokeStyle = EYE; g.lineWidth = 2.6; g.lineCap = 'round';
          g.beginPath(); g.moveTo(ex - 5, ey + 0.5); g.quadraticCurveTo(ex, ey + 2.4, ex + 5, ey + 0.5); g.stroke();
        }
      } else if (eyeMode === 'happy') {
        g.strokeStyle = EYE; g.lineWidth = 3; g.lineCap = 'round';
        g.beginPath(); g.arc(ex, ey + 2, 5.6, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
      } else if (eyeMode === 'x') {
        g.strokeStyle = EYE; g.lineWidth = 3.2; g.lineCap = 'round';
        g.beginPath(); g.moveTo(ex - 4.5, ey - 4.5); g.lineTo(ex + 4.5, ey + 4.5);
        g.moveTo(ex + 4.5, ey - 4.5); g.lineTo(ex - 4.5, ey + 4.5); g.stroke();
      }
    }
    eye(-15.5, -66); eye(15.5, -66);

    g.save();
    g.translate(0, -58); g.scale(0.85, 0.85); g.translate(0, 59);   // 코·입은 작게
    // 코
    g.fillStyle = PINK_D;
    g.beginPath(); g.ellipse(0, -59, 3.8, 3, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.5)';
    g.beginPath(); g.ellipse(-1.2, -60, 1.4, 0.9, 0, 0, TAU); g.fill();

    // 입
    if (mouth === 'smile') {
      g.strokeStyle = OUT; g.lineWidth = 2.4; g.lineCap = 'round';
      g.beginPath(); g.arc(-3.3, -54.5, 3.5, 0.12 * Math.PI, 0.88 * Math.PI); g.stroke();
      g.beginPath(); g.arc(3.3, -54.5, 3.5, 0.12 * Math.PI, 0.88 * Math.PI); g.stroke();
    } else if (mouth === 'open') {
      g.fillStyle = '#c9425c';
      g.beginPath(); g.ellipse(0, -51, 5.2, 5.6, 0, 0, TAU); g.fill();
      g.fillStyle = '#ff8fa8';
      g.beginPath(); g.ellipse(0, -48.6, 3.2, 2.4, 0, 0, TAU); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.roundRect(-3.2, -56, 6.4, 2, 1); g.fill();
    } else {
      g.fillStyle = '#c9425c';
      g.beginPath(); g.ellipse(0, -52.5, 3.2, 4, 0, 0, TAU); g.fill();
    }
    g.restore();

    // ----- 불꽃 파워 장식: 월계관 + 빨간 스카프 -----
    if (powered) {
      g.save(); g.translate(0, 15);
      // 스카프 (목)
      paint(g, '#7d1a24', [{ path: rrect(-21, -58, 42, 11, 5.5), fill: '#e63946' }], 2.2);
      // 스카프 자락
      paint(g, '#7d1a24', [{
        path: function (c) {
          c.beginPath();
          c.moveTo(-12, -54);
          c.quadraticCurveTo(-26, -50, -36, -44);
          c.quadraticCurveTo(-42, -50, -46, -42);
          c.quadraticCurveTo(-36, -32, -22, -44);
          c.quadraticCurveTo(-20, -48, -12, -48);
          c.closePath();
        }, fill: '#f14b57'
      }], 2.2);
      g.restore();
      // 월계관
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (1.12 + (i / 8) * 0.76) * -1 + Math.PI * 0.0;
        const ang = -Math.PI * 1.02 + (i / 8) * Math.PI * 1.04;
        const px = Math.cos(ang) * 33, py = -70 + Math.sin(ang) * 27;
        g.save(); g.translate(px, py); g.rotate(ang + Math.PI / 2 + (i % 2 ? 0.5 : -0.5));
        paint(g, '#a8650a', [{ path: ell(0, 0, 5.4, 3.1), fill: i % 2 ? '#ffd23f' : '#ffb81f' }], 1.7);
        g.restore();
      }
    }

    g.restore();
  }

  /* =========================================================
     번개맨 (제이) — 파란 헬멧 + 번개 + 주황 망토
     ========================================================= */
  function drawLightning(g, pose, f, powered) {
    const OUT = '#142252';
    const BLUE = '#2374f5', BLUE_D = '#1650c6', BLUE_L = '#63a5ff';
    const YEL = '#ffd12e', YEL_D = '#b9770a';
    const CAPE = '#ff7a2f', CAPE_D = '#e04a1a';
    const SKIN = '#ffd9b8', SKIN_OUT = '#8a5226';

    let bob = 0, lean = 0;
    let eyeMode = 'open', mouth = 'smile';
    let armL = { x: -22, y: -48, hx: -28, hy: -32 }, armR = { x: 22, y: -48, hx: 28, hy: -32 };
    let legL = { x: -11, y: -8, lift: 0 }, legR = { x: 11, y: -8, lift: 0 };
    let capeW = 0, boltGlow = 0;

    const w = wave(pose, f), k = f / (POSES[pose] - 1);
    if (pose === 'idle') {
      bob = -0.8 - w * 0.8;
      if (f === 9) eyeMode = 'blink';
      capeW = wave(pose, f + 2) * 4;
      armL.hy += w; armR.hy += w;
    } else if (pose === 'walk') {
      const ph = (f / POSES.walk) * TAU, c = Math.cos(ph);
      bob = -Math.abs(w) * 4.5 - 1;
      lean = 0.1;
      legL.x = -11 + c * 12; legL.lift = Math.max(0, -w) * 9;
      legR.x = 11 - c * 12; legR.lift = Math.max(0, w) * 9;
      armL.hx = -27 - c * 10; armL.hy = -33 - Math.abs(c) * 5;
      armR.hx = 27 - c * 10; armR.hy = -33 - Math.abs(c) * 5;
      capeW = -7 + Math.sin(ph * 2) * 6;
    } else if (pose === 'jump') {
      legL = { x: -12, y: mix(-4, -15, k), lift: 0 }; legR = { x: 12, y: mix(-7, -11, k), lift: 0 };
      // 한 손을 번쩍 드는 히어로 점프
      armL = { x: -20, y: -50, hx: mix(-30, -31, k), hy: mix(-30, -44, k) }; armR = { x: 20, y: -50, hx: mix(28, 31, k), hy: mix(-58, -66, k) };
      capeW = mix(12, -4, k); mouth = 'open';
    } else if (pose === 'fall') {
      legL = { x: -14, y: -8 + w * 2, lift: 0 }; legR = { x: 14, y: -8 - w * 2, lift: 0 };
      armL = { x: -22, y: -48, hx: -36, hy: -52 + w * 4 }; armR = { x: 22, y: -48, hx: 36, hy: -52 - w * 4 };
      capeW = -14 + w * 5; mouth = 'o';
    } else if (pose === 'fire') {
      armR = { x: 18, y: -46, hx: mix(32, 41, k), hy: -46 }; armL = { x: -22, y: -48, hx: -30, hy: -34 };
      lean = mix(-0.12, 0.04, k); mouth = 'open'; capeW = mix(-12, 4, k); boltGlow = 1;
    } else if (pose === 'hurt') {
      eyeMode = 'x'; mouth = 'o'; lean = -0.1 + w * 0.07;
      armL = { x: -22, y: -50, hx: -34, hy: -58 + w * 4 }; armR = { x: 22, y: -50, hx: 34, hy: -58 - w * 4 };
      capeW = -6 + w * 5;
    } else if (pose === 'win') {
      bob = -3;
      armL = { x: -20, y: -52, hx: -28, hy: -67 + w * 4 }; armR = { x: 20, y: -52, hx: 28, hy: -67 - w * 4 };
      eyeMode = 'happy'; mouth = 'open'; capeW = w * 6;
      legL = { x: -12, y: -11, lift: 0 }; legR = { x: 12, y: -11, lift: 0 };
    }

    g.save();
    g.translate(0, bob);
    g.rotate(lean);

    // ---- 망토 (뒤) ----
    (function cape() {
      g.save();
      const w1 = capeW, w2 = capeW * 1.4;
      g.beginPath();
      g.moveTo(4, -72);
      g.quadraticCurveTo(-25, -74 + w1 * 0.4, -40, -48 + w1);
      g.quadraticCurveTo(-50, -32 + w1, -48 - w2 * 0.3, -16 + w1 * 0.7);
      g.quadraticCurveTo(-34, -22 + w1 * 0.5, -24, -22);
      g.quadraticCurveTo(-16, -40, -8, -58);
      g.closePath();
      const cg = g.createLinearGradient(-40, -70, -10, -20);
      cg.addColorStop(0, CAPE); cg.addColorStop(1, CAPE_D);
      g.fillStyle = cg; g.fill();
      g.strokeStyle = '#7a2408'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke();
      // 망토 주름
      g.strokeStyle = 'rgba(120,30,5,.45)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(-6, -64); g.quadraticCurveTo(-24, -52 + w1 * 0.5, -36, -26 + w1 * 0.7); g.stroke();
      g.restore();
    })();

    // ---- 다리 + 부츠 ----
    function leg(L) {
      const by = L.y - L.lift;
      paint(g, OUT, [
        { path: rrect(L.x - 8, by - 16, 16, 17, 5), fill: BLUE },
      ], 2.9);
      // 부츠 (아래 파란 부분)
      paint(g, OUT, [{ path: rrect(L.x - 9.5, by - 7, 19, 10, 4.5), fill: BLUE_D }], 2.6);
      // 노란 커프스
      g.fillStyle = YEL;
      g.beginPath(); g.roundRect(L.x - 8.4, by - 10.5, 16.8, 4.4, 2.2); g.fill();
      g.strokeStyle = YEL_D; g.lineWidth = 1.4; g.stroke();
    }
    leg(legL); leg(legR);

    // ---- 몸통 (슈트) ----
    paint(g, OUT, [{ path: ell(0, -40, 20.5, 22), fill: function (c) {
      const gr = c.createLinearGradient(-18, -58, 16, -20);
      gr.addColorStop(0, BLUE_L); gr.addColorStop(0.45, BLUE); gr.addColorStop(1, BLUE_D);
      return gr;
    }}], 3.2);
    // 가슴 번개 마크
    (function chestBolt() {
      g.save();
      g.translate(0, -41);
      g.beginPath();
      g.moveTo(1.5, -13.5); g.lineTo(-8.5, 1.5); g.lineTo(-1.5, 1.5); g.lineTo(-4.5, 13.5);
      g.lineTo(8.5, -3.5); g.lineTo(1.5, -3.5); g.lineTo(5, -13.5); g.closePath();
      g.fillStyle = YEL; g.fill();
      g.strokeStyle = YEL_D; g.lineWidth = 1.8; g.lineJoin = 'round'; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(1, -10); g.lineTo(-3.5, -1); g.stroke();
      g.restore();
    })();

    // ---- 팔 + 장갑 ----
    function arm(A) {
      const sx = A.x, sy = A.y;
      g.save();
      g.lineCap = 'round';
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(A.hx, A.hy);
      g.strokeStyle = OUT; g.lineWidth = 15; g.stroke();
      g.strokeStyle = BLUE; g.lineWidth = 10; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 3.5;
      g.beginPath(); g.moveTo(sx, sy - 2); g.lineTo(A.hx, A.hy - 2); g.stroke();
      g.restore();
      // 장갑
      paint(g, OUT, [{ path: ell(A.hx, A.hy, 7.6, 7.6), fill: '#ffffff' }], 2.6);
      g.fillStyle = 'rgba(190,205,230,.55)';
      g.beginPath(); g.arc(A.hx + 1.5, A.hy + 1.8, 3.2, 0, TAU); g.fill();
    }
    arm(armL); arm(armR);

    // ---- 머리 (얼굴) ----
    paint(g, SKIN_OUT, [
      { path: ell(-19, -76, 4.5, 5), fill: SKIN },
      { path: ell(19, -76, 4.5, 5), fill: SKIN },
      { path: ell(0, -76, 20, 19.5), fill: SKIN }
    ], 2.8);

    // 입
    if (mouth === 'smile') {
      g.save(); g.translate(0, -66.5);
      g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(0, 9.5, 8, 0); g.closePath();
      g.fillStyle = '#7a2a2a'; g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-6, 0, 12, 2.4, 1.2); g.fill();
      g.fillStyle = '#ff8a95'; g.beginPath(); g.ellipse(0, 4.4, 4.4, 2.6, 0, 0, TAU); g.fill();
      g.restore();
    } else if (mouth === 'open') {
      g.save(); g.translate(0, -66);
      g.beginPath(); g.ellipse(0, 0, 6.6, 5.4, 0, 0, TAU);
      g.fillStyle = '#7a2a2a'; g.fill();
      g.fillStyle = '#ff8a95'; g.beginPath(); g.ellipse(0, 2.2, 4, 2.4, 0, 0, TAU); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-5, -5.4, 10, 2.4, 1.2); g.fill();
      g.restore();
    } else {
      g.fillStyle = '#7a2a2a';
      g.beginPath(); g.ellipse(0, -65, 3.4, 4.2, 0, 0, TAU); g.fill();
    }

    // 볼터치
    g.fillStyle = 'rgba(255,130,130,.35)';
    g.beginPath(); g.ellipse(-15, -66, 4.5, 2.8, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(15, -66, 4.5, 2.8, 0, 0, TAU); g.fill();

    // ---- 고글 (렌즈 + 눈) ----
    g.save();
    g.beginPath(); g.roundRect(-23.5, -91, 47, 21, 10.5);
    g.fillStyle = 'rgba(255,232,190,.20)'; g.fill();
    g.strokeStyle = '#ff9d2e'; g.lineWidth = 4.2; g.stroke();
    g.strokeStyle = '#b85f0a'; g.lineWidth = 1.1; g.stroke();
    // 렌즈 하이라이트
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2;
    g.beginPath(); g.arc(-9, -82, 13.5, Math.PI * 1.14, Math.PI * 1.36); g.stroke();
    // 콧등 브릿지
    g.strokeStyle = '#ff9d2e'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, -90); g.lineTo(0, -71); g.stroke();
    g.restore();

    // 눈
    function eye(ex, ey) {
      if (eyeMode === 'open' || eyeMode === 'blink') {
        g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(ex, ey, 6.6, 7, 0, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(90,50,15,.45)'; g.lineWidth = 1.2; g.stroke();
        if (eyeMode === 'open') {
          g.fillStyle = '#6b3d16'; g.beginPath(); g.arc(ex, ey + 0.5, 4.6, 0, TAU); g.fill();
          g.fillStyle = '#22140a'; g.beginPath(); g.arc(ex, ey + 0.5, 2.5, 0, TAU); g.fill();
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ex - 1.9, ey - 1.8, 1.8, 0, TAU); g.fill();
        } else {
          g.strokeStyle = '#6b3d16'; g.lineWidth = 2.2; g.lineCap = 'round';
          g.beginPath(); g.moveTo(ex - 5, ey); g.quadraticCurveTo(ex, ey + 2.2, ex + 5, ey); g.stroke();
        }
      } else if (eyeMode === 'happy') {
        g.strokeStyle = '#6b3d16'; g.lineWidth = 2.8; g.lineCap = 'round';
        g.beginPath(); g.arc(ex, ey + 1.5, 5, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
      } else if (eyeMode === 'x') {
        g.strokeStyle = '#6b3d16'; g.lineWidth = 2.8; g.lineCap = 'round';
        g.beginPath(); g.moveTo(ex - 4.2, ey - 4.2); g.lineTo(ex + 4.2, ey + 4.2);
        g.moveTo(ex + 4.2, ey - 4.2); g.lineTo(ex - 4.2, ey + 4.2); g.stroke();
      }
    }
    eye(-10.5, -80.5); eye(10.5, -80.5);

    // ---- 헬멧 ----
    (function helmet() {
      // 돔 (눈썹 위에서 딱 멈춘다)
      g.beginPath();
      g.arc(0, -88, 24.5, Math.PI * 1.02, Math.PI * 1.98);
      g.quadraticCurveTo(24.5, -84.5, 15, -87);
      g.lineTo(-15, -87);
      g.quadraticCurveTo(-24.5, -84.5, -24.5, -88);
      g.closePath();
      const hg = g.createLinearGradient(-20, -110, 20, -84);
      hg.addColorStop(0, BLUE_L); hg.addColorStop(0.5, BLUE); hg.addColorStop(1, BLUE_D);
      g.fillStyle = hg; g.fill();
      g.strokeStyle = OUT; g.lineWidth = 3.2; g.lineJoin = 'round'; g.stroke();
      // 하이라이트
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3;
      g.beginPath(); g.arc(0, -88, 17.5, Math.PI * 1.2, Math.PI * 1.42); g.stroke();
      // 노란 테두리 밴드
      g.strokeStyle = YEL; g.lineWidth = 4.2;
      g.beginPath(); g.moveTo(-22.5, -88.5); g.quadraticCurveTo(0, -83.5, 22.5, -88.5); g.stroke();
      g.strokeStyle = YEL_D; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(-22.5, -86.2); g.quadraticCurveTo(0, -81.2, 22.5, -86.2); g.stroke();
      // 귀덮개
      paint(g, OUT, [{ path: ell(-24.5, -84, 6.4, 7.6), fill: BLUE }], 2.6);
      paint(g, OUT, [{ path: ell(24.5, -84, 6.4, 7.6), fill: BLUE }], 2.6);
      g.strokeStyle = '#ff9d2e'; g.lineWidth = 2.4;
      g.beginPath(); g.arc(-24.5, -84, 4.2, 0, TAU); g.stroke();
      g.beginPath(); g.arc(24.5, -84, 4.2, 0, TAU); g.stroke();
    })();

    // ---- 헬멧 번개 장식 ----
    (function bolt() {
      g.save();
      g.translate(0, -110);
      if (boltGlow) {
        g.shadowColor = '#fff2a0'; g.shadowBlur = 14;
      }
      g.beginPath();
      g.moveTo(6.5, -20); g.lineTo(-8, 2); g.lineTo(-0.5, 2); g.lineTo(-5.0, 18);
      g.lineTo(10.5, -1); g.lineTo(2.5, -1); g.lineTo(11.5, -20);
      g.closePath();
      const bg = g.createLinearGradient(-6, -20, 8, 18);
      bg.addColorStop(0, '#fff3a0'); bg.addColorStop(0.45, YEL); bg.addColorStop(1, '#ff9f1a');
      g.fillStyle = bg; g.fill();
      g.shadowBlur = 0;
      g.strokeStyle = '#9a5f06'; g.lineWidth = 2.8; g.lineJoin = 'round'; g.stroke();
      g.restore();
    })();

    // ---- 불꽃 파워 장식: 황금 왕관 띠 + 스파크 ----
    if (powered) {
      g.save();
      // 왕관 띠 (헬멧 앞을 두른 황금 띠)
      g.beginPath(); g.roundRect(-19, -106, 38, 7, 3.5);
      g.fillStyle = '#ffd94a'; g.fill();
      g.strokeStyle = '#a8650a'; g.lineWidth = 2; g.stroke();
      // 보석
      circle(g, -11, -102.5, 2.2, '#ff5d7a', '#7a3a08', 1.2);
      circle(g, 11, -102.5, 2.2, '#57c7ff', '#7a3a08', 1.2);
      // 양옆 뾰족 왕관 장식 (가운데는 번개가 대신)
      const spikes = [[-16, -11, -0.55], [16, -11, 0.55]];
      for (const [sx, sy, rot] of spikes) {
        g.save(); g.translate(sx, -106); g.rotate(rot);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(-3.4, sy); g.lineTo(0, sy + 3.5); g.lineTo(3.4, sy); g.closePath();
        g.fillStyle = '#ffe06a'; g.fill();
        g.strokeStyle = '#a8650a'; g.lineWidth = 1.8; g.lineJoin = 'round'; g.stroke();
        g.restore();
      }
      g.restore();
      // 번쩍 스파크
      g.save();
      g.strokeStyle = 'rgba(255,240,150,.95)'; g.lineWidth = 2.4; g.lineCap = 'round';
      const sp = [[-32, -108, 5], [33, -104, 5], [-34, -58, 4], [34, -64, 4]];
      for (const [x, y, r] of sp) {
        g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke();
      }
      g.restore();
    }

    g.restore();
  }

  /* =========================================================
     스프라이트 캐시
     ========================================================= */
  const SW = 164, SH = 188, BASE = 166, SS = 2;   // 그림이 꽉 차는 크기 (장 수가 많아서 메모리 절약)
  const cache = new Map();

  function makeSprite(char, powered, pose, f) {
    const c = document.createElement('canvas');
    c.width = SW * SS; c.height = SH * SS;
    const g = c.getContext('2d');
    g.scale(SS, SS);
    g.translate(SW / 2, BASE);
    g.lineJoin = 'round'; g.lineCap = 'round';
    if (char === 'rabbit') drawRabbit(g, pose, f, powered);
    else drawLightning(g, pose, f, powered);
    return c;
  }

  function getSprite(char, powered, pose, f) {
    const n = POSES[pose] || 1;
    f = ((f | 0) % n + n) % n;
    const key = char + '|' + (powered ? 1 : 0) + '|' + pose + '|' + f;
    let c = cache.get(key);
    if (!c) { c = makeSprite(char, powered, pose, f); cache.set(key, c); }
    return c;
  }

  // 게임 좌표 (x = 발 중심, y = 발 바닥) 에 스프라이트를 그린다.
  // squash: 0 보다 크면 납작하게, 작으면 길쭉하게
  function drawHero(ctx, char, powered, pose, f, x, y, facing, alpha, squash) {
    const img = getSprite(char, powered, pose, f);
    ctx.save();
    if (alpha != null && alpha < 1) ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale((facing < 0 ? -1 : 1) * (1 + (squash || 0)), 1 - (squash || 0));
    ctx.drawImage(img, -SW / 2, -BASE, SW, SH);
    ctx.restore();
  }

  // 타이틀 미리보기용 (화면 중앙 하단 기준)
  function drawPreview(canvas, char, t) {
    const g = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    g.clearRect(0, 0, w, h);
    const walkCycle = (t * 1.1) % 1;
    const pose = 'idle';
    const f = Math.floor(t * 8);
    const img = getSprite(char, false, pose, f);
    const scale = w / 150;
    g.save();
    g.translate(w / 2, h * 0.93);
    g.scale(scale, scale);
    // 그림자
    g.fillStyle = 'rgba(0,0,0,.28)';
    g.beginPath(); g.ellipse(0, 2, 34, 8, 0, 0, Math.PI * 2); g.fill();
    g.drawImage(img, -SW / 2, -BASE + 6, SW, SH);
    g.restore();
    return walkCycle;
  }

  /* =========================================================
     적 · 아이템 (실시간 드로잉)
     ========================================================= */
  const Foes = {
    // 꼬마 로마 병정 (걷는 적) — 원점: 발 바닥 중앙
    soldier(g, t, walk, facing, state) {
      g.save();
      if (state === 'squash') {
        g.translate(0, 0); g.scale(1.25, 0.32); g.globalAlpha = 0.9;
      }
      if (facing < 0) g.scale(-1, 1);
      const step = Math.sin(walk * 9);
      // 발
      paint(g, '#4a2a12', [
        { path: ell(-9 + step * 4, -5, 8, 5.5), fill: '#6e4420' },
        { path: ell(9 - step * 4, -5, 8, 5.5), fill: '#6e4420' }
      ], 2.4);
      // 몸통 (청동 갑옷)
      paint(g, '#4a2a12', [{ path: ell(0, -26, 18, 19), fill: function (c) {
        const gr = c.createLinearGradient(-14, -44, 14, -8);
        gr.addColorStop(0, '#d9974a'); gr.addColorStop(0.5, '#b06f2e'); gr.addColorStop(1, '#7e4a1e');
        return gr;
      }}], 2.8);
      // 가슴 장식
      g.strokeStyle = 'rgba(255,225,150,.55)'; g.lineWidth = 2;
      g.beginPath(); g.arc(0, -26, 12, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke();
      // 얼굴
      paint(g, '#4a2a12', [{ path: ell(1, -48, 11.5, 10.5), fill: '#ffd3a8' }], 2.4);
      // 화난 눈썹 + 눈
      g.strokeStyle = '#3a2412'; g.lineWidth = 2.4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-8, -52.5); g.lineTo(-2, -49.5); g.stroke();
      g.beginPath(); g.moveTo(10, -52.5); g.lineTo(4, -49.5); g.stroke();
      circle(g, -5, -47.5, 2.2, '#2a1a0e');
      circle(g, 7, -47.5, 2.2, '#2a1a0e');
      g.strokeStyle = '#3a2412'; g.lineWidth = 1.9;
      g.beginPath(); g.arc(1, -42.5, 3.2, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      // 로마 투구 (은빛)
      g.beginPath();
      g.arc(0, -51, 15, Math.PI * 1.0, Math.PI * 2.0);
      g.lineTo(13, -46); g.lineTo(2, -44); g.lineTo(-13, -46); g.closePath();
      const hg = g.createLinearGradient(-12, -66, 12, -46);
      hg.addColorStop(0, '#f4f6fb'); hg.addColorStop(0.5, '#c3cad8'); hg.addColorStop(1, '#8e98ad');
      g.fillStyle = hg; g.fill();
      g.strokeStyle = '#3a3f52'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke();
      // 볼가리개
      g.strokeStyle = '#3a3f52'; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(-12.5, -50); g.lineTo(-12, -41); g.stroke();
      g.beginPath(); g.moveTo(12.5, -50); g.lineTo(12, -41); g.stroke();
      // 빨간 볏
      g.beginPath();
      g.moveTo(-14, -58); g.quadraticCurveTo(-2, -76, 12, -66); g.quadraticCurveTo(4, -64, -2, -58); g.closePath();
      g.fillStyle = '#e23b2c'; g.fill();
      g.strokeStyle = '#7a1a12'; g.lineWidth = 2.2; g.stroke();
      // 둥근 방패 (앞손)
      paint(g, '#3a2412', [{ path: ell(-17, -26, 10, 11.5), fill: '#c0392b' }], 2.4);
      circle(g, -17, -26, 4.6, '#ffd34d', '#8a5a10', 1.8);
      g.restore();
    },

    // 검투사 대장 (챕터 1 보스) — 원점: 발 바닥 중앙, 키 약 125, 오른쪽을 본다
    // state: walk | warn | charge | jump | throw | stun | hurt | dead
    captain(g, t, walk, state) {
      const O = '#3a1f14', dizzy = state === 'stun' || state === 'hurt' || state === 'dead';
      const step = state === 'walk' ? Math.sin(walk * 8) : state === 'charge' ? Math.sin(t * 34) : 0;
      const bob = dizzy ? Math.sin(t * 5) * 2 : Math.abs(step) * -3 + Math.sin(t * 3) * 1.2;
      const lean = state === 'charge' ? 0.22 : state === 'warn' ? -0.14 + Math.sin(t * 50) * 0.02 : dizzy ? Math.sin(t * 4) * 0.08 : 0;
      g.save();
      // 다리
      for (const s of [-1, 1]) {
        const fx = s * 17 + step * s * 9, up = state === 'jump' ? 10 : Math.max(0, step * s) * 8;
        paint(g, O, [{ path: rrect(fx - 10, -30 - up, 20, 26, 7), fill: '#e8b088' }, { path: rrect(fx - 13, -11 - up, 28, 11, 5), fill: '#7a4522' }], 3);
      }
      g.translate(0, bob); g.rotate(lean);
      // 망토
      paint(g, '#5a1010', [{ path: poly([[-20, -86], [-52 - step * 4, -22], [-30, -16], [14, -30], [20, -86]]), fill: '#b8281f' }], 3);
      // 치마 갑옷 · 몸통
      for (let i = -2; i <= 2; i++) paint(g, O, [{ path: rrect(i * 12 - 7, -42, 14, 22, 4), fill: i % 2 ? '#a5642c' : '#c27c38' }], 2.4);
      paint(g, O, [{ path: ell(0, -62, 36, 30), fill: function (c) {
        const gr = c.createLinearGradient(-28, -90, 26, -36);
        gr.addColorStop(0, '#ffe08a'); gr.addColorStop(0.5, '#dc9a35'); gr.addColorStop(1, '#9a5a1c'); return gr;
      } }], 3.4);
      g.strokeStyle = 'rgba(110,55,15,.55)'; g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath(); g.arc(-12, -68, 13, 0.1 * Math.PI, 0.85 * Math.PI); g.stroke();
      g.beginPath(); g.arc(13, -68, 13, 0.15 * Math.PI, 0.9 * Math.PI); g.stroke();
      // 뒤쪽 팔 + 곤봉(폭신한 나무 망치)
      const swing = state === 'warn' ? -0.9 : state === 'jump' ? -1.3 : dizzy ? 0.7 : Math.sin(t * 3) * 0.1;
      g.save(); g.translate(-30, -74); g.rotate(swing);
      paint(g, O, [{ path: rrect(-9, -4, 18, 34, 9), fill: '#e8b088' }], 3);
      paint(g, O, [{ path: rrect(-4, 22, 8, 30, 3), fill: '#8a5228' }, { path: rrect(-16, 44, 32, 22, 7), fill: '#b97a44' }], 3);
      g.restore();
      // 머리
      paint(g, O, [{ path: ell(3, -100, 23, 20), fill: '#f2bd94' }], 3);
      if (dizzy) {
        g.strokeStyle = O; g.lineWidth = 3;
        for (const ex of [-4, 14]) { g.beginPath(); g.moveTo(ex - 4, -104); g.lineTo(ex + 4, -96); g.moveTo(ex + 4, -104); g.lineTo(ex - 4, -96); g.stroke(); }
        g.fillStyle = '#7a2e2e'; g.beginPath(); g.ellipse(6, -87, 6, 5, 0, 0, TAU); g.fill();
      } else {
        circle(g, -3, -99, 3.4, '#2a1a0e'); circle(g, 14, -99, 3.4, '#2a1a0e');
        g.strokeStyle = O; g.lineWidth = 4;
        g.beginPath(); g.moveTo(-10, -108); g.lineTo(1, -104); g.moveTo(21, -108); g.lineTo(10, -104); g.stroke();
        paint(g, O, [{ path: rrect(-4, -92, 22, 7, 3), fill: '#ffffff' }], 2);
      }
      g.fillStyle = '#5a3018'; g.beginPath(); g.ellipse(5, -81, 14, 6, 0, 0, TAU); g.fill();
      // 투구 + 큰 볏
      paint(g, O, [{ path: function (c) { c.beginPath(); c.arc(2, -108, 25, Math.PI, TAU); c.lineTo(27, -100); c.lineTo(20, -106); c.lineTo(-16, -106); c.lineTo(-24, -94); c.closePath(); }, fill: '#d8a03c' }], 3.2);
      paint(g, '#5a1010', [{ path: function (c) { c.beginPath(); c.moveTo(-30, -116); c.quadraticCurveTo(-26, -152, 8, -150); c.quadraticCurveTo(32, -146, 30, -126); c.quadraticCurveTo(4, -140, -16, -116); c.closePath(); }, fill: '#e23b2c' }], 3);
      // 앞쪽 팔 + 방패
      if (state !== 'throw') {
        const sx = state === 'charge' ? 42 : 32;
        paint(g, O, [{ path: ell(sx, -56, 20, 27), fill: '#c0392b' }], 3.6);
        g.strokeStyle = '#ffd34d'; g.lineWidth = 3; g.beginPath(); g.ellipse(sx, -56, 14, 20, 0, 0, TAU); g.stroke();
        circle(g, sx, -56, 7, '#ffd34d', '#8a5a10', 2.4);
      } else paint(g, O, [{ path: rrect(22, -70, 34, 16, 8), fill: '#e8b088' }], 3);
      g.restore();
      // 어질어질 별
      if (state === 'stun') for (let i = 0; i < 4; i++) {
        const a = t * 5 + i * TAU / 4;
        circle(g, Math.cos(a) * 36, -142 + Math.sin(a) * 9, 6, '#ffe04a', '#a8650a', 2);
      }
    },

    // 심술궂은 비둘기
    pigeon(g, t, anchor, state) {
      g.save();
      const flap = Math.sin(t * 16);
      // 꼬리 깃
      paint(g, '#38465c', [
        { path: poly([[-14, -16], [-30, -10], [-28, -4], [-12, -8]]), fill: '#6d7f9c' },
        { path: poly([[-14, -22], [-31, -24], [-26, -16], [-12, -14]]), fill: '#8fa2bf' }
      ], 2.2);
      // 몸통
      paint(g, '#38465c', [{ path: ell(0, -18, 17, 13), fill: function (c) {
        const gr = c.createLinearGradient(0, -30, 0, -8);
        gr.addColorStop(0, '#b9c8df'); gr.addColorStop(1, '#7d90ae');
        return gr;
      }}], 2.6);
      // 배
      g.fillStyle = 'rgba(255,255,255,.35)';
      g.beginPath(); g.ellipse(2, -14, 10, 7, 0, 0, TAU); g.fill();
      // 날개 (퍼덕퍼덕)
      g.save();
      g.translate(-2, -22); g.rotate(-0.45 + flap * 0.55);
      paint(g, '#38465c', [{ path: ell(-8, -8, 14, 7, -0.35), fill: '#97a9c5' }], 2.4);
      g.restore();
      // 머리
      paint(g, '#38465c', [{ path: ell(12, -27, 9.5, 9), fill: '#8ea2c0' }], 2.4);
      // 부리
      paint(g, '#7a3a08', [{ path: poly([[19, -27], [30, -24], [19, -21]]), fill: '#ff9a2e' }], 2);
      // 화난 눈썹
      g.strokeStyle = '#20293a'; g.lineWidth = 2.4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(9, -31.5); g.lineTo(17, -28.5); g.stroke();
      circle(g, 14, -26, 2.1, '#1a2334');
      circle(g, 13.4, -26.6, 0.8, '#ffffff');
      // 붉은 살짝 화난 볼
      g.fillStyle = 'rgba(255,90,90,.4)';
      g.beginPath(); g.arc(9, -23, 3, 0, TAU); g.fill();
      // 발
      g.strokeStyle = '#ff9a2e'; g.lineWidth = 2.4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-2, -6); g.lineTo(-2, -1); g.moveTo(2, -6); g.lineTo(2, -1); g.stroke();
      g.restore();
    },

    // 굴러오는 돌
    stone(g, t, roll) {
      g.save();
      g.rotate(roll);
      const r = 23;
      // 돌 본체
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU;
        const rr = r + Math.sin(i * 2.3) * 2.4;
        const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.closePath();
      const sg = g.createRadialGradient(-8, -9, 3, 0, 0, r + 4);
      sg.addColorStop(0, '#f0d3a6'); sg.addColorStop(0.55, '#cfa676'); sg.addColorStop(1, '#96704a');
      g.fillStyle = sg; g.fill();
      g.strokeStyle = '#3f2a17'; g.lineWidth = 2.8; g.lineJoin = 'round'; g.stroke();
      // 균열
      g.strokeStyle = 'rgba(80,50,25,.55)'; g.lineWidth = 2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-12, -8); g.lineTo(-5, -2); g.lineTo(-9, 5); g.stroke();
      g.beginPath(); g.moveTo(9, 8); g.lineTo(14, 3); g.stroke();
      g.beginPath(); g.moveTo(-2, 14); g.lineTo(3, 11); g.stroke();
      // 반점
      g.fillStyle = 'rgba(120,80,45,.4)';
      g.beginPath(); g.arc(8, -13, 3, 0, TAU); g.fill();
      g.beginPath(); g.arc(-14, 9, 2.4, 0, TAU); g.fill();
      // 표정 (회전해도 얼굴이 보이도록 위쪽 기준으로 살짝)
      g.rotate(-roll * 0.0);
      g.restore();
      // 얼굴은 회전하지 않고 그린다
      g.save();
      g.strokeStyle = '#3a2412'; g.lineWidth = 2.6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-10, -6); g.lineTo(-3.5, -2.5); g.stroke();
      g.beginPath(); g.moveTo(10, -6); g.lineTo(3.5, -2.5); g.stroke();
      circle(g, -6, 0, 2.4, '#2a1a0e'); circle(g, 6, 0, 2.4, '#2a1a0e');
      g.beginPath(); g.arc(0, 9, 5.5, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      g.restore();
    }
  };

  const Items = {
    // 황금 동전
    coin(g, x, y, phase, r) {
      r = r || 13;
      const sx = Math.max(0.22, Math.abs(Math.cos(phase)));
      g.save();
      g.translate(x, y);
      // 후광
      g.fillStyle = 'rgba(255,210,80,.18)';
      g.beginPath(); g.arc(0, 0, r * 1.5, 0, TAU); g.fill();
      g.scale(sx, 1);
      g.beginPath(); g.arc(0, 0, r, 0, TAU);
      const gr = g.createRadialGradient(-r * 0.35, -r * 0.4, 1, 0, 0, r);
      gr.addColorStop(0, '#fff7b8'); gr.addColorStop(0.45, '#ffd23f'); gr.addColorStop(1, '#d68a13');
      g.fillStyle = gr; g.fill();
      g.strokeStyle = '#8a5312'; g.lineWidth = 2.2; g.stroke();
      g.strokeStyle = 'rgba(255,245,190,.75)'; g.lineWidth = 1.8;
      g.beginPath(); g.arc(0, 0, r * 0.66, 0, TAU); g.stroke();
      // 별 문양
      g.fillStyle = '#b9740e';
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU - Math.PI / 2;
        const rr = i % 2 ? r * 0.2 : r * 0.44;
        const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath(); g.fill();
      g.restore();
    },

    // 젤라또
    gelato(g, x, y, t) {
      const bob = Math.sin(t * 3) * 3;
      g.save();
      g.translate(x, y + bob);
      g.fillStyle = 'rgba(255,230,170,.20)';
      g.beginPath(); g.arc(0, 0, 28, 0, TAU); g.fill();
      // 콘
      paint(g, '#7a4916', [{ path: poly([[-10, 2], [10, 2], [0, 26]]), fill: '#f2b458' }], 2.4);
      g.strokeStyle = 'rgba(140,80,20,.6)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(-7, 6); g.lineTo(5, 14); g.moveTo(7, 6); g.lineTo(-5, 14); g.stroke();
      // 스쿱 1 (딸기)
      paint(g, '#8a3a56', [{ path: ell(-1, -4, 13, 10.5), fill: function (c) {
        const gr = c.createRadialGradient(-5, -9, 2, -1, -4, 14);
        gr.addColorStop(0, '#ffd3e2'); gr.addColorStop(0.5, '#ff8db4'); gr.addColorStop(1, '#e25f8c');
        return gr;
      }}], 2.4);
      // 스쿱 2 (민트)
      paint(g, '#1f6b56', [{ path: ell(2, -15, 11, 9), fill: function (c) {
        const gr = c.createRadialGradient(-2, -20, 2, 2, -15, 12);
        gr.addColorStop(0, '#d6fff0'); gr.addColorStop(0.5, '#7fe3c4'); gr.addColorStop(1, '#3ab494');
        return gr;
      }}], 2.4);
      // 체리
      circle(g, 2, -26, 4.2, '#e8243c', '#7a0e1c', 1.8);
      g.strokeStyle = '#3a7a2a'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(3, -30); g.quadraticCurveTo(8, -36, 12, -34); g.stroke();
      circle(g, 0.6, -27.4, 1.2, 'rgba(255,255,255,.8)');
      g.restore();
    },

    // 불꽃 피자 (파워업)
    pizza(g, x, y, t) {
      const bob = Math.sin(t * 4) * 3.5;
      g.save();
      g.translate(x, y + bob);
      // 불꽃 후광
      const pulse = 0.85 + Math.sin(t * 10) * 0.15;
      const fg = g.createRadialGradient(0, -2, 4, 0, -2, 32 * pulse);
      fg.addColorStop(0, 'rgba(255,240,150,.95)');
      fg.addColorStop(0.4, 'rgba(255,150,40,.55)');
      fg.addColorStop(1, 'rgba(255,80,20,0)');
      g.fillStyle = fg;
      g.beginPath(); g.arc(0, -2, 32 * pulse, 0, TAU); g.fill();
      // 불꽃 혀
      g.fillStyle = 'rgba(255,140,30,.85)';
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * 0.5 + Math.sin(t * 9 + i) * 0.08;
        const len = 26 + Math.sin(t * 12 + i * 1.7) * 5;
        g.beginPath();
        g.moveTo(Math.cos(a - 0.2) * 12, -2 + Math.sin(a - 0.2) * 10);
        g.lineTo(Math.cos(a) * len, -2 + Math.sin(a) * len);
        g.lineTo(Math.cos(a + 0.2) * 12, -2 + Math.sin(a + 0.2) * 10);
        g.closePath(); g.fill();
      }
      // 피자 조각 (위가 크러스트, 아래가 끝)
      paint(g, '#6e3a12', [{
        path: poly([[-16, -8], [16, -8], [0, 22]]), fill: '#ffd34d'
      }], 2.8);
      // 크러스트
      paint(g, '#6e3a12', [{ path: rrect(-18, -14, 36, 9, 4.5), fill: '#e9a34a' }], 2.6);
      // 치즈 한쪽 흘러내림
      g.fillStyle = '#ffe27a';
      g.beginPath(); g.moveTo(-15, -6); g.quadraticCurveTo(-11, 4, -6, -3); g.closePath(); g.fill();
      // 페퍼로니
      circle(g, -5, -1, 3.4, '#d93b2b', '#8a1e12', 1.2);
      circle(g, 6, 1, 3.2, '#d93b2b', '#8a1e12', 1.2);
      circle(g, 0.5, 11, 2.8, '#d93b2b', '#8a1e12', 1.2);
      g.restore();
    },

    // 로마 보물상자
    chest(g, x, y, openK, t) {
      // y = 바닥
      g.save();
      g.translate(x, y);
      const w = 48, h = 34;
      // 금빛 빛무리 (열렸을 때)
      if (openK > 0) {
        const a = Math.min(1, openK);
        const rg = g.createRadialGradient(0, -30, 2, 0, -30, 60);
        rg.addColorStop(0, 'rgba(255,248,190,' + (0.85 * a) + ')');
        rg.addColorStop(0.5, 'rgba(255,200,80,' + (0.35 * a) + ')');
        rg.addColorStop(1, 'rgba(255,200,80,0)');
        g.fillStyle = rg;
        g.beginPath(); g.arc(0, -30, 60, 0, TAU); g.fill();
      }
      // 상자 몸통
      paint(g, '#3a1e0c', [{
        path: rrect(-w / 2, -h, w, h, 4), fill: function (c) {
          const gr = c.createLinearGradient(0, -h, 0, 0);
          gr.addColorStop(0, '#b06a30'); gr.addColorStop(1, '#7a431c');
          return gr;
        }
      }], 2.8);
      // 나무 판금
      g.strokeStyle = 'rgba(60,30,10,.5)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(-w / 2 + 5, -h + 8); g.lineTo(w / 2 - 5, -h + 8);
      g.moveTo(-w / 2 + 5, -h + 20); g.lineTo(w / 2 - 5, -h + 20); g.stroke();
      // 금 테두리
      g.fillStyle = '#ffc94a';
      g.fillRect(-w / 2, -h, 6, h); g.fillRect(w / 2 - 6, -h, 6, h);
      g.strokeStyle = '#9a5f06'; g.lineWidth = 1.6;
      g.strokeRect(-w / 2, -h, 6, h); g.strokeRect(w / 2 - 6, -h, 6, h);
      // 뚜껑 (열리면 위로 젖혀짐)
      g.save();
      g.translate(0, -h + 2);
      g.rotate(-openK * 1.15);
      g.beginPath();
      g.moveTo(-w / 2 - 1, 0);
      g.lineTo(-w / 2 - 1, -8);
      g.quadraticCurveTo(-w / 2 + 4, -20, 0, -20);
      g.quadraticCurveTo(w / 2 - 4, -20, w / 2 + 1, -8);
      g.lineTo(w / 2 + 1, 0);
      g.closePath();
      const lg = g.createLinearGradient(0, -20, 0, 0);
      lg.addColorStop(0, '#c87a38'); lg.addColorStop(1, '#8a4c20');
      g.fillStyle = lg; g.fill();
      g.strokeStyle = '#3a1e0c'; g.lineWidth = 2.8; g.lineJoin = 'round'; g.stroke();
      // 뚜껑 금장식
      g.fillStyle = '#ffc94a';
      g.fillRect(-w / 2, -4, 6, 4); g.fillRect(w / 2 - 6, -4, 6, 4);
      g.strokeStyle = '#9a5f06'; g.lineWidth = 1.4;
      g.strokeRect(-w / 2, -4, 6, 4); g.strokeRect(w / 2 - 6, -4, 6, 4);
      g.restore();
      // 자물쇠
      if (openK < 0.1) {
        circle(g, 0, -h + 3, 5.5, '#ffd44e', '#8a5312', 1.8);
        g.fillStyle = '#6e3a08';
        g.beginPath(); g.arc(0, -h + 2, 2, 0, TAU); g.fill();
        g.fillRect(-1, -h + 2, 2, 4);
      }
      // 반짝임
      const tw = 0.5 + 0.5 * Math.sin(t * 4);
      g.globalAlpha = 0.35 + tw * 0.6;
      g.strokeStyle = '#fff6c2'; g.lineWidth = 2; g.lineCap = 'round';
      const sx = -w / 2 + 8, sy = -h - 14;
      g.beginPath(); g.moveTo(sx - 5, sy); g.lineTo(sx + 5, sy); g.moveTo(sx, sy - 5); g.lineTo(sx, sy + 5); g.stroke();
      g.restore();
    }
  };

  global.Sprites = { drawHero, getSprite, drawPreview, SW, SH, BASE };
  global.Foes = Foes;
  global.Items = Items;
})(window);
