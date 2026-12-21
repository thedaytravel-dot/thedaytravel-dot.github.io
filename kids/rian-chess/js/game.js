// 리안이의 체스 스토리: 고르기 → 상대 뽑기 → 대결 → 결과
import { Game, think, moveKey, kingSq, colorOf, LEVELS } from './engine.js?v=1';
import { CHARS, charById } from './chars.js?v=1';
import { piece, NAMES, HOW } from './pieces.js?v=1';
import { sfx, unlock, setSound, soundOn } from '../../london-rescue/js/audio.js?v=1';

const KEY = 'rianChess.v1';
const app = document.getElementById('app'), layers = document.getElementById('layers');
const LV_INFO = ['체스를 처음 배워요', '말 잡기를 알아요', '작전을 세워요'];
const END = ['mate', 'stalemate', 'fifty', 'repeat', 'material'];
const DRAW_WHY = { stalemate: '킹이 갈 곳이 없는데 체크도 아니라서 비겼어요.', fifty: '50번 동안 아무도 말을 잡지 않아서 비겼어요.', repeat: '똑같은 모습이 세 번 나와서 비겼어요.', material: '체크메이트를 할 말이 모자라서 비겼어요.' };

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && typeof d === 'object') return { me: charById(d.me).id, lv: [0, 1, 2].includes(d.lv) ? d.lv : 0, wins: d.wins && typeof d.wins === 'object' ? d.wins : {}, game: d.game || null };
  } catch { /* 처음부터 */ }
  return { me: 'rabbit', lv: 0, wins: {}, game: null };
}
const save = load();
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* 저장 못 해도 게임은 된다 */ } };
const totalWins = () => Object.values(save.wins).reduce((a, n) => a + (+n || 0), 0);
const soundBtn = () => `<button class="chip" data-act="sound" aria-label="소리 켜고 끄기">${soundOn() ? '🔊' : '🔇'}</button>`;

document.addEventListener('pointerdown', unlock, { capture: true });
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-act],[data-pick],[data-lv],[data-sq]');
  if (!b) return;
  if (b.dataset.sq !== undefined) return tapSquare(+b.dataset.sq);
  sfx.tap();
  if (b.dataset.pick) { save.me = b.dataset.pick; store(); return home(); }
  if (b.dataset.lv) { save.lv = +b.dataset.lv; store(); return home(); }
  ACT[b.dataset.act]?.(b);
});

const ACT = {
  hub: () => { location.href = '../'; },
  sound: (b) => { setSound(!soundOn()); b.textContent = soundOn() ? '🔊' : '🔇'; },
  start: () => roulette(),
  resume: () => resume(),
  home: () => { layers.innerHTML = ''; home(); },
  again: () => { layers.innerHTML = ''; vs(cur.opp); },
  next: () => { layers.innerHTML = ''; roulette(); },
  go: () => { layers.innerHTML = ''; startGame(cur.opp); },
  undo: () => undo()
};

// ---------- 첫 화면 ----------
function home() {
  stopAI();
  const me = charById(save.me), n = totalWins();
  app.innerHTML = `<section class="home">
    <div class="top"><button class="chip" data-act="hub">🏠 놀이방</button>${n ? `<span class="trophy">🏆 이긴 판 ${n}</span>` : ''}${soundBtn()}</div>
    <header class="title"><small>리안이의</small><h1>체스 스토리</h1><p>친구를 골라서 체스 대결을 해요!</p></header>
    <div class="panel">
      <h2>① 내 캐릭터 고르기</h2>
      <div class="pick" role="radiogroup" aria-label="내 캐릭터">${CHARS.map((ch) => `<button role="radio" aria-checked="${ch.id === me.id}" data-pick="${ch.id}" style="--c:${ch.color}"><span class="pf">${ch.face(ch.id === me.id ? 'laugh' : 'idle')}</span><b>${ch.name}</b></button>`).join('')}</div>
      <h2>② 난이도 고르기</h2>
      <div class="levels" role="radiogroup" aria-label="난이도">${LEVELS.map((L, i) => `<button role="radio" aria-checked="${i === save.lv}" data-lv="${i}"><b>${'⭐'.repeat(i + 1)} ${L.name}</b><span>${LV_INFO[i]}</span></button>`).join('')}</div>
      <div class="btns">${save.game ? `<button class="btn ghost" data-act="resume">▶ 이어하기 (${charById(save.game.opp).name})</button>` : ''}<button class="btn big" data-act="start">♟ 대결 상대 뽑기!</button></div>
    </div>
  </section>`;
}

// ---------- 상대 뽑기 (룰렛) ----------
let cur = { opp: 'bolt' };
function roulette() {
  const pool = CHARS.filter((ch) => ch.id !== save.me), pick = pool[Math.floor(Math.random() * pool.length)];
  layers.innerHTML = `<div class="ovl"><div class="card spin"><h2>오늘의 상대는…?</h2><div class="pf big" id="rl"></div><b id="rn">&nbsp;</b></div></div>`;
  const box = document.getElementById('rl'), nm = document.getElementById('rn');
  let i = Math.floor(Math.random() * pool.length), step = 0;
  const total = 16 + pool.length + ((pool.indexOf(pick) - i - 16 - pool.length) % pool.length + pool.length) % pool.length;
  (function tick() {
    const ch = pool[(i + step) % pool.length];
    box.innerHTML = ch.face('idle'); nm.textContent = ch.name; sfx.tap();
    if (++step <= total) setTimeout(tick, 50 + step * step * 0.55);
    else setTimeout(() => { sfx.boss(); vs(pick.id); }, 420);
  })();
}
function vs(oppId) {
  cur = { opp: oppId };
  const me = charById(save.me), op = charById(oppId), w = +save.wins[oppId] || 0;
  layers.innerHTML = `<div class="ovl"><div class="card vs">
    <div class="duo"><div><span class="pf big">${me.face('win')}</span><b>리안이<small>${me.name}</small></b></div><i>VS</i><div><span class="pf big">${op.face('laugh')}</span><b>${op.name}<small>${LEVELS[save.lv].name}</small></b></div></div>
    <p class="say">“${op.lines.hi}”</p>${w ? `<p class="note">🏆 ${op.name}에게 ${w}번 이겼어요!</p>` : ''}
    <div class="btns"><button class="btn big" data-act="go">대결 시작!</button><button class="btn ghost" data-act="home">처음으로</button></div>
  </div></div>`;
}

// ---------- 대결 ----------
let game = null, els = [], sel = -1, targets = [], busy = false, aiTimer = 0, over = false;
const moodTimer = {};
const side = (s) => app.querySelector(`.side.${s}`);
const charOf = (s) => charById(s === 'me' ? save.me : cur.opp);

function startGame(oppId, moves = []) {
  cur = { opp: oppId };
  game = new Game();
  for (const k of moves) { const m = game.byKey(k); if (!m) break; game.move(m); }
  over = false; sel = -1; targets = []; busy = false;
  const me = charById(save.me), op = charById(oppId);
  app.innerHTML = `<section class="play">
    <div class="side opp" style="--c:${op.color}"><span class="pf">${op.face('idle')}</span><div class="info"><b>${op.name}</b><span class="state"></span><div class="tray"></div></div><p class="bubble"></p></div>
    <div class="boardwrap"><div class="frame"><div class="board" id="board">${Array.from({ length: 64 }, (_, v) => { const i = (7 - (v >> 3)) * 8 + (v & 7); return `<button class="sq ${((i >> 3) + (i & 7)) % 2 ? 'lt' : 'dk'}" data-sq="${i}" aria-label="${'abcdefgh'[i & 7]}${(i >> 3) + 1}">${(i & 7) === 0 ? `<em class="rk">${(i >> 3) + 1}</em>` : ''}${i < 8 ? `<em class="fl">${'abcdefgh'[i]}</em>` : ''}</button>`; }).join('')}<div class="pieces" id="pieces"></div><div class="banner" id="banner"></div></div></div></div>
    <div class="side me" style="--c:${me.color}"><span class="pf">${me.face('idle')}</span><div class="info"><b>리안이 <small>${me.name}</small></b><span class="state"></span><div class="tray"></div></div><p class="bubble"></p>
      <p class="how" id="how">하얀 말을 눌러 보세요! 갈 수 있는 곳이 보여요.</p>
      <div class="tools"><button class="chip" data-act="undo" id="undo">↶ 되돌리기</button><button class="chip" data-act="home">처음으로</button>${soundBtn()}</div></div>
  </section>`;
  fit();
  drawPieces(); mark(); trays();
  say('opp', op.lines.hi);
  store();
  if (game.s.turn === 'b') aiTurn(); else setState();
}
function resume() {
  const g = save.game;
  if (!g) return home();
  save.lv = g.lv; startGame(charById(g.opp).id, Array.isArray(g.moves) ? g.moves : []);
}
function persist() {
  save.game = over ? null : { opp: cur.opp, lv: save.lv, moves: game.hist.map((h) => moveKey(h.m)) };
  store();
}

const place = (el, i) => { el.style.transform = `translate(${(i & 7) * 100}%, ${(7 - (i >> 3)) * 100}%)`; };
function drawPieces() {
  const box = document.getElementById('pieces');
  box.innerHTML = ''; els = Array(64).fill(null);
  game.s.b.forEach((pc, i) => {
    if (!pc) return;
    const el = document.createElement('div');
    el.className = `pz ${colorOf(pc)}`; el.innerHTML = piece(pc); place(el, i);
    box.appendChild(el); els[i] = el;
  });
}
function animate(m) {
  const capSq = m.ep ? m.to + (colorOf(m.piece) === 'w' ? -8 : 8) : m.to, victim = m.cap ? els[capSq] : null;
  if (victim) { victim.classList.add('gone'); setTimeout(() => victim.remove(), 420); els[capSq] = null; }
  const el = els[m.from];
  els[m.from] = null; els[m.to] = el;
  el.classList.add('moving'); place(el, m.to); setTimeout(() => el.classList.remove('moving'), 320);
  if (m.promo) setTimeout(() => { el.innerHTML = piece(m.promo); el.classList.add('pop'); }, 260);
  if (m.castle) {
    const base = m.from - 4, [rf, rt] = m.castle === 'K' ? [base + 7, base + 5] : [base, base + 3], rk = els[rf];
    els[rf] = null; els[rt] = rk; place(rk, rt);
  }
}
function mark() {
  const last = game.hist.length ? game.hist[game.hist.length - 1].m : null, st = game.status();
  const chk = st === 'check' || st === 'mate' ? kingSq(game.s.b, game.s.turn) : -1;
  app.querySelectorAll('.sq').forEach((q) => {
    const i = +q.dataset.sq, t = targets.find((m) => m.to === i);
    q.classList.toggle('last', !!last && (last.from === i || last.to === i));
    q.classList.toggle('sel', i === sel);
    q.classList.toggle('dot', !!t && !t.cap);
    q.classList.toggle('ring', !!t && !!t.cap);
    q.classList.toggle('chk', i === chk);
  });
  const u = document.getElementById('undo');
  if (u) u.disabled = over || busy || game.s.turn !== 'w' || game.hist.length < 2;
}
function trays() {
  const got = { me: [], opp: [] }, V = 'pnbrq';
  for (const h of game.hist) if (h.m.cap) got[colorOf(h.m.piece) === 'w' ? 'me' : 'opp'].push(h.m.cap);
  for (const s of ['me', 'opp']) side(s).querySelector('.tray').innerHTML = got[s].sort((a, z) => V.indexOf(a.toLowerCase()) - V.indexOf(z.toLowerCase())).map((pc) => `<span>${piece(pc)}</span>`).join('');
}
function setState() {
  const mine = game.s.turn === 'w' && !over;
  side('me').querySelector('.state').textContent = over ? '' : mine ? '내 차례!' : '';
  side('opp').querySelector('.state').innerHTML = over || mine ? '' : '생각 중<i>.</i><i>.</i><i>.</i>';
  side('me').classList.toggle('turn', mine); side('opp').classList.toggle('turn', !mine && !over);
}
function mood(s, m, hold = false) {
  const el = side(s);
  if (!el) return;
  clearTimeout(moodTimer[s]);
  el.querySelector('.pf').innerHTML = charOf(s).face(m);
  if (!hold && m !== 'idle') moodTimer[s] = setTimeout(() => mood(s, 'idle'), 1900);
}
function say(s, text, hold = false) {
  const b = side(s)?.querySelector('.bubble');
  if (!b) return;
  b.textContent = text; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  clearTimeout(b._t);
  if (!hold) b._t = setTimeout(() => b.classList.remove('show'), 2400);
}
function banner(text, cls = '') {
  const b = document.getElementById('banner');
  b.className = `banner ${cls}`; b.textContent = text; void b.offsetWidth; b.classList.add('show');
}

function tapSquare(i) {
  if (over || busy || game.s.turn !== 'w') return;
  const t = targets.find((m) => m.to === i);
  if (t) {
    // shortcut: 폰이 끝 줄에 가면 언제나 퀸이 된다 (아이용). 다른 말 고르기가 필요해지면 고르는 창을 붙인다
    const m = targets.filter((x) => x.to === i).find((x) => !x.promo || x.promo === 'Q');
    sel = -1; targets = [];
    return doMove(m);
  }
  const pc = game.s.b[i];
  if (pc && colorOf(pc) === 'w' && i !== sel) {
    sel = i; targets = game.moves().filter((m) => m.from === i);
    document.getElementById('how').innerHTML = `<b>${NAMES[pc.toLowerCase()]}</b> ${HOW[pc.toLowerCase()]}${targets.length ? '' : ' <em>(지금은 갈 곳이 없어요)</em>'}`;
    sfx.tap();
  } else { sel = -1; targets = []; }
  mark();
}

function doMove(m) {
  const who = colorOf(m.piece) === 'w' ? 'me' : 'opp', them = who === 'me' ? 'opp' : 'me';
  game.move(m); animate(m);
  const st = game.status();
  over = END.includes(st);
  if (m.cap) { sfx.hit(); mood(who, 'laugh'); say(who, charOf(who).lines.cap); mood(them, 'shock'); setTimeout(() => say(them, charOf(them).lines.hit), 500); } else sfx.kick();
  if (m.promo) setTimeout(() => { sfx.up(); banner('폰이 퀸으로 변신!', 'gold'); }, 280);
  if (st === 'check') { setTimeout(() => { sfx.zap(); banner('체크!'); }, 200); if (!m.cap) { mood(them, 'shock'); say(them, '앗, 체크다! 킹을 지켜야 해!'); } }
  mark(); trays(); persist();
  if (over) return finish(st, who);
  setState();
  if (game.s.turn === 'b') aiTurn();
}

function aiTurn() {
  busy = true; setState(); mark();
  aiTimer = setTimeout(() => {
    const t0 = performance.now(), m = think(game, save.lv);
    aiTimer = setTimeout(() => { busy = false; if (m && game) doMove(m); }, Math.max(150, 750 - (performance.now() - t0)));
  }, 120);
}
function stopAI() { clearTimeout(aiTimer); busy = false; }

function undo() {
  if (over || busy || game.s.turn !== 'w' || game.hist.length < 2) return;
  game.undo(); game.undo();
  sel = -1; targets = [];
  drawPieces(); mark(); trays(); persist(); setState();
  mood('me', 'idle'); mood('opp', 'idle');
  say('opp', '좋아, 다시 해 봐!');
}

function finish(st, who) {
  setState(); mark();
  const me = charById(save.me), op = charById(cur.opp);
  let result = 'draw';
  if (st === 'mate') {
    result = who === 'me' ? 'win' : 'lose';
    const loser = who === 'me' ? 'opp' : 'me';
    banner('체크메이트!', 'big');
    mood(who, 'win', true); mood(loser, 'cry', true);
    say(who, charOf(who).lines.win, true); say(loser, charOf(loser).lines.lose, true);
    if (result === 'win') { save.wins[cur.opp] = (+save.wins[cur.opp] || 0) + 1; store(); sfx.fanfare(); } else sfx.wrong();
  } else { banner('비겼어요!'); say('opp', '우리 둘 다 잘했어!', true); sfx.heal(); }
  setTimeout(() => {
    if (!game || app.querySelector('.play') === null) return;
    const face = (ch, s) => `<span class="pf big">${ch.face(result === 'draw' ? 'laugh' : (result === 'win') === (s === 'me') ? 'win' : 'cry')}</span>`;
    layers.innerHTML = `<div class="ovl"><div class="card res ${result}">
      <div class="duo"><div>${face(me, 'me')}<b>리안이</b></div><div>${face(op, 'opp')}<b>${op.name}</b></div></div>
      <h2>${result === 'win' ? '🏆 리안이 승리!' : result === 'lose' ? '아쉽다! 다시 해 보자!' : '🤝 비겼어요!'}</h2>
      <p class="say">${result === 'draw' ? DRAW_WHY[st] : result === 'win' ? `${op.name}: “${op.lines.lose}”` : `${op.name}: “${op.lines.win}”`}</p>
      ${result === 'lose' && save.lv > 0 ? `<p class="note">어려우면 한 단계 쉬운 난이도로 해 봐도 좋아요!</p>` : ''}
      <div class="btns"><button class="btn big" data-act="again">한 번 더!</button><button class="btn" data-act="next">새 친구와 대결</button><button class="btn ghost" data-act="home">처음으로</button></div>
    </div></div>`;
  }, 2600);
}

// 화면 크기에 맞춰 판 크기 정하기
function fit() {
  const pl = app.querySelector('.play');
  if (!pl) return;
  const W = innerWidth, H = innerHeight, land = W > H * 1.1;
  const bs = land ? Math.min(H - 16, W - 2 * Math.min(270, W * 0.24)) : Math.min(W - 10, H - 2 * Math.min(150, H * 0.19));
  pl.classList.toggle('land', land); pl.style.setProperty('--bs', `${Math.floor(Math.max(240, bs))}px`);
}
addEventListener('resize', fit);

window.__RC = { get game() { return game; }, get save() { return save; }, doMove, think, finish };
home();
