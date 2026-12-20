/* 맵 조각 — 챕터 2~6은 이 조각들을 순서대로 이어 붙여 만든다 (챕터 파일의 plan 배열: [조각 이름, ...옵션])
   조각 함수(b, x, G, ...옵션)는 x 칸부터 그리고 자기 너비를 돌려준다. 줄 번호는 위가 0, 땅 윗면이 G(10) */
(function (global) {
  'use strict';
  const row = (b, c0, c1, r) => { for (let c = c0; c <= c1; c++) b.tileCoin(c, r); };
  const PARTS = {
    start(b, x, G) { b.ground(x, x + 9); b.hard(x + 1, G - 1); b.hard(x + 1, G - 2); row(b, x + 5, x + 8, 8); return 10; },
    cp(b, x) { b.ground(x, x + 3); b.checkpoint(x + 1); return 4; },
    // ? 블록 세 개와 병사
    blocks(b, x, G, gift, skin) {
      b.ground(x, x + 13);
      b.qblock(x + 3, 6, 'coin'); b.qblock(x + 4, 6, gift); b.qblock(x + 5, 6, 'coin'); b.brick(x + 6, 6); b.coinbrick(x + 7, 6);
      row(b, x + 3, x + 5, 4); b.soldier(x + 10, x + 8, x + 13, null, skin);
      return 14;
    },
    // 구멍. 넓으면 가운데 발판. foe: 'fish' 는 구멍에서 뛰어오르고 나머지는 날아다닌다
    gap(b, x, G, w, foe) {
      const m = x + Math.floor(w / 2);
      if (w > 3) b.plat(m - 1, m, 8);
      row(b, x, x + w - 1, 6);
      if (foe) foe === 'fish' ? b.pigeon(x + w - 1, 9, 0, 130, 'fish') : b.pigeon(m, 4, 2, 40, foe);
      return w;
    },
    // 밟으면 무너지는 발판 다리
    crumbles(b, x, G, n) {
      for (let i = 0; i < n; i++) { const c = x + 1 + i * 3, r = i % 2 ? 7 : 8; b.crumble(c, c + 1, r); row(b, c, c + 1, r - 2); }
      return n * 3 + 1;
    },
    // 계단 언덕
    hills(b, x, G, skin) {
      b.ground(x, x + 15); b.ground(x + 3, x + 13, 8); b.ground(x + 6, x + 10, 6);
      row(b, x + 3, x + 5, 6); row(b, x + 6, x + 10, 4); row(b, x + 11, x + 13, 6);
      b.soldier(x + 8, x + 6, x + 11, 6, skin);
      return 16;
    },
    // 비밀 방이 숨은 언덕 (side: 들어가는 쪽)
    secret(b, x, G, side, skin) {
      b.ground(x, x + 14); b.ground(x + 3, x + 11, 6); b.plat(x + 1, x + 1, 7);
      const c0 = side === 'L' ? x + 3 : x + 5;
      b.secret(c0, 8, c0 + 6, 9, side);
      row(b, c0 + 1, c0 + 5, 8); row(b, c0 + 1, c0 + 5, 9); b.gelato(side === 'L' ? c0 + 5 : c0 + 1, G);
      row(b, x + 4, x + 10, 4); b.soldier(x + 7, x + 4, x + 11, 6, skin);
      return 15;
    },
    // 발판을 타고 올라가면 보물상자
    tower(b, x, G, foe) {
      b.ground(x, x + 15);
      b.plat(x + 2, x + 4, 7); b.plat(x + 6, x + 8, 5); b.plat(x + 10, x + 13, 4); b.chest(x + 12, 4);
      row(b, x + 2, x + 4, 6); row(b, x + 6, x + 8, 4); row(b, x + 10, x + 10, 3);
      b.soldier(x + 9, x + 5, x + 14); if (foe) b.pigeon(x + 5, 2, 2, 30, foe);
      return 16;
    },
    // 굴러오는 돌
    run(b, x) {
      b.ground(x, x + 13); b.stone(x + 7, x + 2, x + 12);
      b.brick(x + 4, 6); b.coinbrick(x + 5, 6); b.brick(x + 6, 6); b.coinbrick(x + 7, 6); row(b, x + 4, x + 7, 5);
      return 14;
    },
    // 퐁! 튀어 올라 높은 발판으로
    spring(b, x, G, prize) {
      b.ground(x, x + 12); b.spring(x + 2, G); b.plat(x + 4, x + 8, 3); b.plat(x + 10, x + 11, 6);
      row(b, x + 4, x + 5, 2); for (let r = 3; r < 8; r++) b.tileCoin(x + 2, r);
      if (prize === 'chest') b.chest(x + 7, 3); else b.gelato(x + 7, 3);
      return 13;
    },
    // 가운데 작은 섬의 스프링으로 넓은 구멍 건너기
    hop(b, x, G, foe) {
      b.ground(x + 3, x + 4); b.spring(x + 3, G); row(b, x + 1, x + 2, 7); for (let r = 3; r < 8; r++) b.tileCoin(x + 4, r);
      if (foe) b.pigeon(x + 6, 9, 0, 120, foe);
      return 8;
    },
    // 높이가 다른 지붕 건너기
    roofs(b, x, G, n, foe) {
      for (let i = 0; i < n; i++) {
        const c = x + 1 + i * 6, r = [8, 7, 8, 6][i % 4];
        b.ground(c, c + 3, r); row(b, c, c + 3, r - 2);
        if (i % 2) b.soldier(c + 2, c, c + 4, r); else if (foe && i) b.pigeon(c + 1, r - 5, 2, 30, foe);
      }
      return n * 6;
    },
    // 천장이 낮은 굴
    tunnel(b, x, G, skin, foe) {
      b.ground(x, x + 17); b.fill(x + 2, x + 15, 0, 5);
      row(b, x + 4, x + 13, 8); b.soldier(x + 7, x + 3, x + 14, null, skin); b.pigeon(x + 11, 6, 2.5, 18, foe);
      return 18;
    },
    rest(b, x, G) { b.ground(x, x + 7); b.qblock(x + 2, 6, 'fire'); b.gelato(x + 5, G); return 8; },
    boss(b, x) { b.ground(x, x + 33); b.bossRoom(x + 1, x + 19); b.finish(x + 27); return 34; }
  };
  function run(b, plan, lamps) {
    let x = 0;
    for (const [name, ...opt] of plan) {
      const w = PARTS[name](b, x, b.G0, ...opt);
      if (lamps) for (let c = x + 4; c < x + w; c += 8) b.lamp(c, 7);
      x += w;
    }
    return x;
  }
  const nothing = new Proxy({ G0: 10 }, { get: (o, k) => (k in o ? o[k] : () => {}) });
  // 챕터 정의에 너비와 맵 만들기를 채워 준다
  global.chapterFromPlan = (id, def) => global.Level.defineChapter(id, Object.assign(def, {
    cols: run(nothing, def.plan), build: (b) => run(b, def.plan, !!def.dark)
  }));
})(window);
