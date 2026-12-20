// ─────────────────────────────────────────────────────────────
//  수학 방탈출 대모험 — 게임 엔진
//  화면(홈/게임/엔딩), 모달(문제·비밀번호·단서 수첩·관문 클리어),
//  저장(localStorage) 을 모두 여기서 관리한다.
// ─────────────────────────────────────────────────────────────
import { AudioFx } from './audio.js?v=3';
import { paintScene } from './art.js?v=3';
import { familyScene, faceIcon } from './art-family.js?v=3';
import { HEROES, LEVELS, TRIPS, UPCOMING_TRIPS, DEFAULT_TRIP_ID } from './stages/index.js?v=3';
import { SLOT_NAMES, ask } from './stages/helpers.js?v=3';

const SAVE_KEY = 'mathEscape.save.v1';
const PREF_KEY = 'mathEscape.prefs.v1';

// ── 상태 ────────────────────────────────────────────────────
const state = {
  hero: 'rian',
  level: 'g1',
  tripId: DEFAULT_TRIP_ID,
  stageIndex: 0,
  stageStates: {},        // { [stageId]: { solved:{hsId:true}, slots:{i:answer}, completed:boolean } }
  items: [],              // [{id, icon, label, desc}]
  stats: { correct: 0, wrong: 0, hints: 0, startedAt: 0, finishedAt: 0 },
  finished: false,
  screen: 'home'
};

let activeModal = null;
let currentQuestion = null;   // 디버그/테스트용
let activeLock = null;        // 디버그/테스트용 { code }
let resizeObs = null;

// ── 작은 도우미 ──────────────────────────────────────────────
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function pickRand(list) {
  const arr = Array.isArray(list) ? list : [list];
  return arr[Math.floor(Math.random() * arr.length) % arr.length];
}
function snd(name) {
  try { if (AudioFx && typeof AudioFx[name] === 'function') AudioFx[name](); } catch { /* ignore */ }
}
function fmtTime(ms) {
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
const slotName = (i) => SLOT_NAMES[i] || `${i + 1}째`;

// ── 저장 ────────────────────────────────────────────────────
function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      hero: state.hero, level: state.level, tripId: state.tripId,
      stageIndex: state.stageIndex, stageId: currentStage().id, stageStates: state.stageStates,
      items: state.items, stats: state.stats, finished: state.finished
    }));
  } catch { /* ignore */ }
}
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || typeof s !== 'object') return null;
    // 관문이 늘어나도 하던 곳에서 이어지게 번호 대신 이름으로 찾는다 (예전 기록에는 이름이 없고 관문이 5개였다)
    const id = s.stageId || ['rome', 'fiumicino', 'airplane', 'incheon', 'osan'][s.stageIndex || 0];
    s.stageIndex = Math.max(0, currentStagesOf(s).findIndex((x) => x.id === id));
    return s;
  } catch { return null; }
}
function applySave(s) {
  state.hero = HEROES[s.hero] ? s.hero : 'rian';
  state.level = LEVELS[s.level] ? s.level : 'g1';
  state.tripId = s.tripId || DEFAULT_TRIP_ID;
  state.stageIndex = Math.max(0, Math.min((s.stageIndex || 0), currentStages().length - 1));
  state.stageStates = s.stageStates || {};
  state.items = Array.isArray(s.items) ? s.items : [];
  state.stats = Object.assign({ correct: 0, wrong: 0, hints: 0, startedAt: Date.now(), finishedAt: 0 }, s.stats || {});
  state.finished = !!s.finished;
}
function peekSave() {
  const s = loadSave();
  if (!s || s.finished) return null;
  const trip = TRIPS.find((t) => t.id === (s.tripId || DEFAULT_TRIP_ID));
  if (!trip || !trip.available) return null;
  if ((s.stageIndex || 0) >= trip.stages.length) return null;
  if (!s.stats || !s.stats.startedAt) return null;
  return s;
}
function savePrefs() {
  try { localStorage.setItem(PREF_KEY, JSON.stringify({ hero: state.hero, level: state.level })); } catch { /* ignore */ }
}
function loadPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(PREF_KEY) || 'null');
    if (p && HEROES[p.hero]) state.hero = p.hero;
    if (p && LEVELS[p.level]) state.level = p.level;
  } catch { /* ignore */ }
}

// ── 여행/관문 접근 ───────────────────────────────────────────
function currentTrip() {
  return TRIPS.find((t) => t.id === state.tripId && t.available) || TRIPS.find((t) => t.available);
}
function currentStages() { return currentTrip().stages; }
function currentStage() { return currentStages()[state.stageIndex]; }
function stageState(id) {
  if (!state.stageStates[id]) state.stageStates[id] = { solved: {}, slots: {}, completed: false };
  const st = state.stageStates[id];
  if (!st.solved) st.solved = {};
  if (!st.slots) st.slots = {};
  return st;
}
function lockOf(stage) { return stage.hotspots.find((h) => h.kind === 'lock'); }
// 걸어가는 관문: 다음에 풀 발판 (다 풀었으면 도착 지점)
const isWalk = (stage) => stage.kind === 'walk';
const walkDone = (stage) => stage.hotspots.filter((h) => h.kind === 'step' && stageState(stage.id).solved[h.id]).length;
const nextStep = (stage) => stage.hotspots[walkDone(stage)];
function missingSlots(stage, lock) {
  const st = stageState(stage.id);
  const out = [];
  for (let i = 0; i < lock.digits; i++) if (st.slots[i] == null) out.push(i);
  return out;
}
function missingRequires(stage, lock) {
  const st = stageState(stage.id);
  return (lock.requires || []).filter((id) => !st.solved[id]);
}

// ── 화면 전환 ────────────────────────────────────────────────
function showScreen(name) {
  $$('.screen').forEach((s) => s.classList.toggle('on', s.id === `screen-${name}`));
  state.screen = name;
  try { window.scrollTo(0, 0); } catch { /* ignore */ }
}

function applyTheme() {
  document.body.dataset.hero = state.hero;
  const meta = document.getElementById('themeColor');
  if (meta) meta.setAttribute('content', state.hero === 'jay' ? '#E6F0FF' : '#FFE9F2');
}

// ── 모달 ────────────────────────────────────────────────────
function openModal(innerHtml, opts = {}) {
  closeModal(true);
  currentQuestion = null;
  activeLock = null;
  const wrap = document.createElement('div');
  wrap.className = 'modal-backdrop';
  wrap.innerHTML = `<div class="modal ${opts.className || ''}" role="dialog" aria-modal="true">${innerHtml}</div>`;
  $('#modal-root').appendChild(wrap);
  const info = { wrap, opts: Object.assign({ dismissible: false, onKey: null, onClose: null }, opts) };
  activeModal = info;
  if (info.opts.dismissible) {
    wrap.addEventListener('click', (e) => { if (e.target === wrap) { closeModal(); } });
  }
  wrap.querySelectorAll('[data-close]').forEach((b) => {
    b.addEventListener('click', () => {
      const cur = activeModal;
      const fn = cur && cur.opts && cur.opts.onClose;
      closeModal();
      if (typeof fn === 'function') fn();
    });
  });
  requestAnimationFrame(() => {
    const f = wrap.querySelector('[data-autofocus]') || wrap.querySelector('button');
    if (f && f.focus) { try { f.focus({ preventScroll: true }); } catch { /* ignore */ } }
  });
  return info;
}
function closeModal(immediate = false) {
  if (!activeModal) return;
  const { wrap } = activeModal;
  activeModal = null;
  if (immediate) { wrap.remove(); return; }
  wrap.classList.add('leaving');
  setTimeout(() => wrap.remove(), 200);
}
document.addEventListener('keydown', (e) => {
  if (activeModal && typeof activeModal.opts.onKey === 'function') activeModal.opts.onKey(e);
});

// ── 효과 (반짝이·폭죽·토스트) ────────────────────────────────
function toast(text) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = text;
  t.classList.add('on');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('on'), 2200);
}
function burstAt(el, count = 10) {
  if (!el) return;
  const root = $('#fx-root');
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const emojis = ['✨', '⭐', '💫', '🌟', '✨'];
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.className = 'burst';
    s.textContent = emojis[i % emojis.length];
    const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const dist = 46 + Math.random() * 54;
    s.style.left = cx + 'px';
    s.style.top = cy + 'px';
    s.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
    s.style.setProperty('--dy', Math.sin(ang) * dist - 16 + 'px');
    root.appendChild(s);
    setTimeout(() => s.remove(), 1000);
  }
}
function confetti(n = 70) {
  const root = $('#fx-root');
  if (!root) return;
  const colors = ['#FF6B9D', '#FFC94A', '#4D8DFF', '#6BE38A', '#C98BFF', '#FF8A5B'];
  for (let i = 0; i < n; i++) {
    const d = document.createElement('i');
    d.className = 'confetti';
    d.style.left = Math.random() * 100 + 'vw';
    d.style.background = colors[i % colors.length];
    d.style.animationDelay = Math.random() * 0.8 + 's';
    d.style.animationDuration = 1.9 + Math.random() * 1.6 + 's';
    d.style.setProperty('--rx', Math.random() * 760 - 380 + 'deg');
    d.style.width = 6 + Math.random() * 7 + 'px';
    d.style.height = 10 + Math.random() * 8 + 'px';
    root.appendChild(d);
  }
  setTimeout(() => { $$('.confetti', root).forEach((el) => el.remove()); }, 4800);
}
function shake(el) {
  if (!el) return;
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
  setTimeout(() => el.classList.remove('shake'), 460);
}

// ── 캐릭터 표시 도우미 ───────────────────────────────────────
function guideAvatar() { return HEROES[state.hero].avatar; }
function guideAvaHtml() {
  if (state.level === 'together') {
    return `<span class="ga-pair"><img class="ga a" src="${HEROES.rian.avatar}" alt=""><img class="ga b" src="${HEROES.jay.avatar}" alt=""></span>`;
  }
  return `<img class="ga" src="${guideAvatar()}" alt="">`;
}
function guideName() {
  const h = HEROES[state.hero];
  if (state.level === 'together') return '토깽이 & 번개맨 · 같이 풀기';
  return `${h.name} · ${h.kid}`;
}

// ════════════════════════════════════════════════════════════
//  홈 화면
// ════════════════════════════════════════════════════════════
function renderHome() {
  const home = $('#screen-home');
  const mainTrip = TRIPS.find((t) => t.available);
  const upcoming = UPCOMING_TRIPS;
  const save = peekSave();
  const resumeStage = save ? currentStagesOf(save)[save.stageIndex] : null;

  home.innerHTML = `
  <div class="home-wrap">
    <header class="home-head">
      <div class="home-kicker">✈️ 수학 방탈출 대모험</div>
      <h1>로마에서 <em>오산 세마</em><br>할머니 집까지!</h1>
      <p class="home-sub">수학 문제로 문을 열고, 할머니를 만나러 출발!</p>
      <div class="home-heroes" aria-hidden="true">
        <img class="hh rian" src="${HEROES.rian.photo}" alt="">
        <span class="hh-plane">✈️</span>
        <img class="hh jay" src="${HEROES.jay.photo}" alt="">
      </div>
    </header>

    <section class="home-sec">
      <h2><span class="num">1</span>누구랑 같이 할까?</h2>
      <div class="hero-pick" role="group" aria-label="캐릭터 선택">
        ${Object.values(HEROES).map((h) => `
        <button class="hero-card ${h.id} ${state.hero === h.id ? 'sel' : ''}" data-hero="${h.id}" aria-pressed="${state.hero === h.id}">
          <span class="hc-ring"><img src="${h.photo}" alt="${esc(h.title)}"></span>
          <span class="hc-txt"><strong>${esc(h.title)}</strong><small>${esc(h.tagline)}</small></span>
          <span class="hc-check" aria-hidden="true">✓</span>
        </button>`).join('')}
      </div>
    </section>

    <section class="home-sec">
      <h2><span class="num">2</span>어떤 난이도로 할까?</h2>
      <div class="level-pick" role="group" aria-label="난이도 선택">
        ${Object.values(LEVELS).map((l) => `
        <button class="level-card lv-${l.id} ${state.level === l.id ? 'sel' : ''}" data-level="${l.id}" aria-pressed="${state.level === l.id}">
          <span class="lc-ic">${l.icon}</span>
          <span class="lc-txt"><strong>${esc(l.grade)}</strong><small>${esc(l.name)}</small><em>${esc(l.desc)}</em></span>
          <span class="lc-check" aria-hidden="true">✓</span>
        </button>`).join('')}
      </div>
    </section>

    <div class="home-cta">
      <button class="btn-big btn-start" id="btnStart">🚀 출발! 방탈출 시작</button>
      ${save && resumeStage ? `
      <button class="btn-resume" id="btnResume">
        <span class="br-ic">▶</span>
        <span class="br-tx"><strong>이어서 하기</strong><span>관문 ${resumeStage.order} · ${esc(resumeStage.name)}</span></span>
      </button>` : ''}
    </div>

    <section class="home-sec trips-sec">
      <h2>🗺️ 여행지 선택</h2>
      <button class="trip-main" id="tripMain">
        <span class="tm-route">${mainTrip.route.map((r) => `<span>${r}</span>`).join('<i>›</i>')}</span>
        <span class="tm-txt"><strong>${esc(mainTrip.title)}</strong><small>수학 방탈출 대모험 · ${mainTrip.stages.length}개 관문</small></span>
        <span class="tm-go">지금 출발 ▶</span>
      </button>
      <div class="trips-upcoming">
        <p class="tu-title">다음 여행지 (예고)</p>
        <div class="tu-cards">
          ${upcoming.map((t) => `
          <button class="trip-soon trip-${t.id}" data-trip="${t.id}">
            <span class="ts-emoji">${t.emoji}</span>
            <span class="ts-txt"><strong>${esc(t.title)}</strong><small>${esc(t.subtitle)}</small></span>
            <span class="ts-badge">준비 중</span>
          </button>`).join('')}
        </div>
      </div>
    </section>

    <footer class="home-foot">리안 &amp; 제이를 위해 만든 우리 가족 전용 게임 · 🔊 소리를 켜고 하면 더 신나요!</footer>
  </div>`;

  // 캐릭터 선택
  $$('.hero-card', home).forEach((btn) => btn.addEventListener('click', () => {
    state.hero = btn.dataset.hero;
    applyTheme();
    savePrefs();
    snd('tap');
    $$('.hero-card', home).forEach((b) => {
      const on = b === btn;
      b.classList.toggle('sel', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }));
  // 난이도 선택
  $$('.level-card', home).forEach((btn) => btn.addEventListener('click', () => {
    state.level = btn.dataset.level;
    savePrefs();
    snd('tap');
    $$('.level-card', home).forEach((b) => {
      const on = b === btn;
      b.classList.toggle('sel', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }));
  // 시작
  const start = () => { AudioFx.unlock(); snd('pop'); newRun(); startGame(); };
  $('#btnStart', home).addEventListener('click', start);
  const tripMain = $('#tripMain', home);
  if (tripMain) tripMain.addEventListener('click', start);
  // 이어서 하기
  const btnResume = $('#btnResume', home);
  if (btnResume && save) btnResume.addEventListener('click', () => {
    AudioFx.unlock(); snd('pop');
    applySave(save);
    applyTheme();
    startGame();
  });
  // 다음 여행지 예고 카드
  $$('.trip-soon', home).forEach((btn) => btn.addEventListener('click', () => {
    snd('tap');
    const trip = TRIPS.find((t) => t.id === btn.dataset.trip);
    if (trip) openUpcomingModal(trip);
  }));
}

function currentStagesOf(save) {
  const trip = TRIPS.find((t) => t.id === (save.tripId || DEFAULT_TRIP_ID)) || TRIPS.find((t) => t.available);
  return trip.stages;
}

function openUpcomingModal(trip) {
  openModal(`
    <button class="modal-x" data-close aria-label="닫기">✕</button>
    <div class="up-emoji">${trip.emoji}</div>
    <p class="up-kicker">다음 여행지 (예고)</p>
    <h2>${esc(trip.title)}</h2>
    <p class="up-sub">${esc(trip.subtitle)}</p>
    <div class="up-route">${trip.route.map((r) => `<span>${r}</span>`).join('<i>›</i>')}</div>
    <p class="up-note">아직 공사 중이야! 조금만 기다려 주면 새 모험이 문을 열 거야 🐰⚡</p>
    <button class="btn-big" data-close>알았어! 기다릴게</button>
  `, { className: 'upcoming-modal', dismissible: true });
  snd('pop');
}

// ════════════════════════════════════════════════════════════
//  게임 시작 / 관문 입장
// ════════════════════════════════════════════════════════════
function newRun() {
  state.tripId = DEFAULT_TRIP_ID;
  state.stageIndex = 0;
  state.stageStates = {};
  state.items = [];
  state.stats = { correct: 0, wrong: 0, hints: 0, startedAt: Date.now(), finishedAt: 0 };
  state.finished = false;
}

function startGame() {
  applyTheme();
  state.screen = 'game';
  save();
  enterStage();
}

function enterStage(opts = {}) {
  const stage = currentStage();
  state.screen = 'game';
  showScreen('game');
  applyTheme();
  renderGame();
  if (opts.intro !== false) openStageIntro(stage);
  else { fitScene(); idleGuide(); }
}

function renderGame() {
  const game = $('#screen-game');
  const stage = currentStage();
  const lock = lockOf(stage);

  game.innerHTML = `
    <header class="game-top">
      <button class="gt-btn" id="btnHome" aria-label="처음 화면으로">🏠</button>
      <div class="gt-title">
        <span class="gt-step">관문 ${stage.order}/${currentStages().length}</span>
        <strong>${esc(stage.name)}</strong>
      </div>
      <button class="gt-btn gt-notes" id="btnNotes" aria-label="${lock ? '단서 수첩 열기' : '몇 칸 왔는지 보기'}">${lock ? '💡' : '👣'}<span class="gt-notes-t">${lock ? '단서' : '걸음'}</span> <b id="notesCount"></b></button>
      <button class="gt-btn" id="btnSound" aria-label="소리 켜기 끄기">${AudioFx.enabled ? '🔊' : '🔇'}</button>
    </header>
    <ol class="route" id="route" aria-label="여행 경로"></ol>
    <div class="scene-wrap" id="sceneWrap">
      <div class="scene" id="scene">
        <div class="scene-art" id="sceneArt">${paintScene(stage.scene)}</div>
        ${lock ? '' : `<svg class="walk-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${[stage.start, ...stage.hotspots.map((h) => [h.x, h.y])].join(' ')}"/></svg>`}
        <div class="hotspots" id="hotspots"></div>
        ${lock ? '' : `<div class="walker" id="walker" aria-hidden="true">${guideAvaHtml()}</div>`}
      </div>
    </div>
    <footer class="game-bottom">
      <div class="guide">
        <div class="guide-ava" id="guideAva">${guideAvaHtml()}</div>
        <div class="guide-tx">
          <span class="guide-name">${esc(guideName())}</span>
          <p class="guide-say" id="guideSay" aria-live="polite"></p>
        </div>
      </div>
      <div class="inv" id="inv"></div>
    </footer>`;

  // 핫스팟
  const layer = $('#hotspots', game);
  stage.hotspots.forEach((hs) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `hotspot kind-${hs.kind} size-${hs.size || 'md'}`;
    b.style.left = hs.x + '%';
    b.style.top = hs.y + '%';
    b.dataset.id = hs.id;
    b.setAttribute('aria-label', `${hs.label} ${hs.kind === 'lock' ? '열기' : hs.kind === 'step' ? '풀기' : hs.kind === 'puzzle' ? '살펴보기' : '눌러보기'}`);
    b.innerHTML = `
      <span class="hs-bubble"><span class="hs-emoji">${hs.icon}</span><span class="hs-check" aria-hidden="true">✓</span></span>
      <span class="hs-label">${esc(hs.label)}</span>`;
    b.addEventListener('click', () => onHotspot(hs, b));
    layer.appendChild(b);
  });

  // 상단 버튼
  $('#btnHome', game).addEventListener('click', () => { snd('tap'); askLeave(); });
  $('#btnNotes', game).addEventListener('click', () => { snd('tap'); lock ? openNotebook() : idleGuide(); });
  $('#btnSound', game).addEventListener('click', (e) => {
    AudioFx.setEnabled(!AudioFx.enabled);
    e.currentTarget.textContent = AudioFx.enabled ? '🔊' : '🔇';
    if (AudioFx.enabled) snd('pop');
  });

  syncGameUi();
  fitScene();
}

function syncGameUi() {
  const stage = currentStage();
  if (!stage) return;
  const st = stageState(stage.id);
  const lock = lockOf(stage);

  $$('#hotspots .hotspot').forEach((btn) => {
    const hs = stage.hotspots.find((h) => h.id === btn.dataset.id);
    if (!hs) return;
    const done = !!st.solved[hs.id] || (hs.kind === 'lock' && st.completed);
    btn.classList.toggle('now', !lock && !st.completed && hs === nextStep(stage));
    btn.classList.toggle('solved', done && hs.kind !== 'flavor');
    btn.classList.toggle('opened', hs.kind === 'lock' && !!st.completed);
  });

  const cnt = $('#notesCount');
  if (cnt) cnt.textContent = lock ? `${lock.digits - missingSlots(stage, lock).length}/${lock.digits}` : `${walkDone(stage)}/${stage.asks.length}`;
  if (!lock) {
    const n = walkDone(stage), at = st.completed ? stage.hotspots[n] : n ? stage.hotspots[n - 1] : { x: stage.start[0], y: stage.start[1] };
    Object.assign($('#walker').style, { left: `${at.x}%`, top: `${at.y}%` });
  }

  renderRoute();
  renderInventory();
}

function renderRoute() {
  const routeEl = $('#route');
  if (!routeEl) return;
  const stages = currentStages();
  routeEl.innerHTML = stages.map((s, i) => {
    const cls = i < state.stageIndex ? 'done' : i === state.stageIndex ? 'current' : 'todo';
    const dot = i < state.stageIndex ? '✓' : s.icon;
    const step = `<li class="route-step ${cls}">
      <span class="rs-dot">${dot}</span>
      <span class="rs-name">${esc(s.short || s.name)}</span>
    </li>`;
    return i < stages.length - 1 ? step + '<li class="route-conn" aria-hidden="true"></li>' : step;
  }).join('');
}

function renderInventory() {
  const inv = $('#inv');
  if (!inv) return;
  if (!state.items.length) { inv.innerHTML = ''; return; }
  inv.innerHTML = `<span class="inv-title">🎒 모은 물건</span>` + state.items.map((it) =>
    `<button class="inv-item" data-item="${esc(it.id)}" title="${esc(it.label)}" aria-label="${esc(it.label)}">${it.icon}</button>`).join('');
  inv.onclick = (e) => {
    const b = e.target.closest('.inv-item');
    if (!b) return;
    const it = state.items.find((x) => x.id === b.dataset.item);
    if (it) { snd('tap'); say(`${it.icon} ${it.label} — ${it.desc}`); }
  };
}

function addItem(item) {
  if (!item || !item.id) return;
  if (state.items.some((x) => x.id === item.id)) return;
  state.items.push({ id: item.id, icon: item.icon, label: item.label, desc: item.desc });
}

function say(text) {
  const el = $('#guideSay');
  if (!el) return;
  el.textContent = text;
  el.classList.remove('pop');
  void el.offsetWidth;
  el.classList.add('pop');
  const ava = $('#guideAva');
  if (ava) {
    ava.classList.remove('talk');
    void ava.offsetWidth;
    ava.classList.add('talk');
  }
}

function labelOf(stage, id) {
  const hs = stage.hotspots.find((h) => h.id === id);
  return hs ? `${hs.icon} ${hs.label}` : id;
}

function idleGuide() {
  const stage = currentStage();
  if (!stage) return;
  const st = stageState(stage.id);
  if (isWalk(stage)) {
    const n = walkDone(stage);
    say(n === stage.asks.length ? '다 풀었어! 반짝이는 도착 지점을 눌러 봐!' : n ? `${stage.asks.length - n}문제만 더 풀면 도착이야! 반짝이는 ${n + 1}번을 눌러 봐.` : '반짝이는 1번을 눌러 봐! 맞히면 한 칸 앞으로 가.');
    return;
  }
  const lock = lockOf(stage);
  const missReq = missingRequires(stage, lock);
  const missSlots = missingSlots(stage, lock);
  if (missReq.length) {
    say(`반짝이는 ${labelOf(stage, missReq[0])}부터 살펴보자!`);
    return;
  }
  if (missSlots.length === lock.digits) {
    say('반짝이는 물건을 눌러서 단서를 찾아봐!');
    return;
  }
  if (missSlots.length > 0) {
    say(`좋아! 단서를 ${lock.digits - missSlots.length}개 찾았어. ${missSlots.length}개만 더 찾아보자!`);
    return;
  }
  say(`비밀번호를 다 찾았어! ${lock.icon} ${lock.label}을 눌러서 입력해 봐!`);
}

function pulseUnsolved(stage) {
  $$('#hotspots .hotspot').forEach((btn) => {
    const hs = stage.hotspots.find((h) => h.id === btn.dataset.id);
    if (!hs || hs.kind === 'flavor' || hs.kind === 'lock') return;
    if (btn.classList.contains('solved')) return;
    btn.classList.remove('ping');
    void btn.offsetWidth;
    btn.classList.add('ping');
    setTimeout(() => btn.classList.remove('ping'), 1900);
  });
}

// ── 장면 크기 맞추기 (가로 3:2 / 휴대폰 세로 4:5) ────────────
function fitScene() {
  const wrap = $('#sceneWrap');
  const scene = $('#scene');
  if (!wrap || !scene) return;
  const aw = wrap.clientWidth - 12;
  const ah = wrap.clientHeight - 12;
  if (aw <= 0 || ah <= 0) return;
  const phonePortrait = window.matchMedia('(max-width: 620px) and (orientation: portrait)').matches;
  const ratio = phonePortrait ? 4 / 5 : 3 / 2;
  let w = Math.min(aw, ah * ratio);
  w = Math.max(200, w);
  const h = w / ratio;
  scene.style.width = `${w}px`;
  scene.style.height = `${h}px`;
  scene.style.setProperty('--sw', `${w}px`);
  scene.classList.toggle('scene--tiny', h < 300);
}
function bindResize() {
  const wrap = $('#sceneWrap');
  if (wrap && 'ResizeObserver' in window) {
    if (resizeObs) resizeObs.disconnect();
    resizeObs = new ResizeObserver(() => fitScene());
    resizeObs.observe(wrap);
  }
  window.addEventListener('resize', () => fitScene());
  window.addEventListener('orientationchange', () => setTimeout(fitScene, 200));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitScene()).catch(() => {});
}

// ── 관문 소개 모달 ───────────────────────────────────────────
function openStageIntro(stage) {
  openModal(`
    <button class="modal-x" data-close aria-label="닫기">✕</button>
    <p class="intro-kicker">관문 ${stage.order} / ${currentStages().length}</p>
    <div class="intro-icon">${stage.icon}</div>
    <h2>${esc(stage.name)}</h2>
    <div class="intro-char">
      ${guideAvaHtml()}
      <div class="intro-lines">
        ${stage.intro.map((l, i) => `<p class="intro-line" style="--i:${i}">${esc(l)}</p>`).join('')}
      </div>
    </div>
    <div class="intro-goal">🎯 목표: ${esc(stage.goal)}</div>
    <button class="btn-big btn-start-stage" id="btnStartStage" data-autofocus>좋아, 시작! ▶</button>
  `, { className: 'intro-modal', dismissible: true, onClose: () => idleGuide() });
  snd('pop');
  const go = () => { snd('tap'); closeModal(); setTimeout(() => { fitScene(); idleGuide(); }, 120); };
  const b = $('#btnStartStage');
  if (b) b.addEventListener('click', go);
  setTimeout(fitScene, 60);
  bindResize();
}

// ── 나가기 확인 ──────────────────────────────────────────────
function askLeave() {
  openModal(`
    <button class="modal-x" data-close aria-label="닫기">✕</button>
    <div class="leave-emoji">🧳</div>
    <h2>잠깐 나갈까?</h2>
    <p class="leave-text">지금까지 찾은 단서는 저장돼 있어!<br>나중에 "이어서 하기"로 계속할 수 있어.</p>
    <div class="leave-btns">
      <button class="btn-ghost" data-close>계속 놀기</button>
      <button class="btn-big" id="btnLeaveOk">처음 화면으로</button>
    </div>
  `, { className: 'leave-modal', dismissible: true });
  snd('pop');
  const ok = $('#btnLeaveOk');
  if (ok) ok.addEventListener('click', () => { closeModal(); goHome(); });
}

function goHome() {
  closeModal(true);
  state.screen = 'home';
  savePrefs();
  save();
  renderHome();
  showScreen('home');
}

// ════════════════════════════════════════════════════════════
//  핫스팟 상호작용
// ════════════════════════════════════════════════════════════
function onHotspot(hs, el) {
  const stage = currentStage();
  const st = stageState(stage.id);
  snd('tap');
  el.classList.remove('wiggle');
  void el.offsetWidth;
  el.classList.add('wiggle');

  if (isWalk(stage)) {
    if (st.completed || walkBusy) return;
    const now = nextStep(stage);
    if (hs === now) hs.kind === 'goal' ? finishWalk(stage) : openQuiz(hs);
    else say(st.solved[hs.id] ? '여기는 벌써 지나왔어!' : `${now.label}부터 풀어야 갈 수 있어!`);
    return;
  }

  if (hs.kind === 'flavor') {
    say(pickRand(hs.lines));
    return;
  }

  if (hs.kind === 'item') {
    if (st.solved[hs.id]) {
      say(`${hs.item.icon} ${hs.item.label} — ${hs.item.desc}`);
      return;
    }
    st.solved[hs.id] = true;
    addItem(hs.item);
    save();
    snd('pop');
    burstAt(el, 8);
    syncGameUi();
    say(hs.itemSays || `${hs.item.label}을(를) 챙겼어!`);
    return;
  }

  if (hs.kind === 'puzzle') {
    if (st.solved[hs.id]) {
      say(hs.solvedLine || '이미 단서를 찾았어!');
      return;
    }
    openQuiz(hs);
    return;
  }

  if (hs.kind === 'lock') {
    if (st.completed) return;
    const missReq = missingRequires(stage, hs);
    if (missReq.length) {
      say(hs.requiresLine || `먼저 ${labelOf(stage, missReq[0])}를 살펴봐야 해!`);
      pulseUnsolved(stage);
      return;
    }
    const miss = missingSlots(stage, hs);
    if (miss.length) {
      say(hs.lockedLine || `아직 단서가 ${miss.length}개 부족해! 방 안의 물건을 눌러 찾아보자.`);
      pulseUnsolved(stage);
      return;
    }
    openLock(hs);
  }
}

let walkBusy = false;   // 도착 지점으로 걸어가는 동안은 눌러도 반응하지 않는다
function finishWalk(stage) {
  if (stageState(stage.id).completed) return;
  if (nextStep(stage).floor) { openElevator(nextStep(stage)); return; }
  arrive(stage);
}
function arrive(stage) {
  if (stage.item) addItem(stage.item);
  snd(stage.sfx);
  completeStage(nextStep(stage));
}

// ── 문제 풀기 ────────────────────────────────────────────────
const FLOORS = [17, 18, 19, 20, 13, 14, 15, 16, 9, 10, 11, 12, 5, 6, 7, 8, 1, 2, 3, 4];   // 진짜 엘리베이터처럼 아래가 1층

function pickQuestion(hs, level, rng = Math.random) {
  if (hs.ask) return ask(state.stageIndex / (currentStages().length - 1), level, hs.ask, rng);
  const pools = hs.questions || {};
  let list;
  if (level === 'together') list = [...(pools.g1 || []), ...(pools.g2 || [])];
  else list = (pools[level] && pools[level].length) ? pools[level] : (pools.g1 || []);
  if (!list.length) return { text: '문제가 없어!', answer: 0, hint: '' };
  const raw = list[Math.floor(rng() * list.length) % list.length];
  return typeof raw === 'function' ? raw(rng) : raw;
}

function keypadHtml() {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'];
  return `<div class="pad" role="group" aria-label="숫자 키패드">
    ${keys.map((k) => {
      if (k === '⌫') return `<button class="pad-key fn" type="button" data-key="back" aria-label="지우기">⌫</button>`;
      if (k === '✓') return `<button class="pad-key fn ok" type="button" data-key="ok" aria-label="확인">✓</button>`;
      return `<button class="pad-key" type="button" data-key="${k}">${k}</button>`;
    }).join('')}
  </div>`;
}

function openQuiz(hs) {
  const question = pickQuestion(hs, state.level);
  const maxLen = 2;

  const fm = openModal(`
    <div class="qm-left">
      <button class="modal-x" data-close aria-label="그만 풀기">✕</button>
      <div class="qm-head">
        <span class="qm-ic">${hs.icon}</span>
        <div class="qm-titles"><small>${esc(hs.label)}</small><strong>${esc(hs.title || hs.label)}</strong></div>
      </div>
      <div class="qm-bubble">
        <span class="qm-ava">${guideAvaHtml()}</span>
        <p class="qm-q">${esc(question.text)}</p>
      </div>
      <div class="qm-answer empty" id="qmAnswer" aria-live="polite">?</div>
      <p class="qm-fb" id="qmFb" aria-live="polite"></p>
      <div class="qm-tools">
        <button class="btn-hint" id="btnHint" type="button">💡 힌트 보기</button>
      </div>
      <div class="qm-hint hidden" id="qmHint">💡 ${esc(question.hint || '하나씩 천천히 세어 봐!')}</div>
    </div>
    <div class="qm-right">${keypadHtml()}</div>
  `, { className: 'quiz-modal', dismissible: true });
  currentQuestion = { text: question.text, answer: question.answer, hint: question.hint, hotspot: hs.id };

  const wrap = fm.wrap;
  const answerEl = $('#qmAnswer', wrap);
  const fbEl = $('#qmFb', wrap);
  const hintEl = $('#qmHint', wrap);
  const hintBtn = $('#btnHint', wrap);

  let input = '';
  let locked = false;
  let hintShown = false;
  let tries = 0;

  const render = () => {
    if (!input) { answerEl.textContent = '?'; answerEl.classList.add('empty'); }
    else { answerEl.textContent = input; answerEl.classList.remove('empty'); }
  };

  const showHint = (auto = false) => {
    if (hintShown) return;
    hintShown = true;
    hintEl.classList.remove('hidden');
    if (!auto) { state.stats.hints++; save(); snd('pop'); }
    else snd('tap');
  };

  const submit = () => {
    if (locked) return;
    if (!input) { shake(answerEl); return; }
    if (Number(input) === Number(question.answer)) {
      locked = true;
      snd('correct');
      answerEl.classList.add('correct');
      fbEl.textContent = pickRand(['딩동댕! 정답이야!', '정답! 천재 수학 영웅!', '와! 맞았어! 최고야!']);
      fbEl.className = 'qm-fb ok';
      $$('.pad-key', wrap).forEach((b) => { b.disabled = true; });
      if (hintBtn) hintBtn.disabled = true;
      setTimeout(() => {
        if (activeModal && activeModal.wrap === wrap) closeModal();
        applySolve(hs, question.answer, question.eq);
      }, 950);
    } else {
      tries++;
      state.stats.wrong++;
      save();
      snd('wrong');
      shake(answerEl);
      fbEl.textContent = pickRand(['앗, 아쉬워! 다시 계산해 볼까?', '음~ 하나씩 다시 세어 보자!', '거의 다 왔어! 다시 해 봐!']);
      fbEl.className = 'qm-fb bad';
      input = '';
      render();
      if (tries >= 2 && !hintShown) showHint(true);
    }
  };

  const pressKey = (k) => {
    if (locked) return;
    if (k === 'back') { if (input) { input = input.slice(0, -1); snd('tick'); render(); } return; }
    if (k === 'ok') { submit(); return; }
    if (/^[0-9]$/.test(k)) {
      if (input.length >= maxLen) return;
      input += k;
      if (fbEl.textContent) { fbEl.textContent = ''; fbEl.className = 'qm-fb'; }
      snd('tick');
      render();
    }
  };

  $$('.pad-key', wrap).forEach((b) => b.addEventListener('click', () => pressKey(b.dataset.key)));
  if (hintBtn) hintBtn.addEventListener('click', () => showHint(false));
  fm.opts.onKey = (e) => {
    if (e.key >= '0' && e.key <= '9') { e.preventDefault(); pressKey(e.key); }
    else if (e.key === 'Backspace') { e.preventDefault(); pressKey('back'); }
    else if (e.key === 'Enter') { e.preventDefault(); pressKey('ok'); }
    else if (e.key === 'Escape') closeModal();
  };
  fm.opts.onClose = () => { currentQuestion = null; };
}

function applySolve(hs, answer, eq) {
  currentQuestion = null;
  const stage = currentStage();
  const st = stageState(stage.id);
  st.solved[hs.id] = true;
  if (eq) st.made = [...(st.made || []), eq];
  if (hs.slot != null) st.slots[hs.slot] = answer;
  if (hs.item) addItem(hs.item);
  state.stats.correct++;
  save();
  syncGameUi();
  const el = $(`#hotspots .hotspot[data-id="${hs.id}"]`);
  if (el) burstAt(el, 12);
  if (isWalk(stage)) {
    say(`${hs.rewardSays} ${eq ? `${eq}!` : '한 칸 앞으로!'}`);
    snd('star');
    if (nextStep(stage).kind === 'goal') {                        // 다섯 칸을 다 왔으면 저절로 도착
      walkBusy = true;
      setTimeout(() => { walkBusy = false; if (currentStage() === stage && state.screen === 'game') finishWalk(stage); }, 1500);
    }
    return;
  }
  let msg = hs.rewardSays || '정답!';
  if (hs.slot != null) msg += ` ${slotName(hs.slot)} 자리 숫자는 ${answer}!`;
  const lock = lockOf(stage);
  if (!missingRequires(stage, lock).length && !missingSlots(stage, lock).length) {
    msg += ` 이제 ${lock.icon} ${lock.label}을 눌러서 비밀번호를 입력해 봐!`;
  }
  say(msg);
  snd('star');
}

// ── 비밀번호(자물쇠) 풀기 ────────────────────────────────────
function openLock(hs) {
  const stage = currentStage();
  const st = stageState(stage.id);
  const code = Array.from({ length: hs.digits }, (_, i) => String(st.slots[i])).join('');
  const digits = hs.digits;

  const fm = openModal(`
    <div class="qm-left">
      <button class="modal-x" data-close aria-label="닫기">✕</button>
      <div class="qm-head">
        <span class="qm-ic">${hs.icon}</span>
        <div class="qm-titles"><small>${esc(hs.label)}</small><strong>${esc(hs.title || hs.label)}</strong></div>
      </div>
      <div class="qm-bubble">
        <span class="qm-ava">${guideAvaHtml()}</span>
        <p class="qm-q">${esc(hs.prompt || `${digits}자리 비밀번호를 눌러 줘!`)}</p>
      </div>
      <div class="lock-boxes" id="lockBoxes" data-digits="${digits}" aria-label="비밀번호 ${digits}자리">
        ${Array.from({ length: digits }, (_, i) => `<span class="lock-box" data-i="${i}"></span>`).join('')}
      </div>
      <p class="qm-fb" id="lockFb" aria-live="polite"></p>
      <div class="lock-clues">
        <span class="lc-title">💡 내가 찾은 단서</span>
        ${Array.from({ length: digits }, (_, i) => `<span class="clue-chip">${slotName(i)} <b>${st.slots[i]}</b></span>`).join('')}
      </div>
    </div>
    <div class="qm-right">${keypadHtml()}</div>
  `, { className: 'lock-modal', dismissible: true });
  activeLock = { code, hotspot: hs.id };

  const wrap = fm.wrap;
  const boxesEl = $('#lockBoxes', wrap);
  const fbEl = $('#lockFb', wrap);
  let input = '';
  let locked = false;

  const render = () => {
    $$('.lock-box', boxesEl).forEach((b, i) => {
      b.textContent = input[i] != null ? input[i] : '';
      b.classList.toggle('filled', i < input.length);
      b.classList.toggle('current', i === input.length && !locked);
    });
  };
  render();

  const submit = () => {
    if (locked) return;
    if (input.length < digits) { shake(boxesEl); fbEl.textContent = `${digits}자리를 모두 눌러 줘!`; fbEl.className = 'qm-fb bad'; return; }
    if (input === code) {
      locked = true;
      fbEl.textContent = '딸깍! 비밀번호가 맞았어!';
      fbEl.className = 'qm-fb ok';
      $$('.pad-key', wrap).forEach((b) => { b.disabled = true; });
      boxesEl.classList.add('unlocked');
      render();
      snd(stage.sfx || 'unlock');
      setTimeout(() => {
        if (activeModal && activeModal.wrap === wrap) closeModal();
        completeStage(hs);
      }, 1250);
    } else {
      state.stats.wrong++;
      save();
      snd('wrong');
      shake(boxesEl);
      fbEl.textContent = pickRand(hs.wrongLines || ['삐빅! 비밀번호가 아니야. 다시 확인해 보자!']);
      fbEl.className = 'qm-fb bad';
      input = '';
      render();
    }
  };

  const pressKey = (k) => {
    if (locked) return;
    if (k === 'back') { if (input) { input = input.slice(0, -1); snd('tick'); render(); } return; }
    if (k === 'ok') { submit(); return; }
    if (/^[0-9]$/.test(k)) {
      if (input.length >= digits) return;
      input += k;
      snd('tick');
      render();
      if (input.length === digits) setTimeout(submit, 260);
    }
  };

  $$('.pad-key', wrap).forEach((b) => b.addEventListener('click', () => pressKey(b.dataset.key)));
  fm.opts.onKey = (e) => {
    if (e.key >= '0' && e.key <= '9') { e.preventDefault(); pressKey(e.key); }
    else if (e.key === 'Backspace') { e.preventDefault(); pressKey('back'); }
    else if (e.key === 'Enter') { e.preventDefault(); pressKey('ok'); }
    else if (e.key === 'Escape') closeModal();
  };
  fm.opts.onClose = () => { activeLock = null; };
}

// ── 엘리베이터: 층 버튼을 누르면 그 층으로 움직인다 ──────────
function openElevator(hs) {
  const stage = currentStage();
  const { wrap } = openModal(`
    <div class="qm-left">
      <button class="modal-x" data-close aria-label="닫기">✕</button>
      <div class="qm-head">
        <span class="qm-ic">${hs.icon}</span>
        <div class="qm-titles"><small>${esc(hs.label)}</small><strong>할머니 집은 몇 층?</strong></div>
      </div>
      <div class="ev-screen"><span id="evArrow">·</span> <b id="evFloor">1</b>층</div>
      <p class="qm-fb" id="evFb" aria-live="polite">할머니 집 층 버튼을 눌러 줘!</p>
      <div class="lock-clues"><span class="lc-title">🔑 19 만드는 법</span>${(stageState(stage.id).made || []).map((eq) => `<span class="clue-chip">${esc(eq)}</span>`).join('')}</div>
    </div>
    <div class="qm-right"><div class="ev-pad">${FLOORS.map((n) => `<button class="ev-key" type="button" data-floor="${n}" aria-label="${n}층">${n}</button>`).join('')}</div></div>
  `, { className: 'lock-modal', dismissible: true });
  const floorEl = $('#evFloor', wrap), arrowEl = $('#evArrow', wrap), fbEl = $('#evFb', wrap), keys = $$('.ev-key', wrap);
  let floor = 1;
  const open = () => activeModal && activeModal.wrap === wrap;

  const ride = (to) => {
    if (!open()) return;                       // 타고 가다 창을 닫으면 멈춘다 (다시 누르면 1층부터)
    if (floor !== to) {
      floor += Math.sign(to - floor);
      floorEl.textContent = floor;
      snd('tick');
      setTimeout(ride, 130, to);
      return;
    }
    arrowEl.textContent = '·';
    if (to === hs.floor) {
      fbEl.textContent = `띵동! ${to}층이야!`;
      fbEl.className = 'qm-fb ok';
      snd('correct');
      setTimeout(() => { if (open()) { closeModal(); arrive(stage); } }, 1100);
      return;
    }
    const gap = Math.abs(hs.floor - to);
    fbEl.textContent = `여기는 ${to}층이야. ${to} ${to < hs.floor ? '+' : '−'} ${gap} = ${hs.floor}! ${gap}층 더 ${to < hs.floor ? '올라가자' : '내려가자'}!`;
    fbEl.className = 'qm-fb bad';
    keys.forEach((b) => { b.disabled = false; b.classList.remove('on'); });
  };
  keys.forEach((b) => b.addEventListener('click', () => {
    const to = Number(b.dataset.floor);
    keys.forEach((k) => { k.disabled = true; });
    b.classList.add('on');
    arrowEl.textContent = to > floor ? '▲' : to < floor ? '▼' : '·';
    fbEl.textContent = '슈우웅~';
    fbEl.className = 'qm-fb';
    snd('pop');
    ride(to);
  }));
}

function completeStage(hs) {
  const stage = currentStage();
  const st = stageState(stage.id);
  st.solved[hs.id] = true;
  st.completed = true;
  const isLast = state.stageIndex >= currentStages().length - 1;
  if (isLast) {
    state.finished = true;
    state.stats.finishedAt = Date.now();
  }
  save();
  syncGameUi();
  const el = $(`#hotspots .hotspot[data-id="${hs.id}"]`);
  if (el) burstAt(el, 16);
  say(hs.openLine || '문이 활짝 열렸어!');

  setTimeout(() => {
    if (isLast) showEnding();
    else showStageClear();
  }, 1200);
}

function showStageClear() {
  const stage = currentStage();
  const next = currentStages()[state.stageIndex + 1];
  openModal(`
    <div class="clear-emoji">${stage.clearEmoji || '🎉'}</div>
    <p class="clear-kicker">관문 ${stage.order} / ${currentStages().length} 클리어!</p>
    <h2>${esc(stage.clearTitle)}</h2>
    <p class="clear-text">${esc(stage.clearText)}</p>
    <div class="clear-stars" aria-hidden="true">⭐ ⭐ ⭐</div>
    <button class="btn-big btn-next" id="btnNext" data-autofocus>다음 관문: ${next.icon} ${esc(next.name)} ▶</button>
    <button class="btn-ghost" id="btnClearHome">🏠 처음 화면으로</button>
  `, { className: 'clear-modal', dismissible: false });
  snd('stageClear');
  confetti(34);
  const goNext = () => {
    snd('tap');
    closeModal(true);
    state.stageIndex++;
    save();
    enterStage();
  };
  const btnNext = $('#btnNext');
  if (btnNext) btnNext.addEventListener('click', goNext);
  const btnHome2 = $('#btnClearHome');
  if (btnHome2) btnHome2.addEventListener('click', () => { closeModal(true); goHome(); });
}

// ── 단서 수첩 ────────────────────────────────────────────────
function openNotebook() {
  const stage = currentStage();
  const st = stageState(stage.id);
  const lock = lockOf(stage);
  const slotsHtml = Array.from({ length: lock.digits }, (_, i) => {
    const v = st.slots[i];
    return `<li class="note-slot ${v != null ? 'found' : ''}">
      <span class="ns-idx">${slotName(i)} 자리</span>
      <span class="ns-val">${v != null ? v : '?'}</span>
    </li>`;
  }).join('');
  const puzzles = stage.hotspots.filter((h) => h.kind === 'puzzle');
  const cluesHtml = puzzles.map((hs) => {
    const done = !!st.solved[hs.id];
    return `<li class="note-clue ${done ? 'found' : ''}">
      <span class="nc-ic">${hs.icon}</span>
      <span class="nc-tx">${done
        ? `${esc(hs.label)}${hs.slot != null ? ` → ${slotName(hs.slot)} 자리: <b>${st.slots[hs.slot]}</b>` : ' → 해결!'}`
        : `${esc(hs.label)} → 아직 못 찾음`}</span>
    </li>`;
  }).join('');
  const itemsHtml = state.items.length
    ? state.items.map((it) => `<span class="note-item" title="${esc(it.desc)}">${it.icon} ${esc(it.label)}</span>`).join('')
    : '<span class="note-empty">아직 모은 물건이 없어</span>';

  openModal(`
    <button class="modal-x" data-close aria-label="닫기">✕</button>
    <div class="qm-head">
      <span class="qm-ic">💡</span>
      <div class="qm-titles"><small>단서 수첩</small><strong>${esc(lock.icon)} ${esc(lock.title || lock.label)}</strong></div>
    </div>
    <ul class="notes-slots">${slotsHtml}</ul>
    <ul class="note-clues">${cluesHtml}</ul>
    <h3 class="notes-h3">🎒 모은 물건</h3>
    <div class="notes-items">${itemsHtml}</div>
    <button class="btn-big" data-close>닫기</button>
  `, { className: 'notes-modal', dismissible: true });
}

// ════════════════════════════════════════════════════════════
//  엔딩
// ════════════════════════════════════════════════════════════
function computeStars() {
  const { wrong = 0, hints = 0, correct = 0 } = state.stats, slips = Math.max(wrong, hints) / Math.max(1, correct);   // 문제 수에 견줘서
  let s = 3;
  if (slips >= 0.3) s -= 1;
  if (slips >= 0.6) s -= 1;
  return Math.max(1, s);
}

function showEnding() {
  closeModal(true);
  state.finished = true;
  if (!state.stats.finishedAt) state.stats.finishedAt = Date.now();
  save();
  state.screen = 'ending';
  applyTheme();
  renderEnding();
  showScreen('ending');
  snd('fanfare');
  setTimeout(() => confetti(110), 250);
  setTimeout(() => confetti(60), 1300);
}

function renderEnding() {
  const ending = $('#screen-ending');
  const hero = HEROES[state.hero];
  const level = LEVELS[state.level];
  const stars = computeStars();
  const elapsed = fmtTime((state.stats.finishedAt || Date.now()) - (state.stats.startedAt || Date.now()));
  const itemsHtml = state.items.length
    ? state.items.map((it) => `<span class="ending-item">${it.icon} ${esc(it.label)}</span>`).join('')
    : '<span class="ending-item">🎒 없음</span>';

  ending.innerHTML = `
  <div class="ending-wrap">
    <div class="ending-banner"><span>🎉</span> 여행 완주! <span>🎉</span></div>
    <div class="ending-scene">
      <div class="ending-art">${familyScene()}</div>
    </div>

    <section class="ending-card">
      <div class="ending-grandma">
        <div class="eg-face" aria-hidden="true">${faceIcon('grandma')}</div>
        <div class="eg-bubble">
          <strong>할머니</strong>
          <p>“${esc(hero.kid)}야, 로마에서 할머니 집까지 혼자서 다 왔구나! 정말 대단해! 어서 들어와, 따뜻한 저녁 차려 놨어~”</p>
        </div>
      </div>

      <div class="ending-family">
        ${[['grandpa', '할아버지', `우리 ${hero.kid}, 큰 숫자도 척척이네!`], ['aunt', '고모', '비행기 타고 오느라 고생했어!'], ['uncle', '고모부', '고모부가 번쩍 안아 줄게!'], ['junu', '준우', `${hero.kid} 형아다! 같이 놀자!`]]
          .map(([who, name, line]) => `<div class="ef-one"><span class="ef-face" aria-hidden="true">${faceIcon(who)}</span><p><strong>${name}</strong>${esc(line)}</p></div>`).join('')}
      </div>

      <div class="ending-hero">
        <img src="${hero.avatar}" alt="${esc(hero.title)}">
        <div class="eh-tx">
          <strong>${hero.emoji} ${esc(hero.name)}의 한마디</strong>
          <p>${esc(hero.cheer)}</p>
        </div>
      </div>

      <div class="ending-stats" role="group" aria-label="여행 기록">
        <div class="es-item"><span class="es-ic">🧮</span><b>${state.stats.correct}</b><small>맞힌 문제</small></div>
        <div class="es-item"><span class="es-ic">💡</span><b>${state.stats.hints}</b><small>힌트</small></div>
        <div class="es-item"><span class="es-ic">⏱️</span><b>${elapsed}</b><small>걸린 시간</small></div>
        <div class="es-item stars"><span class="es-ic">🏅</span><b>${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</b><small>수학 영웅 별</small></div>
      </div>

      <div class="ending-meta">
        <span class="em-chip">${level.icon} ${esc(level.grade)} · ${esc(level.name)}</span>
        <span class="em-chip">🧭 로마 → 오산 세마 · ${currentStages().length}개 관문 완주</span>
      </div>

      <div class="ending-items"><span class="ei-title">🎒 모은 물건</span>${itemsHtml}</div>

      <div class="ending-btns">
        <button class="btn-big" id="btnAgain" data-autofocus>🔄 한 번 더!</button>
        <button class="btn-ghost" id="btnEndHome">🏠 처음 화면</button>
      </div>

      <div class="ending-next">
        <p class="tu-title">다음 여행지 (예고)</p>
        <div class="tu-cards">
          ${UPCOMING_TRIPS.map((t) => `
          <button class="trip-soon trip-${t.id}" data-trip="${t.id}">
            <span class="ts-emoji">${t.emoji}</span>
            <span class="ts-txt"><strong>${esc(t.title)}</strong><small>${esc(t.subtitle)}</small></span>
            <span class="ts-badge">준비 중</span>
          </button>`).join('')}
        </div>
      </div>
    </section>
  </div>`;

  const again = $('#btnAgain', ending);
  if (again) again.addEventListener('click', () => {
    snd('pop');
    newRun();
    startGame();
  });
  const home = $('#btnEndHome', ending);
  if (home) home.addEventListener('click', () => { snd('tap'); goHome(); });
  $$('.trip-soon', ending).forEach((btn) => btn.addEventListener('click', () => {
    snd('tap');
    const trip = TRIPS.find((t) => t.id === btn.dataset.trip);
    if (trip) openUpcomingModal(trip);
  }));
}

// ════════════════════════════════════════════════════════════
//  시작
// ════════════════════════════════════════════════════════════
function boot() {
  loadPrefs();
  // 저장된 기록이 있으면 캐릭터/난이도 기본값으로 보여 주되, 바로 시작하지는 않는다.
  applyTheme();
  renderHome();
  showScreen('home');
  bindResize();

  // 첫 터치에서 오디오 잠금 해제 (iOS/Android 정책)
  const unlockAudio = () => { try { AudioFx.unlock(); } catch { /* ignore */ } };
  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  window.addEventListener('touchstart', unlockAudio, { passive: true });
}

// 테스트/디버그용 손잡이 (게임 진행에는 쓰이지 않음)
window.__ME = {
  get state() { return state; },
  get question() { return currentQuestion; },
  get lock() { return activeLock; },
  get modalOpen() { return !!activeModal; },
  get audio() { return { enabled: AudioFx.enabled, ready: AudioFx.isReady(), unlocked: AudioFx.unlockedOnce }; },
  startRun(hero = state.hero, level = state.level) {
    state.hero = hero; state.level = level;
    newRun(); startGame();
  },
  jumpStage(i) { state.stageIndex = i; save(); enterStage(); },
  showEnding
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
