/* 토깽이 · 번개맨의 로마 드라이브 — 운전, 자유 운전(도장 모으기), 레이스, 화면, 소리 */
(function () {
  'use strict';
  const M = window.Town, TOWN = M.spec, { GL3, model, TAU } = window.Engine, City = window.City;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const turn = (a, b) => { const d = (b - a) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; };   // a 에서 b 로 가는 가까운 각도
  const MAX = 20, KMH = 50 / MAX, CAR_R = 1.5;                      // 게임 속 20 = 시속 50km (2026-12-21 30km에서 올림)
  const NAME = { rabbit: '토깽이', lightning: '번개맨' }, FACE = { rabbit: '🐰', lightning: '⚡' };
  const NS = M.LANDMARKS.length, ALL = Object.values(window.Towns), IDS = ALL.flatMap((t) => t.landmarks.map((l) => l.id)), RACES = ALL.flatMap((t) => t.courses.map((c) => c.id));
  const tail = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? a : b);   // 받침에 맞는 조사

  /* ---------- 저장 ---------- */
  const KEY = 'romeDrive.save.v1';
  const blank = () => ({ stamps: [], coins: 0, best: {} });
  let save;
  function load() {
    let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* 깨진 기록은 새로 시작 */ }
    save = { hero: d && d.hero === 'lightning' ? 'lightning' : 'rabbit', mute: !!(d && d.mute), rabbit: blank(), lightning: blank() };
    for (const h of ['rabbit', 'lightning']) {
      const s = d && d[h]; if (!s) continue;
      if (Array.isArray(s.stamps)) save[h].stamps = IDS.filter((id) => s.stamps.includes(id));   // 다른 도시에서 모은 것도 지킨다
      if (s.coins > 0) save[h].coins = Math.floor(s.coins);
      for (const id of RACES) if (s.best && s.best[id] > 0) save[h].best[id] = s.best[id];
    }
  }
  function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* 저장 공간이 없어도 놀 수는 있다 */ } }
  const mine = () => save[save.hero], got = () => M.LANDMARKS.filter((l) => mine().stamps.includes(l.id)).length;   // got: 이 도시에서 모은 도장 수

  /* ---------- 소리 (Web Audio 합성) ---------- */
  const Snd = (function () {
    let ac, master, eng, engG, musicAt = 0, beat = 0;
    const [MEL, BASS] = TOWN.music || [[69, 72, 76, 75, 76, 72, 69, 72, 76, 77, 76, 74, 72, 74, 71, 67, 71, 74, 72, 71, 69, 68, 69, 71, 72, 76, 81, 80, 81, 76, 77, 76, 74, 72, 74, 76, 77, 74, 71, 76, 72, 69, 71, 68, 64, 69, 0, 0], [45, 45, 43, 45, 45, 41, 43, 45]];
    const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
    function tone(f0, f1, len, type, vol, when) {
      if (!ac) return; const t = ac.currentTime + (when || 0), o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + len + 0.03);
    }
    return {
      start() {
        if (!ac) {
          const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
          ac = new A(); master = ac.createGain(); master.gain.value = save.mute ? 0 : 0.9; master.connect(ac.destination);
          eng = ac.createOscillator(); eng.type = 'sawtooth'; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320; engG = ac.createGain(); engG.gain.value = 0; eng.connect(f); f.connect(engG); engG.connect(master); eng.start();
        }
        if (ac.state === 'suspended') ac.resume();
      },
      mute(on) { if (master) master.gain.value = on ? 0 : 0.9; },
      sleep(on) { if (ac) on ? ac.suspend() : ac.resume(); },
      tick(v, on) {
        if (!ac) return;
        engG.gain.setTargetAtTime(on ? 0.05 + Math.abs(v) * 0.004 : 0, ac.currentTime, 0.08); eng.frequency.setTargetAtTime(46 + Math.abs(v) * 7, ac.currentTime, 0.08);
        if (musicAt < ac.currentTime) musicAt = ac.currentTime + 0.05;
        while (musicAt < ac.currentTime + 0.25) {                  // 이탈리아 춤곡풍 8분의 6박자
          const n = MEL[beat % MEL.length], w = musicAt - ac.currentTime;
          if (n) tone(hz(n), hz(n), 0.2, 'triangle', 0.05, w);
          if (beat % 3 === 0) { const b = BASS[Math.floor(beat / 6) % 8]; tone(hz(b + (beat % 6 ? 7 : 0)), hz(b + (beat % 6 ? 7 : 0)), 0.24, 'sine', 0.085, w); }
          beat++; musicAt += 0.17;
        }
      },
      coin() { tone(988, 988, 0.08, 'square', 0.06); tone(1319, 1319, 0.2, 'square', 0.06, 0.07); },
      bump() { tone(190, 70, 0.18, 'triangle', 0.32); }, boing() { tone(210, 620, 0.16, 'sine', 0.26); tone(620, 240, 0.22, 'sine', 0.2, 0.14); },
      horn() { const r = save.hero === 'rabbit'; for (const t of [0, 0.17]) { tone(r ? 620 : 392, r ? 620 : 392, 0.12, 'square', 0.1, t); tone(r ? 780 : 494, r ? 780 : 494, 0.12, 'square', 0.08, t); } },
      beep(go) { tone(go ? 880 : 440, go ? 880 : 440, go ? 0.5 : 0.18, 'square', 0.11); }, gate() { tone(660, 990, 0.16, 'triangle', 0.16); },
      win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.2, i * 0.12)); }
    };
  })();

  /* ---------- 상태 ---------- */
  const S = { mode: 'load', kind: 'free', t: 0, time: 0, shake: 0, coins: 0 };
  const input = { left: false, right: false, go: false, brake: false };
  const newCar = () => ({ x: 0, z: 0, h: 0, v: 0, steer: 0, roll: 0, pitch: 0, spin: 0, hop: 0, bob: 0 });
  const me = newCar(), pal = newCar(), cam = { x: 0, y: 5, z: 0, tx: 0, ty: 1, tz: 0, h: 0, dist: 8.4, snap: true };
  const palHero = () => (save.hero === 'rabbit' ? 'lightning' : 'rabbit');
  let coins = [], things = [], flocks = [], bits = [], dust = [], race = null, route = [], routeT = 0, goal = null, palLoop = null, palS = 0, card = null;

  function scatter() {
    const R = M.rng(Math.floor(Math.random() * 1e9));
    coins = []; things = []; bits = []; dust = [];
    M.ROADS.forEach(([a, b]) => {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len, side = (R() < 0.5 ? -1 : 1) * (R() < 0.4 ? 0 : 2.9);
      const put = (t, s) => ({ x: a[0] + ux * t - uz * s, z: a[1] + uz * t + ux * s });
      if (len > 24) for (let i = 0; i < 4; i++) coins.push(Object.assign(put(len / 2 - 6 + i * 4, side), { got: false }));
      // 장애물은 가끔만: 길 네 개에 하나쯤, 동전과 반대쪽 차선에
      if (len > 30 && R() < 0.3) {
        const t = len * (0.3 + R() * 0.4), s = side > 0 ? -2.9 : 2.9, kind = ['cone', 'cone', 'crate', 'barrel'][Math.floor(R() * 4)];
        for (let i = 0; i < (kind === 'cone' ? 3 : 1); i++) { const p = put(t + i * 1.7, s + (i - 1) * 0.5); if (Math.hypot(p.x - TOWN.start[0], p.z - TOWN.start[1]) > 24 && Math.hypot(p.x - TOWN.title[0], p.z - TOWN.title[1]) > 20) things.push({ kind: kind, x: p.x, z: p.z, hx: p.x, hz: p.z, y: 0, vx: 0, vy: 0, vz: 0, r: R() * 6, rx: 0, gone: 0 }); }
      }
    });
    flocks = M.LANDMARKS.filter((l) => l.birds !== false).map((l) => { const q = M.road(l.spot[0], l.spot[1]), dx = l.x - q.x, dz = l.z - q.z, d = Math.hypot(dx, dz); return { x: q.x + dx / d * 8.6, z: q.z + dz / d * 8.6, fly: 0, birds: Array.from({ length: 5 }, () => ({ a: R() * TAU, r: 0.6 + R() * 1.8, h: R() * TAU, k: 0.7 + R() * 0.6 })) }; });
  }
  function confetti(x, y, z, n) {
    for (let i = 0; i < n && bits.length < 90; i++) { const a = Math.random() * TAU, s = 2 + Math.random() * 5; bits.push({ x: x, y: y, z: z, vx: Math.cos(a) * s, vy: 6 + Math.random() * 6, vz: Math.sin(a) * s, r: Math.random() * 6, c: Math.floor(Math.random() * 5), t: 2.6 }); }
  }
  function toast(msg, sec) { const e = $('toast'); e.textContent = msg; e.classList.add('on'); S.toast = sec || 1.8; }

  /* ---------- 시작·화면 바꾸기 ---------- */
  const SCREENS = ['title', 'card', 'result', 'pause'];
  function show(id) { for (const s of SCREENS) $(s).classList.toggle('hidden', s !== id); const on = !id; $('hud').classList.toggle('hidden', !on); $('pads').classList.toggle('hidden', !on); if (!on) letGo(); }
  function letGo() { for (const k in input) input[k] = false; document.querySelectorAll('.pad.on').forEach((e) => e.classList.remove('on')); }
  function goTitle() {
    S.mode = 'title'; race = null; goal = null; route = []; scatter();
    const [x, z, h] = TOWN.title, sx = Math.cos(h) * 3.5, sz = -Math.sin(h) * 3.5; place(me, x + sx, z + sz, h - 0.25); place(pal, x - sx, z - sz, h + 0.25);
    cam.snap = true; show('title'); drawTitle();
  }
  function drawTitle() {
    document.body.dataset.hero = save.hero;
    document.querySelectorAll('.hero').forEach((e) => { const on = e.dataset.hero === save.hero; e.classList.toggle('on', on); e.setAttribute('aria-pressed', on); });
    $('freeInfo').textContent = '도장 ' + got() + '/' + NS + ' · 🪙 ' + mine().coins;
    M.COURSES.forEach((c) => { const b = mine().best[c.id]; $('best-' + c.id).textContent = b ? '🏆 ' + clock(b) : c.level; });
  }
  const clock = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0') + '.' + Math.floor(t * 10 % 10);
  function place(car, x, z, h) { Object.assign(car, newCar(), { x: x, z: z, h: h }); }
  function startFree() {
    Snd.start(); S.kind = 'free'; S.mode = 'play'; S.time = 0; S.coins = 0; race = null; scatter();
    place(me, ...TOWN.start); palLoop = M.loop(M.COURSES[2].path); palS = palStart(); movePal(0); pickGoal(); cam.snap = true; show(null);
    toast(got() === NS ? '마음껏 ' + tail(TOWN.name, '을', '를') + ' 달려 보자! 🚗' : '노란 화살표를 따라가서 도장을 모아 보자! 🚗', 3.2);
  }
  // 친구는 내 앞 30쯤에서 출발한다
  function palStart() { let s0 = 0, best = 1e9; for (let s = 0; s < palLoop.len; s += 4) { const q = palLoop.pos(s), d = Math.hypot(q.x - me.x, q.z - me.z); if (d < best) { best = d; s0 = s; } } return s0 + 30; }
  function startRace(id) {
    Snd.start(); const c = M.COURSES.find((q) => q.id === id), L = M.loop(c.path), n = Math.round(L.len / 52);
    S.kind = 'race'; S.mode = 'count'; S.time = 0; S.coins = 0; scatter();
    race = { c: c, L: L, gates: Array.from({ length: n }, (_, i) => Object.assign(L.pos(L.len * (i + 1) / n), { s: L.len * (i + 1) / n })), next: 0, count: 3.6, said: 4, palDone: 0 };
    const q = L.pos(0); things = things.filter((t) => Math.hypot(t.x - q.x, t.z - q.z) > 25);
    place(me, q.x + Math.cos(q.h) * 2.5, q.z - Math.sin(q.h) * 2.5, q.h); palLoop = L; palS = 0; movePal(0); goal = null; route = []; cam.snap = true; show(null); toast(c.icon + ' ' + c.name, 2.4);
  }
  function pickGoal() {
    let best = 1e9; goal = null;
    for (const l of M.LANDMARKS) { if (mine().stamps.includes(l.id)) continue; const r = M.route(me.x, me.z, l.spot[0], l.spot[1]); let d = 0; for (let i = 1; i < r.length; i++) d += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); if (d < best) { best = d; goal = l; } }
    routeT = 0;
  }
  function stamp(l) {
    mine().stamps.push(l.id); store(); Snd.win(); card = l; S.mode = 'card'; S.cardT = 0;
    const n = got(), all = n === NS;
    $('cardKick').textContent = all ? '🎉 도장 ' + NS + '개를 다 모았어!' : '도장 쾅! ' + n + ' / ' + NS;
    $('cardIcon').textContent = l.icon; $('cardName').textContent = l.name; $('cardFact').textContent = l.fact;
    $('cardGo').textContent = all ? '나는 ' + TOWN.name + ' 박사! 🎓' : '다시 출발! 🚗';
    show('card');
  }
  function finish() {
    const win = !race.palDone, best = mine().best[race.c.id], rec = !best || S.time < best;
    if (rec) mine().best[race.c.id] = Math.round(S.time * 10) / 10;
    store(); S.mode = 'result'; win ? Snd.win() : Snd.gate(); confetti(me.x, 2, me.z, win ? 80 : 30);
    $('resKick').textContent = race.c.icon + ' ' + race.c.name; $('resTitle').textContent = win ? NAME[save.hero] + ' 1등! 🏆' : '2등! 잘 달렸어! 👏';
    $('resTime').textContent = clock(S.time); $('resBest').textContent = rec ? '신기록! ⭐' : '최고 기록 ' + clock(best); $('resCoins').textContent = S.coins; show('result');
  }
  function togglePause(on) {
    if (on && (S.mode === 'play' || S.mode === 'count')) { S.back = S.mode; S.mode = 'pause'; show('pause'); }
    else if (!on && S.mode === 'pause') { S.mode = S.back; show(null); }
  }
  // 길을 잃거나 끼었을 때: 가장 가까운 길 가운데로
  function rescue() {
    if (S.mode !== 'play') return;
    const q = M.road(me.x, me.z), [a, b] = M.ROADS[q.i]; let h = Math.atan2(b[0] - a[0], b[1] - a[1]);
    const to = race ? race.gates[race.next] : route[1] && { x: route[1][0], z: route[1][1] };
    if (Math.abs(turn(h, to ? Math.atan2(to.x - q.x, to.z - q.z) : me.h)) > Math.PI / 2) h += Math.PI;
    place(me, q.x, q.z, h); cam.snap = true; toast('길 위로 돌아왔어! 👍');
  }

  /* ---------- 움직임 ---------- */
  function drive(dt) {
    const st = (input.left ? 1 : 0) - (input.right ? 1 : 0); me.steer += (st - me.steer) * Math.min(1, dt * 7);
    const off = M.road(me.x, me.z).d > M.ROAD + 1.5, top = off ? 7.5 : MAX;
    if (input.brake) me.v = me.v > 0.2 ? Math.max(0, me.v - 20 * dt) : Math.max(-4, me.v - 6 * dt);
    else if (input.go) me.v = me.v < top ? Math.min(top, me.v + (me.v < 0 ? 18 : 7.5) * dt) : Math.max(top, me.v - 12 * dt);
    else me.v -= Math.sign(me.v) * Math.min(Math.abs(me.v), 4.5 * dt);
    const pv = me.v, rate = me.steer * 1.55 * clamp(Math.abs(me.v) / 4.5, 0, 1) * Math.sign(me.v || 1); me.h += rate * dt;
    me.x += Math.sin(me.h) * me.v * dt; me.z += Math.cos(me.h) * me.v * dt; me.spin += me.v * dt / 0.46;
    const hit = M.collide(me, CAR_R);
    if (hit) {                                                     // 벽에 닿으면 멈추지 않고 벽을 따라 미끄러진다
      const into = -(Math.sin(me.h) * hit.nx + Math.cos(me.h) * hit.nz) * Math.sign(me.v || 1);
      if (into > 0.35 && Math.abs(me.v) > 5 && !(S.bumpT > 0)) { Snd.bump(); S.shake = 0.35; S.bumpT = 0.5; me.hop = 2.2; }
      if (into > 0) { me.v *= 1 - Math.min(1, into * into * 9 * dt); const along = Math.atan2(-hit.nz, hit.nx), a1 = turn(me.h, along), a2 = turn(me.h, along + Math.PI), a = Math.abs(a1) < Math.abs(a2) ? a1 : a2; if (me.v > 0 && into < 0.9) me.h += a * Math.min(1, dt * 2.4); }
    }
    me.roll += (me.steer * Math.abs(me.v) * 0.007 - me.roll) * Math.min(1, dt * 8); me.pitch += (clamp((pv - (me.pv || 0)) / dt, -20, 20) * -0.0035 - me.pitch) * Math.min(1, dt * 6); me.pv = me.v;
    if (off && Math.abs(me.v) > 3 && Math.random() < dt * 18) dust.push({ x: me.x - Math.sin(me.h) * 1.8, y: 0.3, z: me.z - Math.cos(me.h) * 1.8, t: 0.7 });
  }
  function movePal(dt) {
    let sp = 8;
    if (race) { const lead = palS - progress(); sp = (lead > 12 ? 7.6 : lead < -20 ? 11.2 : 9.6) * MAX / 12; }       // 앞서면 천천히, 뒤처지면 힘내기
    if (Math.hypot(pal.x - me.x, pal.z - me.z) < 4.4 && Math.cos(Math.atan2(me.x - pal.x, me.z - pal.z) - pal.h) > 0.5) sp = Math.min(sp, Math.max(0, me.v * 0.8));   // 앞차를 밀지 않기
    pal.v += clamp(sp - pal.v, -14 * dt, 6 * dt); palS += pal.v * dt;
    const q = palLoop.pos(palS), h = palLoop.pos(palS + 3).h, off = race ? 2.5 : 2.9, px = pal.h;
    pal.x = q.x - Math.cos(q.h) * off; pal.z = q.z + Math.sin(q.h) * off; pal.h = dt ? px + turn(px, h) * Math.min(1, dt * 7) : h; pal.steer = clamp(turn(pal.h, h) * 3, -1, 1); pal.roll += (pal.steer * 0.06 - pal.roll) * Math.min(1, dt * 6); pal.spin += pal.v * dt / 0.46;
    const dx = me.x - pal.x, dz = me.z - pal.z, d = Math.hypot(dx, dz);
    if (dt && d < 3 && d > 0.01) { me.x += dx / d * (3 - d); me.z += dz / d * (3 - d); M.collide(me, CAR_R); if (!(S.bumpT > 0)) { Snd.boing(); S.bumpT = 0.6; me.hop = 2; pal.hop = 2; me.v *= 0.75; } }
  }
  function progress() { const g = race.gates[race.next]; return g.s - Math.hypot(g.x - me.x, g.z - me.z); }
  function hopStep(c, dt) { if (c.hop || c.bob) { c.bob += c.hop * dt; c.hop -= 16 * dt; if (c.bob <= 0) { c.bob = 0; c.hop = 0; } } }

  function step(dt) {
    S.t += dt; if (S.bumpT > 0) S.bumpT -= dt; S.shake = Math.max(0, S.shake - dt);
    if (S.toast > 0 && (S.toast -= dt) <= 0) $('toast').classList.remove('on');
    for (let i = bits.length; i--;) { const b = bits[i]; b.t -= dt; b.vy -= 9 * dt; b.vx *= 1 - dt; b.vz *= 1 - dt; b.x += b.vx * dt; b.y = Math.max(0.06, b.y + b.vy * dt); b.z += b.vz * dt; b.r += dt * 7; if (b.t <= 0) bits.splice(i, 1); }
    for (let i = dust.length; i--;) { dust[i].t -= dt; dust[i].y += dt; if (dust[i].t <= 0) dust.splice(i, 1); }
    if (S.mode === 'count') {
      race.count -= dt; const n = Math.ceil(race.count - 0.6);
      if (n < race.said && n >= 0) { race.said = n; Snd.beep(!n); $('count').textContent = n || '출발!'; $('count').classList.remove('pop'); void $('count').offsetWidth; $('count').classList.add('pop'); if (!n) S.mode = 'play'; }
    } else if (S.mode === 'play') {
      S.time += dt; drive(dt); movePal(dt); world(dt);
    } else if (S.mode === 'result') { me.v *= 1 - Math.min(1, dt * 2); me.x += Math.sin(me.h) * me.v * dt; me.z += Math.cos(me.h) * me.v * dt; M.collide(me, CAR_R); if (Math.random() < dt * 4) confetti(me.x, 2, me.z, 8); }
    else if (S.mode === 'card') S.cardT += dt;
    if (race && race.count > -1 && S.mode === 'play') { race.count -= dt; if (race.count < -0.4) $('count').textContent = ''; }
    hopStep(me, dt); hopStep(pal, dt); camera(dt);
  }
  function world(dt) {
    for (const c of coins) if (!c.got && Math.hypot(c.x - me.x, c.z - me.z) < 2.3) { c.got = true; S.coins++; mine().coins++; S.dirty = true; Snd.coin(); }
    for (const t of things) {
      const d = Math.hypot(t.x - me.x, t.z - me.z);
      if (t.gone > 0) {
        t.gone += dt; t.vy -= 22 * dt; t.x += t.vx * dt; t.z += t.vz * dt; t.y += t.vy * dt; t.rx += dt * 9;
        if (t.y < 0) { t.y = 0; t.vy *= -0.4; t.vx *= 0.5; t.vz *= 0.5; if (Math.abs(t.vy) < 1) { t.vy = 0; t.vx = t.vz = 0; t.rx -= dt * 9; } }
        if (t.gone > 12 && Math.hypot(t.hx - me.x, t.hz - me.z) > 60) Object.assign(t, { x: t.hx, z: t.hz, y: 0, rx: 0, gone: 0 });
      } else if (d < 2.1) {
        const s = Math.abs(me.v) * 0.8 + 3; t.gone = 0.01; t.vx = (t.x - me.x) / (d || 1) * s; t.vz = (t.z - me.z) / (d || 1) * s; t.vy = 7;
        if (!(S.bumpT > 0)) { me.v *= 0.35; me.hop = 2.6; S.shake = 0.4; S.bumpT = 0.4; Snd.boing(); toast(['앗! 콩! 💫', '어이쿠, 조심조심! 💫', '데굴데굴~ 💫'][Math.floor(Math.random() * 3)], 1.1); }
      }
    }
    for (const f of flocks) { const d = Math.min(Math.hypot(f.x - me.x, f.z - me.z), Math.hypot(f.x - pal.x, f.z - pal.z)); if (!f.fly && d < 9) f.fly = 0.01; if (f.fly) { f.fly += dt; if (f.fly > 6 && d > 45) f.fly = 0; } }
    if (race) {
      const g = race.gates[race.next];
      if (!race.palDone && palS >= race.L.len) { race.palDone = S.time; toast(FACE[palHero()] + ' ' + NAME[palHero()] + ' 도착! 조금만 더! 💪', 2.4); }
      if (Math.hypot(g.x - me.x, g.z - me.z) < 8) { race.next++; Snd.gate(); confetti(g.x, 4, g.z, 10); if (race.next === race.gates.length) { race.next--; finish(); } }
    } else {
      for (const l of M.LANDMARKS) if (!mine().stamps.includes(l.id) && Math.hypot(l.spot[0] - me.x, l.spot[1] - me.z) < 6) { stamp(l); return; }
      if ((routeT -= dt) <= 0) { routeT = 0.4; route = goal ? M.route(me.x, me.z, goal.spot[0], goal.spot[1]) : []; }
    }
    if (S.dirty && (S.saveT = (S.saveT || 0) + dt) > 3) { S.saveT = 0; S.dirty = false; store(); }
  }

  /* ---------- 카메라 ---------- */
  const inWall = (x, z) => M.solids.some((s) => { if (s.r) return s.r > 5 && Math.hypot(x - s.x, z - s.z) < s.r + 0.8; const dx = x - s.x, dz = z - s.z, c = Math.cos(s.ry), n = Math.sin(s.ry); return s.hd > 2 && Math.abs(dx * c - dz * n) < s.hw + 0.8 && Math.abs(dx * n + dz * c) < s.hd + 0.8; });
  function camera(dt) {
    let e, t, k = cam.snap ? 1 : Math.min(1, dt * 7);
    if (S.mode === 'title' || S.mode === 'load') { const a = Math.PI + Math.sin(S.t * 0.16) * 0.55; const [x, z, h] = TOWN.title, b = a + h - Math.PI; e = [x + Math.sin(b) * 13, 4.6, z + Math.cos(b) * 13]; t = [x, 3.4, z]; }
    else if (S.mode === 'card') { const a = (card.view == null ? card.ry : card.view) + Math.sin(S.cardT * 0.22) * 0.9, [d, y] = card.look, kx = card.keep[0], kz = card.keep[1]; e = [kx + Math.sin(a) * d, y, kz + Math.cos(a) * d]; t = [card.x, 5, card.z]; k = cam.snap ? 1 : Math.min(1, dt * 3); }
    else {
      const look = S.mode === 'result' ? me.h + Math.PI + S.t * 0.4 : me.h; cam.h = cam.snap ? look : cam.h + turn(cam.h, look) * Math.min(1, dt * 4.2);
      const s = Math.sin(cam.h), c = Math.cos(cam.h); let d = 8.6; for (let q = 2.5; q <= 8.6; q += 0.6) if (inWall(me.x - s * q, me.z - c * q)) { d = Math.max(2.6, q - 0.6); break; }
      cam.dist = cam.snap ? d : cam.dist + (d - cam.dist) * Math.min(1, dt * (d < cam.dist ? 12 : 3));
      e = [me.x - s * cam.dist, 4.1 + (8.6 - cam.dist) * 0.55, me.z - c * cam.dist]; t = [me.x + s * 5, 1.9, me.z + c * 5]; k = cam.snap ? 1 : Math.min(1, dt * 14);
    }
    cam.x = lerp(cam.x, e[0], k); cam.y = lerp(cam.y, e[1], k); cam.z = lerp(cam.z, e[2], k); cam.tx = lerp(cam.tx, t[0], k); cam.ty = lerp(cam.ty, t[1], k); cam.tz = lerp(cam.tz, t[2], k); cam.snap = false;
  }

  /* ---------- 그리기 ---------- */
  const canvas = $('view'); let G, world3, P = {}, scale = 1;
  function resize() { const d = Math.min(window.devicePixelRatio || 1, 1.5) * scale, w = Math.max(1, Math.round(canvas.clientWidth * d)), h = Math.max(1, Math.round(canvas.clientHeight * d)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } }
  function drawCar(c, hero) {
    const y = c.bob; G.mesh(P.car[hero], model(c.x, y, c.z, c.h, c.pitch, -c.roll));
    const s = Math.sin(c.h), q = Math.cos(c.h), at = (lx, ly, lz) => [c.x + lx * q + lz * s, y + ly, c.z - lx * s + lz * q];
    for (const i of [-1, 1]) for (const k of [1.2, -1.2]) { const p = at(i * 1.02, 0.46, k); G.mesh(P.wheel[hero], model(p[0], p[1], p[2], c.h + (k > 0 ? c.steer * 0.42 : 0), c.spin)); }
    const p = at(0, 1.78, -0.3), w = Math.sin(S.t * 9) * 0.018 * Math.min(1, Math.abs(c.v)); G.mesh(P.driver[hero], model(p[0], p[1] + Math.abs(w), p[2], c.h + c.steer * 0.35, -c.pitch * 1.6, -c.roll * 2.4 + w));
  }
  function render() {
    resize(); const asp = canvas.width / canvas.height, sh = S.shake * 0.5, r = () => (Math.random() - 0.5) * sh;
    G.begin([cam.x + r(), cam.y + r(), cam.z + r()], [cam.tx, cam.ty, cam.tz], asp < 1 ? 1.16 : 0.92);
    G.startMeshes(); const near = (x, z, d) => Math.abs(x - cam.x) < d && Math.abs(z - cam.z) < d && G.sees([x, 1, z], 3), hero = save.hero;
    drawCar(me, hero); drawCar(pal, palHero());
    for (const c of coins) if (!c.got && near(c.x, c.z, 80)) G.mesh(P.coin, model(c.x, 1.05 + Math.sin(S.t * 3 + c.x) * 0.12, c.z, S.t * 3.2), true);
    for (const t of things) if (near(t.x, t.z, 110)) G.mesh(P[t.kind], model(t.x, t.y + (t.gone && t.kind === 'cone' ? 0.2 : 0), t.z, t.r, t.rx));
    for (const f of flocks) if (f.fly < 5 && near(f.x, f.z, 80)) for (const b of f.birds) { const u = f.fly * b.k, x = f.x + Math.cos(b.a) * (b.r + u * 6), z = f.z + Math.sin(b.a) * (b.r + u * 6); G.mesh(P.pigeon, model(x, u * u * 1.6 + u * 2 + (f.fly ? 0 : Math.max(0, Math.sin(S.t * 5 * b.k + b.h)) * 0.06), z, f.fly ? Math.PI / 2 - b.a : b.h, 0, f.fly ? Math.sin(S.t * 34 + b.h) * 0.6 : 0, 1.35)); }
    for (const b of bits) G.mesh(P.bit[b.c], model(b.x, b.y, b.z, b.r, b.r * 1.3, b.r * 0.7));
    if (race && S.mode !== 'result') { const g = race.gates[race.next]; G.mesh(P.gate, model(g.x, 0, g.z, g.h)); }
    const aim = S.mode === 'play' || S.mode === 'count' ? (race ? race.gates[race.next] : route.length > 1 ? next() : null) : null;
    if (aim) { const a = Math.atan2(aim.x - me.x, aim.z - me.z); G.mesh(P.arrow, model(me.x, 4.55 + Math.sin(S.t * 5) * 0.12, me.z, a, Math.PI / 2 - 0.7, 0, 0.6), true); }
    for (const c of world3.solid) if (G.sees(c.c, c.r)) G.mesh(c);
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + S.t * 0.004; G.mesh(P.cloud, model(-5 + Math.sin(a) * 250, 74 + (i * 17) % 30, -5 + Math.cos(a) * 250, a, 0, 0, 1.1 + (i % 3) * 0.35), true); }
    if (world3.glow) G.mesh(world3.glow, null, true);
    G.ground(world3.ground, world3.tex, world3.detail, world3.map); G.water(world3.water, S.t); G.sky();
    const B = []; for (const c of [me, pal]) B.push({ x: c.x - 0.25, y: 0.05, z: c.z - 0.25, r: 1.55, rz: 2.4, ry: c.h, c: [0.1, 0.07, 0.14, 0.5 / (1 + c.bob)] });
    for (const t of things) if (near(t.x, t.z, 60)) B.push({ x: t.x, y: 0.04, z: t.z, r: 0.8, c: [0.1, 0.07, 0.14, 0.35] });
    if (S.kind === 'free' && S.mode === 'play') for (const l of M.LANDMARKS) if (!mine().stamps.includes(l.id) && near(l.spot[0], l.spot[1], 150)) B.push({ x: l.spot[0], y: 0.07, z: l.spot[1], r: 4.6 + Math.sin(S.t * 4) * 0.3, ring: true, c: [1, 0.86, 0.2, 0.95] });
    for (const d of dust) B.push({ x: d.x, y: d.y, z: d.z, r: 1.6 - d.t, c: [0.86, 0.76, 0.58, d.t * 0.7] });
    G.blobs(B);
  }
  // 화살표가 가리킬 다음 모퉁이 (바로 앞 모퉁이는 건너뛴다)
  function next() { let i = 1; while (i < route.length - 1 && Math.hypot(route[i][0] - me.x, route[i][1] - me.z) < 11) i++; return { x: route[i][0], z: route[i][1] }; }

  /* ---------- 계기판 ---------- */
  let mini, hudKey = '';
  function hud() {
    const k = Math.round(Math.abs(me.v) * KMH), key = [k, S.coins, got(), race ? (palS > progress()) + '|' + Math.floor(S.time * 10) : goal && goal.id + Math.round(left() / 5)].join();
    if (key !== hudKey) {
      hudKey = key; $('kmh').textContent = k; $('needle').style.transform = 'rotate(' + (-110 + k / 50 * 220) + 'deg)'; $('coins').textContent = S.coins;
      $('mission').textContent = race ? (palS > progress() ? '2등' : '1등') + ' · ⏱ ' + clock(S.time) : goal ? goal.icon + ' ' + goal.name + ' ' + Math.round(left() / 5) * 5 + 'm' : '🎓 도장 다 모았어! 마음껏 달리자'; $('stamps').textContent = race ? '🚩 ' + race.next + '/' + race.gates.length : '🏅 ' + got() + '/' + NS;
    }
    const c = $('mini'), g = c.getContext('2d'), n = c.width, f = (x, z) => [(x - world3.map[0]) * world3.map[2] * n, (z - world3.map[1]) * world3.map[2] * n];
    g.drawImage(mini, 0, 0, n, n); g.lineJoin = g.lineCap = 'round';
    const line = (pts, col, w) => { g.beginPath(); pts.forEach((p, i) => { const q = f(p[0], p[1]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
    if (race) { if (!race.line) { race.line = []; for (let s = 0; s <= race.L.len; s += 5) { const p = race.L.pos(s); race.line.push([p.x, p.z]); } } line(race.line, 'rgba(255,255,255,.55)', 5); line(race.line.filter((_, i) => i * 5 >= (race.next ? race.gates[race.next - 1].s : 0) && i * 5 <= race.gates[race.next].s + 5), '#ffd23f', 6); }
    else if (route.length > 1) line(route, '#ffd23f', 6);
    const dot = (x, z, r, col, rim) => { const q = f(x, z); g.beginPath(); g.arc(q[0], q[1], r, 0, TAU); g.fillStyle = col; g.fill(); g.lineWidth = 2.5; g.strokeStyle = rim; g.stroke(); };
    for (const l of M.LANDMARKS) { const got = mine().stamps.includes(l.id); dot(l.x, l.z, l === goal ? 9 : 6, got ? '#ffd23f' : '#fff', l === goal ? '#e23b5a' : '#6b4a2c'); }
    dot(pal.x, pal.z, 7, palHero() === 'rabbit' ? '#ff8fb8' : '#2f6fe0', '#fff');
    const q = f(me.x, me.z); g.save(); g.translate(q[0], q[1]); g.rotate(Math.PI - me.h); g.beginPath(); g.moveTo(0, -15); g.lineTo(10, 11); g.lineTo(0, 5); g.lineTo(-10, 11); g.closePath(); g.fillStyle = save.hero === 'rabbit' ? '#ff5f9a' : '#1f55d8'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = '#fff'; g.stroke(); g.restore();
  }
  function left() { let d = 0; for (let i = 1; i < route.length; i++) d += Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]); return d; }

  /* ---------- 버튼·키보드 ---------- */
  function wire() {
    document.querySelectorAll('[data-town]').forEach((e) => e.addEventListener('click', () => { if (e.dataset.town === M.id) return; store(); try { localStorage.setItem('romeDrive.town.v1', e.dataset.town); } catch (x) { return; } $('loadText').textContent = making(window.Towns[e.dataset.town]); $('loading').classList.remove('hidden'); setTimeout(() => location.reload(), 60); }));
    document.querySelectorAll('.hero').forEach((e) => e.addEventListener('click', () => { save.hero = e.dataset.hero; store(); Snd.start(); Snd.horn(); drawTitle(); }));
    $('free').addEventListener('click', startFree); document.querySelectorAll('[data-course]').forEach((e) => e.addEventListener('click', () => startRace(e.dataset.course)));
    $('cardGo').addEventListener('click', () => { S.mode = 'play'; cam.snap = true; pickGoal(); show(null); });
    $('again').addEventListener('click', () => startRace(race.c.id)); $('home').addEventListener('click', goTitle); $('btnPause').addEventListener('click', () => togglePause(true));
    $('resume').addEventListener('click', () => togglePause(false)); $('quit').addEventListener('click', () => { store(); goTitle(); }); $('btnReset').addEventListener('click', rescue); $('btnHorn').addEventListener('click', () => { Snd.horn(); pal.hop = pal.hop || (Math.hypot(pal.x - me.x, pal.z - me.z) < 25 ? 3 : 0); });
    document.querySelectorAll('.mute').forEach((e) => e.addEventListener('click', () => { save.mute = !save.mute; store(); Snd.start(); Snd.mute(save.mute); muteIcon(); }));
    document.querySelectorAll('.pad').forEach((e) => {
      const k = e.dataset.key, up = () => { input[k] = false; e.classList.remove('on'); };
      e.addEventListener('pointerdown', (ev) => { ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch (x) { /* 일부 기기 */ } input[k] = true; e.classList.add('on'); });
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(n, up);
    });
    const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'go', KeyW: 'go', ArrowDown: 'brake', KeyS: 'brake' };
    window.addEventListener('keydown', (e) => { const playing = S.mode === 'play' || S.mode === 'count'; if (e.code === 'Escape' || e.code === 'KeyP') togglePause(playing); if (!playing) return; if (KEYS[e.code]) { input[KEYS[e.code]] = true; e.preventDefault(); } else if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) Snd.horn(); } else if (e.code === 'KeyR') rescue(); });
    window.addEventListener('keyup', (e) => { if (KEYS[e.code]) input[KEYS[e.code]] = false; }); window.addEventListener('blur', letGo);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { togglePause(true); store(); } Snd.sleep(document.hidden); }); window.addEventListener('pagehide', store);
    window.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); store(); S.mode = 'lost'; }); canvas.addEventListener('webglcontextrestored', () => location.reload());
  }
  function muteIcon() { document.querySelectorAll('.mute').forEach((e) => { e.textContent = save.mute ? '🔇' : '🔊'; }); }

  /* ---------- 시작 ---------- */
  let last = 0, slow = 0, seen = 0;
  function frame(ts) {
    requestAnimationFrame(frame); if (S.mode === 'lost') return;
    const raw = (ts - last) / 1000; last = ts; const dt = Math.min(raw, 0.1);
    if (S.mode !== 'pause') for (let k = Math.max(1, Math.ceil(dt / 0.02)), i = 0; i < k; i++) step(dt / k);
    Snd.tick(me.v, S.mode === 'play'); render(); if (S.mode === 'play' || S.mode === 'count') hud();
    // 느린 기기에서는 화면 해상도를 스스로 낮춘다
    if (raw < 0.2) { slow += raw; if (++seen === 90) { if (slow / 90 > 0.023 && scale > 0.55) scale -= 0.15; slow = seen = 0; } }
  }
  function init() {
    load(); wire(); muteIcon(); G = new GL3(canvas); Object.assign(G.theme, TOWN.theme);
    const c = City.build(), big = G.gl.getParameter(G.gl.MAX_TEXTURE_SIZE) >= 4096 && (navigator.deviceMemory || 4) >= 4 ? 4096 : 2048, art = City.paintGround(big);
    mini = document.createElement('canvas'); mini.width = mini.height = 320; mini.getContext('2d').fillStyle = '#5fb7c4'; mini.getContext('2d').fillRect(0, 0, 320, 320); mini.getContext('2d').imageSmoothingQuality = 'high'; mini.getContext('2d').drawImage(art, 0, 0, 320, 320);
    world3 = { solid: c.solid.map((m) => G.upload(m)), glow: c.glow && G.upload(c.glow), water: G.raw(c.water), ground: G.raw(c.ground), map: c.map, tex: G.texture(art), detail: G.texture(City.cobbles(), true) };
    art.width = art.height = 1;                                    // 큰 그림은 그래픽 메모리로 옮겼으니 비운다
    const up = (f) => ({ rabbit: G.upload(f('rabbit')), lightning: G.upload(f('lightning')) }); P = { car: up(City.car), driver: up(City.driver), wheel: up(City.wheel), bit: [0xff5f8f, 0xffd23f, 0x4fb4ff, 0x6fd06a, 0xffffff].map((q) => G.upload(City.props.confetti(q))) };
    for (const k of ['cone', 'crate', 'barrel', 'pigeon', 'coin', 'arrow', 'gate', 'cloud']) P[k] = G.upload(City.props[k]());
    goTitle(); $('loading').classList.add('hidden'); requestAnimationFrame(frame);
  }
  window.__drive = { S, me, pal, cam, input, step, render, hud, startFree, startRace, goTitle, rescue, get G() { return G; }, get race() { return race; }, get route() { return route; }, get goal() { return goal; }, get things() { return things; }, get coins() { return coins; }, get world() { return world3; }, get save() { return save; }, reload() { load(); goTitle(); } };
  // 도시에 맞는 글과 버튼
  const making = (t) => t.icon + ' ' + tail(t.name, '을', '를') + ' 만드는 중…';
  $('town').textContent = TOWN.name; $('loadText').textContent = making(TOWN);
  $('towns').innerHTML = ALL.map((t) => '<button class="town' + (t.id === M.id ? ' on' : '') + '" data-town="' + t.id + '" aria-pressed="' + (t.id === M.id) + '"><i>' + t.icon + '</i>' + t.name + '</button>').join('');
  $('courses').innerHTML = M.COURSES.map((c) => '<button class="btn" data-course="' + c.id + '"><b>' + c.icon + ' ' + c.name + '</b><span id="best-' + c.id + '"></span></button>').join('');
  // 첫 화면("로마를 만드는 중")이 먼저 보이게 한 박자 쉬고 만든다
  setTimeout(() => { try { init(); } catch (e) { console.error(e); $('loading').innerHTML = '<p>이 기기에서는 3D 도시를 열 수 없어요 😢</p><a class="btn" href="../">돌아가기</a>'; } }, 60);
})();
