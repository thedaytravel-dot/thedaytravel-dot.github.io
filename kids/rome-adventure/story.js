/* =========================================================
   story.js — 스토리 카드 그림 (이야기 글은 levels/ch*.js 의 intro · outro)
   카드: { who: 'hero'|'pal'|'doctor'|'narr', text, scene?: 'night', prop?, cast: [...], sfx? }
   cast: { who: 'hero'|'pal'|'doctor'|대장(bosses.js)|'soldier'|'pigeon'|'stone', x, pose?, flip?, size? }
   ========================================================= */
(function (global) {
  'use strict';
  const W = 960, H = 450, FLOOR = 396, TAU = Math.PI * 2;

  function shape(g, fill, path, lw) {
    g.beginPath(); path(g); g.fillStyle = fill; g.fill();
    if (lw !== 0) { g.lineWidth = lw || 3; g.strokeStyle = '#33203f'; g.stroke(); }
  }
  const oval = (x, y, rx, ry, rot) => (g) => g.ellipse(x, y, rx, ry, rot || 0, 0, TAU);

  // 몰라 박사 — 원점: 발 바닥 중앙, 키 약 125
  function doctor(g, t, pose) {
    const mad = pose === 'shock', bob = Math.sin(t * (mad ? 16 : 3)) * 1.6;
    const armUp = mad ? -1.9 : -0.9 + Math.sin(t * 5) * 0.18;
    g.save();
    shape(g, '#2d2438', oval(-13, -5, 13, 7)); shape(g, '#2d2438', oval(13, -5, 13, 7));
    g.translate(0, bob);
    // 망토와 실험복
    shape(g, '#6b3fa0', (c) => { c.moveTo(-16, -62); c.quadraticCurveTo(-46, -30, -38, -6); c.lineTo(38, -6); c.quadraticCurveTo(46, -30, 16, -62); c.closePath(); });
    shape(g, '#f6f1ff', (c) => { c.moveTo(-17, -62); c.lineTo(-25, -9); c.lineTo(25, -9); c.lineTo(17, -62); c.closePath(); });
    g.fillStyle = '#8a5cc7'; for (const y of [-46, -33, -20]) { g.beginPath(); g.arc(0, y, 3, 0, TAU); g.fill(); }
    for (const s of [-1, 1]) {
      g.save(); g.translate(s * 19, -54); g.rotate(s * -armUp);
      shape(g, '#f6f1ff', (c) => c.roundRect(-6, 0, 12, 28, 6)); shape(g, '#8a5cc7', oval(0, 31, 8, 8));
      g.restore();
    }
    // 부스스한 머리
    for (const [x, y, r] of [[-30, -88, 13], [30, -88, 13], [-27, -106, 12], [27, -106, 12]]) shape(g, '#e8e3f2', oval(x, y, r, r));
    shape(g, '#ffd9b8', oval(0, -88, 28, 27));
    // 모자
    shape(g, '#4b2a78', (c) => c.roundRect(-18, -142, 36, 32, 5)); shape(g, '#4b2a78', (c) => c.roundRect(-31, -114, 62, 8, 4));
    g.fillStyle = '#ffd34d'; g.fillRect(-17, -121, 34, 6);
    // 안경 · 코 · 콧수염
    for (const s of [-1, 1]) {
      shape(g, '#e9fbff', oval(s * 12, -91, 11, 11));
      g.fillStyle = '#33203f'; g.beginPath(); g.arc(s * 12 + (mad ? 0 : 2), -90, mad ? 2.5 : 4.5, 0, TAU); g.fill();
    }
    shape(g, '#ff9f8a', oval(0, -79, 6, 5), 2.4);
    for (const s of [-1, 1]) shape(g, '#e8e3f2', (c) => { c.moveTo(0, -73); c.quadraticCurveTo(s * 16, -66, s * 27, -80); c.quadraticCurveTo(s * 20, -62, 0, -67); c.closePath(); }, 2.4);
    if (mad) shape(g, '#7a2e3c', oval(0, -63, 5, 4), 2);
    g.restore();
  }

  // 황금 열쇠: 여섯 조각 중 i번 조각만 그리려면 piece 를 준다
  function key(g, x, y, s, rot, piece) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s);
    if (piece != null) { g.beginPath(); g.rect(-62 + piece * 21, -40, 21, 80); g.clip(); }
    const gold = g.createLinearGradient(0, -28, 0, 30);
    gold.addColorStop(0, '#fff6b8'); gold.addColorStop(0.5, '#ffd23f'); gold.addColorStop(1, '#e08a18');
    g.lineJoin = 'round';
    g.beginPath();
    g.arc(-34, 0, 25, 0, TAU); g.moveTo(-23, 0); g.arc(-34, 0, 11, 0, TAU, true);
    g.roundRect(-10, -6, 70, 12, 4); g.roundRect(30, 4, 9, 18, 2); g.roundRect(46, 4, 9, 24, 2);
    g.strokeStyle = '#8a5312'; g.lineWidth = 5; g.stroke(); g.fillStyle = gold; g.fill();
    g.restore();
  }
  function glow(g, x, y, r, t) {
    const gr = g.createRadialGradient(x, y, 4, x, y, r);
    gr.addColorStop(0, 'rgba(255,244,170,.95)'); gr.addColorStop(1, 'rgba(255,214,80,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.save(); g.translate(x, y); g.rotate(t * 0.3); g.fillStyle = 'rgba(255,250,200,.28)';
    for (let i = 0; i < 10; i++) { g.rotate(TAU / 10); g.beginPath(); g.moveTo(0, 0); g.lineTo(r * 1.25, -14); g.lineTo(r * 1.25, 14); g.closePath(); g.fill(); }
    g.restore();
  }

  const pieceX = (n) => 51.5 - (n - 1) * 21;       // n 번째 조각이 가운데 오게
  const props = {
    key(g, t) { glow(g, 480, 190, 190, t); key(g, 480, 190 + Math.sin(t * 2) * 8, 2.6, -0.25); },
    stolenKey(g, t) { glow(g, 650, 165, 120, t); key(g, 650, 165, 1.7, -0.3 + Math.sin(t * 4) * 0.1); },
    shatter(g, t) {
      const k = Math.min(1, t / 1.1), e = 1 - Math.pow(1 - k, 3);
      glow(g, 480, 190, 150 * (1 - e) + 50, t);
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI + (i + 0.5) * Math.PI / 6;
        key(g, 480 + Math.cos(a) * 350 * e + (2.5 - i) * 21 * 1.7, 225 + Math.sin(a) * 160 * e + Math.sin(t * 2 + i) * 5, 1.7, 0, i);
      }
    },
    piece(g, t, n) { glow(g, 480, 130, 140, t); key(g, 480 + pieceX(n) * 2.4, 130 + Math.sin(t * 2.5) * 7, 2.4, 0, n - 1); },
    // 지금까지 찾은 조각 n/6
    slots(g, t, n) {
      for (let i = 0; i < 6; i++) {
        const x = 255 + i * 90;
        g.fillStyle = 'rgba(30,14,10,.72)'; g.beginPath(); g.roundRect(x - 38, 44, 76, 92, 14); g.fill();
        g.strokeStyle = i < n ? '#ffd34d' : 'rgba(255,220,150,.4)'; g.lineWidth = 4; g.stroke();
        if (i < n) key(g, x + pieceX(i + 1) * 1.5, 90 + Math.sin(t * 3 + i) * 3, 1.5, 0, i);
        else { g.fillStyle = 'rgba(255,230,180,.55)'; g.font = '900 38px "Malgun Gothic",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', x, 91); }
      }
    },
    note(g, t) {
      g.save(); g.translate(480, 185); g.rotate(-0.05 + Math.sin(t * 1.5) * 0.02);
      shape(g, '#fff3cf', (c) => c.roundRect(-190, -125, 380, 250, 12), 5);
      // 무너진 기둥 그림
      for (const [x, h] of [[-95, 120], [-25, 80], [45, 135], [110, 55]]) {
        shape(g, '#d9b98a', (c) => c.rect(x - 16, 85 - h, 32, h)); shape(g, '#ecd3a8', (c) => c.rect(x - 23, 75, 46, 13));
      }
      g.strokeStyle = '#d13b2c'; g.lineWidth = 9; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-40, -85); g.lineTo(-10, -55); g.moveTo(-10, -85); g.lineTo(-40, -55); g.stroke();
      g.restore();
    }
  };

  function draw(canvas, card, t, hero, backdrop, n) {
    const g = canvas.getContext('2d'), night = card.scene === 'night';
    const pal = hero === 'rabbit' ? 'lightning' : 'rabbit';
    g.setTransform(1, 0, 0, 1, 0, 0);
    const sky = g.createLinearGradient(0, 0, 0, FLOOR);
    if (night) { sky.addColorStop(0, '#161a47'); sky.addColorStop(1, '#6a4a86'); }
    else { sky.addColorStop(0, '#4aa3dd'); sky.addColorStop(1, '#ffdf9f'); }
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    if (night) {
      g.fillStyle = '#fff6c8';
      for (let i = 0; i < 26; i++) { g.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(t * 1.4 + i)); g.beginPath(); g.arc((i * 173) % W, (i * 67) % 190, 1.6 + i % 3, 0, TAU); g.fill(); }
      g.globalAlpha = 1; g.beginPath(); g.arc(820, 80, 36, 0, TAU); g.fill();
    }
    g.drawImage(backdrop, -480, FLOOR - 400, 1920, 420);
    if (night) { g.fillStyle = 'rgba(24,18,66,.58)'; g.fillRect(0, 0, W, H); }
    g.fillStyle = night ? '#3c3157' : '#a9794d'; g.fillRect(0, FLOOR - 8, W, H);
    g.fillStyle = night ? '#51456f' : '#7fb05a'; g.fillRect(0, FLOOR - 12, W, 10);

    if (card.prop) props[card.prop](g, t, n);
    card.cast.forEach((c, i) => {
      const s = c.size || 1.7, isHero = c.who === 'hero' || c.who === 'pal';
      const talking = c.who === card.who, y = FLOOR + 22 - (talking ? Math.abs(Math.sin(t * 6)) * 7 * Math.max(0, 1 - t / 1.6) : 0);
      g.fillStyle = 'rgba(20,10,20,.28)'; g.beginPath(); g.ellipse(c.x, FLOOR + 24, 34 * s, 7 * s, 0, 0, TAU); g.fill();
      g.save(); g.translate(c.x, c.who === 'pigeon' ? y - 190 + Math.sin(t * 3) * 10 : y); g.scale(c.flip ? -s : s, s);
      if (isHero) global.Sprites.drawHero(g, c.who === 'hero' ? hero : pal, false, c.pose || 'idle', Math.floor(t * 8 + i * 5), 0, 0, 1);
      else if (c.who === 'doctor') doctor(g, t, c.pose);
      else if (c.who !== 'soldier' && c.who !== 'pigeon' && c.who !== 'stone') global.Foes[c.who](g, t, 0, 'walk');
      else if (c.who === 'soldier') global.Foes.soldier(g, t, t, 1, 'walk');
      else if (c.who === 'pigeon') global.Foes.pigeon(g, t, 0, 'fly');
      else { g.translate(0, -23); global.Foes.stone(g, t, t * 2); }
      g.restore();
    });
  }

  global.Story = { draw, key, pieceX, W, H };
})(window);
