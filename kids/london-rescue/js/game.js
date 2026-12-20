// 런던 구출 대작전 — 화면과 전투 흐름
import { PROLOGUE, CHAPTERS, RESCUED, ENDING, GEAR, MAX_LV, tier, attack, zap, beamPower, upgradeCost, mobHp, bossHp, mobPoints, bossPoints } from './story.js?v=1';
import { quizDeck, makeQuestion } from './quiz.js?v=1';
import { person, personIn, face } from './art-people.js?v=1';
import { mob, mobName, boss as bossArt, bossFace } from './art-foes.js?v=1';
import { scene, bus } from './art-scenes.js?v=1';
import * as FX from './fx.js?v=1';
import { sfx, playSong, speak, unlock, setSound, soundOn } from './audio.js?v=1';

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const app = $('#app');
const make = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const NAMES = { rian: '리안', jay: '제이', rabbit: '토깽이', bolt: '번개맨', mom: '엄마', dad: '아빠', smog: '미스터 스모그' };
const josa = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? a : b);
const HEARTS = 5;

// ── 저장 ──────────────────────────────────────────────
const KEY = 'londonRescue.save.v1';
const LEVELS = { g1: ['1학년', '20까지 덧셈·뺄셈'], together: ['둘이 같이', '리안 2학년 · 제이 1학년'], g2: ['2학년', '두 자리 덧셈·뺄셈'] };
const blank = () => ({ level: 'together', points: 0, lv: { rian: 1, jay: 1, rabbit: 1, bolt: 1 }, cleared: {}, run: null, intro: false, ended: false, right: 0 });
const int = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.floor(Number(v)) || lo));
function load() {
  const b = blank();
  let s;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch { /* 깨진 저장은 새로 시작 */ }
  if (!s || typeof s !== 'object') return b;
  if (LEVELS[s.level]) b.level = s.level;
  b.points = int(s.points, 0, 99999); b.right = int(s.right, 0, 99999); b.intro = !!s.intro; b.ended = !!s.ended;
  for (const k in b.lv) b.lv[k] = int(s.lv?.[k], 1, MAX_LV);
  for (const ch of CHAPTERS) { if (!s.cleared?.[ch.id]) break; b.cleared[ch.id] = int(s.cleared[ch.id], 1, 3); }
  const r = s.run;
  if (r && Number.isInteger(r.ch) && r.ch >= 0 && r.ch <= Object.keys(b.cleared).length && CHAPTERS[r.ch]) b.run = { ch: r.ch, step: int(r.step, 0, CHAPTERS[r.ch].final ? 6 : 4), hearts: int(r.hearts, 1, HEARTS), wrong: int(r.wrong, 0, 999), turn: int(r.turn, 0, 9999) };
  return b;
}
let S = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* 저장 못 해도 계속 놀 수 있다 */ } };

// ── 흐름 도우미 ───────────────────────────────────────
// 화면을 옮기면 token 이 바뀌고, 예전 화면의 기다림은 영영 끝나지 않아 조용히 사라진다
let token = 0, rate = 1;
const wait = (ms) => { const t = token; return new Promise((ok) => setTimeout(() => { if (t === token) ok(); }, ms / rate)); };
const click = (el) => new Promise((ok) => el.addEventListener('click', () => { sfx.tap(); ok(el); }, { once: true }));
const toast = (msg) => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); };
function show(html, song) {
  token++; closeLayers(); Q = null;
  app.innerHTML = html; playSong(song);
  $$('[data-go]', app).forEach((b) => { b.onclick = () => { sfx.tap(); GO[b.dataset.go](); }; });
}
const layer = (html) => { const el = make(html); $('#layers').append(el); return el; };
const closeLayers = () => { $('#layers').innerHTML = ''; };
const soundBtn = () => `<button class="chip sound" data-go="sound" aria-label="소리 켜고 끄기">${soundOn() ? '🔊' : '🔇'}</button>`;
const tierOf = (who) => ({ tier: S.lv[who] ? tier(S.lv[who]) : 0 });
const starText = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
const nextChapter = () => Math.min(CHAPTERS.length - 1, Object.keys(S.cleared).length);

const GO = {
  home, map, shop,
  hub: () => { location.href = '../'; },
  start: () => (S.intro ? map() : prologue()),
  resume: () => playChapter(S.run.ch, true),
  sound: () => { setSound(!soundOn()); $$('.sound').forEach((b) => { b.textContent = soundOn() ? '🔊' : '🔇'; }); },
  reset: async () => {
    const el = layer(`<div class="modal"><div class="card"><h2>처음부터 새로 할까?</h2><p>모은 포인트와 깬 챕터가 모두 사라져요.</p><div class="btns"><button class="btn ghost" data-a="no">아니, 이어서 할래</button><button class="btn" data-a="yes">응, 새로 할래</button></div></div></div>`);
    const b = await Promise.race($$('button', el).map(click));
    el.remove();
    if (b.dataset.a === 'yes') { const level = S.level; S = { ...blank(), level }; save(); home(); }
  }
};

// ── 첫 화면 ───────────────────────────────────────────
// 가족이 모인 장면에서는 장난감 총을 내려놓는다(calm)
const cast = (list) => `<div class="cast ${/mom|smog/.test(list) ? 'calm' : ''}" style="--n:${list.length + (list.includes('smog') ? 1 : 0)}">${list.map((w) => `<div class="p-${w}">${w === 'smog' ? bossArt('smog') : person(w, tierOf(w))}</div>`).join('')}</div>`;
function home() {
  const run = S.run;
  show(`<section class="home"><div class="backdrop">${scene('bigben')}</div>${cast(['rabbit', 'rian', 'jay', 'bolt'])}
    <div class="top"><button class="chip" data-go="hub">🏠 놀이방</button>${soundBtn()}</div>
    <div class="title"><p>리안이와 제이의</p><h1>런던 구출 대작전</h1><p class="sub">안개단에게 잡혀간 엄마아빠를 구하자!</p></div>
    <div class="menu"><div class="levels" role="radiogroup" aria-label="문제 난이도">${Object.entries(LEVELS).map(([id, [n, d]]) => `<button role="radio" data-lv="${id}" aria-checked="${S.level === id}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>
    <div class="btns">${run ? `<button class="btn big" data-go="resume">▶ ${run.ch + 1}장 이어서 하기</button><button class="btn ghost" data-go="map">🗺️ 런던 지도</button>` : `<button class="btn big" data-go="start">▶ ${S.intro ? '모험 계속하기' : '모험 시작!'}</button>`}${S.intro ? '<button class="link" data-go="reset">처음부터 새로 하기</button>' : ''}</div></div></section>`, 'town');
  $$('[data-lv]').forEach((b) => { b.onclick = () => { sfx.tap(); S.level = b.dataset.lv; save(); $$('[data-lv]').forEach((x) => x.setAttribute('aria-checked', x === b)); }; });
}
async function prologue() {
  show('<section class="blank"></section>', 'town');
  await talk(PROLOGUE);
  S.intro = true; save();
  map();
}

// 세로 화면에서는 비행기가 잘리지 않게 가운데만 크게 보여 준다
function fitPlane(back) {
  const svg = $('svg', back);
  if (innerWidth > innerHeight) return;
  back.classList.add('tall'); svg.setAttribute('viewBox', '225 20 510 220'); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
}

// ── 이야기 말풍선 ─────────────────────────────────────
function talk(lines, boss = null) {
  return new Promise((done) => {
    const el = layer(`<div class="talk"><div class="backdrop"></div><div class="people"></div><button class="chip skip">건너뛰기 ⏭</button>
      <button class="bubble"><span class="face"></span><span class="say"><b></b><span class="line" aria-live="polite"></span></span><span class="more">▶</span></button></div>`);
    let i = -1, place = '';
    const end = () => { el.remove(); done(); };
    const next = () => {
      if (++i >= lines.length) return end();
      const [who, line, sc, people] = lines[i];
      if (sc && sc !== place) { place = sc; el.classList.toggle('good', !!boss?.good); $('.backdrop', el).innerHTML = scene(sc); el.classList.add('full'); if (sc === 'plane') fitPlane($('.backdrop', el)); }
      if (people !== undefined) $('.people', el).innerHTML = people ? cast(people.split(' ')) : '';
      const b = $('.bubble', el), isBoss = who === 'boss' || who === 'smog';
      b.dataset.who = who; b.classList.toggle('good', !!boss?.good);
      $('.face', el).innerHTML = who === 'talk' ? '📖' : isBoss ? bossFace(boss?.id || 'smog') : face(who, tierOf(who));
      $('b', b).textContent = who === 'talk' ? '' : isBoss ? (boss?.name || NAMES.smog) : NAMES[who];
      $('.line', b).textContent = line;
      $$('.people .cast > div', el).forEach((p) => p.classList.toggle('speaking', p.className.startsWith(`p-${who}`)));
      b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    };
    $('.bubble', el).onclick = () => { sfx.tap(); next(); };
    $('.skip', el).onclick = () => { sfx.tap(); end(); };
    next();
  });
}

// ── 런던 지도 (챕터 고르기) ───────────────────────────
function map() {
  const open = nextChapter(), done = Object.keys(S.cleared).length;
  show(`<section class="map"><header class="bar"><button class="chip" data-go="home">← 처음</button><h2>런던 지도</h2><span class="pts">💎 <b>${S.points}</b></span><button class="chip gold" data-go="shop">🛠️ 강화</button>${soundBtn()}</header>
    <div class="grid">${CHAPTERS.map((c, i) => { const ok = i <= open; return `<button class="ch ${ok ? '' : 'locked'} ${i === open && done < 10 ? 'now' : ''}" data-ch="${i}" aria-label="${i + 1}장 ${c.place}${ok ? '' : ' 잠겨 있음'}"><span class="thumb">${scene(c.id)}</span><span class="foe">${ok ? bossArt(c.boss.id) : '🔒'}</span><span class="cap"><small>${i + 1}장</small><b>${c.icon} ${c.place}</b><i>${S.cleared[c.id] ? starText(S.cleared[c.id]) : ok ? '도전!' : '잠김'}</i></span></button>`; }).join('')}</div></section>`, 'town');
  $$('.ch').forEach((b) => { b.onclick = () => { const i = +b.dataset.ch; if (i > open) { sfx.wrong(); return toast(`${open + 1}장을 먼저 깨야 열려요!`); } sfx.tap(); playChapter(i, S.run?.ch === i); }; });
  $('.ch.now')?.scrollIntoView({ block: 'center' });
}

// ── 강화 ──────────────────────────────────────────────
function shop() {
  const el = layer('<div class="modal shop"><div class="card"></div></div>'), card = $('.card', el);
  const draw = (hot) => {
    card.innerHTML = `<header><h2>🛠️ 장비 강화</h2><span class="pts">💎 <b>${S.points}</b></span><button class="chip close" aria-label="닫기">✕ 닫기</button></header>
    <div class="gears">${Object.entries(GEAR).map(([k, gear]) => { const lv = S.lv[k], max = lv >= MAX_LV, cost = upgradeCost(lv); return `<div class="gear ${hot === k ? 'hot' : ''}"><div class="pic">${person(k, tierOf(k))}</div><div class="info"><small>${gear.who} · ${gear.name}</small><b>${gear.tiers[tier(lv)]}</b><span class="lvbar" aria-label="레벨 ${lv}">${Array.from({ length: MAX_LV }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span><p>Lv.${lv} · ${gear.effect(lv)}</p></div><button class="btn up" data-k="${k}" ${max || S.points < cost ? 'disabled' : ''}>${max ? '최고!' : `강화 💎${cost}`}</button></div>`; }).join('')}</div>
    <p class="tip">몬스터를 물리치면 💎 포인트를 얻어요. 레벨 4·7·10이 되면 모습이 바뀌어요!</p>`;
    $('.close', card).onclick = () => { sfx.tap(); el.remove(); $$('.bar .pts b').forEach((b) => { b.textContent = S.points; }); dressTeam(); };
    $$('.up', card).forEach((b) => { b.onclick = () => {
      const k = b.dataset.k, cost = upgradeCost(S.lv[k]);
      if (S.points < cost || S.lv[k] >= MAX_LV) return;
      const before = tier(S.lv[k]);
      S.points -= cost; S.lv[k]++; save(); sfx.up(); draw(k);
      if (tier(S.lv[k]) > before) toast(`✨ ${GEAR[k].tiers[tier(S.lv[k])]} 등장!`);
    }; });
  };
  draw();
}

// ── 전투 무대 ─────────────────────────────────────────
let R = null, U = 1, Q = null;
const PLACE = { rabbit: [-212, 78], rian: [-158, 104], jay: [-100, 98], bolt: [-42, 84] };
const actor = (id, x, h, art, cls = '') => `<div class="actor ${cls}" id="a-${id}" style="--x:${x};--h:${h}"><div class="in">${art}</div></div>`;
const A = (id) => $(`#a-${id}`);
function point(id, fx = 0.5, fy = 0.5) {
  const a = $('.art', A(id)).getBoundingClientRect(), s = $('#stage').getBoundingClientRect();
  return [a.left - s.left + a.width * fx, a.top - s.top + a.height * fy];
}
const gunTip = () => point('rian', 0.95, 0.66), ballAt = () => point('jay', 0.8, 0.9), foeAt = () => point('foe', 0.5, 0.52);
async function act(id, cls, ms) { const el = A(id); if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); await wait(ms); el.classList.remove(cls); }
function dressTeam() { for (const k in PLACE) { const el = A(k); if (el) $('.in', el).innerHTML = person(k, tierOf(k)); } }
function fitStage() {
  const s = $('#stage');
  if (!s) return;
  U = Math.min(s.clientWidth / 480, s.clientHeight / 235);
  s.style.setProperty('--u', U);
  FX.fit(); panTo(false);
}
addEventListener('resize', fitStage);
function panTo(anim = true) {
  const p = $('.pan'), s = $('#stage');
  if (!p || !R) return;
  p.style.transition = anim ? `transform ${1100 / rate}ms ease-in-out` : 'none';
  p.style.transform = `translateX(${-Math.max(0, p.offsetWidth - s.clientWidth) * Math.min(1, R.step / 4)}px)`;
}
const hud = () => {
  $('.hearts').innerHTML = Array.from({ length: HEARTS }, (_, i) => `<i class="${i < R.hearts ? '' : 'off'}">${i < R.hearts ? '❤️' : '🤍'}</i>`).join('');
  $('.hearts').setAttribute('aria-label', `하트 ${R.hearts}개`);
  $('.bar .pts b').textContent = S.points;
  $('.steps').innerHTML = Array.from({ length: 5 }, (_, i) => `<i class="${i < R.step ? 'done' : i === R.step ? 'now' : ''}">${i === 4 ? '👑' : ''}</i>`).join('');
};
const gain = (n) => { S.points += n; save(); $('.bar .pts b').textContent = S.points; sfx.coin(); };
const saveRun = () => { S.run = { ch: R.ch, step: R.step, hearts: R.hearts, wrong: R.wrong, turn: R.turn }; save(); };
async function banner(text, cls = '', ms = 1200) { const b = make(`<div class="banner ${cls}">${text}</div>`); $('#stage').append(b); await wait(ms); b.remove(); }
const pop = (text, p, cls = '') => { const b = make(`<div class="num ${cls}" style="left:${p[0]}px;top:${p[1]}px">${text}</div>`); $('#stage').append(b); setTimeout(() => b.remove(), 1000); };
const panelSay = (html) => { $('#panel').innerHTML = `<div class="wait"><p>${html}</p></div>`; };

async function playChapter(ch, resume = false) {
  const C = CHAPTERS[ch];
  R = resume && S.run ? { ...S.run, streak: 0 } : { ch, step: 0, hearts: HEARTS, wrong: 0, turn: 0, streak: 0 };
  saveRun();
  if (R.step >= 6) return escape();
  show(`<section class="battle"><header class="bar"><button class="chip" data-go="map" aria-label="지도로">🗺️</button><h2><small>${ch + 1}장</small> ${C.place}</h2><span class="steps"></span><span class="hearts" role="img"></span><span class="pts">💎 <b>${S.points}</b></span><button class="chip gold" data-go="shop" aria-label="강화">🛠️</button>${soundBtn()}</header>
    <div id="stage"><div class="pan">${scene(C.id)}</div>${Object.entries(PLACE).map(([k, [x, h]]) => actor(k, x, h, person(k, tierOf(k)), 'team')).join('')}<div class="dim"></div><canvas id="fx"></canvas><div class="foebar"><b></b><span><i></i></span></div></div>
    <div id="panel"></div></section>`, 'battle');
  FX.attach($('#fx')); fitStage(); hud();
  const deck = quizDeck(ch);
  if (R.step === 0) { panelSay('👣 길을 찾는 중…'); await talk(C.intro, C.boss); }
  for (; R.step < 4; R.step++, saveRun()) {
    hud(); await walk();
    const id = C.mobs[R.step], foe = { name: mobName(id), hp: mobHp(ch), max: mobHp(ch) };
    enter(foe, mob(id), 96);
    await wait(650);
    await fight(foe, deck);
    sfx.free(); FX.burst(foeAt(), U, ['#FFF3A0', '#FF9DBB', '#9FE4FA', '#fff'], 30, 900);
    A('foe').classList.add('good'); pop(`+${mobPoints(ch)}💎`, foeAt(), 'gem'); gain(mobPoints(ch));
    panelSay(`✨ 안개가 걷혔어요! <b>${josa(foe.name, '이', '가')}</b> 손을 흔들며 돌아가요.`);
    await wait(1100); A('foe').classList.add('leave'); await wait(600); leaveFoe();
  }
  if (R.step === 4) {
    hud(); await walk();
    const foe = { ...C.boss, boss: true, hp: bossHp(ch), max: bossHp(ch) };
    if (C.final) tieParents();
    playSong('boss'); sfx.boss();
    enter(foe, bossArt(foe.id), 158, C.final ? 78 : 138);
    banner(`⚠️ 보스 등장!<br>${foe.name}`, 'warn', 1500);
    await wait(1600);
    await talk(C.talk, C.boss);
    await fight(foe, deck);
    A('foe').classList.add('good'); sfx.free(); pop(`+${bossPoints(ch)}💎`, foeAt(), 'gem'); gain(bossPoints(ch));
    panelSay(`🎉 <b>${foe.name}</b>의 안개가 모두 걷혔어요!`);
    await wait(1300);
    await talk(C.outro, { ...C.boss, good: true });
    A('foe').classList.add('leave'); await wait(600); leaveFoe();
    if (!C.final) return finishChapter(C);
    R.step = 5; saveRun();
  }
  if (R.step === 5) { if (!A('mom')) tieParents(); hud(); await unlockParents(); }
}
function enter(foe, art, h, x = 138) {
  leaveFoe();
  $('#stage').insertBefore(make(actor('foe', x, h, art, 'foe enter')), $('.dim'));
  $('.foebar').classList.add('on'); $('.foebar b').textContent = foe.name;
  foeHp(foe);
}
const foeHp = (foe) => { $('.foebar i').style.width = `${Math.max(0, foe.hp / foe.max) * 100}%`; };
const leaveFoe = () => { A('foe')?.remove(); $('.foebar').classList.remove('on'); };
async function walk() { panelSay('👣 조심조심 앞으로…'); $('#stage').classList.add('walking'); panTo(); await wait(1150); $('#stage').classList.remove('walking'); }

const kidLevel = (who) => (S.level === 'together' ? (who === 'rian' ? 'g2' : 'g1') : S.level);
async function fight(foe, deck) {
  while (foe.hp > 0) {
    if (foe.boss && foe.hp <= beamPower(S.lv)) return beamTurn(foe);
    const who = R.turn % 2 ? 'jay' : 'rian', q = deck.next(kidLevel(who));
    const ok = await question(q, who);
    R.turn++;
    if (ok) {
      R.streak++; S.right++; S.points += 2;
      await kidAttack(who, foe);
      if (R.streak % 3 === 0 && foe.hp > 0) await buddyHelp(foe);
      saveRun(); hud();
      await wait(500);
    } else {
      R.streak = 0; R.wrong++; deck.missed(q);
      await foeAttack(who);
      saveRun(); hud();
      await nextButton();
    }
  }
}
function damage(foe, n) {
  // 보스는 마지막 한 방을 꼭 에너지 빔으로
  foe.hp = foe.boss ? Math.max(1, foe.hp - n) : foe.hp - n;
  foeHp(foe); sfx.hit(); pop(`-${n}`, foeAt()); FX.burst(foeAt(), U, undefined, 14, 500); act('foe', 'hit', 350);
}
async function kidAttack(who, foe) {
  const t = tier(S.lv[who]);
  act(who, who === 'rian' ? 'recoil' : 'kick', 450);
  if (who === 'rian') { sfx.shot(); FX.shoot(gunTip(), foeAt(), U, t, 620); await wait(430); }
  else { await wait(140); sfx.kick(); A('jay').classList.add('noball'); FX.kick(ballAt(), foeAt(), U, t, 520); await wait(520); }
  damage(foe, attack(S.lv[who]));
  await wait(500); A('jay').classList.remove('noball');
}
async function buddyHelp(foe) {
  banner('3번 연속 정답! 친구들 출동!', 'combo', 1300);
  act('bolt', 'cheer', 800); act('rabbit', 'cheer', 800);
  await wait(350); sfx.zap(); FX.thunder(foeAt(), U); damage(foe, zap(S.lv.bolt));
  await wait(350); sfx.heal(); FX.hearts(['rian', 'jay'].map((k) => point(k)), U); R.hearts = Math.min(HEARTS, R.hearts + 1); hud();
  await wait(700);
}
async function foeAttack(who) {
  act('foe', 'lunge', 600); await wait(220);
  FX.fogShot(foeAt(), point(who), U, 480); await wait(430);
  sfx.ouch(); act(who, 'hurt', 500); pop('💔', point(who, 0.5, 0.2));
  R.hearts--; hud(); await wait(450);
  if (R.hearts <= 0) {
    banner('괜찮아! 우리가 지켜 줄게!', 'combo', 1700);
    act('rabbit', 'cheer', 900); act('bolt', 'cheer', 900); sfx.heal();
    FX.hearts(Object.keys(PLACE).map((k) => point(k)), U); R.hearts = HEARTS; hud(); await wait(1400);
  }
}
async function beamTurn(foe) {
  $('#panel').innerHTML = `<div class="beam-ask"><div class="duo">${face('rabbit', tierOf('rabbit'))}${face('bolt', tierOf('bolt'))}</div><p><b>${josa(foe.name, '이', '가')}</b> 비틀거려요! 지금이야!</p><button class="btn beam">🌈 에너지 빔 발사!</button></div>`;
  await click($('.beam'));
  panelSay('🐰⚡ 토깽이와 번개맨이 힘을 합쳐요!');
  const st = $('#stage');
  st.classList.add('beaming');
  await wait(550);
  banner('토깽이 + 번개맨<br>합체 파워!', 'combo', 1400);
  const r = point('rabbit', 0.9, 0.62), b = point('bolt', 0.1, 0.62), from = [Math.max(r[0], b[0]) + 52 * U, (r[1] + b[1]) / 2], to = foeAt();
  sfx.charge(); FX.charge(from, U, 1500); await wait(1450);
  sfx.beam(); st.classList.add('shake'); FX.beam(from, to, U, 1900); A('foe').classList.add('hit');
  banner('에너지 빔!!!', 'beamtext', 1700);
  await wait(1750);
  foe.hp = 0; foeHp(foe); sfx.boom(); st.classList.add('flash');
  FX.burst(to, U * 1.7, undefined, 60, 1300); FX.burst(to, U, ['#fff', '#FFF3A0'], 30, 900);
  A('foe').classList.remove('hit'); A('foe').classList.add('good');
  await wait(700);
  st.classList.remove('beaming', 'shake', 'flash');
}

// ── 문제 ──────────────────────────────────────────────
function question(q, who, note = '') {
  return new Promise((done) => {
    const el = $('#panel');
    const opts = (o, row = 0) => o.map((t, i) => `<button class="opt" data-row="${row}" data-i="${i}">${t}</button>`).join('');
    const body = q.number
      ? `<output class="box" aria-label="쓴 답">?</output><div class="keys">${[1, 2, 3, 4, 5, '⌫', 6, 7, 8, 9, 0, '확인'].map((k) => `<button class="key ${k === '확인' ? 'ok' : ''}" data-k="${k}" ${k === '⌫' ? 'aria-label="지우기"' : ''}>${k}</button>`).join('')}</div>`
      : q.rows ? q.rows.map((r, i) => `<div class="row"><small>${r.name}</small><div class="opts three">${opts(r.options, i)}</div></div>`).join('')
        : `<div class="opts ${q.wide || q.options.length === 3 ? 'one' : ''} ${q.kind}">${opts(q.options)}</div>`;
    el.innerHTML = `<div class="q ${q.kind}"><div class="ask"><span class="who">${who ? `${face(who, tierOf(who))}<b>${NAMES[who]} 차례</b>` : ''}</span><span class="tag">${note || q.tag}</span><p>${q.title}</p>${q.kind === 'phrase' ? '' : `<span class="qpic">${q.pic}</span>`}</div><div class="ans">${body}</div><div class="fb" role="status"></div></div>`;
    let over = false;
    const finish = (ok) => {
      if (over) return;
      over = true; Q = null;
      $$('.opt, .key', el).forEach((b) => { b.disabled = true; });
      if (q.number) { $('.box', el).classList.add(ok ? 'right' : 'bad'); } else {
        const ans = q.rows ? q.answers : [q.answer];
        $$('.opt', el).forEach((b) => { if (+b.dataset.i === ans[b.dataset.row]) b.classList.add('right'); else if (b.classList.contains('sel')) b.classList.add('bad'); });
      }
      const fb = $('.fb', el);
      fb.className = `fb on ${ok ? 'good' : 'no'}`;
      fb.innerHTML = `<b>${ok ? '딩동댕! 🎉' : '아깝다! 다시 배워 보자'}</b><span>${q.explain}</span>${q.say.length ? '<button class="chip hear" aria-label="다시 듣기">🔈</button>' : ''}`;
      if (q.say.length) { $('.hear', fb).onclick = () => speak(q.say); speak(q.say); }
      ok ? sfx.right() : sfx.wrong();
      fb.scrollIntoView({ block: 'nearest' });
      done(ok);
    };
    if (q.number) {
      let v = '';
      const press = (k) => {
        if (over) return;
        if (k === '확인') { if (v) finish(+v === q.answer); else toast('숫자를 먼저 눌러 줘!'); return; }
        sfx.tap();
        v = k === '⌫' ? v.slice(0, -1) : (v === '0' ? '' : v) + k;
        v = v.slice(0, 3);
        $('.box', el).textContent = v || '?';
      };
      $$('.key', el).forEach((b) => { b.onclick = () => press(b.dataset.k); });
      keyPress = press;
    } else {
      keyPress = null;
      const pick = [];
      $$('.opt', el).forEach((b) => { b.onclick = () => {
        const row = +b.dataset.row;
        $$(`.opt[data-row="${row}"]`, el).forEach((x) => x.classList.toggle('sel', x === b));
        pick[row] = +b.dataset.i;
        if (!q.rows) return finish(pick[0] === q.answer);
        sfx.tap();
        if (pick[0] !== undefined && pick[1] !== undefined) finish(pick[0] === q.answers[0] && pick[1] === q.answers[1]);
      }; });
    }
    Q = q;
  });
}
let keyPress = null;
addEventListener('keydown', (ev) => { if (!Q || !keyPress) return; const k = { Backspace: '⌫', Enter: '확인' }[ev.key] || (/^\d$/.test(ev.key) ? ev.key : ''); if (k) { ev.preventDefault(); keyPress(k); } });
const nextButton = (label = '다음 문제 ▶') => { const b = make(`<button class="btn next">${label}</button>`); $('#panel .fb').append(b); b.scrollIntoView({ block: 'nearest' }); return click(b); };

// ── 챕터 끝 ───────────────────────────────────────────
async function finishChapter(C) {
  const stars = R.wrong <= 1 ? 3 : R.wrong <= 4 ? 2 : 1, first = !S.cleared[C.id];
  S.cleared[C.id] = Math.max(stars, S.cleared[C.id] || 0); S.run = null; save();
  sfx.fanfare(); playSong('town');
  const el = layer(`<div class="modal"><div class="card result"><p class="stars" aria-label="별 ${stars}개">${starText(stars)}</p><h2>${C.place} 클리어!</h2><div class="clue"><span>${C.clue[0]}</span><p><small>${first ? '단서를 찾았다!' : '다시 본 단서'}</small><b>${C.clue[1]}</b></p></div><p>지금 가진 포인트 💎 <b>${S.points}</b></p><div class="btns"><button class="btn ghost" data-a="shop">🛠️ 강화하기</button><button class="btn big" data-a="next">${R.ch + 2}장으로 ▶</button><button class="link" data-a="map">🗺️ 지도 보기</button></div></div></div>`);
  $$('[data-a]', el).forEach((b) => { b.onclick = () => { sfx.tap(); if (b.dataset.a === 'shop') return shop(); b.dataset.a === 'map' ? map() : playChapter(Math.min(R.ch + 1, 9)); }; });
}

// ── 마지막: 밧줄 풀기 → 탈출 → 엔딩 ───────────────────
function tieParents() {
  for (const [k, x] of [['mom', 158], ['dad', 208]]) $('#stage').insertBefore(make(actor(k, x, 92, person(k, { tied: true }), 'parent')), $('.dim'));
}
async function unlockParents() {
  playSong('battle');
  for (const [k, x] of [['mom', 88], ['dad', 150]]) { const a = A(k); a.style.setProperty('--x', x); a.style.setProperty('--h', 112); }
  const used = new Set(), locks = [['phrase', '🔐 첫 번째 자물쇠 · 영어'], ['math', '🔐 두 번째 자물쇠 · 수학'], ['hangul', '🔐 세 번째 자물쇠 · 한글']];
  for (let i = 0; i < locks.length; i++) {
    const who = i % 2 ? 'jay' : 'rian';
    while (!await question(makeQuestion(locks[i][0], 9, kidLevel(who), Math.random, used), who, locks[i][1])) { R.wrong++; saveRun(); await nextButton('다시 도전! ▶'); }
    S.right++; save(); sfx.rope();
    $$(`.rope.r${i}`).forEach((r) => r.classList.add('cut'));
    for (const k of ['mom', 'dad']) FX.burst(point(k, 0.5, 0.7), U, ['#E8C98E', '#FFD34D', '#fff'], 14);
    banner(`찰칵! 자물쇠 ${i + 1}개 열림`, 'combo', 1300); await wait(1700);
  }
  for (const k of ['mom', 'dad']) $('.in', A(k)).innerHTML = person(k);
  A('mom').style.setProperty('--x', -20); A('dad').style.setProperty('--x', 40);
  panelSay('💞 엄마아빠를 구했어요!'); sfx.fanfare(); FX.hearts(['mom', 'dad', 'rian', 'jay'].map((k) => point(k)), U * 1.4);
  ['mom', 'dad', 'rian', 'jay', 'rabbit', 'bolt'].forEach((k) => act(k, 'cheer', 1800));
  await wait(2200);
  await talk(RESCUED);
  R.step = 6; saveRun();
  escape();
}
const busArt = () => `<svg class="art" viewBox="-80 -108 160 116" aria-hidden="true">${bus(0, 0, 1)}${['bolt', 'jay', 'rian', 'rabbit'].map((w, i) => winFace(w, -44 + i * 29, -60)).join('')}${['mom', 'dad'].map((w, i) => winFace(w, -44 + i * 29, -30)).join('')}</svg>`;
const winFace = (w, x, y) => `<clipPath id="bw-${w}"><rect x="${x - 12}" y="${y - 10}" width="25" height="20"/></clipPath><g clip-path="url(#bw-${w})"><g transform="translate(${x} ${y + 9}) scale(.36)">${personIn(w)}</g></g>`;
async function escape() {
  const GOAL = 6;
  show(`<section class="battle escape"><header class="bar"><button class="chip" data-go="map" aria-label="지도로">🗺️</button><h2>런던 탈출!</h2><span class="road"><i></i><b>🚌</b><em>✈️</em></span>${soundBtn()}</header>
    <div id="stage"><div class="roadpan">${scene('road')}${scene('road')}</div><div class="chaser"><div>${bossArt('smog')}</div></div><div class="bus">${busArt()}</div><canvas id="fx"></canvas></div><div id="panel"></div></section>`, 'run');
  FX.attach($('#fx')); fitStage();
  let km = 0, fog = 1;
  const draw = () => { $('.road i').style.width = $('.road b').style.left = `${km / GOAL * 100}%`; $('.chaser').style.setProperty('--near', fog); };
  draw();
  const used = new Set(), kinds = ['word', 'math', 'phrase', 'math', 'pair', 'hangul'];
  while (km < GOAL) {
    const who = km % 2 ? 'jay' : 'rian';
    const ok = await question(makeQuestion(kinds[km], 9, kidLevel(who), Math.random, used), who);
    if (ok) {
      km++; fog = Math.max(0, fog - 1); S.right++; save(); draw(); sfx.up();
      $('.bus').classList.add('boost'); $('.roadpan').classList.add('fast'); banner('부아앙~! 더 빨리!', 'combo', 1200);
      await wait(1900); $('.bus').classList.remove('boost'); $('.roadpan').classList.remove('fast');
    } else { fog = Math.min(3, fog + 1); R.wrong++; draw(); sfx.ouch(); banner('안개가 가까이 왔어!', 'warn', 1200); await nextButton(); }
  }
  const stars = R.wrong <= 3 ? 3 : R.wrong <= 8 ? 2 : 1;
  S.cleared.fogtower = Math.max(stars, S.cleared.fogtower || 0); S.run = null; S.ended = true; save();
  sfx.fanfare(); await wait(700);
  ending();
}
async function ending() {
  show('<section class="blank"></section>', 'town');
  await talk(ENDING, { ...CHAPTERS[9].boss, good: true });
  sfx.fanfare();
  const total = Object.values(S.cleared).reduce((a, b) => a + b, 0);
  show(`<section class="ending"><div class="backdrop">${scene('plane')}</div><div class="card"><h1>구출 성공! 🎉</h1><p>리안아, 제이야! 너희의 용기와 지혜로<br>엄마아빠와 함께 집으로 돌아가요.</p><div class="stat"><span><b>${total}</b>/30<small>모은 별</small></span><span><b>${S.right}</b><small>맞힌 문제</small></span><span><b>10</b><small>구한 런던 명소</small></span></div><div class="btns"><button class="btn big" data-go="map">🗺️ 별 더 모으기</button><button class="btn ghost" data-go="home">처음 화면</button></div></div></section>`, 'town');
  fitPlane($('.backdrop'));
}

addEventListener('pointerdown', unlock, { passive: true });
addEventListener('keydown', unlock);
home();
// 시험용 (자동으로 끝까지 깨 볼 때 쓴다)
window.__LR = { get q() { return Q; }, get S() { return S; }, get R() { return R; }, speed(r) { rate = r; FX.setRate(r); }, escape() { R = { ch: 9, step: 6, hearts: 5, wrong: 0, turn: 0, streak: 0 }; escape(); }, ending };
