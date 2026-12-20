/* =========================================================
   game.js — 토깽이 · 번개맨의 로마 탐험 : 엔진
   ========================================================= */
(function () {
  'use strict';

  const L = window.Level;
  const { TILE, ROWS, VIEW_W, VIEW_H, GROUND_TOP_ROW, T, buildLevel, chapters, clouds } = L;
  const Sprites = window.Sprites, Foes = window.Foes, Items = window.Items;

  const $ = (id) => document.getElementById(id);
  const app = $('app'), gameArea = $('gameArea'), canvas = $('game'), ctx = canvas.getContext('2d');
  const hud = $('hud'), controls = $('controls');
  const titleScreen = $('titleScreen'), clearScreen = $('clearScreen'), overScreen = $('overScreen'), pauseScreen = $('pauseScreen');
  const heartsEl = $('hearts'), coinCountEl = $('coinCount'), treasureCountEl = $('treasureCount'), timerEl = $('timer');
  const powerBadge = $('powerBadge'), toastEl = $('toast');
  const btnLeft = $('btnLeft'), btnRight = $('btnRight'), btnJump = $('btnJump'), btnFire = $('btnFire');
  const cardRabbit = $('cardRabbit'), cardLightning = $('cardLightning');
  const prevRabbit = $('prevRabbit'), prevLightning = $('prevLightning');
  const bestLine = $('bestLine'), heroMenu = $('heroMenu'), storyScreen = $('storyScreen');
  const soundBtn = $('soundBtn'), soundBtnTitle = $('soundBtnTitle');

  const LS_BEST = 'romeAdventure.best.v1', LS_SOUND = 'romeAdventure.sound', LS_CHAR = 'romeAdventure.char', LS_SAVE = 'romeAdventure.save.v2';
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : (v > b ? b : v);
  const lerp = (a, b, k) => a + (b - a) * k;
  const fmtTime = (s) => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  /* =========================================================
     사운드 (Web Audio API)
     ========================================================= */
  const Sfx = (() => {
    let ac = null, master = null, noiseBuf = null;
    let on = true;
    try { on = localStorage.getItem(LS_SOUND) !== '0'; } catch (e) {}

    function ensure() {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try { ac = new AC(); } catch (e) { return null; }
        master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
        // 노이즈 버퍼
        noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state === 'suspended') { try { ac.resume(); } catch (e) {} }
      return ac;
    }
    function tone(freq, freq2, dur, type, vol, delay, attack) {
      if (!on) return; const a = ensure(); if (!a) return;
      const t0 = a.currentTime + (delay || 0);
      const o = a.createOscillator(), g = a.createGain();
      o.type = type || 'square';
      o.frequency.setValueAtTime(freq, t0);
      if (freq2) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq2), t0 + dur);
      const v = vol == null ? 0.22 : vol;
      const at = attack == null ? 0.006 : attack;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(v, t0 + at);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(master);
      o.start(t0); o.stop(t0 + dur + 0.03);
    }
    function noise(dur, from, to, vol, delay, q) {
      if (!on) return; const a = ensure(); if (!a) return;
      const t0 = a.currentTime + (delay || 0);
      const src = a.createBufferSource(); src.buffer = noiseBuf;
      const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q || 1.1;
      f.frequency.setValueAtTime(from, t0);
      if (to) f.frequency.exponentialRampToValueAtTime(Math.max(30, to), t0 + dur);
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol == null ? 0.25 : vol, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(t0); src.stop(t0 + dur + 0.03);
    }

    const api = {
      get enabled() { return on; },
      toggle() {
        on = !on;
        try { localStorage.setItem(LS_SOUND, on ? '1' : '0'); } catch (e) {}
        if (on) { ensure(); api.coin(); }
        return on;
      },
      unlock() { ensure(); },
      jump() { tone(330, 760, 0.16, 'triangle', 0.24); tone(660, 1100, 0.08, 'square', 0.05); },
      doubleJump() { tone(520, 1040, 0.13, 'triangle', 0.22); tone(900, 1500, 0.12, 'square', 0.07, 0.05); },
      coin() { tone(988, 988, 0.07, 'square', 0.14); tone(1319, 1319, 0.16, 'square', 0.14, 0.065); },
      fire() { noise(0.24, 1400, 220, 0.22, 0, 1.0); tone(520, 130, 0.2, 'sawtooth', 0.12); },
      stomp() { tone(190, 60, 0.16, 'sine', 0.4); noise(0.09, 500, 150, 0.2, 0, 0.8); },
      bump() { tone(150, 90, 0.08, 'square', 0.16); },
      roar() { tone(130, 62, 0.6, 'sawtooth', 0.26); tone(98, 50, 0.7, 'square', 0.12, 0.05); noise(0.5, 500, 120, 0.2, 0, 0.7); },
      gate() { noise(0.35, 700, 160, 0.26, 0, 0.7); tone(90, 46, 0.3, 'square', 0.16, 0.18); },
      boom() { noise(0.32, 1100, 70, 0.3, 0, 0.7); tone(150, 38, 0.28, 'sine', 0.34); },
      brick() { noise(0.2, 900, 200, 0.28, 0, 0.8); tone(120, 60, 0.12, 'square', 0.1); },
      power() {
        const seq = [523, 659, 784, 1047, 1319, 1568];
        seq.forEach((f, i) => { tone(f, f, 0.1, 'triangle', 0.2, i * 0.06); tone(f * 2, f * 2, 0.07, 'square', 0.05, i * 0.06); });
        tone(2093, 2093, 0.25, 'triangle', 0.14, 0.36);
      },
      chest() { [1319, 1568, 1976, 2637, 1976, 2637].forEach((f, i) => tone(f, f, 0.13, 'sine', 0.2, i * 0.08)); noise(0.3, 6000, 3000, 0.06, 0.02, 2); },
      gelato() { tone(1175, 1175, 0.12, 'sine', 0.22); tone(1568, 1568, 0.2, 'sine', 0.22, 0.1); },
      hurt() { tone(440, 140, 0.3, 'sawtooth', 0.22); noise(0.15, 800, 200, 0.12, 0.02, 0.8); },
      fall() { tone(620, 80, 0.42, 'triangle', 0.22); },
      checkpoint() { tone(784, 784, 0.1, 'triangle', 0.2); tone(1047, 1047, 0.16, 'triangle', 0.2, 0.09); },
      clear() {
        const mel = [
          [523, 0.0, 0.14], [659, 0.14, 0.14], [784, 0.28, 0.14], [1047, 0.42, 0.24],
          [784, 0.7, 0.12], [1047, 0.82, 0.12], [1319, 0.94, 0.34],
          [1175, 1.32, 0.12], [1319, 1.44, 0.12], [1568, 1.56, 0.5]
        ];
        for (const [f, d, dur] of mel) { tone(f, f, dur, 'square', 0.13, d); tone(f, f, dur, 'triangle', 0.16, d); }
        [523, 659, 784, 1047].forEach((f) => tone(f, f, 0.7, 'triangle', 0.1, 1.56));
        noise(0.6, 5000, 2000, 0.07, 1.5, 2);
      },
      over() { [392, 349, 311, 262, 196].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.2, i * 0.19)); },
      select() { tone(660, 880, 0.09, 'square', 0.1); }
    };
    return api;
  })();

  /* =========================================================
     화면 크기 / 레이아웃
     ========================================================= */
  let view = { cw: 0, ch: 0, dpr: 1, scale: 1, viewW: 960, viewH: 540, camY: 0 };

  function applyLayout() {
    const portrait = window.innerHeight > window.innerWidth;
    app.dataset.layout = portrait ? 'portrait' : 'landscape';
  }
  function resizeCanvas() {
    applyLayout();
    const rect = gameArea.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(1, rect.width), ch = Math.max(1, rect.height);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    const portrait = cw < ch;
    // 화면 비율에 맞춰 '보이는 세계'를 정한다 (레터박스 없이 꽉 채움)
    const minW = portrait ? 720 : 960;
    const scale = Math.min(cw / minW, ch / 540);
    const viewW = cw / scale, viewH = ch / scale;
    const anchor = 0.86;                        // 지면이 화면 아래쪽 어디쯤 오는지
    const camY = GROUND_TOP_ROW * TILE - viewH * anchor;
    view = { cw, ch, dpr, scale, viewW, viewH, camY };   // camY: 기본 높이(12줄) 맵 기준
    if (G.level) snapCamera();
  }

  /* ---------- 카메라 ---------- */
  const isTall = () => G.level.rows > ROWS;
  const baseCamY = () => view.camY + G.level.groundY - GROUND_TOP_ROW * TILE;
  function cameraTarget() {
    const base = baseCamY(), b = G.level.boss;
    if (b && b.on) {       // 보스 방: 방 전체가 보이면 가운데 고정, 좁은 화면이면 방 안에서만 따라가기
      const l = b.cL * TILE, r = (b.cR + 1) * TILE;
      return { x: r - l <= view.viewW ? (l + r - view.viewW) / 2 : clamp(player.x - view.viewW * 0.42, l, r - view.viewW), y: base };
    }
    return {
      x: clamp(player.x - view.viewW * 0.42, 0, Math.max(0, G.level.width - view.viewW)),
      y: isTall() ? clamp(player.y - view.viewH * 0.6, Math.min(0, base), base) : base
    };
  }
  function snapCamera() { const c = cameraTarget(); G.camX = c.x; G.camY = c.y; }
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 120));
  if (window.ResizeObserver) { try { new ResizeObserver(resizeCanvas).observe(gameArea); } catch (e) {} }

  /* =========================================================
     게임 상태
     ========================================================= */
  const G = {
    mode: 'title',               // title | playing | paused | clearSeq | clear | over
    t: 0, time: 0,
    chapter: null, level: null, camX: 0, camY: 0, respawnX: 0, respawnY: GROUND_TOP_ROW * TILE,
    coins: 0, gelato: 0, treasures: 0, foesDefeated: 0,
    checkpointIdx: -1,
    shake: 0, clearT: 0, flagRaise: 0, confettiT: 0,
    bumps: [], particles: [], fireballs: [], spawnItems: [], floatCoins: [],
    bg: null, tiles: null,
    lastChar: 'rabbit', selectedChar: 'rabbit'
  };

  const player = {
    char: 'rabbit', x: 0, y: 0, prevY: 0, vx: 0, vy: 0, w: 38, h: 74, facing: 1,
    onGround: false, jumpsLeft: 1, coyote: 0, jumpHeld: false, minJump: 0,
    powered: false, invuln: 0, hearts: 3, hurtT: 0, fireAnim: 0,
    walkT: 0, squash: 0, ghostT: 0, ghostCd: 0
  };

  const input = { left: false, right: false, jump: false };
  let jumpBuf = 0, fireBuf = 0, fireCd = 0;

  /* =========================================================
     HUD
     ========================================================= */
  function renderHearts(pop) {
    heartsEl.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const s = document.createElement('span');
      s.className = 'heart' + (i < player.hearts ? '' : ' off');
      s.textContent = '❤';
      if (pop && i === player.hearts - 1) s.classList.add('pop');
      heartsEl.appendChild(s);
    }
  }
  const hudCache = { coins: '', tre: '', time: '' };
  function popPill(el) {
    if (G.mode === 'playing' && el.parentNode.animate) el.parentNode.animate([{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 220, easing: 'ease-out' });
  }
  function updateHud() {
    const c = String(G.coins);
    if (c !== hudCache.coins) { coinCountEl.textContent = c; hudCache.coins = c; popPill(coinCountEl); }
    const t = G.treasures + '/' + (G.level ? G.level.totalChests : 3);
    if (t !== hudCache.tre) { treasureCountEl.textContent = t; hudCache.tre = t; popPill(treasureCountEl); }
    const tm = fmtTime(G.time);
    if (tm !== hudCache.time) { timerEl.textContent = tm; hudCache.time = tm; }
  }
  function setPowerBadge() {
    powerBadge.classList.toggle('hidden', !player.powered);
    btnFire.classList.toggle('dim', !player.powered);
  }
  let toastTimer = 0;
  function toast(msg, ms) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms || 1500);
  }
  function updateSoundButtons() {
    const t = Sfx.enabled ? '🔊' : '🔇';
    soundBtn.textContent = t; soundBtnTitle.textContent = t;
  }

  /* =========================================================
     파티클
     ========================================================= */
  const calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);   // 움직임 줄이기 설정
  const MAX_PARTS = 320;       // 느린 태블릿 보호
  function part(o) {
    if (G.particles.length >= MAX_PARTS) G.particles.shift();
    G.particles.push(Object.assign({
      x: 0, y: 0, vx: 0, vy: 0, g: 600, life: 0.6, max: 0.6, size: 5, color: '#ffd34d',
      shape: 'circle', rot: 0, vr: 0, text: '', fade: true
    }, o));
  }
  function burst(x, y, n, colors, opt) {
    for (let i = 0; i < n; i++) {
      const a = (opt && opt.up ? -Math.PI / 2 + (Math.random() - 0.5) * (opt.spread || Math.PI * 1.4) : Math.random() * TAU);
      const sp = (opt && opt.speed ? opt.speed : 220) * (0.4 + Math.random() * 0.9);
      part({
        x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 10,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        g: opt && opt.g != null ? opt.g : 700,
        life: (opt && opt.life ? opt.life : 0.55) * (0.7 + Math.random() * 0.6),
        max: (opt && opt.life ? opt.life : 0.55) * 1.3,
        size: (opt && opt.size ? opt.size : 5) * (0.6 + Math.random() * 0.8),
        color: colors[(Math.random() * colors.length) | 0],
        shape: (opt && opt.shape) || (Math.random() < 0.3 ? 'star' : 'circle'),
        rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 10
      });
    }
  }
  function shake(n) { if (!calm) G.shake = Math.max(G.shake, n); }
  function hitStop(sec) { G.hitStop = Math.max(G.hitStop, sec); }       // 맞는 순간 아주 잠깐 멈춤
  function after(sec, fn) { G.timers.push({ t: sec, fn: fn }); }
  function flashGlow(x, y, size, color, life) { part({ x: x, y: y, g: 0, life: life || 0.16, max: life || 0.16, size: size, color: color, shape: 'glow' }); }
  function ring(x, y, size, color) { part({ x: x, y: y, g: 0, life: 0.3, max: 0.3, size: size, color: color, shape: 'ring' }); }
  function smoke(x, y, n, size, color) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = 30 + Math.random() * 90, life = 0.45 + Math.random() * 0.35;
      part({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 25, g: -60, life: life, max: life, size: size * (0.7 + Math.random() * 0.6), color: color || '#d8c8b4', shape: 'smoke' });
    }
  }
  function sparks(x, y, n, color, speed) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = speed * (0.5 + Math.random() * 0.8), life = 0.18 + Math.random() * 0.2;
      part({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 500, life: life, max: life, size: 3, color: color, shape: 'spark' });
    }
  }
  function explode(x, y, k) {
    flashGlow(x, y, 120 * k, '#ffe9a0'); ring(x, y, 78 * k, '#fff3c4');
    smoke(x, y, Math.round(7 * k), 26 * k);
    smoke(x, y, Math.ceil(6 * k), 34 * k, '#ff7a1f'); smoke(x, y, Math.ceil(3 * k), 24 * k, '#ffd34d');   // 밝은 배경에서도 보이는 불덩이
    sparks(x, y, Math.round(12 * k), '#ffd34d', 520 * k);
    burst(x, y, Math.round(8 * k), ['#ffd34d', '#ff8a2b', '#ff5a1f', '#fff3b0'], { speed: 260 * k, life: 0.5, g: 500, size: 6 * k });
  }
  function popText(x, y, text, color) {
    part({ x: x, y: y, vx: 0, vy: -70, g: 60, life: 0.9, max: 0.9, text: text, color: color || '#fff3c4', shape: 'text', size: 20 });
  }

  /* =========================================================
     게임 시작 / 리셋 / 화면 전환
     ========================================================= */
  function resumePlay() {
    G.mode = 'playing';
    input.left = input.right = input.jump = false;
    hud.classList.remove('hidden'); controls.classList.remove('hidden');
  }

  function buildFreshLevel(chapter) {
    if (G.chapter !== chapter) {
      G.chapter = chapter;
      G.bg = chapter.layers.map((l) => ({ img: L[l.make](), pf: l.pf, y: l.bottom - l.h, w: l.w, h: l.h, fill: l.fill, from: l.from, to: l.to }));
      G.tiles = L.makeTiles(chapter.tint);
    }
    G.level = buildLevel(chapter);
    G.secrets = 0; G.slow = 0; G.bossSeen = false;
    if (G.level.boss) { G.level.boss.dead = false; resetBoss(); }
    G.coins = 0; G.gelato = 0; G.treasures = 0; G.foesDefeated = 0;
    G.time = 0; G.checkpointIdx = -1;
    G.crumbling = []; G.bumps = []; G.particles = []; G.fireballs = []; G.spawnItems = []; G.floatCoins = [];
    G.shake = 0; G.hitStop = 0; G.flash = 0; G.timers = []; G.ghosts = []; G.clearT = 0; G.flagRaise = 0; G.confettiT = 0;
    G.respawnX = G.level.startX; G.respawnY = G.level.startY;
  }

  function placePlayer(x, y) {
    const p = player;
    p.x = x; p.y = y; p.prevY = y; p.vx = 0; p.vy = 0; p.facing = 1;
    p.onGround = true; p.jumpsLeft = 1; p.coyote = 0; p.jumpHeld = false; p.minJump = 0;
    p.invuln = 0; p.hurtT = 0; p.fireAnim = 0; p.walkT = 0; p.squash = 0; p.ghostT = 0; p.ghostCd = 0;
  }

  /* ---------- 스토리 카드 ---------- */
  const story = { cards: [], i: 0, t: 0, done: null };
  function playStory(cards, done) {
    G.mode = 'story';
    hud.classList.add('hidden'); controls.classList.add('hidden');
    storyScreen.classList.remove('hidden');
    story.cards = cards; story.done = done;
    showCard(0);
  }
  function showCard(i) {
    const card = story.cards[i], who = card.who === 'pal' ? (player.char === 'rabbit' ? 'lightning' : 'rabbit') : card.who === 'hero' ? player.char : card.who;
    story.i = i; story.t = 0;
    $('storyName').textContent = { rabbit: '🐰 토깽이', lightning: '⚡ 번개맨', doctor: '🎩 몰라 박사', captain: '🛡️ 검투사 대장', bird: '🕊️ 비둘기 왕', triton: '🔱 분수의 수호자', shadow: '👻 장난꾸러기 그림자', rider: '🛵 스쿠터 대장', robot: '🤖 몰라 로봇', narr: '📖 이야기' }[who];
    $('storyName').dataset.who = who;
    $('storyText').textContent = card.text;
    $('storyCount').textContent = (i + 1) + ' / ' + story.cards.length;
    $('btnStoryNext').textContent = i === story.cards.length - 1 ? '좋아! ▶' : '다음 ▶';
    if (card.sfx) Sfx[card.sfx](); else Sfx.select();
  }
  function nextCard() {
    if (G.mode !== 'story' || story.t < 0.25) return;      // 연달아 눌러 카드를 놓치지 않게
    if (story.i < story.cards.length - 1) showCard(story.i + 1); else endStory();
  }
  function endStory() {
    if (G.mode !== 'story') return;
    storyScreen.classList.add('hidden');
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    story.done();
  }

  // run 을 주면 그 저장 기록의 체크포인트부터 이어서 시작, again: 바로 다시 하기(이야기 생략)
  function startGame(char, chapter, run, again) {
    chapter = chapter || chapters[0];
    G.selectedChar = char; G.lastChar = char; player.char = char;
    try { localStorage.setItem(LS_CHAR, char); } catch (e) {}
    buildFreshLevel(chapter);
    if (run) restoreRun(run);
    placePlayer(G.respawnX, G.respawnY);
    player.hearts = 3; player.powered = false; player.invuln = 1.0;
    G.story = !again;
    snapCamera();
    input.left = input.right = input.jump = false; jumpBuf = 0; fireBuf = 0; fireCd = 0;
    titleScreen.classList.add('hidden'); heroMenu.classList.add('hidden'); clearScreen.classList.add('hidden');
    overScreen.classList.add('hidden'); pauseScreen.classList.add('hidden');
    renderHearts(); updateHud(); setPowerBadge();
    Sfx.unlock(); Sfx.select();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    const go = () => {
      resumePlay();
      toast((char === 'rabbit' ? '토깽이 🐰 ' : '번개맨 ⚡ ') + chapter.place + (run ? ' 이어서 출발!' : ' 출발!'), 1800);
    };
    if (chapter.intro && !run && !again) playStory(chapter.intro, go); else go();
  }

  function goTitle() {
    saveRun();
    G.mode = 'title';
    buildFreshLevel(chapters[0]);
    snapCamera();
    clearScreen.classList.add('hidden'); overScreen.classList.add('hidden'); pauseScreen.classList.add('hidden');
    heroMenu.classList.add('hidden');
    hud.classList.add('hidden'); controls.classList.add('hidden');
    titleScreen.classList.remove('hidden');
    input.left = input.right = input.jump = false;
    updateBestLine();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }

  function togglePause(force) {
    if (G.mode === 'playing') {
      saveRun();
      G.mode = 'paused'; pauseScreen.classList.remove('hidden');
      input.left = input.right = input.jump = false;
    } else if (G.mode === 'paused' && force !== 'no') {
      G.mode = 'playing'; pauseScreen.classList.add('hidden');
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    }
  }

  function retryFromCheckpoint() {
    overScreen.classList.add('hidden');
    controls.classList.remove('hidden');
    G.mode = 'playing';
    player.hearts = 3; player.powered = false; player.invuln = 2;
    placePlayer(G.respawnX, G.respawnY);
    player.invuln = 2;
    G.fireballs = [];
    resetBoss();
    renderHearts(); setPowerBadge();
    snapCamera();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    toast('체크포인트에서 다시 출발! 💪', 1400);
  }

  function gameOver() {
    saveRun();
    G.mode = 'over';
    Sfx.over();
    overScreen.classList.remove('hidden');
    controls.classList.add('hidden');
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }

  /* ---------- 진행 저장 (친구마다 따로 — 한 태블릿을 둘이 써도 안 섞이게) ----------
     { version: 2, heroes: { rabbit: { run, cleared }, lightning: { run, cleared } } }
     run: 하던 챕터의 마지막 체크포인트 · cleared: { 챕터id: 최고 기록 } */
  let save = loadSave();
  function loadSave() {
    const heroes = { rabbit: { run: null, cleared: {} }, lightning: { run: null, cleared: {} } };
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(LS_SAVE) || 'null'); } catch (e) {}
    if (raw && raw.version === 2 && raw.heroes) {
      for (const h in heroes) {
        const r = raw.heroes[h];
        if (r) heroes[h] = { run: r.run || null, cleared: r.cleared || {} };
      }
    } else {
      // 예전 버전에서 이미 깬 콜로세움은 깬 것으로 인정
      const b = loadBest();
      if (b && heroes[b.char]) heroes[b.char].cleared.colosseum = b;
    }
    return { version: 2, heroes: heroes };
  }
  function writeSave() {
    save.updatedAt = Date.now();
    try { localStorage.setItem(LS_SAVE, JSON.stringify(save)); return true; } catch (e) { return false; }
  }
  const takenIdx = (list, key) => list.reduce((a, o, i) => { if (o[key]) a.push(i); return a; }, []);
  // 체크포인트를 지난 뒤에만 저장 → 실수로 새로 시작해도 예전 기록이 바로 지워지지 않아요
  function saveRun() {
    if (!['playing', 'paused', 'over'].includes(G.mode) || G.checkpointIdx < 0) return false;
    const lvl = G.level, blocks = [];
    lvl.grid.forEach((v, i) => { if (v !== lvl.grid0[i] && lvl.grid0[i] !== T.CRUMBLE) blocks.push([i, v]); });
    save.heroes[player.char].run = {
      chapterId: G.chapter.id, rev: G.chapter.rev, checkpoint: G.checkpointIdx,
      coins: G.coins, gelato: G.gelato, foes: G.foesDefeated, time: G.time,
      coinsTaken: takenIdx(lvl.coins, 'taken'), itemsTaken: takenIdx(lvl.items, 'taken'),
      chests: takenIdx(lvl.chests, 'opened'), secrets: takenIdx(lvl.secrets, 'found'), blocks: blocks
    };
    return writeSave();
  }
  function restoreRun(run) {
    const lvl = G.level, cp = lvl.checkpoints[run.checkpoint];
    for (const i of run.coinsTaken) lvl.coins[i].taken = true;
    for (const i of run.itemsTaken) lvl.items[i].taken = true;
    for (const i of run.chests) { lvl.chests[i].opened = true; lvl.chests[i].open = 1; }
    for (const i of run.secrets || []) { lvl.secrets[i].found = true; lvl.secrets[i].cover = 0; G.secrets++; }
    for (const [i, v] of run.blocks) lvl.grid[i] = v;
    G.coins = run.coins; G.gelato = run.gelato; G.foesDefeated = run.foes; G.time = run.time;
    G.treasures = run.chests.length;
    cp.active = true; G.checkpointIdx = run.checkpoint;
    G.respawnX = cp.x; G.respawnY = cp.y;
  }
  const isUnlocked = (char, i) => i === 0 || !!save.heroes[char].cleared[chapters[i - 1].id];
  // 이어할 수 있는 기록 (맵이 바뀌었으면 못 씀)
  function usableRun(char) {
    const run = save.heroes[char].run;
    const ch = run && chapters.find((c) => c.id === run.chapterId && c.build);
    return ch && ch.rev === run.rev ? { run: run, chapter: ch } : null;
  }
  window.addEventListener('pagehide', saveRun);

  /* ---------- 친구별 모험 메뉴 (이어서 하기 · 챕터 선택 · 새로 시작) ---------- */
  function openHero(char) {
    selectCard(char);
    const hero = save.heroes[char], cont = usableRun(char);
    if (!cont && !Object.keys(hero.cleared).length) { startGame(char); return; }   // 처음이면 바로 출발
    $('heroMenuTitle').textContent = char === 'rabbit' ? '토깽이의 모험 🐰' : '번개맨의 모험 ⚡';
    const btnC = $('btnContinue');
    btnC.classList.toggle('hidden', !cont);
    if (cont) {
      btnC.textContent = '이어서 하기 ▶ ' + cont.chapter.place + ' 🚩' + (cont.run.checkpoint + 1);
      btnC.onclick = () => startGame(char, cont.chapter, cont.run);
    }
    $('btnNewGame').onclick = () => startGame(char);
    const grid = $('chapterGrid');
    grid.innerHTML = '';
    chapters.forEach((ch, i) => {
      const open = ch.build && isUnlocked(char, i), rec = hero.cleared[ch.id];
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chapter-card'; b.disabled = !open;
      b.innerHTML = '<span>' + (open ? ch.icon : '🔒') + '</span><b>' + ch.no + '. ' + ch.place + '</b><small>' +
        (rec ? '⭐'.repeat(starsFor(rec.treasures)) : open ? '도전!' : ch.build ? '앞 챕터를 깨면 열려요' : '준비 중') + '</small>';
      b.addEventListener('click', () => startGame(char, ch));
      grid.appendChild(b);
    });
    titleScreen.classList.add('hidden');
    heroMenu.classList.remove('hidden');
  }
  function closeHero() { heroMenu.classList.add('hidden'); titleScreen.classList.remove('hidden'); }
  const starsFor = (treasures) => 1 + (treasures >= 2 ? 1 : 0) + (treasures >= 3 ? 1 : 0);

  /* ---------- 기록 ---------- */
  function loadBest() { try { return JSON.parse(localStorage.getItem(LS_BEST) || 'null'); } catch (e) { return null; } }
  function updateBestLine() {
    const b = loadBest();
    if (b && b.score != null) {
      bestLine.textContent = '🏆 최고 기록 — 🪙 ' + b.coins + ' · 📦 ' + b.treasures + '/3 · 🍦 ' + (b.gelato || 0) + ' · ⏱ ' + fmtTime(b.time);
      bestLine.classList.remove('hidden');
    } else bestLine.classList.add('hidden');
  }

  /* ---------- 클리어 ---------- */
  function beginClear() {
    recordClear();
    G.mode = 'clearSeq'; G.clearT = 0; G.flagRaise = 0; G.confettiT = 0;
    player.vx = 0; player.vy = 0;
    input.left = input.right = input.jump = false;
    controls.classList.add('hidden');
    Sfx.clear();
    burst(player.x, player.y - 50, 26, ['#ffd34d', '#ff7a59', '#5fc9f3', '#8be07a', '#ff9ec2', '#fff'], { up: true, spread: Math.PI * 1.8, speed: 380, g: 800, life: 0.9, size: 7 });
  }

  // 도착하자마자 저장 (축하 화면 도중에 앱을 꺼도 깬 기록이 남게)
  function recordClear() {
    const hero = save.heroes[player.char], id = G.chapter.id, old = hero.cleared[id];
    const score = G.coins + G.treasures * 25 + G.gelato * 10 + Math.max(0, 300 - Math.floor(G.time)) * 0.2;
    const rec = { score: score, coins: G.coins, treasures: G.treasures, gelato: G.gelato, time: G.time, char: player.char };
    G.newBest = !old || score > old.score;
    if (G.newBest) hero.cleared[id] = rec;
    hero.cleared[id].secrets = Math.max(G.secrets, (old && old.secrets) || 0);      // 비밀 방은 제일 많이 찾은 기록
    hero.run = null;
    writeSave();
    const best = loadBest();
    if (id === 'colosseum' && (!best || score > best.score)) {
      try { localStorage.setItem(LS_BEST, JSON.stringify(rec)); } catch (e) {}
    }
  }

  function showClear() {
    G.mode = 'clear';
    const stars = starsFor(G.treasures);
    const next = chapters[chapters.indexOf(G.chapter) + 1];
    $('clearTitle').textContent = G.chapter.clearTitle;
    $('btnNext').classList.toggle('hidden', !(next && next.build));
    $('btnNext').onclick = () => startGame(player.char, next);
    const starSvg = (i) => '<svg viewBox="0 0 24 24"><defs><linearGradient id="sg' + i + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#fff6b8"/><stop offset="0.5" stop-color="#ffd23f"/><stop offset="1" stop-color="#ef8a1a"/>' +
      '</linearGradient></defs><path d="M12 1.6l3.15 6.6 7.25.95-5.3 5 1.35 7.15L12 17.75l-6.45 3.55 1.35-7.15-5.3-5 7.25-.95z" ' +
      'fill="url(#sg' + i + ')" stroke="#8a5312" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path d="M12 4.6l2.05 4.3 1.2-3.6z" fill="rgba(255,255,255,.55)"/></svg>';
    $('clearStars').innerHTML = [0, 1, 2].map((i) => '<span class="s' + (i < stars ? ' on' : '') + '" style="animation-delay:' + (i * 0.22) + 's">' + starSvg(i) + '</span>').join('');
    $('stCoins').textContent = String(G.coins);
    $('stTreasure').textContent = G.treasures + '/' + G.level.totalChests;
    $('stSecret').textContent = G.secrets + '/' + G.level.secrets.length;
    $('stGelato').textContent = String(G.gelato);
    $('stFoes').textContent = String(G.foesDefeated);
    $('stTime').textContent = fmtTime(G.time);
    $('newBest').classList.toggle('hidden', !G.newBest);
    clearScreen.classList.remove('hidden');
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }

  /* =========================================================
     입력 (키보드 + 터치)
     ========================================================= */
  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right'
  };
  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code)) e.preventDefault();
    if (e.repeat) return;
    if (G.mode === 'title') {
      if (!heroMenu.classList.contains('hidden')) { if (code === 'Escape') closeHero(); return; }
      if (code === 'Enter' || code === 'Space') { e.preventDefault(); openHero(G.selectedChar); return; }
      if (code === 'ArrowLeft' || code === 'KeyA') selectCard('rabbit', true);
      if (code === 'ArrowRight' || code === 'KeyD') selectCard('lightning', true);
      return;
    }
    if (G.mode === 'story') {
      if (['Enter', 'Space', 'ArrowRight'].includes(code)) { e.preventDefault(); nextCard(); }
      if (code === 'Escape') endStory();
      return;
    }
    if (code === 'KeyP' || code === 'Escape') { togglePause(); return; }
    if (G.mode !== 'playing') return;
    if (KEYMAP[code]) input[KEYMAP[code]] = true;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      if (!input.jump) { input.jump = true; jumpBuf = 0.14; }
    }
    if (code === 'KeyF' || code === 'KeyJ') fireBuf = 0.12;
  });
  window.addEventListener('keyup', (e) => {
    const code = e.code;
    if (KEYMAP[code]) input[KEYMAP[code]] = false;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') input.jump = false;
  });
  window.addEventListener('blur', () => { input.left = input.right = input.jump = false; });

  function bindHold(el, down, up) {
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      el.classList.add('on');
      down();
    });
    const release = (e) => { el.classList.remove('on'); if (up) up(); };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('lostpointercapture', release);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  bindHold(btnLeft, () => { input.left = true; }, () => { input.left = false; });
  bindHold(btnRight, () => { input.right = true; }, () => { input.right = false; });
  bindHold(btnJump, () => { if (G.mode === 'playing') { input.jump = true; jumpBuf = 0.14; } }, () => { input.jump = false; });
  bindHold(btnFire, () => { if (G.mode === 'playing') fireBuf = 0.12; }, null);

  app.addEventListener('contextmenu', (e) => e.preventDefault());
  app.addEventListener('touchstart', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });

  /* ---------- 메뉴 버튼 ---------- */
  function selectCard(char, silent) {
    G.selectedChar = char;
    cardRabbit.classList.toggle('sel', char === 'rabbit');
    cardLightning.classList.toggle('sel', char === 'lightning');
    if (!silent) Sfx.select();
  }
  cardRabbit.addEventListener('click', () => openHero('rabbit'));
  cardLightning.addEventListener('click', () => openHero('lightning'));
  $('storyCard').addEventListener('click', nextCard);
  $('btnStorySkip').addEventListener('click', (e) => { e.stopPropagation(); endStory(); });
  $('btnHeroBack').addEventListener('click', closeHero);
  $('pauseBtn').addEventListener('click', () => togglePause());
  $('btnResume').addEventListener('click', () => togglePause());
  $('btnRestart').addEventListener('click', () => { pauseScreen.classList.add('hidden'); startGame(player.char, G.chapter, null, true); });
  $('btnPauseHome').addEventListener('click', goTitle);
  $('btnAgain').addEventListener('click', () => startGame(player.char, G.chapter, null, true));
  $('btnSwitch').addEventListener('click', goTitle);
  $('btnHome').addEventListener('click', goTitle);
  $('btnRetry').addEventListener('click', retryFromCheckpoint);
  $('btnOverHome').addEventListener('click', goTitle);
  soundBtn.addEventListener('click', () => { Sfx.toggle(); updateSoundButtons(); });
  soundBtnTitle.addEventListener('click', () => { Sfx.toggle(); updateSoundButtons(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.mode === 'playing') togglePause(); });

  /* =========================================================
     레벨 충돌 도우미
     ========================================================= */
  // 철문은 맵 칸과 따로 둔다 (저장된 칸 기록에 '닫힌 문'이 남아 갇히는 일이 없게)
  function gateShut(c) { const b = G.level.boss; return !!b && ((c === b.cL && b.on) || (c === b.cR && !b.open)); }
  function solidAt(c, r) { return G.level.isSolid(G.level.tileAt(c, r)) || gateShut(c); }
  function rectSolidLeftRight(l, r, t, b) {
    const c0 = Math.floor(l / TILE), c1 = Math.floor((r - 0.001) / TILE);
    const r0 = Math.floor(t / TILE), r1 = Math.floor((b - 0.001) / TILE);
    for (let rr = r0; rr <= r1; rr++) for (let cc = c0; cc <= c1; cc++) if (solidAt(cc, rr)) return true;
    return false;
  }

  /* =========================================================
     블록 머리박기
     ========================================================= */
  function bumpAt(c, r) {
    for (let i = G.bumps.length - 1; i >= 0; i--) { const b = G.bumps[i]; if (b.c === c && b.r === r) return b; }
    return null;
  }
  function addBump(c, r) { G.bumps.push({ c: c, r: r, t: 0 }); }

  function bumpBlock(c, r) {
    if (c < 0 || c >= G.level.cols || r < 0 || r >= G.level.rows) return;
    const lvl = G.level, i = lvl.idx(c, r), tv = lvl.grid[i];
    const cx = (c + 0.5) * TILE, cy = r * TILE;
    if (tv === T.QBLOCK) {
      const content = lvl.contents.get(i) || 'coin';
      lvl.contents.delete(i);
      lvl.grid[i] = T.USED;
      addBump(c, r);
      if (content === 'coin') {
        G.floatCoins.push({ x: cx, y: cy, vy: -520, t: 0 });
        G.coins++; updateHud(); Sfx.coin();
        burst(cx, cy, 6, ['#ffd34d', '#fff3b0'], { speed: 150, life: 0.4, g: 300, size: 4 });
      } else {
        G.spawnItems.push({ type: content === 'fire' ? 'pizza' : 'gelato', x: cx, y: cy - 6, fromY: cy - 6, toY: cy - 32, state: 'emerge', t: 0 });
        Sfx.bump();
      }
      return;
    }
    if (tv === T.COINBRICK) {
      lvl.grid[i] = T.BRICK;
      addBump(c, r);
      G.floatCoins.push({ x: cx, y: cy, vy: -520, t: 0 });
      G.coins++; updateHud(); Sfx.coin();
      return;
    }
    if (tv === T.BRICK) {
      if (player.powered) {
        lvl.grid[i] = T.EMPTY;
        Sfx.brick();
        shake(5); hitStop(0.035);
        smoke(cx, cy + 24, 5, 20); ring(cx, cy + 24, 46, '#ffd9a0');
        for (let k = 0; k < 8; k++) {
          part({
            x: cx + (Math.random() - 0.5) * 36, y: cy + 24 + (Math.random() - 0.5) * 30,
            vx: (Math.random() - 0.5) * 260, vy: -180 - Math.random() * 260, g: 1300,
            life: 0.6, max: 0.7, size: 7, color: k % 2 ? '#d58048' : '#a8552a', shape: 'square',
            rot: Math.random() * 3, vr: (Math.random() - 0.5) * 12
          });
        }
      } else { addBump(c, r); Sfx.bump(); }
      return;
    }
    addBump(c, r); Sfx.bump();
  }

  /* =========================================================
     플레이어 업데이트
     ========================================================= */
  function tryFire() {
    const p = player;
    if (fireCd > 0) return;
    if (!p.powered) { toast('불꽃 피자 🍕 를 먹어야 불꽃을 쏠 수 있어!', 1100); return; }
    if (G.fireballs.length >= 3) return;
    fireCd = 0.26;
    p.fireAnim = 0.22;
    G.fireballs.push({ x: p.x + p.facing * 26, y: p.y - 46, vx: p.facing * 540, vy: -40, r: 10, life: 2.2, spin: 0, dir: p.facing, trail: [] });
    Sfx.fire();
    flashGlow(p.x + p.facing * 36, p.y - 46, 62, '#ffd070', 0.1);
    sparks(p.x + p.facing * 34, p.y - 46, 6, '#ffe27a', 320);
    p.squash = 0.07;
  }

  function hurtPlayer(fromX) {
    const p = player;
    const dir = p.x < fromX ? -1 : 1;
    if (p.powered) {
      p.powered = false; p.invuln = 1.8; p.hurtT = 0.3;
      p.vx = dir * 240; p.vy = -300; p.onGround = false;
      setPowerBadge(); Sfx.hurt(); shake(9); hitStop(0.08); G.flash = 0.3;
      ring(p.x, p.y - 40, 80, '#ff9a5a');
      burst(p.x, p.y - 40, 14, ['#ffb347', '#ff6a1f', '#fff0b0'], { speed: 240, life: 0.5, g: 500, size: 6 });
      toast('앗! 불꽃 파워가 꺼졌어! 🍕 다시 먹자!', 1400);
      return;
    }
    loseHeart(dir);
  }

  function loseHeart(dir) {
    const p = player;
    p.hearts--; renderHearts(true);
    shake(12); hitStop(0.1); G.flash = 0.42; Sfx.hurt();
    ring(p.x, p.y - 40, 90, '#ff6a6a'); sparks(p.x, p.y - 40, 10, '#ffffff', 380);
    p.invuln = 1.8; p.hurtT = 0.45;
    p.vx = (dir || (p.facing * -1)) * 240; p.vy = -330; p.onGround = false;
    if (p.hearts <= 0) { gameOver(); }
  }

  function respawnAtCheckpoint() {
    const p = player;
    resetBoss();
    placePlayer(G.respawnX, G.respawnY - 2);
    p.invuln = 2.2;
    snapCamera();
    toast('다시 출발! 💪', 1200);
  }

  // 깃발·도착점에 닿았는지. 위아래로 긴 맵은 다른 층을 지날 때 잘못 눌리지 않게 가까이 있을 때만
  function reached(x, y) {
    return isTall() ? Math.abs(player.x - x) < 40 && Math.abs(player.y - y) < 4 * TILE : player.x > x;
  }

  function updatePlayer(dt) {
    const p = player, lvl = G.level;

    if (p.invuln > 0) p.invuln -= dt;
    if (p.hurtT > 0) p.hurtT -= dt;
    if (p.fireAnim > 0) p.fireAnim -= dt;
    if (p.minJump > 0) p.minJump -= dt;
    p.squash *= Math.exp(-11 * dt);
    if (p.ghostT > 0) p.ghostT -= dt;
    p.ghostCd -= dt;
    if (p.ghostCd <= 0 && (p.ghostT > 0 || (p.powered && Math.abs(p.vx) > 260))) {
      p.ghostCd = 0.045;
      const q = heroPose();
      G.ghosts.push({ x: p.x, y: p.y, facing: p.facing, pose: q.pose, f: q.f, life: 0.22 });
    }
    fireCd -= dt;
    if (jumpBuf > 0) jumpBuf -= dt;
    if (fireBuf > 0) { fireBuf -= dt; tryFire(); fireBuf = 0; }

    if (p.hurtT > 0.15) {
      // 넉백 중에는 입력 무시
    } else {
      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      const MAXV = 300, ACC_G = 3000, ACC_A = 2000, FRIC = 2600;
      if (dir !== 0) {
        p.facing = dir;
        const acc = p.onGround ? ACC_G : ACC_A;
        p.vx += dir * acc * dt;
        p.vx = clamp(p.vx, -MAXV, MAXV);
      } else {
        if (p.onGround) {
          if (p.vx > 0) p.vx = Math.max(0, p.vx - FRIC * dt); else p.vx = Math.min(0, p.vx + FRIC * dt);
        } else {
          p.vx *= (1 - 0.9 * dt);
        }
      }
    }

    // 점프
    if (p.onGround) { p.coyote = 0.09; p.jumpsLeft = 1; }
    else if (p.coyote > 0) p.coyote -= dt;

    if (jumpBuf > 0) {
      if (p.onGround || p.coyote > 0) {
        p.vy = -960; p.onGround = false; p.coyote = 0; p.jumpBuf = 0; jumpBuf = 0;
        p.jumpHeld = true; p.minJump = 0.18; Sfx.jump();
        p.squash = -0.17;
        puff(p.x, p.y, '#e9d2b0', 8);
      } else if (p.jumpsLeft > 0) {
        p.vy = -800; p.jumpsLeft--; jumpBuf = 0; p.jumpHeld = true; p.minJump = 0.18; Sfx.doubleJump();
        p.squash = -0.2; p.ghostT = 0.26;
        ring(p.x, p.y - 8, 52, p.char === 'rabbit' ? '#ffb6d2' : '#ffe06a');
        puff(p.x, p.y - 6, p.char === 'rabbit' ? '#ffd3e2' : '#ffe06a', 9);
      }
    }
    if (!input.jump && p.minJump <= 0) {
      if (p.jumpHeld && p.vy < -300) p.vy = -300;
      p.jumpHeld = false;
    }

    // 중력
    const g = p.vy < 0 && p.jumpHeld ? 2150 : 2350;
    p.vy = Math.min(1100, p.vy + g * dt);

    // X 이동 + 충돌
    p.x += p.vx * dt;
    let left = p.x - p.w / 2, right = p.x + p.w / 2, top = p.y - p.h, bottom = p.y;
    {
      const r0 = Math.floor(top / TILE), r1 = Math.floor((bottom - 0.001) / TILE);
      if (p.vx > 0) {
        const c = Math.floor((right - 0.001) / TILE);
        for (let rr = r0; rr <= r1; rr++) if (solidAt(c, rr)) { p.x = c * TILE - p.w / 2; p.vx = 0; break; }
      } else if (p.vx < 0) {
        const c = Math.floor(left / TILE);
        for (let rr = r0; rr <= r1; rr++) if (solidAt(c, rr)) { p.x = (c + 1) * TILE + p.w / 2; p.vx = 0; break; }
      }
    }

    // Y 이동 + 충돌
    p.prevY = p.y;
    const fallV = p.vy;
    p.y += p.vy * dt;
    const wasGround = p.onGround;
    p.onGround = false;
    left = p.x - p.w / 2; right = p.x + p.w / 2; top = p.y - p.h; bottom = p.y;
    if (p.vy >= 0) {
      const r = Math.floor((bottom - 0.001) / TILE);
      const c0 = Math.floor(left / TILE), c1 = Math.floor((right - 0.001) / TILE);
      for (let cc = c0; cc <= c1; cc++) {
        if (solidAt(cc, r)) {
          p.y = r * TILE; p.vy = 0; p.onGround = true; break;
        }
      }
    } else {
      const r = Math.floor(top / TILE);
      const c0 = Math.floor(left / TILE), c1 = Math.floor((right - 0.001) / TILE);
      let hitC = -1;
      for (let cc = c0; cc <= c1; cc++) if (solidAt(cc, r)) { hitC = cc; break; }
      if (hitC >= 0) {
        p.y = (r + 1) * TILE + p.h; p.vy = 0; p.jumpHeld = false;
        // 머리로 친 블록: 가운데에 가까운 타일
        const cxTile = Math.floor(p.x / TILE);
        const bumpC = solidAt(cxTile, r) ? cxTile : hitC;
        bumpBlock(bumpC, r);
      }
    }
    if (p.onGround && !wasGround) {
      const hard = clamp(fallV / 1000, 0, 1);
      p.squash = 0.22 * hard;
      puff(p.x, p.y, '#e9d2b0', 3 + Math.round(hard * 7));
    }

    // 퐁 튀는 곳 · 무너지는 발판
    for (const s of lvl.springs) {
      s.t += dt;
      if (p.vy >= 0 && Math.abs(p.x - s.x) < 32 && p.y > s.y - 24 && p.y <= s.y + 2) {
        s.t = 0; p.vy = -1340; p.onGround = false; p.coyote = 0; p.jumpHeld = false; p.jumpsLeft = 1; p.squash = -0.24; p.ghostT = 0.3;
        Sfx.doubleJump(); ring(s.x, s.y - 8, 60, '#ffffff'); puff(s.x, s.y - 6, '#e9fbff', 8);
      }
    }
    if (p.onGround) {
      const r = Math.floor((p.y + 2) / TILE);
      for (let c = Math.floor((p.x - p.w / 2) / TILE); c <= Math.floor((p.x + p.w / 2 - 0.001) / TILE); c++) {
        if (lvl.tileAt(c, r) === T.CRUMBLE && !G.crumbling.some((q) => q.c === c && q.r === r)) { G.crumbling.push({ c: c, r: r, t: 0 }); puff((c + 0.5) * TILE, p.y, '#d9b98c', 3); }
      }
    }

    // 낙하
    if (p.y > lvl.height + 64) {
      Sfx.fall();
      p.hearts--; renderHearts(true);
      if (p.hearts <= 0) { gameOver(); return; }
      respawnAtCheckpoint();
      return;
    }

    // ----- 동전 -----
    for (const c of lvl.coins) {
      if (c.taken) continue;
      if (Math.abs(c.x - p.x) < 26 && Math.abs(c.y - (p.y - p.h * 0.5)) < 44) {
        c.taken = true; G.coins++; updateHud(); Sfx.coin();
        burst(c.x, c.y, 5, ['#ffd34d', '#fff3b0'], { speed: 170, life: 0.35, g: 200, size: 3.5 });
        flashGlow(c.x, c.y, 44, '#ffe27a', 0.14);
      }
    }
    // ----- 떠 있는 동전(블록에서 나온 것) -----
    for (let i = G.floatCoins.length - 1; i >= 0; i--) {
      const f = G.floatCoins[i]; f.t += dt;
      if (f.t > 0.45) G.floatCoins.splice(i, 1);
    }
    // ----- 아이템 -----
    for (const it of lvl.items) {
      if (it.taken) continue;
      if (Math.abs(it.x - p.x) < 42 && Math.abs(it.y - (p.y - p.h * 0.5)) < 50) {
        it.taken = true; collectGelato(it.x, it.y);
      }
    }
    for (let i = G.spawnItems.length - 1; i >= 0; i--) {
      const it = G.spawnItems[i];
      if (it.state === 'emerge') {
        it.t += dt;
        const k = clamp(it.t / 0.45, 0, 1);
        it.y = lerp(it.fromY, it.toY, 1 - Math.pow(1 - k, 2));
        if (k >= 1) it.state = 'idle';
        continue;
      }
      // 가까이 오면 살랑살랑 따라와 (아이들이 쉽게 먹을 수 있게!)
      {
        const dx = p.x - it.x, dy = (p.y - p.h * 0.5) - it.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 150 && d > 1) { it.x += (dx / d) * 250 * dt; it.y += (dy / d) * 250 * dt; }
      }
      if (Math.abs(it.x - p.x) < 40 && Math.abs(it.y - (p.y - p.h * 0.5)) < 48) {
        if (it.type === 'pizza') powerUp(it.x, it.y);
        else if (it.type === 'relic') takeRelic(it.x, it.y);
        else collectGelato(it.x, it.y);
        G.spawnItems.splice(i, 1);
      }
    }
    // ----- 보물상자 -----
    for (const ch of lvl.chests) {
      if (ch.opened) continue;
      if (Math.abs(ch.x - p.x) < 40 && p.y > ch.y - 60 && p.y - p.h < ch.y + 10) {
        ch.opened = true; ch.sparkle = 1; G.treasures++; updateHud();
        Sfx.chest();
        toast('보물상자 발견! 📦 ' + G.treasures + '/' + lvl.totalChests, 1600);
        saveRun();
        burst(ch.x, ch.y - 30, 24, ['#ffd34d', '#fff3b0', '#ffb347', '#fff'], { up: true, spread: Math.PI * 1.7, speed: 320, g: 600, life: 0.9, size: 6 });
        popText(ch.x, ch.y - 64, '보물 +1', '#ffe27a');
        hitStop(0.07); shake(4);
        flashGlow(ch.x, ch.y - 30, 210, '#ffe27a', 0.55); ring(ch.x, ch.y - 30, 120, '#fff3b0');
        for (let k = 1; k <= 3; k++) after(k * 0.16, () => burst(ch.x + (k - 2) * 46, ch.y - 70, 12, ['#ffd34d', '#ff7a59', '#5fc9f3', '#8be07a', '#ff9ec2'], { up: true, spread: 2.2, speed: 340, g: 620, life: 1, size: 7, shape: 'square' }));
      }
    }
    // ----- 비밀 방 -----
    for (const q of lvl.secrets) {
      if (!q.found && p.x > q.c0 * TILE && p.x < (q.c1 + 1) * TILE && p.y > q.r0 * TILE && p.y <= (q.r1 + 1) * TILE + 1) {
        q.found = true; G.secrets++;
        Sfx.chest(); saveRun();
        toast('비밀 방 발견! 🤫 ' + G.secrets + '/' + lvl.secrets.length, 1800);
        ring(p.x, p.y - 40, 130, '#ffe27a'); flashGlow(p.x, p.y - 40, 190, '#ffe27a', 0.4);
      }
    }
    // ----- 보스 -----
    touchBoss();
    if (G.mode !== 'playing') return;
    // ----- 체크포인트 -----
    for (let i = 0; i < lvl.checkpoints.length; i++) {
      const cp = lvl.checkpoints[i];
      if (i > G.checkpointIdx && reached(cp.x, cp.y)) {
        for (const o of lvl.checkpoints) o.active = false;
        cp.active = true; G.checkpointIdx = i;
        G.respawnX = cp.x; G.respawnY = cp.y;
        Sfx.checkpoint(); toast(saveRun() ? '체크포인트! 🚩 저장했어요' : '체크포인트! 🚩', 1100);
        burst(cp.x, cp.y - 90, 12, ['#5fc9f3', '#ffd34d', '#fff'], { speed: 200, life: 0.6, g: 400, size: 5 });
      }
    }
    // ----- 적 -----
    for (const e of lvl.enemies) {
      if (e.defeated) continue;
      const b = enemyBox(e);
      const ol = p.x - p.w / 2, or = p.x + p.w / 2, ot = p.y - p.h, ob = p.y;
      if (or < b.l || ol > b.r || ob < b.t || ot > b.b) continue;
      const stomping = p.vy > 60 && p.prevY <= b.t + 14;
      if (stomping) {
        defeatEnemy(e, 'stomp');
        p.squash = 0.2;
        p.vy = input.jump ? -800 : -560;
        p.onGround = false; p.jumpHeld = input.jump;
        if (p.jumpsLeft < 1) p.jumpsLeft = 1;
        if (p.y > b.t) p.y = b.t + 1;
      } else if (p.invuln <= 0) {
        hurtPlayer(e.x);
      }
    }

    // ----- 끝 지점 -----
    if (reached(lvl.finishX, lvl.finishY)) beginClear();

    if (p.onGround && Math.abs(p.vx) > 30) p.walkT += dt * (0.7 + Math.abs(p.vx) / 300 * 0.7);

    // 발밑 먼지
    if (p.onGround && Math.abs(p.vx) > 150 && Math.random() < dt * 18) {
      part({ x: p.x - p.facing * 12, y: p.y - 2, vx: -p.facing * 40, vy: -30 - Math.random() * 30, g: 300, life: 0.35, max: 0.4, size: 4, color: '#e7cfa9', shape: 'circle' });
    }
    // 불꽃 오라
    if (p.powered && Math.random() < dt * 16) {
      part({ x: p.x + (Math.random() - 0.5) * 34, y: p.y - 20 - Math.random() * 60, vx: (Math.random() - 0.5) * 20, vy: -60 - Math.random() * 50, g: -40, life: 0.5, max: 0.5, size: 4 + Math.random() * 3, color: Math.random() < 0.5 ? '#ffb347' : '#ffe27a', shape: 'circle' });
    }
  }

  function puff(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      part({ x: x + (Math.random() - 0.5) * 16, y: y - 4, vx: Math.cos(a) * 90, vy: Math.sin(a) * 50 - 20, g: 120, life: 0.35, max: 0.4, size: 5 + Math.random() * 4, color: color, shape: 'circle' });
    }
  }

  function powerUp(x, y) {
    player.powered = true; setPowerBadge(); Sfx.power();
    toast('불꽃 파워! 🔥 불꽃을 쏠 수 있어!', 1800);
    burst(x, y, 22, ['#ffd34d', '#ff8a2b', '#fff0b0', '#ff5d3a'], { up: true, spread: Math.PI * 1.8, speed: 300, g: 500, life: 0.8, size: 6 });
    popText(x, y - 40, '파워업!', '#ffd34d');
  }
  function collectGelato(x, y) {
    G.gelato++; Sfx.gelato();
    burst(x, y, 14, ['#ff9ec2', '#7fe3c4', '#fff3c4'], { up: true, spread: Math.PI * 1.5, speed: 220, g: 400, life: 0.7, size: 5 });
    if (player.hearts < 3) { player.hearts++; renderHearts(true); toast('젤라또! 기운 +1 🍦', 1300); }
    else { toast('젤라또 획득! 🍦', 1200); }
    popText(x, y - 36, '젤라또!', '#ffd3e2');
  }

  function enemyBox(e) {
    if (e.type === 'pigeon') return { l: e.x - 16, r: e.x + 16, t: e.y - 16, b: e.y + 16 };
    if (e.type === 'soldier') return { l: e.x - 17, r: e.x + 17, t: e.y - 56, b: e.y };
    return { l: e.x - 20, r: e.x + 20, t: e.y - 42, b: e.y };
  }

  function defeatEnemy(e, how) {
    e.defeated = true; e.state = how === 'stomp' ? 'squash' : 'poof'; e.stateT = 0;
    G.foesDefeated++;
    e.kick = e.x < player.x ? -1 : 1;
    Sfx.stomp(); Sfx.boom();
    hitStop(how === 'stomp' ? 0.075 : 0.055); shake(how === 'stomp' ? 8 : 6);
    const cy = e.type === 'pigeon' ? e.y : e.y - 30;
    if (how === 'stomp') { flashGlow(e.x, cy, 90, '#ffffff', 0.12); ring(e.x, cy, 70, '#ffffff'); sparks(e.x, cy, 10, '#fff3b0', 460); smoke(e.x, cy + 16, 5, 20); }
    else explode(e.x, cy, 1);
    // 팝콘처럼 연달아 팡팡!
    for (let k = 1; k <= 3; k++) after(k * 0.085, () => explode(e.x + (Math.random() - 0.5) * 64 + e.kick * k * 14, cy - Math.random() * 46, 0.42));
    if (e.type === 'pigeon') {
      burst(e.x, cy, 14, ['#b9c8df', '#8ea2c0', '#ffffff'], { speed: 200, life: 0.6, g: 300, size: 6 });
    } else if (e.type === 'stone') {
      burst(e.x, cy, 12, ['#cfa676', '#96704a', '#f0d3a6'], { speed: 220, life: 0.6, g: 900, size: 6, shape: 'square' });
    } else {
      burst(e.x, cy, 10, ['#ffd34d', '#fff3b0', '#e23b2c'], { speed: 200, life: 0.5, g: 500, size: 5 });
    }
    popText(e.x, cy - 34, '+1', '#fff3c4');
  }

  // 밟은 뒤 0.6초면 떨어지고 3초 뒤 다시 생긴다
  function updateCrumbles(dt) {
    const lvl = G.level, p = player;
    for (let i = G.crumbling.length - 1; i >= 0; i--) {
      const q = G.crumbling[i], k = lvl.idx(q.c, q.r), x = q.c * TILE, y = q.r * TILE, was = q.t;
      q.t += dt;
      if (was < 0.6 && q.t >= 0.6) { lvl.grid[k] = T.EMPTY; Sfx.brick(); burst(x + 24, y + 14, 6, ['#d9b98c', '#a67b54'], { speed: 120, life: 0.6, g: 1200, size: 7, shape: 'square' }); }
      if (q.t > 3.4 && !(p.x + p.w / 2 > x && p.x - p.w / 2 < x + TILE && p.y > y && p.y - p.h < y + TILE)) { lvl.grid[k] = T.CRUMBLE; G.crumbling.splice(i, 1); puff(x + 24, y + 10, '#fff3c4', 4); }
    }
  }

  function updateEnemies(dt) {
    const lvl = G.level, p = player;
    for (const e of lvl.enemies) {
      if (e.defeated) { e.stateT += dt; continue; }
      if (e.type === 'soldier') {
        e.walk += dt;
        e.x += e.dir * e.vx * dt;
        if (e.x < e.minX) { e.x = e.minX; e.dir = 1; }
        if (e.x > e.maxX) { e.x = e.maxX; e.dir = -1; }
        // 벽을 만나면 돌기
        const aheadC = Math.floor((e.x + e.dir * 22) / TILE);
        if (solidAt(aheadC, Math.floor((e.y - 20) / TILE))) e.dir *= -1;
      } else if (e.type === 'pigeon') {
        const tt = G.time * 0.9 + e.phase;
        const nx = e.ax + Math.sin(tt) * e.range;
        e.dir = Math.cos(tt) >= 0 ? 1 : -1;
        e.x = nx;
        e.y = e.ay + Math.sin(G.time * 2.4 + e.phase * 1.3) * e.amp;
      } else if (e.type === 'stone') {
        const nx = e.x + e.dir * e.vx * dt;
        if (nx < e.minX) { e.x = e.minX; e.dir = 1; } else if (nx > e.maxX) { e.x = e.maxX; e.dir = -1; } else e.x = nx;
        e.roll += (e.dir * e.vx * dt) / 23;
        if (Math.random() < dt * 10) part({ x: e.x - e.dir * 16, y: e.y - 4, vx: -e.dir * 60, vy: -30 - Math.random() * 40, g: 200, life: 0.35, max: 0.4, size: 3.5, color: '#d9c4a4', shape: 'circle' });
      }
    }
  }

  /* =========================================================
     보스 — 검투사 대장
     돌진(벽에 부딪히면 어질어질) · 쿵 점프(땅 충격파) · 방패 던지기(체력 절반부터)
     밟기 3, 불꽃 0.5 의 피해. 체력 15 — 질 때마다 3씩(최대 두 번) 줄고, 절반이 되면 젤라또를 준다.
     ========================================================= */
  const bossBar = $('bossBar');
  const CAPTAIN = { art: 'captain', plan: ['charge', 'jump'], angry: ['charge', 'throw', 'jump'], shot: ['#c0392b', '#ffd34d'] };
  const bossKind = () => G.chapter.boss || CAPTAIN;
  function resetBoss() {
    const b = G.level.boss;
    G.shots = [];
    bossBar.classList.add('hidden');
    if (!b || b.dead) return;
    if (b.on) b.lost = Math.min(2, (b.lost || 0) + 1);
    Object.assign(b, {
      on: false, open: false, dead: false, gift: false, hp: b.maxHp - 3 * (b.lost || 0), state: 'intro', t: 0, inv: 0, flash: 0, turn: 0, thrown: 0, walk: 0,
      x: (b.cL + b.cR + 1) / 2 * TILE + 150, y: -160, vx: 0, vy: 0, dir: -1
    });
  }
  function bossState(b, state) { b.state = state; b.t = 0; }
  function showBossHp() { $('bossFill').style.width = Math.max(0, G.level.boss.hp / G.level.boss.maxHp * 100) + '%'; }
  function startBoss() {
    const b = G.level.boss;
    if (G.story && !G.bossSeen && G.chapter.bossIntro) {      // 이야기는 처음 만날 때 한 번만
      G.bossSeen = true;
      player.vx = 0;
      playStory(G.chapter.bossIntro, resumePlay);
      return;
    }
    b.on = true;
    Sfx.gate(); Sfx.roar(); shake(6);
    $('bossName').textContent = G.chapter.bossName;
    showBossHp();
    bossBar.classList.remove('hidden');
    toast('⚔️ ' + G.chapter.bossName + ' 등장!', 1800);
  }
  function bossLand(b, power) {
    Sfx.boom(); shake(power); smoke(b.x, b.y, 10, 30); ring(b.x, b.y - 8, 110, '#e9d2b0');
  }
  function updateBoss(dt) {
    const b = G.level.boss, p = player;
    if (!b) return;
    if (b.dead) { b.t += dt; return; }
    if (!b.on) { if (p.x > (b.cL + 2) * TILE) startBoss(); return; }
    const L0 = (b.cL + 1) * TILE + 44, R0 = b.cR * TILE - 44, floor = G.level.groundY;
    const angry = b.hp <= b.maxHp / 2, toP = p.x < b.x ? -1 : 1;
    b.t += dt; b.inv -= dt; b.flash -= dt;
    if (b.y < floor && !['intro', 'jump', 'dive'].includes(b.state)) b.y = Math.min(floor, b.y + 900 * dt);   // 공중에서 맞았을 때
    if (b.state === 'intro') {
      if (b.y < floor) {
        b.vy += 2000 * dt; b.y = Math.min(floor, b.y + b.vy * dt);
        if (b.y === floor) { bossLand(b, 14); b.t = 0; }
      } else if (b.t > 0.9) bossState(b, 'walk');
    } else if (b.state === 'walk') {
      b.dir = toP; b.walk += dt;
      b.x = clamp(b.x + b.dir * (angry ? 110 : 75) * dt, L0, R0);
      if (b.t > (angry ? 0.9 : 1.4)) {
        const plan = angry ? bossKind().angry : bossKind().plan;
        b.next = plan[b.turn++ % plan.length];
        bossState(b, 'warn');
        popText(b.x, b.y - 165, '!', '#ff5a3c');
      }
    } else if (b.state === 'warn') {           // 공격 전에 꼭 몸을 떨며 알려 준다
      if (b.t > (angry ? 0.6 : 0.8)) {
        bossState(b, b.next);
        if (b.next === 'jump') { b.vy = -900; b.vx = (clamp(p.x, L0, R0) - b.x) / 0.8; }
        if (b.next === 'throw') b.thrown = 0;
        if (b.next === 'dive') { b.vy = 0; Sfx.roar(); }
        if (b.next === 'rain') b.marks = [0, -190, 190].map((d) => clamp(p.x + d, L0 - 20, R0 + 20));
        if (b.next === 'charge') Sfx.roar();
      }
    } else if (b.state === 'charge') {
      b.x += b.dir * (angry ? 430 : 350) * dt;
      if (Math.random() < dt * 30) smoke(b.x - b.dir * 30, floor - 6, 1, 18);
      if (b.x <= L0 || b.x >= R0) {
        b.x = clamp(b.x, L0, R0);
        bossLand(b, 12); explode(b.x + b.dir * 40, floor - 60, 0.7);
        bossState(b, 'stun');
      }
    } else if (b.state === 'jump') {
      b.vy += 2250 * dt; b.y += b.vy * dt; b.x = clamp(b.x + b.vx * dt, L0, R0);
      if (b.y >= floor) {
        b.y = floor;
        bossLand(b, 13);
        for (const d of [-1, 1]) G.shots.push({ kind: 'wave', x: b.x + d * 40, y: floor, vx: d * 250, r: 22, life: 1.7, spin: 0 });
        bossState(b, 'rest');
      }
    } else if (b.state === 'throw') {
      b.dir = toP;
      if (b.thrown < 2 && b.t > b.thrown * 0.75) {
        b.thrown++; Sfx.fire();
        G.shots.push({ kind: 'shield', x: b.x + b.dir * 40, y: floor - 30, vx: b.dir * 340, r: 20, life: 3, spin: 0 });
      }
      if (b.t > 1.6) bossState(b, 'rest');
    } else if (b.state === 'dive') {           // 날아올라 따라오다가 쿵 (그림자로 자리를 알려 준다)
      if (b.t < 1.5) {
        b.y = lerp(b.y, floor - 250, Math.min(1, dt * 4));
        if (b.t < 1.15) b.x = clamp(b.x + clamp(p.x - b.x, -1, 1) * 270 * dt, L0, R0);
      } else {
        b.vy += 3200 * dt; b.y += b.vy * dt;
        if (b.y >= floor) { b.y = floor; bossLand(b, 14); bossState(b, 'stun'); }
      }
    } else if (b.state === 'rain') {           // 반짝이는 자리에서 솟아오른다
      if (b.t > 1 && b.marks.length) {
        for (const x of b.marks) { G.shots.push({ kind: 'geyser', x: x, y: floor, vx: 0, r: 22, life: 0.75, spin: 0 }); smoke(x, floor - 8, 4, 18, bossKind().shot[0]); }
        b.marks = []; Sfx.fire(); shake(6);
      }
      if (b.t > 2) bossState(b, 'rest');
    } else if (b.state === 'blink') {          // 사라졌다가 반대쪽에서 나타난다
      if (b.t > 0.55 && !b.moved) { b.moved = true; b.x = clamp(p.x + (p.x > (L0 + R0) / 2 ? -330 : 330), L0, R0); Sfx.doubleJump(); }
      b.dir = toP;
      if (b.t > 1.15) { b.moved = false; bossState(b, 'rest'); }
    } else if (b.t > { stun: 2.1, hurt: 0.6, rest: 0.7 }[b.state]) bossState(b, 'walk');

    for (let i = G.shots.length - 1; i >= 0; i--) {
      const q = G.shots[i];
      q.life -= dt; q.x += q.vx * dt; q.spin += dt * 16;
      if (q.kind === 'wave' && Math.random() < dt * 40) smoke(q.x, q.y - 8, 1, 14);
      if (q.life <= 0 || solidAt(Math.floor(q.x / TILE), GROUND_TOP_ROW - 1)) { G.shots.splice(i, 1); continue; }
      if (p.invuln <= 0 && Math.abs(p.x - q.x) < q.r + 14 && p.y > q.y - q.r && p.y - p.h < q.y + q.r) hurtPlayer(q.x);
      else if (q.kind === 'geyser' && p.invuln <= 0 && Math.abs(p.x - q.x) < 30 && p.y > floor - 150) hurtPlayer(q.x);
      if (G.mode !== 'playing') return;
    }
  }
  const bossBox = (b) => ({ l: b.x - 40, r: b.x + 40, t: b.y - 124, b: b.y });
  function touchBoss() {
    const b = G.level.boss, p = player;
    if (!b || !b.on || b.dead) return;
    const q = bossBox(b);
    if (p.x + p.w / 2 < q.l || p.x - p.w / 2 > q.r || p.y < q.t || p.y - p.h > q.b) return;
    if (p.vy > 60 && p.prevY <= q.t + 34) {
      p.vy = -760; p.onGround = false; p.jumpHeld = input.jump; p.jumpsLeft = 1; p.squash = 0.2; p.y = q.t;
      hitBoss(3);
    } else if (p.invuln <= 0 && !['stun', 'hurt', 'intro', 'blink'].includes(b.state)) hurtPlayer(b.x);
  }
  function hitBoss(dmg) {
    const b = G.level.boss;
    if (b.dead || b.state === 'intro' || (dmg > 1 && b.inv > 0)) return;
    b.hp -= dmg; b.flash = 0.14;
    showBossHp();
    if (dmg > 1) {
      b.inv = 1; Sfx.stomp(); Sfx.boom(); hitStop(0.1); shake(10);
      flashGlow(b.x, b.y - 120, 130, '#ffffff', 0.14); ring(b.x, b.y - 120, 110, '#fff3c4'); sparks(b.x, b.y - 120, 16, '#ffd34d', 560);
      if (b.state !== 'jump') bossState(b, 'hurt');
      popText(b.x, b.y - 160, '콩!', '#ffe27a');
    } else { Sfx.stomp(); shake(3); }
    if (b.hp <= 0) killBoss(b);
    else if (!b.gift && b.hp <= b.maxHp / 2) {
      b.gift = true;
      const x = (b.cL + b.cR + 1) / 2 * TILE, y = G.level.groundY - 34;
      G.spawnItems.push({ type: 'gelato', x: x, y: y, fromY: y - 130, toY: y, state: 'emerge', t: 0 });
      toast('대장이 화났다! 젤라또 먹고 힘내! 🍦', 1800);
    }
  }
  function killBoss(b) {
    b.dead = true; b.y = G.level.groundY; bossState(b, 'dead');
    G.foesDefeated++; G.shots = [];
    player.invuln = Math.max(player.invuln, 3);
    bossBar.classList.add('hidden');
    hitStop(0.2); G.slow = 1.1; shake(16); Sfx.roar();
    for (let i = 0; i < 11; i++) after(0.1 + i * 0.13, () => {
      explode(b.x + (Math.random() - 0.5) * 120, b.y - 20 - Math.random() * 110, 0.6 + Math.random() * 0.5);
      Sfx.boom(); shake(8);
    });
    after(1.65, () => {
      explode(b.x, b.y - 60, 1.8); shake(16); Sfx.clear();
      const y = G.level.groundY - 70;
      G.spawnItems.push({ type: 'relic', x: b.x, y: y, fromY: y + 20, toY: y, state: 'emerge', t: 0 });
      toast('이겼다! 🎉 열쇠 조각을 주워요!', 2400);
    });
  }
  function takeRelic(x, y) {
    G.level.boss.open = true; G.level.boss.on = false;
    Sfx.chest(); Sfx.gate();
    flashGlow(x, y, 260, '#ffe27a', 0.6); ring(x, y, 150, '#fff3b0');
    burst(x, y, 30, ['#ffd34d', '#fff3b0', '#ffb347', '#fff'], { up: true, spread: Math.PI * 1.8, speed: 380, g: 600, life: 1, size: 7 });
    toast('황금 열쇠 조각 획득! 🗝️ 문이 열렸어요 ▶', 2600);
  }
  const onScreen = (c0, c1) => (c1 + 2) * TILE > G.camX && (c0 - 1) * TILE < G.camX + view.viewW;
  function drawBossRoom(t) {
    const b = G.level.boss;
    if (!b || !onScreen(b.cL, b.cR)) return;
    const floor = G.level.groundY;
    // 철문 (열리면 위로 올라간다)
    for (const [c, shut, side] of [[b.cL, b.on, 'gateL'], [b.cR, !b.open, 'gateR']]) {
      b[side] = lerp(b[side] == null ? (shut ? 1 : 0) : b[side], shut ? 1 : 0, 0.16);
      const x = c * TILE, h = 210, y = floor - h * b[side];
      ctx.save();
      ctx.fillStyle = '#8a6a48'; ctx.strokeStyle = '#3f2a17'; ctx.lineWidth = 3;
      for (const px of [x - 16, x + TILE]) { ctx.fillRect(px, floor - 236, 16, 236); ctx.strokeRect(px, floor - 236, 16, 236); }
      ctx.beginPath(); ctx.rect(x, floor - h, TILE, h); ctx.clip();
      ctx.lineWidth = 7; ctx.strokeStyle = '#3c4254'; ctx.lineCap = 'butt';
      ctx.beginPath();
      for (let k = 8; k < TILE; k += 16) { ctx.moveTo(x + k, y - h); ctx.lineTo(x + k, y + h); }
      for (let k = 20; k < h; k += 44) { ctx.moveTo(x, y + k); ctx.lineTo(x + TILE, y + k); }
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#b98a5c'; ctx.fillRect(x - 22, floor - 254, TILE + 44, 26);
      ctx.strokeStyle = '#3f2a17'; ctx.lineWidth = 3; ctx.strokeRect(x - 22, floor - 254, TILE + 44, 26);
    }
    const kind = bossKind();
    if (b.state === 'rain' && b.marks) for (const x of b.marks) { const r = 46 + Math.sin(t * 20) * 8; ctx.drawImage(glowSprite('#ffffff'), x - r, floor - r * 0.5, r * 2, r); ctx.drawImage(glowSprite(kind.shot[0]), x - 24, floor - 70, 48, 90); }
    for (const q of G.shots) {
      ctx.save(); ctx.translate(q.x, q.y);
      if (q.kind === 'geyser') {
        const h = 165 * Math.min(1, (0.75 - q.life) * 7, q.life * 6 + 0.1);
        ctx.fillStyle = kind.shot[0]; ctx.strokeStyle = kind.shot[1]; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-24, 0); ctx.quadraticCurveTo(-12, -h * 0.6, -22, -h); ctx.quadraticCurveTo(0, -h - 26, 22, -h); ctx.quadraticCurveTo(12, -h * 0.6, 24, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.fillRect(-6, -h * 0.9, 5, h * 0.8);
      } else if (q.kind === 'wave') {
        ctx.fillStyle = 'rgba(255,226,160,.92)'; ctx.strokeStyle = '#a8650a'; ctx.lineWidth = 3;
        const d = Math.sign(q.vx), h = 34 + Math.sin(t * 30) * 4;
        ctx.beginPath(); ctx.moveTo(-d * 26, 0); ctx.quadraticCurveTo(d * 4, -6, d * 8, -h); ctx.quadraticCurveTo(d * 26, -h * 0.6, d * 22, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else {
        ctx.rotate(q.spin);
        ctx.fillStyle = kind.shot[0]; ctx.strokeStyle = '#3a1f14'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(0, 0, 24, 20, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = kind.shot[1]; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 16, 13, 0, 0, TAU); ctx.stroke();
      }
      ctx.restore();
    }
    if (!b.on || (b.dead && b.t > 1.65)) return;
    ctx.save();
    ctx.fillStyle = b.state === 'dive' ? 'rgba(190,20,30,.5)' : 'rgba(30,15,8,.3)'; ctx.beginPath(); ctx.ellipse(b.x, floor + 2, 50, 9, 0, 0, TAU); ctx.fill();
    if (b.state === 'blink') ctx.globalAlpha = clamp(Math.abs(b.t - 0.55) * 2.2 - 0.1, 0.06, 1);
    ctx.translate(b.x + (b.dead ? Math.sin(t * 60) * 4 : 0), b.y);
    if (b.dir < 0) ctx.scale(-1, 1);
    Foes[kind.art](ctx, t, b.walk, b.state === 'intro' ? (b.y < floor ? 'jump' : 'walk') : b.state);
    if (b.flash > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8; ctx.drawImage(glowSprite('#ffffff'), -80, -150, 160, 160); }
    ctx.restore();
  }
  // 비밀 방을 벽처럼 덮는 그림. 들어가는 쪽엔 금이 가 있고 가끔 반짝인다
  function drawSecretCovers(t) {
    for (const q of G.level.secrets) {
      if (q.found) q.cover = Math.max(0, q.cover - 0.06);
      if (q.cover <= 0 || !onScreen(q.c0, q.c1)) continue;
      ctx.save(); ctx.globalAlpha = q.cover;
      for (let c = q.c0; c <= q.c1; c++) for (let r = q.r0; r <= q.r1 + 1; r++) {
        ctx.drawImage(G.tiles.groundFill, c * TILE, r * TILE, TILE, TILE);   // r1 + 1: 방 바닥의 풀까지 가린다
      }
      const ex = (q.side === 'L' ? q.c0 : q.c1) * TILE + TILE / 2, ey = q.r1 * TILE;
      ctx.strokeStyle = 'rgba(45,25,12,.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ex - 8, ey - 34); ctx.lineTo(ex + 4, ey - 14); ctx.lineTo(ex - 7, ey + 4); ctx.lineTo(ex + 8, ey + 30); ctx.moveTo(ex + 4, ey - 14); ctx.lineTo(ex + 16, ey - 20); ctx.stroke();
      const k = (t * 0.7) % 1;
      if (k < 0.35) { const r = 16 * Math.sin(k / 0.35 * Math.PI); ctx.drawImage(glowSprite('#ffe27a'), ex - r, ey - 12 - r, r * 2, r * 2); }
      ctx.restore();
    }
  }

  function updateFireballs(dt) {
    for (let i = G.fireballs.length - 1; i >= 0; i--) {
      const f = G.fireballs[i];
      f.life -= dt; f.spin += dt * 18;
      if (f.life <= 0) { G.fireballs.splice(i, 1); continue; }
      f.trail.unshift({ x: f.x, y: f.y }); if (f.trail.length > 9) f.trail.pop();
      f.vy += 1500 * dt;
      // X
      const nx = f.x + f.vx * dt;
      if (solidAt(Math.floor((nx + Math.sign(f.vx) * f.r) / TILE), Math.floor(f.y / TILE))) {
        explode(f.x, f.y, 0.5);
        G.fireballs.splice(i, 1); continue;
      }
      f.x = nx;
      // Y
      f.y += f.vy * dt;
      if (f.vy > 0 && solidAt(Math.floor(f.x / TILE), Math.floor((f.y + f.r) / TILE))) {
        f.y = Math.floor((f.y + f.r) / TILE) * TILE - f.r; f.vy = -430;
      }
      if (Math.random() < dt * 40) part({ x: f.x, y: f.y, vx: -f.vx * 0.08, vy: -20, g: -60, life: 0.3, max: 0.3, size: 4, color: Math.random() < 0.5 ? '#ffb347' : '#ffe27a', shape: 'circle' });
      // 적과 충돌
      let hit = false;
      const boss = G.level.boss;
      if (boss && boss.on && !boss.dead) {
        const q = bossBox(boss);
        if (f.x + f.r > q.l && f.x - f.r < q.r && f.y + f.r > q.t && f.y - f.r < q.b) { explode(f.x, f.y, 0.45); hitBoss(0.5); hit = true; }
      }
      if (!hit) for (const e of G.level.enemies) {
        if (e.defeated) continue;
        const b = enemyBox(e);
        if (f.x + f.r > b.l && f.x - f.r < b.r && f.y + f.r > b.t && f.y - f.r < b.b) {
          defeatEnemy(e, 'fire'); hit = true; break;
        }
      }
      if (hit) { G.fireballs.splice(i, 1); }
    }
  }

  function updateParticles(dt) {
    for (let i = G.particles.length - 1; i >= 0; i--) {
      const p = G.particles[i];
      p.life -= dt;
      if (p.life <= 0) { G.particles.splice(i, 1); continue; }
      if (p.shape === 'smoke') { p.vx *= 1 - 2.5 * dt; p.vy *= 1 - 2.5 * dt; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    }
    for (let i = G.bumps.length - 1; i >= 0; i--) {
      G.bumps[i].t += dt; if (G.bumps[i].t > 0.2) G.bumps.splice(i, 1);
    }
  }

  function updateChests(dt) {
    for (const ch of G.level.chests) {
      if (ch.opened && ch.open < 1) ch.open = Math.min(1, ch.open + dt * 3.2);
      if (ch.sparkle > 0) ch.sparkle -= dt;
    }
  }

  /* =========================================================
     시뮬레이션 스텝
     ========================================================= */
  function simulate(dt) {
    if (G.hitStop > 0) { G.hitStop -= dt; return; }
    if (G.flash > 0) G.flash -= dt * 1.6;
    for (let i = G.timers.length - 1; i >= 0; i--) if ((G.timers[i].t -= dt) <= 0) G.timers.splice(i, 1)[0].fn();
    for (let i = G.ghosts.length - 1; i >= 0; i--) if ((G.ghosts[i].life -= dt) <= 0) G.ghosts.splice(i, 1);
    if (G.mode === 'playing') {
      G.time += dt;
      updatePlayer(dt);
      if (G.mode !== 'playing') return;
      updateCrumbles(dt);
      updateEnemies(dt);
      updateBoss(dt);
      if (G.mode !== 'playing') return;
      updateFireballs(dt);
      updateChests(dt);
      updateParticles(dt);
      // 카메라
      const target = cameraTarget();
      G.camX += (target.x - G.camX) * Math.min(1, dt * 9);
      G.camY += (target.y - G.camY) * Math.min(1, dt * 7);
      if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 30);
      updateHud();
    } else if (G.mode === 'clearSeq') {
      G.clearT += dt;
      if (G.flagRaise < 1) G.flagRaise = Math.min(1, G.flagRaise + dt * 1.6);
      updateParticles(dt);
      updateChests(dt);
      updateFireballs(dt);
      if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 30);
      // 색종이
      G.confettiT -= dt;
      if (G.confettiT <= 0) {
        G.confettiT = 0.12;
        const cx = G.camX + Math.random() * view.viewW;
        burst(cx, -10, 8, ['#ffd34d', '#ff7a59', '#5fc9f3', '#8be07a', '#ff9ec2', '#ffffff'], { speed: 120, g: 140, life: 2.2, size: 6, shape: 'square' });
      }
      if (G.clearT > 2.1) {
        if (G.chapter.outro && G.story) playStory(G.chapter.outro, showClear); else showClear();
      }
    }
  }

  /* =========================================================
     렌더링
     ========================================================= */
  function drawSky(t, cy0) {
    const vw = view.viewW, vh = view.viewH;
    const fr = (wy) => clamp((wy - cy0) / vh, 0, 1);
    const g1 = ctx.createLinearGradient(0, 0, 0, vh);
    const sky = G.chapter.sky || ['#2e84c9', '#3f97d6', '#7cc6ea', '#ffe7b3', '#ffbe72', '#ef9a58', '#e88d50'];
    [0, fr(0), fr(162), fr(297), fr(421), fr(540), 1].forEach((p, i) => g1.addColorStop(p, sky[i]));
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, vw, vh);

    if (G.chapter.indoor) return;

    // 해
    const sunX = Math.min(vw - 140, 780), sunY = 128 - cy0;
    ctx.save();
    const sg = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 190);
    sg.addColorStop(0, 'rgba(255,252,225,.98)');
    sg.addColorStop(0.14, 'rgba(255,240,170,.92)');
    sg.addColorStop(0.42, 'rgba(255,220,130,.32)');
    sg.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(sunX, sunY, 190, 0, TAU); ctx.fill();
    // 햇살
    ctx.translate(sunX, sunY); ctx.rotate(t * 0.025);
    ctx.fillStyle = 'rgba(255,246,205,.075)';
    for (let i = 0; i < 12; i++) {
      ctx.rotate(TAU / 12);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(560, -34); ctx.lineTo(560, 34); ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // 구름
    for (const c of clouds) {
      const cw = 2600;
      let x = ((c.x - G.camX * 0.1 - t * c.v) % cw + cw) % cw - 320;
      drawCloud(x, c.y - cy0, c.s);
    }
  }
  function drawCloud(x, y, s) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,250,240,.92)';
    ctx.beginPath();
    for (const [dx, dy, rx, ry] of [[0, 0, 62, 24], [-42, 8, 36, 18], [40, 7, 34, 17], [-10, -15, 36, 22], [18, -10, 28, 18]]) {
      ctx.moveTo(x + (dx + rx) * s, y + dy * s);      // 원끼리 선으로 이어져 조각이 비지 않게
      ctx.ellipse(x + dx * s, y + dy * s, rx * s, ry * s, 0, 0, TAU);
    }
    ctx.fill();
    ctx.fillStyle = 'rgba(255,214,180,.22)';
    ctx.beginPath();
    ctx.ellipse(x + 2 * s, y + 9 * s, 46 * s, 7 * s, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawParallax(img, pf, yTop, w, h) {
    let off = ((G.camX * pf) % w + w) % w;
    let x = -off;
    while (x < view.viewW) {
      ctx.drawImage(img, x, yTop, w, h);
      x += w;
    }
  }

  function drawTiles(camX) {
    const lvl = G.level;
    const c0 = Math.max(0, Math.floor(camX / TILE) - 1);
    const c1 = Math.min(lvl.cols - 1, Math.ceil((camX + view.viewW) / TILE) + 1);
    for (let c = c0; c <= c1; c++) {
      for (let r = 0; r < lvl.rows; r++) {
        const tv = lvl.grid[r * lvl.cols + c];
        if (!tv) continue;
        let img;
        if (tv === T.GROUND) img = (lvl.tileAt(c, r - 1) !== T.GROUND) ? G.tiles.groundTop : G.tiles.groundFill;
        else if (tv === T.PLAT) img = G.tiles.plat;
        else if (tv === T.CRUMBLE) img = G.tiles.crumble;
        else if (tv === T.BRICK) img = G.tiles.brick;
        else if (tv === T.COINBRICK) img = G.tiles.coinbrick;
        else if (tv === T.QBLOCK) img = G.tiles.qblock;
        else if (tv === T.USED) img = G.tiles.used;
        else img = G.tiles.hard;
        const b = bumpAt(c, r);
        const yb = b ? -Math.sin(Math.min(1, b.t / 0.2) * Math.PI) * 10 : 0;
        const x = c * TILE + (tv === T.CRUMBLE && G.crumbling.some((q) => q.c === c && q.r === r) ? Math.sin(G.t * 70) * 2.5 : 0), y = r * TILE + yb;
        ctx.drawImage(img, x, y, TILE, TILE);
        if (tv === T.QBLOCK) {
          // 반짝이는 하이라이트
          const ph = ((G.t * 0.9 + c * 0.37 + r * 0.53) % 1.5) / 1.5;
          ctx.save();
          ctx.beginPath(); ctx.rect(x + 3, y + 3, TILE - 6, TILE - 6); ctx.clip();
          ctx.fillStyle = 'rgba(255,255,255,.4)';
          const hx = x - 22 + ph * (TILE + 44);
          ctx.beginPath();
          ctx.moveTo(hx, y + TILE); ctx.lineTo(hx + 10, y + TILE); ctx.lineTo(hx + 30, y); ctx.lineTo(hx + 20, y); ctx.closePath(); ctx.fill();
          ctx.restore();
          // 보물 반짝
          const sp = (G.t * 1.3 + c) % 2;
          if (sp < 0.25) {
            const a = Math.sin((sp / 0.25) * Math.PI);
            ctx.save(); ctx.globalAlpha = a * 0.9; ctx.strokeStyle = '#fffbe0'; ctx.lineWidth = 2; ctx.lineCap = 'round';
            const sx = x + 12 + (c % 2) * 20, sy = y + 12;
            ctx.beginPath(); ctx.moveTo(sx - 5, sy); ctx.lineTo(sx + 5, sy); ctx.moveTo(sx, sy - 5); ctx.lineTo(sx, sy + 5); ctx.stroke();
            ctx.restore();
          }
        }
      }
      // 지면 단면 연장 (화면 아래까지 흙·석재를 이어 그린다)
      if (lvl.grid[(lvl.rows - 1) * lvl.cols + c] === T.GROUND) {
        const extraRow = Math.ceil((G.camY + view.viewH) / TILE);
        for (let r = lvl.rows; r <= extraRow; r++) ctx.drawImage(G.tiles.groundFill, c * TILE, r * TILE, TILE, TILE);
      }
    }
  }

  function drawCheckpointsAndFinish(t) {
    const lvl = G.level;
    // 체크포인트 깃발
    for (const cp of lvl.checkpoints) {
      const x = cp.x, base = cp.y;
      ctx.save();
      // 깃대
      ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, base - 96); ctx.stroke();
      ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(x, base - 100, 5, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#a8650a'; ctx.lineWidth = 1.6; ctx.stroke();
      // 깃발
      const col = cp.active ? '#2f8ff0' : '#b9b0a2';
      const col2 = cp.active ? '#ffd34d' : '#d8cfc0';
      ctx.beginPath();
      ctx.moveTo(x + 2, base - 92);
      ctx.quadraticCurveTo(x + 24, base - 90 + Math.sin(t * 6 + x) * 3, x + 46, base - 86 + Math.sin(t * 6 + x + 1) * 4);
      ctx.lineTo(x + 46, base - 62 + Math.sin(t * 6 + x + 1) * 4);
      ctx.quadraticCurveTo(x + 24, base - 66 + Math.sin(t * 6 + x) * 3, x + 2, base - 66);
      ctx.closePath(); ctx.fillStyle = col; ctx.fill();
      ctx.strokeStyle = 'rgba(30,40,70,.55)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = col2;
      ctx.beginPath(); ctx.arc(x + 22, base - 78 + Math.sin(t * 6 + x) * 2, 7, 0, TAU); ctx.fill();
      if (cp.active) {
        ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 5);
        const gg = ctx.createRadialGradient(x + 20, base - 78, 4, x + 20, base - 78, 70);
        gg.addColorStop(0, 'rgba(255,225,120,.8)'); gg.addColorStop(1, 'rgba(255,225,120,0)');
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x + 20, base - 78, 70, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }

    // ---- 결승 트라이엄프 아치 + 체커 깃발 ----
    const fx = lvl.finishX, base = lvl.finishY;
    const ax = fx + 104;
    ctx.save();
    // 아치
    const marble = ctx.createLinearGradient(0, base - 200, 0, base);
    marble.addColorStop(0, '#fff6e0'); marble.addColorStop(0.5, '#ecd9b8'); marble.addColorStop(1, '#c2a47e');
    // 기둥 2개
    function pillar(px) {
      ctx.fillStyle = marble;
      ctx.beginPath(); ctx.roundRect(px - 17, base - 156, 34, 156, 4); ctx.fill();
      ctx.strokeStyle = '#7a5c3a'; ctx.lineWidth = 3; ctx.stroke();
      // 홈
      ctx.strokeStyle = 'rgba(120,90,55,.4)'; ctx.lineWidth = 2;
      for (let k = -8; k <= 8; k += 8) { ctx.beginPath(); ctx.moveTo(px + k, base - 150); ctx.lineTo(px + k, base - 8); ctx.stroke(); }
      // 기단·머리
      ctx.fillStyle = '#f2e2c4'; ctx.fillRect(px - 24, base - 14, 48, 14); ctx.strokeStyle = '#7a5c3a'; ctx.strokeRect(px - 24, base - 14, 48, 14);
      ctx.fillRect(px - 24, base - 166, 48, 12); ctx.strokeRect(px - 24, base - 166, 48, 12);
    }
    pillar(ax - 76); pillar(ax + 76);
    // 윗 덩어리
    ctx.fillStyle = marble;
    ctx.beginPath(); ctx.roundRect(ax - 108, base - 208, 216, 46, 8); ctx.fill();
    ctx.strokeStyle = '#7a5c3a'; ctx.lineWidth = 3; ctx.stroke();
    // 가운데 아치
    ctx.fillStyle = 'rgba(60,35,20,.0)';
    ctx.beginPath(); ctx.moveTo(ax - 58, base); ctx.lineTo(ax - 58, base - 66); ctx.arc(ax, base - 66, 58, Math.PI, 0); ctx.lineTo(ax + 58, base); ctx.closePath();
    ctx.strokeStyle = '#7a5c3a'; ctx.lineWidth = 4; ctx.stroke();
    // 명판
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.roundRect(ax - 56, base - 199, 112, 26, 6); ctx.fill();
    ctx.strokeStyle = '#8a5312'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#5a2f06'; ctx.font = '900 18px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('ARRIVO!', ax, base - 185);
    ctx.restore();

    // 깃발 기둥
    ctx.save();
    const poleTop = base - 232;
    ctx.strokeStyle = '#dfe6f0'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(fx, base); ctx.lineTo(fx, poleTop); ctx.stroke();
    ctx.strokeStyle = '#8a97ab'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(fx + 2, base); ctx.lineTo(fx + 2, poleTop); ctx.stroke();
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(fx, poleTop - 6, 8, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#8a5312'; ctx.lineWidth = 2; ctx.stroke();
    // 깃발 (체커) — 클리어 시 위로 쭉 올라간다
    const flagTop = lerp(base - 106, base - 220, G.flagRaise);
    const fw = 74, fh = 52;
    for (let iy = 0; iy < 4; iy++) {
      for (let ix = 0; ix < 6; ix++) {
        const wave = Math.sin(t * 7 + ix * 0.9) * 3.2 * (ix / 6);
        const sx = fx + 4 + ix * (fw / 6), sy = flagTop + iy * (fh / 4) + wave;
        ctx.fillStyle = (ix + iy) % 2 ? '#2c2c34' : '#fff6e0';
        ctx.fillRect(sx, sy, fw / 6 + 0.6, fh / 4 + 0.6);
      }
    }
    ctx.strokeStyle = 'rgba(20,20,30,.65)'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(fx + 4, flagTop);
    ctx.lineTo(fx + 4 + fw, flagTop + Math.sin(t * 7 + 5) * 2.5);
    ctx.lineTo(fx + 4 + fw, flagTop + fh + Math.sin(t * 7 + 5) * 2.5);
    ctx.lineTo(fx + 4, flagTop + fh);
    ctx.closePath(); ctx.stroke();
    ctx.restore();
  }

  function drawCoinItem(it) {
    if (it.type === 'gelato') Items.gelato(ctx, it.x, it.y, G.t);
    else Items.pizza(ctx, it.x, it.y, G.t);
  }

  function drawEnemies(t) {
    for (const e of G.level.enemies) {
      if (e.defeated) {
        if (e.type === 'soldier' && e.state === 'squash' && e.stateT < 0.45) {
          ctx.save();
          ctx.globalAlpha = 1 - Math.max(0, (e.stateT - 0.25) / 0.2);
          ctx.translate(e.x, e.y);
          Foes[e.skin](ctx, t, 0, e.dir, 'squash');
          ctx.restore();
        } else if (e.stateT < 0.75 && (e.state === 'poof' || e.type === 'pigeon')) {
          // 빙글빙글 날아가기
          const k = e.stateT, up = e.state === 'poof' ? 520 : 120;
          ctx.save();
          ctx.globalAlpha = clamp((0.75 - k) / 0.2, 0, 1);
          ctx.translate(e.x + e.kick * 330 * k, (e.type === 'pigeon' ? e.y : e.y - 26) - up * k + 1100 * k * k);
          ctx.rotate(e.kick * k * 15);
          if (e.type === 'soldier') { ctx.translate(0, 26); Foes[e.skin](ctx, t, 0, e.dir, 'walk'); }
          else if (e.type === 'pigeon') { ctx.translate(0, 18); Foes[e.skin](ctx, t, 0, 'fly'); }
          else { const z = 1 - k * 0.8; ctx.scale(z, z); Foes.stone(ctx, t, 0); }
          ctx.restore();
        }
        continue;
      }
      if (e.type === 'soldier') {
        ctx.save(); ctx.translate(e.x, e.y);
        Foes[e.skin](ctx, t, e.walk, e.dir, 'walk');
        ctx.restore();
      } else if (e.type === 'pigeon') {
        ctx.save(); ctx.translate(e.x, e.y + 20);
        if (e.dir < 0) ctx.scale(-1, 1);
        if (e.skin === 'fish') ctx.rotate(Math.cos(G.time * 2.4 + e.phase * 1.3) * 0.7);
        Foes[e.skin](ctx, t, 0, 'fly');
        ctx.restore();
      } else if (e.type === 'stone') {
        ctx.save(); ctx.translate(e.x, e.y - 23);
        ctx.fillStyle = 'rgba(30,15,8,.3)';
        ctx.beginPath(); ctx.ellipse(0, 28, 20, 6, 0, 0, TAU); ctx.fill();
        Foes.stone(ctx, t, e.roll);
        ctx.restore();
      }
    }
  }

  function drawFireballs() {
    for (const f of G.fireballs) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      f.trail.forEach((q, i) => { const r = 24 - i * 2.2; ctx.globalAlpha = 0.5 * (1 - i / 9); ctx.drawImage(glowSprite('#ff7a1f'), q.x - r, q.y - r, r * 2, r * 2); });
      ctx.restore();
      ctx.save();
      ctx.translate(f.x, f.y);
      // 후광
      const gl = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
      gl.addColorStop(0, 'rgba(255,240,170,.95)'); gl.addColorStop(0.45, 'rgba(255,150,40,.5)'); gl.addColorStop(1, 'rgba(255,90,20,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
      // 꼬리
      ctx.fillStyle = 'rgba(255,140,40,.65)';
      ctx.beginPath(); ctx.moveTo(-f.dir * 24, 0); ctx.lineTo(-f.dir * 6, -8); ctx.lineTo(-f.dir * 8, 8); ctx.closePath(); ctx.fill();
      // 공
      ctx.rotate(f.spin);
      const bg = ctx.createRadialGradient(-3, -3, 1, 0, 0, f.r + 2);
      bg.addColorStop(0, '#fff7c2'); bg.addColorStop(0.5, '#ffb02e'); bg.addColorStop(1, '#e84a1a');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, 0, f.r, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#8a2a08'; ctx.lineWidth = 2.2; ctx.stroke();
      // 작은 번개 무늬
      ctx.fillStyle = '#fff8c8';
      ctx.beginPath(); ctx.moveTo(2, -6); ctx.lineTo(-4, 1); ctx.lineTo(0, 1); ctx.lineTo(-2, 6); ctx.lineTo(5, -1); ctx.lineTo(1, -1); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  function heroPose() {
    const p = player, t = G.t;
    if (G.mode === 'clearSeq' || G.mode === 'clear') return { pose: 'win', f: Math.floor(G.clearT * 14) };
    if (p.hurtT > 0) return { pose: 'hurt', f: Math.floor(t * 16) };
    if (p.fireAnim > 0) return { pose: 'fire', f: Math.min(3, Math.floor((1 - p.fireAnim / 0.22) * 5)) };
    if (!p.onGround) return p.vy < 0 ? { pose: 'jump', f: clamp(Math.floor((1 + p.vy / 900) * 5), 0, 4) } : { pose: 'fall', f: Math.floor(t * 14) };
    if (Math.abs(p.vx) > 30) return { pose: 'walk', f: Math.floor(p.walkT * 20) };
    return { pose: 'idle', f: Math.floor(t * 8) };
  }

  function drawPlayer(t) {
    const p = player, { pose, f } = heroPose();
    const yOff = pose === 'win' ? -Math.abs(Math.sin(G.clearT * 7)) * 16 : 0;
    for (const q of G.ghosts) Sprites.drawHero(ctx, p.char, p.powered, q.pose, q.f, q.x, q.y, q.facing, q.life * 1.7);

    let alpha = 1;
    if (p.invuln > 0 && G.mode === 'playing' && Math.floor(G.t * 18) % 2 === 0) alpha = 0.42;

    // 불꽃 파워 후광
    if (p.powered) {
      const pulse = 0.5 + 0.25 * Math.sin(t * 8);
      ctx.save();
      const ag = ctx.createRadialGradient(p.x, p.y - 42 + yOff, 6, p.x, p.y - 42 + yOff, 78);
      ag.addColorStop(0, 'rgba(255,220,120,' + (0.42 * pulse) + ')');
      ag.addColorStop(0.6, 'rgba(255,130,40,' + (0.22 * pulse) + ')');
      ag.addColorStop(1, 'rgba(255,100,30,0)');
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(p.x, p.y - 42 + yOff, 78, 0, TAU); ctx.fill();
      ctx.restore();
    }
    // 그림자
    if (p.onGround && G.mode === 'playing') {
      ctx.save();
      ctx.fillStyle = 'rgba(30,15,8,.28)';
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 2, 24, 6, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
    Sprites.drawHero(ctx, p.char, p.powered, pose, f, p.x, p.y + yOff, p.facing, alpha, p.squash);
  }

  // 빛·연기는 색마다 한 번만 그려 두고 계속 쓴다 (매번 그라데이션을 만들면 느려서)
  const glowCache = new Map();
  function glowSprite(color) {
    let c = glowCache.get(color);
    if (!c) {
      c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, color); gr.addColorStop(0.35, color + 'b0'); gr.addColorStop(1, color + '00');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      glowCache.set(color, c);
    }
    return c;
  }

  function drawParticles() {
    for (const p of G.particles) {
      const a = clamp(p.life / p.max, 0, 1);
      ctx.save();
      ctx.globalAlpha = p.shape === 'text' ? Math.min(1, a * 1.6) : Math.min(1, a * 1.3);
      if (p.shape === 'text') {
        ctx.font = '900 ' + p.size + 'px "Malgun Gothic","Apple SD Gothic Neo",Arial,sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(60,25,8,.85)'; ctx.strokeText(p.text, p.x, p.y);
        ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, p.y);
      } else if (p.shape === 'glow') {
        const r = p.size * (1.15 - a * 0.3);
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
        ctx.drawImage(glowSprite(p.color), p.x - r, p.y - r, r * 2, r * 2);
      } else if (p.shape === 'smoke') {
        const r = p.size * (1.7 - a);
        ctx.globalAlpha = a * 0.6;
        ctx.drawImage(glowSprite(p.color), p.x - r, p.y - r, r * 2, r * 2);
      } else if (p.shape === 'ring') {
        ctx.globalAlpha = a; ctx.strokeStyle = p.color; ctx.lineWidth = 1 + 9 * a;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 - a * a), 0, TAU); ctx.stroke();
      } else if (p.shape === 'spark') {
        ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = p.color; ctx.lineWidth = p.size * a + 0.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05); ctx.stroke();
      } else if (p.shape === 'star') {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const an = (i / 8) * TAU; const rr = i % 2 ? p.size * 0.42 : p.size;
          const px = Math.cos(an) * rr, py = Math.sin(an) * rr;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill();
      } else if (p.shape === 'square') {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.62);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * Math.max(0.3, a), 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
  }

  // 오른쪽으로 갈수록 서서히 나타나는 정도 (from·to 가 없으면 처음부터)
  const fadeAt = (o) => !o ? 0 : o.from == null ? 1 : clamp((G.camX / TILE - o.from) / (o.to - o.from), 0, 1);
  function drawLamp(l, t) {
    const f = Math.sin(t * 13 + l.x) * 2;
    ctx.fillStyle = '#5a3a26'; ctx.fillRect(l.x - 4, l.y, 8, 34); ctx.fillStyle = '#a8743c'; ctx.fillRect(l.x - 9, l.y - 4, 18, 8);
    for (const [c, r, h] of [['#ff7a1f', 10, 26], ['#ffd34d', 6, 17]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(l.x - r, l.y - 4); ctx.quadraticCurveTo(l.x - r, l.y - h * 0.6, l.x + f, l.y - h - f); ctx.quadraticCurveTo(l.x + r, l.y - h * 0.6, l.x + r, l.y - 4); ctx.closePath(); ctx.fill(); }
  }
  function drawSpring(s, t) {
    const k = s.t < 0.3 ? Math.sin(s.t / 0.3 * Math.PI) : 0, kind = G.chapter.spring;
    ctx.save(); ctx.translate(s.x, s.y); ctx.lineWidth = 3; ctx.strokeStyle = '#3a2416';
    if (kind === 'jet') {
      const h = 34 + Math.sin(t * 12) * 5 + k * 90;
      ctx.fillStyle = '#8fe0f2'; ctx.strokeStyle = '#2f8fc0'; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-9, -h); ctx.quadraticCurveTo(0, -h - 16, 9, -h); ctx.lineTo(12, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e9fbff'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * 14, -h + 6 + Math.sin(t * 9 + d) * 4, 5, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#d9c39c'; ctx.beginPath(); ctx.roundRect(-26, -8, 52, 10, 4); ctx.fill();
    } else {
      const h = 26 - k * 12, pot = kind === 'pot';
      ctx.fillStyle = pot ? '#c9683c' : '#f3e2c4'; ctx.beginPath(); ctx.moveTo(-16, -h); ctx.lineTo(16, -h); ctx.lineTo(11, 0); ctx.lineTo(-11, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = pot ? '#4f9a55' : '#e2413f'; ctx.beginPath(); ctx.ellipse(0, -h, 30 + k * 6, 16 - k * 7, 0, Math.PI, TAU); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = pot ? '#ff8fb5' : '#ffffff'; for (const [x, y] of [[-17, -5], [0, -10], [16, -5]]) { ctx.beginPath(); ctx.arc(x, y - h + k * 5, pot ? 7 : 4.5, 0, TAU); ctx.fill(); }
    }
    ctx.restore();
  }
  // 어두운 곳: 작은 캔버스에 어둠을 칠하고 불빛 자리만 지운다
  const darkCv = document.createElement('canvas');
  function drawDark(t) {
    const d = G.chapter.dark, k = fadeAt(d);
    if (k <= 0 || G.mode === 'title') return;
    const q = 0.25, w = Math.ceil(view.viewW * q), h = Math.ceil(view.viewH * q), g = darkCv.getContext('2d');
    if (darkCv.width !== w || darkCv.height !== h) { darkCv.width = w; darkCv.height = h; }
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(14,8,34,' + d.a * k + ')'; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out';
    const light = (x, y, r) => { const sx = (x - G.camX) * q, sy = (y - G.camY) * q; r *= q; if (sx > -r && sx < w + r) g.drawImage(glowSprite('#ffffff'), sx - r, sy - r, r * 2, r * 2); };
    light(player.x, player.y - 40, player.powered ? 380 : 300);
    for (const l of G.level.lamps) light(l.x, l.y, 215 + Math.sin(t * 7 + l.x) * 8);
    for (const f of G.fireballs) light(f.x, f.y, 150);
    for (const s of G.shots) light(s.x, s.y - 20, 130);
    for (const s of G.level.springs) light(s.x, s.y, 130);
    const b = G.level.boss; if (b && b.on) light(b.x, b.y - 60, 260);
    ctx.drawImage(darkCv, 0, 0, w / q, h / q);
  }

  function drawWorld() {
    const t = G.t, lvl = G.level, camX = G.camX;
    ctx.save();
    const sx = G.shake > 0 ? (Math.random() - 0.5) * G.shake : 0;
    const sy = G.shake > 0 ? (Math.random() - 0.5) * G.shake : 0;
    ctx.translate(sx, sy);

    // 배경은 위아래로 1/4 만 따라 움직인다 (기본 높이 맵에서는 bgY === view.camY)
    const bgY = view.camY + (G.camY - baseCamY()) * 0.25;
    drawSky(t, bgY);
    let bgBottom = 0;
    for (const b of G.bg) {
      const k = fadeAt(b);
      if (k <= 0) continue;
      ctx.globalAlpha = k;
      if (b.fill) { ctx.fillStyle = b.fill; ctx.fillRect(0, 0, view.viewW, view.viewH); }
      drawParallax(b.img, b.pf, b.y - bgY, b.w, b.h); bgBottom = Math.max(bgBottom, b.y + b.h - bgY);
    }
    ctx.globalAlpha = 1;
    if (isTall()) { ctx.fillStyle = '#5b4632'; ctx.fillRect(0, bgBottom - 2, view.viewW, view.viewH); }   // 배경 그림 아래 빈틈

    const dusk = G.chapter.dusk;
    if (dusk) {
      const k = clamp((camX / TILE - dusk.from) / (dusk.to - dusk.from), 0, 1);
      if (k > 0) { ctx.fillStyle = 'rgba(' + dusk.color + ',' + dusk.a * k + ')'; ctx.fillRect(0, 0, view.viewW, view.viewH); }
    }

    ctx.save();
    ctx.translate(-Math.round(camX), -Math.round(G.camY));

    // 구덩이 어두운 속 (화면 맨 아래까지)
    const bottomWorld = G.camY + view.viewH + 8, pitY = lvl.groundY;
    const pitG = ctx.createLinearGradient(0, pitY, 0, pitY + 120);
    (G.chapter.pit || ['#3a2116', '#22130d', '#120a07']).forEach((c, i) => pitG.addColorStop(i / 2, c));
    ctx.fillStyle = pitG;
    ctx.fillRect(Math.max(0, camX - 20), pitY, view.viewW + 40, Math.max(40, bottomWorld - pitY));

    drawCheckpointsAndFinish(t);
    drawTiles(camX);
    for (const l of lvl.lamps) if (fadeAt(G.chapter.dark) > 0 && l.x > camX - 60 && l.x < camX + view.viewW + 60) drawLamp(l, t);
    for (const s of lvl.springs) if (s.x > camX - 60 && s.x < camX + view.viewW + 60) drawSpring(s, t);

    // 보물상자
    for (const ch of lvl.chests) {
      if (ch.x < camX - 80 || ch.x > camX + view.viewW + 80) continue;
      // 그림자
      ctx.fillStyle = 'rgba(30,15,8,.28)';
      ctx.beginPath(); ctx.ellipse(ch.x, ch.y + 1, 28, 6, 0, 0, TAU); ctx.fill();
      Items.chest(ctx, ch.x, ch.y, ch.open, t);
    }

    // 동전 (레벨)
    for (const c of lvl.coins) {
      if (c.taken || c.x < camX - 40 || c.x > camX + view.viewW + 40) continue;
      Items.coin(ctx, c.x, c.y, t * 4.5 + c.x * 0.013, 13);
    }
    // 떠 있는 동전
    for (const fc of G.floatCoins) {
      const k = fc.t / 0.45;
      const y = fc.y - 4 - Math.sin(k * Math.PI) * 62;
      Items.coin(ctx, fc.x, y, t * 16, 13);
    }
    // 젤라또 (레벨 배치)
    for (const it of lvl.items) {
      if (it.taken || it.x < camX - 60 || it.x > camX + view.viewW + 60) continue;
      Items.gelato(ctx, it.x, it.y, t);
    }
    // 블록에서 나온 아이템
    for (const it of G.spawnItems) {
      if (it.type === 'pizza') Items.pizza(ctx, it.x, it.y, t);
      else if (it.type === 'relic') {
        ctx.drawImage(glowSprite('#ffe27a'), it.x - 70, it.y - 70, 140, 140);
        window.Story.key(ctx, it.x + window.Story.pieceX(G.chapter.no) * 1.2, it.y + Math.sin(t * 4) * 5, 1.2, 0, G.chapter.no - 1);
      } else Items.gelato(ctx, it.x, it.y, t);
    }

    drawSecretCovers(t);
    drawBossRoom(t);
    drawEnemies(t);
    drawFireballs();
    if (G.mode !== 'title') drawPlayer(t);
    drawParticles();

    ctx.restore(); // world translate
    drawDark(t);

    // 비네트 + 햇살
    ctx.save();
    const vw = view.viewW, vh = view.viewH;
    const vg = ctx.createRadialGradient(vw / 2, vh * 0.46, vh * 0.42, vw / 2, vh * 0.5, vh * 0.95);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(46,18,6,.42)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, vw, vh);
    if (G.flash > 0 && !calm) { ctx.fillStyle = 'rgba(255,60,40,' + G.flash + ')'; ctx.fillRect(0, 0, vw, vh); }
    ctx.restore();

    ctx.restore(); // shake
  }

  function render() {
    const cw = canvas.width, ch = canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#1b0f0c';
    ctx.fillRect(0, 0, cw, ch);
    if (!G.bg) return;
    const k = view.scale * view.dpr;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, view.viewW, view.viewH); ctx.clip();
    drawWorld();
    ctx.restore();
  }

  /* ---------- 타이틀 미리보기 ---------- */
  let prevT = 0;
  function drawPreviews(dt) {
    Sprites.drawPreview(prevRabbit, 'rabbit', G.t);
    Sprites.drawPreview(prevLightning, 'lightning', G.t + 0.7);
  }

  /* =========================================================
     메인 루프
     ========================================================= */
  let lastTs = 0, acc = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    if (!lastTs) lastTs = ts;
    let dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (dt > 0.12) dt = 0.12;
    G.t += dt;

    if (G.mode === 'playing' || G.mode === 'clearSeq') {
      if (G.slow > 0) G.slow -= dt;
      acc += G.slow > 0 ? dt * 0.35 : dt;        // 보스를 이긴 순간은 슬로모션
      const STEP = 1 / 60;
      let n = 0;
      while (acc >= STEP && n < 5) { simulate(STEP); acc -= STEP; n++; }
      if (n >= 5) acc = 0;
    } else if (G.mode === 'title') {
      acc = 0;
      // 천천히 배경 산책 (콜로세움 앞)
      G.camX = 3350 + Math.sin(G.t * 0.05) * 330;
      updateParticles(dt);
    } else {
      acc = 0; // paused / clear / over: 정지
    }
    if (G.mode === 'title') drawPreviews(dt);
    render();
    if (G.mode === 'story') {
      story.t += dt;
      window.Story.draw($('storyArt'), story.cards[story.i], story.t, player.char, G.bg[0].img, G.chapter.no);
    }
  }

  /* =========================================================
     초기화
     ========================================================= */
  function init() {
    applyLayout();
    // 배경·타일 프리렌더
    buildFreshLevel(chapters[0]);
    resizeCanvas();

    let savedChar = 'rabbit';
    try { savedChar = localStorage.getItem(LS_CHAR) || 'rabbit'; } catch (e) {}
    if (savedChar !== 'lightning') savedChar = 'rabbit';
    G.selectedChar = savedChar; G.lastChar = savedChar;
    selectCard(savedChar, true);
    updateSoundButtons();
    updateBestLine();
    renderHearts();
    updateHud();
    setPowerBadge();
    requestAnimationFrame(frame);
  }

  // 디버그/테스트용 훅
  window.__rome = { G, player, input, startGame, goTitle, togglePause, openHero, simulate, render, bumpBlock, explode, reload() { save = loadSave(); }, Sfx, tryFire, get view() { return view; } };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
