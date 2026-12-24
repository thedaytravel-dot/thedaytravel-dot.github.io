/* =========================================================
   /preview-effects/ 전용 — 홈페이지 웹 효과 비교 미리보기 스크립트
   라이브(index.html)에는 로드되지 않습니다. 미리보기 전용 파일.

   기존 3종
   1) Scroll Zoom-in   : 첫 화면 커버 이미지 1.00 → 1.07 (transform: scale)
   2) Horizontal Scroll: 투어 카드 모바일 스냅 / PC 화살표·그리드 토글
   3) Text Scramble    : 영문 데코 라벨에만 적용 (한국어·가격·안내문 절대 제외)
   신규 5종
   4) Count-up & Stagger: 핵심 통계 숫자 0 → 목표값 / 카드 0.08s 순차 등장
   5) Tilt & Sheen      : 포스터 카드 3D 틸트(±6°) + 대각선 광택
   6) Magnetic CTA      : 주요 CTA 버튼 자석 효과(최대 8px)
   7) Scroll Progress   : 상단 3px 진행 바 + PC 내비 현재 섹션 하이라이트
   8) Sticky Split      : PC(≥1024px) 왼쪽 제목 고정 + 오른쪽 카드 스크롤
   → 8종 모두 하단 "효과 설정 ▾" 패널에서 개별 ON/OFF
   ========================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  var mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mqMobile = window.matchMedia("(max-width: 640px)");
  function prefersReduce() { return mqReduce.matches; }
  function isMobile() { return mqMobile.matches; }

  /* ---------- 상태 ---------- */
  var DEFAULT = {
    zoom: true, rowFx: true, scramble: false,
    countup: true, tilt: true, magnetic: true, progress: true, sticky: true
  };
  var state = { fx: true, row: true }; /* fx = 전체 ON/OFF, row = PC 카드 가로 보기/그리드 */
  Object.keys(DEFAULT).forEach(function (k) { state[k] = DEFAULT[k]; });

  var FX_CLASS = {
    zoom: "fx-zoom-on", rowFx: "fx-row-on", scramble: "fx-scramble-on",
    countup: "fx-countup-on", tilt: "fx-tilt-on", magnetic: "fx-magnetic-on",
    progress: "fx-progress-on", sticky: "fx-sticky-on"
  };
  function active(name) { return !!(state.fx && state[name]); }
  function syncClasses() {
    root.classList.toggle("fx-on", state.fx);
    Object.keys(FX_CLASS).forEach(function (k) {
      root.classList.toggle(FX_CLASS[k], active(k));
    });
  }

  /* ---------- DOM ---------- */
  var cover = document.querySelector(".cover");
  var coverImgs = Array.prototype.slice.call(document.querySelectorAll(".cover .cover-bg"));
  var tgrid = document.querySelector("#tours .tgrid");
  var tgCards = tgrid ? Array.prototype.slice.call(tgrid.querySelectorAll(".tg-card")) : [];
  var ctrl = document.querySelector(".fx-cards-ctrl");
  var prevBtn = document.querySelector(".fx-cards-ctrl [data-fx-prev]");
  var nextBtn = document.querySelector(".fx-cards-ctrl [data-fx-next]");
  var counter = document.querySelector(".fx-cards-ctrl .fx-c-count");
  var rowToggle = document.querySelector(".fx-row-toggle");
  var bar = document.querySelector(".fx-bar");
  var swFx = document.getElementById("fxSwitchOn");
  var drawerBtn = document.getElementById("fxDrawerBtn");
  var drawer = document.getElementById("fxDrawer");
  var SWITCH_IDS = {
    zoom: "fxSwitchZoom", rowFx: "fxSwitchRow", scramble: "fxSwitchScramble",
    countup: "fxSwitchCountup", tilt: "fxSwitchTilt", magnetic: "fxSwitchMagnetic",
    progress: "fxSwitchProgress", sticky: "fxSwitchSticky"
  };
  var swEls = {};
  Object.keys(SWITCH_IDS).forEach(function (k) { swEls[k] = document.getElementById(SWITCH_IDS[k]); });

  /* =========================================================
     1) 첫 화면 Scroll Zoom-in
     ========================================================= */
  var MAX_ZOOM = 0.07; /* 1.00 → 1.07 */
  var zoomed = false;

  function resetZoom() {
    if (!zoomed) return;
    coverImgs.forEach(function (img) {
      img.style.transform = "";
      img.style.willChange = "";
    });
    zoomed = false;
  }

  function paintZoom() {
    if (!active("zoom") || prefersReduce() || !cover || !coverImgs.length) { resetZoom(); return; }
    var h = cover.offsetHeight || 1;
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    var p = Math.min(1, Math.max(0, y / (h * 0.9)));
    /* ease-out: 스크롤 초반에 부드럽게 반응하고 끝에서 잦아듦 */
    var eased = 1 - Math.pow(1 - p, 2);
    var scale = 1 + MAX_ZOOM * eased;
    var value = "scale(" + scale.toFixed(4) + ")";
    for (var i = 0; i < coverImgs.length; i++) {
      coverImgs[i].style.willChange = "transform";
      coverImgs[i].style.transform = value;
    }
    zoomed = true;
  }

  /* =========================================================
     2) 투어 카드 Horizontal Scroll
     ========================================================= */
  var carouselRaf = 0;

  function cardsStep() {
    if (!tgrid || !tgCards.length) return 0;
    var gap = parseFloat(window.getComputedStyle(tgrid).columnGap) || 0;
    return tgCards[0].getBoundingClientRect().width + gap;
  }

  function syncCarousel() {
    carouselRaf = 0;
    if (!tgrid || !ctrl || !counter) return;
    var rowMode = active("rowFx") && (isMobile() || state.row);
    ctrl.classList.toggle("is-grid", !rowMode);
    if (!rowMode) {
      counter.textContent = "1 / " + tgCards.length;
      if (prevBtn) prevBtn.disabled = true;
      if (nextBtn) nextBtn.disabled = true;
      return;
    }
    var step = cardsStep() || 1;
    var max = Math.max(0, tgrid.scrollWidth - tgrid.clientWidth);
    var idx = Math.round(tgrid.scrollLeft / step);
    idx = Math.max(0, Math.min(tgCards.length - 1, idx));
    counter.textContent = (idx + 1) + " / " + tgCards.length;
    if (prevBtn) prevBtn.disabled = tgrid.scrollLeft <= 2;
    if (nextBtn) nextBtn.disabled = tgrid.scrollLeft >= max - 2;
  }

  function queueSync() {
    if (carouselRaf) return;
    carouselRaf = window.requestAnimationFrame(syncCarousel);
  }

  function stepCarousel(dir) {
    if (!tgrid) return;
    var step = cardsStep();
    if (!step) return;
    try {
      tgrid.scrollBy({ left: dir * step, behavior: prefersReduce() ? "auto" : "smooth" });
    } catch (e) {
      tgrid.scrollLeft += dir * step;
    }
  }

  function applyRowMode() {
    if (!tgrid) return;
    var rowMode = active("rowFx") && (isMobile() || state.row);
    tgrid.classList.toggle("is-fx-row", rowMode);
    if (rowToggle) rowToggle.textContent = state.row ? "그리드로 보기" : "가로로 보기";
    if (rowToggle) rowToggle.setAttribute("aria-pressed", state.row ? "true" : "false");
    queueSync();
  }

  if (tgrid) tgrid.addEventListener("scroll", function () { queueSync(); sweepReveals(); }, { passive: true });
  if (prevBtn) prevBtn.addEventListener("click", function () { stepCarousel(-1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { stepCarousel(1); });
  if (rowToggle) rowToggle.addEventListener("click", function () {
    state.row = !state.row;
    applyRowMode();
    sweepReveals();
  });

  /* =========================================================
     3) Text Scramble — 영문 데코 라벨 전용
     ========================================================= */
  var SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=/<>=?";
  var HANGUL = /[\u3131-\uD79D]/;
  var LATIN = /[A-Za-z]/;
  var targets = [];
  var scrambleIO = null;

  function collectTargets() {
    if (targets.length) return;
    var sel = ".cover-label,.kicker,.tg-tag,.tl-no,.brand-name small,.footer-brand span";
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
      if (el.closest(".fx-bar")) return;
      var raw = el.textContent || "";
      var txt = raw.trim();
      if (!txt || txt.length > 26) return;          /* 짧은 라벨만 */
      if (!LATIN.test(txt)) return;                  /* 영문이 없으면 제외 */
      if (HANGUL.test(txt)) return;                  /* 한글이 섞이면 절대 제외 */
      targets.push({ el: el, raw: raw, raf: 0, done: false });
    });
  }

  function restoreAll() {
    for (var i = 0; i < targets.length; i++) {
      var t = targets[i];
      if (t.raf) { window.cancelAnimationFrame(t.raf); t.raf = 0; }
      t.el.textContent = t.raw;
      t.el.classList.remove("fx-scrambling");
      t.done = false;
    }
  }

  function scrambleOne(t) {
    if (!active("scramble") || prefersReduce()) return;
    var raw = t.raw;
    var letterIdx = [];
    for (var i = 0; i < raw.length; i++) {
      if (LATIN.test(raw[i])) letterIdx.push(i);
    }
    if (!letterIdx.length) return;
    if (t.raf) window.cancelAnimationFrame(t.raf);
    t.el.classList.add("fx-scrambling");
    var dur = 760 + Math.random() * 260;
    var start = null;
    function frame(ts) {
      if (!active("scramble")) { t.el.textContent = raw; t.el.classList.remove("fx-scrambling"); t.raf = 0; return; }
      if (start === null) start = ts;
      var prog = Math.min(1, (ts - start) / dur);
      var outArr = raw.split("");
      for (var k = 0; k < letterIdx.length; k++) {
        var at = letterIdx[k];
        var ch = raw[at];
        var revealAt = (k / Math.max(1, letterIdx.length - 1)) * 0.62;
        if (prog >= revealAt + 0.38) {
          outArr[at] = ch;
        } else if (prog > revealAt * 0.5) {
          var rnd = SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
          outArr[at] = /[a-z]/.test(ch) ? rnd.toLowerCase() : rnd;
        } else {
          outArr[at] = ch; /* 시작 직후에는 원문 유지 */
        }
      }
      t.el.textContent = outArr.join("");
      if (prog < 1) {
        t.raf = window.requestAnimationFrame(frame);
      } else {
        t.el.textContent = raw;
        t.el.classList.remove("fx-scrambling");
        t.raf = 0;
        t.done = true;
      }
    }
    t.raf = window.requestAnimationFrame(frame);
  }

  function startScramble() {
    collectTargets();
    if (!active("scramble") || prefersReduce()) return;
    if (scrambleIO) { scrambleIO.disconnect(); scrambleIO = null; }
    if (!("IntersectionObserver" in window)) {
      targets.forEach(scrambleOne);
      return;
    }
    scrambleIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var t = targets.filter(function (x) { return x.el === entry.target; })[0];
        if (t) scrambleOne(t);
        scrambleIO.unobserve(entry.target);
      });
    }, { threshold: 0.2 });
    targets.forEach(function (t) {
      t.done = false;
      scrambleIO.observe(t.el);
    });
    /* 지금 화면에 보이는 라벨은 즉시 재생 */
    var vh = window.innerHeight || document.documentElement.clientHeight;
    targets.forEach(function (t) {
      var r = t.el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh && r.width > 0) {
        scrambleIO.unobserve(t.el);
        scrambleOne(t);
      }
    });
  }

  function stopScramble() {
    if (scrambleIO) { scrambleIO.disconnect(); scrambleIO = null; }
    restoreAll();
  }

  /* =========================================================
     4) Count-up & Stagger
     ========================================================= */
  var COUNT_SEL = ".cover-stat strong,.reviews-stat strong,.total-bar strong,.pcard-rate b";
  var countEls = [];
  var countIO = null;

  function parseCount(raw) {
    var tokens = [];
    var re = /\d[\d,]*(?:\.\d+)?/g;
    var m;
    while ((m = re.exec(raw))) {
      var txt = m[0];
      var val = parseFloat(txt.replace(/,/g, ""));
      if (!isFinite(val)) continue;
      tokens.push({
        start: m.index, end: m.index + txt.length, val: val,
        dec: (txt.split(".")[1] || "").length, comma: txt.indexOf(",") !== -1
      });
    }
    return tokens;
  }

  function formatCount(v, tok) {
    if (tok.dec > 0) {
      return Number(v).toLocaleString("en-US", { minimumFractionDigits: tok.dec, maximumFractionDigits: tok.dec });
    }
    var n = Math.round(v);
    return tok.comma ? n.toLocaleString("en-US") : String(n);
  }

  function textAt(t, progress) {
    var raw = t.raw, out = "", pos = 0;
    for (var i = 0; i < t.tokens.length; i++) {
      var tok = t.tokens[i];
      out += raw.slice(pos, tok.start);
      out += formatCount(tok.val * progress, tok);
      pos = tok.end;
    }
    out += raw.slice(pos);
    return out;
  }

  function collectCountEls() {
    if (countEls.length) return;
    Array.prototype.forEach.call(document.querySelectorAll(COUNT_SEL), function (el) {
      if (el.closest(".fx-bar")) return;
      var raw = el.textContent;
      var tokens = parseCount(raw);
      if (!tokens.length) return;
      countEls.push({ el: el, raw: raw, tokens: tokens, raf: 0, started: false, done: false });
    });
  }

  function animateCount(t) {
    if (t.done || t.started) return;
    if (!active("countup") || prefersReduce()) { t.el.textContent = t.raw; t.done = true; return; }
    t.started = true;
    var dur = 1150 + Math.random() * 200;
    var start = null;
    function frame(ts) {
      if (!active("countup")) {
        t.el.textContent = t.raw; t.raf = 0; t.started = false; return;
      }
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      t.el.textContent = p >= 1 ? t.raw : textAt(t, eased);
      if (p < 1) {
        t.raf = window.requestAnimationFrame(frame);
      } else {
        t.raf = 0; t.el.textContent = t.raw; t.started = false; t.done = true;
      }
    }
    t.raf = window.requestAnimationFrame(frame);
  }

  function startCountup() {
    collectCountEls();
    if (countIO) { countIO.disconnect(); countIO = null; }
    if (!active("countup") || prefersReduce()) {
      countEls.forEach(function (t) {
        if (t.raf) { window.cancelAnimationFrame(t.raf); t.raf = 0; }
        t.el.textContent = t.raw; t.started = false; t.done = true;
      });
      return;
    }
    countEls.forEach(function (t) {
      if (t.raf) { window.cancelAnimationFrame(t.raf); t.raf = 0; }
      t.started = false; t.done = false;
      t.el.textContent = textAt(t, 0); /* 0에서 시작 */
    });
    if (!("IntersectionObserver" in window)) {
      countEls.forEach(animateCount);
      return;
    }
    countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var t = countEls.filter(function (x) { return x.el === entry.target; })[0];
        if (t) animateCount(t);
        countIO.unobserve(entry.target);
      });
    }, { threshold: 0.25 });
    countEls.forEach(function (t) { countIO.observe(t.el); });
    /* 지금 화면에 보이는 숫자는 즉시 시작 */
    var vh = window.innerHeight || document.documentElement.clientHeight;
    countEls.forEach(function (t) {
      var r = t.el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh && r.width > 0) {
        countIO.unobserve(t.el);
        animateCount(t);
      }
    });
    /* 안전장치: 2.4초가 지나도록 화면에 들어오지 않은 숫자는 원문 그대로 원복 */
    window.setTimeout(function () {
      if (!active("countup")) return;
      countEls.forEach(function (t) {
        if (!t.started && !t.done) t.el.textContent = t.raw;
      });
    }, 2400);
  }

  function syncCountup() {
    collectCountEls();
    if (active("countup") && !prefersReduce()) {
      startCountup();
    } else {
      if (countIO) { countIO.disconnect(); countIO = null; }
      countEls.forEach(function (t) {
        if (t.raf) { window.cancelAnimationFrame(t.raf); t.raf = 0; }
        t.el.textContent = t.raw; t.started = false; t.done = true;
      });
    }
  }

  /* --- Stagger: 형제 .reveal 끼리 0.08s 간격 --- */
  var STAGGER_STEP = 80; /* ms */

  function applyStagger(on) {
    var revs = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    revs.forEach(function (el) {
      if (el.closest(".fx-bar")) return;
      if (el._fxDelayTimer) { window.clearTimeout(el._fxDelayTimer); el._fxDelayTimer = 0; }
      if (!on || !active("countup") || prefersReduce() || el.classList.contains("is-in")) {
        el.style.transitionDelay = "";
        return;
      }
      var idx = 0;
      var sib = el.parentNode ? el.parentNode.children : null;
      if (sib) {
        for (var i = 0; i < sib.length; i++) {
          if (sib[i] === el) break;
          if (sib[i].classList && sib[i].classList.contains("reveal")) idx++;
        }
      }
      el.style.transitionDelay = (Math.min(idx, 8) * STAGGER_STEP) + "ms";
    });
  }

  /* --- 안전장치: 이미 보이거나 지나간 .reveal은 절대 opacity:0으로 멈추지 않게 --- */
  function addReveal(el) {
    el.classList.add("is-in");
    if (el.style.transitionDelay) {
      if (el._fxDelayTimer) window.clearTimeout(el._fxDelayTimer);
      el._fxDelayTimer = window.setTimeout(function () {
        el.style.transitionDelay = "";
        el._fxDelayTimer = 0;
      }, 1500);
    }
  }

  function sweepReveals() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var vw = window.innerWidth || document.documentElement.clientWidth;
    var pending = document.querySelectorAll(".reveal:not(.is-in)");
    for (var i = 0; i < pending.length; i++) {
      var el = pending[i];
      var r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) { addReveal(el); continue; }
      /* 위로 지나간 요소 + 지금 화면 안(가로 스크롤 컨테이너 포함)에 보이는 요소만 */
      if (r.bottom <= 0 || (r.top < vh * 0.97 && r.right > 0 && r.left < vw)) addReveal(el);
    }
  }

  document.addEventListener("transitionend", function (e) {
    var el = e.target;
    if (!el || !el.classList || !el.classList.contains("reveal")) return;
    /* 등장(is-in) 전의 transform 차이(14px→16px)로 인한 transitionend는 무시 */
    if (!el.classList.contains("is-in")) return;
    if (el.style.transitionDelay) {
      el.style.transitionDelay = "";
      if (el._fxDelayTimer) { window.clearTimeout(el._fxDelayTimer); el._fxDelayTimer = 0; }
    }
  }, true);

  /* =========================================================
     5) Tilt & Sheen (포스터 카드 .tg-card)
     ========================================================= */
  var TILT_MAX = 6; /* ±6도 */

  function clearTilt() {
    tgCards.forEach(function (card) {
      card.classList.remove("is-tilting");
      card.classList.remove("is-pressed");
      if (card.style.transform) card.style.transform = "";
      card.style.removeProperty("--fx-mx");
      card.style.removeProperty("--fx-my");
    });
  }

  function tiltAllowed(e) {
    if (!active("tilt") || prefersReduce()) return false;
    var pt = e.pointerType || "mouse";
    return pt === "mouse" || pt === "pen";
  }

  function tiltEnter(e) {
    if (!tiltAllowed(e)) return;
    e.currentTarget.classList.add("is-tilting");
  }

  function tiltMove(e) {
    if (!tiltAllowed(e)) return;
    var card = e.currentTarget;
    var r = card.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    var ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    nx = Math.max(-1, Math.min(1, nx));
    ny = Math.max(-1, Math.min(1, ny));
    card.classList.add("is-tilting");
    card.style.setProperty("--fx-mx", (50 + nx * 46).toFixed(1) + "%");
    card.style.setProperty("--fx-my", (50 + ny * 46).toFixed(1) + "%");
    card.style.transform =
      "perspective(900px) rotateX(" + (-ny * TILT_MAX).toFixed(2) + "deg) rotateY(" + (nx * TILT_MAX).toFixed(2) + "deg)";
  }

  function tiltLeave(e) {
    var card = e.currentTarget;
    card.classList.remove("is-tilting");
    card.style.transform = "";
    card.style.removeProperty("--fx-mx");
    card.style.removeProperty("--fx-my");
  }

  function tiltDown(e) {
    if (!active("tilt") || prefersReduce()) return;
    var pt = e.pointerType || "mouse";
    if (pt === "mouse") return; /* 터치·펜만 눌림 피드백 */
    e.currentTarget.classList.add("is-pressed");
  }

  function tiltUp(e) {
    e.currentTarget.classList.remove("is-pressed");
  }

  tgCards.forEach(function (card) {
    card.addEventListener("pointerenter", tiltEnter, { passive: true });
    card.addEventListener("pointermove", tiltMove, { passive: true });
    card.addEventListener("pointerleave", function (e) {
      e.currentTarget.classList.remove("is-pressed");
      tiltLeave(e);
    }, { passive: true });
    card.addEventListener("pointerdown", tiltDown, { passive: true });
    card.addEventListener("pointerup", tiltUp, { passive: true });
    card.addEventListener("pointercancel", tiltUp, { passive: true });
  });

  /* =========================================================
     6) Magnetic CTA (주요 버튼 자석 효과, 최대 8px)
     ========================================================= */
  var MAG_SEL = ".cover-cta .btn, #siteHeader .btn--kakao, .tg-actions .btn--green, .tg-actions .btn--yellow, .contact-actions .btn";
  var magBtns = [];
  var magRaf = 0, magX = 0, magY = 0, magHas = false;
  var MAG_RADIUS = 44; /* 버튼 바깥 여유(px) */
  var MAG_MAX = 8;

  function collectMag() {
    magBtns = Array.prototype.slice.call(document.querySelectorAll(MAG_SEL)).filter(function (b) {
      return !b.closest(".fx-bar");
    });
  }

  function resetMag() {
    for (var i = 0; i < magBtns.length; i++) {
      magBtns[i].style.transform = "";
      magBtns[i].classList.remove("is-magnetic");
    }
  }

  function magUpdate() {
    magRaf = 0;
    if (!active("magnetic") || prefersReduce() || !magHas) { resetMag(); return; }
    var vh = window.innerHeight || document.documentElement.clientHeight;
    for (var i = 0; i < magBtns.length; i++) {
      var b = magBtns[i];
      var r = b.getBoundingClientRect();
      if (r.width === 0 || r.bottom < -60 || r.top > vh + 60) {
        if (b.classList.contains("is-magnetic")) { b.style.transform = ""; b.classList.remove("is-magnetic"); }
        continue;
      }
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = magX - cx, dy = magY - cy;
      var nx = dx / (r.width / 2 + MAG_RADIUS);
      var ny = dy / (r.height / 2 + MAG_RADIUS);
      var nd = Math.sqrt(nx * nx + ny * ny);
      if (nd < 1) {
        var dist = Math.sqrt(dx * dx + dy * dy);
        var strength = 1 - nd;
        var maxShift = r.height < 46 ? 6 : MAG_MAX;
        var move = strength * maxShift;
        var tx = dist > 0.5 ? (dx / dist) * move : 0;
        var ty = dist > 0.5 ? (dy / dist) * move : 0;
        b.style.transform = "translate(" + tx.toFixed(2) + "px," + ty.toFixed(2) + "px)";
        b.classList.add("is-magnetic");
      } else if (b.classList.contains("is-magnetic")) {
        b.style.transform = "";
        b.classList.remove("is-magnetic");
      }
    }
  }

  function queueMag() {
    if (!magRaf) magRaf = window.requestAnimationFrame(magUpdate);
  }

  document.addEventListener("pointermove", function (e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    magX = e.clientX; magY = e.clientY; magHas = true;
    if (!active("magnetic") || prefersReduce()) return;
    queueMag();
  }, { passive: true });

  document.addEventListener("pointerleave", function () { magHas = false; resetMag(); }, { passive: true });
  window.addEventListener("blur", function () { magHas = false; resetMag(); });

  /* =========================================================
     7) Scroll Progress + 섹션 자동 하이라이트
     ========================================================= */
  var progressFill = document.querySelector(".fx-progress-fill");
  var navItems = [];
  Array.prototype.forEach.call(document.querySelectorAll(".nav a[href^='#']"), function (a) {
    var id = (a.getAttribute("href") || "").slice(1);
    var sec = id ? document.getElementById(id) : null;
    if (sec) navItems.push({ link: a, sec: sec });
  });

  function clearProgress() {
    for (var i = 0; i < navItems.length; i++) navItems[i].link.classList.remove("is-active");
    if (progressFill) progressFill.style.transform = "scaleX(0)";
  }

  function updateProgress() {
    if (!active("progress")) return;
    if (progressFill) {
      var doc = document.documentElement;
      var max = Math.max(1, (doc.scrollHeight || 0) - (window.innerHeight || 0));
      var y = window.pageYOffset || doc.scrollTop || 0;
      var p = Math.max(0, Math.min(1, y / max));
      progressFill.style.transform = "scaleX(" + p.toFixed(4) + ")";
    }
    /* PC 내비: 현재 뷰포트(상단 130px 기준선)에 들어와 있는 마지막 섹션을 하이라이트 */
    var line = 130;
    var current = null;
    for (var i = 0; i < navItems.length; i++) {
      var rect = navItems[i].sec.getBoundingClientRect();
      if (rect.top <= line) current = navItems[i];
    }
    for (var j = 0; j < navItems.length; j++) {
      navItems[j].link.classList.toggle("is-active", navItems[j] === current);
    }
  }

  /* =========================================================
     통합 스크롤 처리 (rAF 1회로 묶음)
     ========================================================= */
  var scrollRaf = 0;
  function onScroll() {
    if (scrollRaf) return;
    scrollRaf = window.requestAnimationFrame(function () {
      scrollRaf = 0;
      paintZoom();
      updateProgress();
      sweepReveals();
      if (magHas && active("magnetic")) queueMag();
    });
  }

  /* =========================================================
     효과 ON / OFF 전환
     ========================================================= */
  function syncSwitchDisabled() {
    var reduced = prefersReduce();
    Object.keys(swEls).forEach(function (k) {
      if (!swEls[k]) return;
      swEls[k].disabled = !state.fx || (k === "scramble" && reduced);
    });
  }

  function setFx(on) {
    state.fx = !!on;
    syncClasses();
    if (swFx) {
      swFx.checked = state.fx;
      var lab = swFx.parentNode.querySelector(".fx-switch-label");
      if (lab) lab.textContent = state.fx ? "전체 ON" : "전체 OFF";
    }
    if (bar) bar.classList.toggle("is-master-off", !state.fx);
    syncSwitchDisabled();
    if (!state.fx) {
      resetZoom();
      stopScramble();
      syncCountup();
      applyStagger(false);
      clearTilt();
      magHas = false; resetMag();
      clearProgress();
      applyRowMode();
    } else {
      paintZoom();
      applyRowMode();
      if (state.scramble) startScramble();
      syncCountup();
      applyStagger(true);
      updateProgress();
    }
    sweepReveals();
  }

  function onSwitch(name) {
    return function () {
      state[name] = swEls[name].checked;
      syncClasses();
      switch (name) {
        case "zoom":
          if (state.zoom && state.fx) paintZoom(); else resetZoom();
          break;
        case "rowFx":
          applyRowMode();
          break;
        case "scramble":
          if (state.scramble && state.fx && !prefersReduce()) startScramble();
          else stopScramble();
          break;
        case "countup":
          syncCountup();
          applyStagger(state.countup);
          break;
        case "tilt":
          if (!state.tilt || !state.fx || prefersReduce()) clearTilt();
          break;
        case "magnetic":
          if (!state.magnetic || !state.fx || prefersReduce()) { magHas = false; resetMag(); }
          break;
        case "progress":
          if (state.progress && state.fx) updateProgress(); else clearProgress();
          break;
        case "sticky":
          /* 레이아웃은 CSS 클래스로만 전환 */
          break;
      }
      sweepReveals();
      updateProgress();
    };
  }

  if (swFx) swFx.addEventListener("change", function () { setFx(swFx.checked); });
  Object.keys(swEls).forEach(function (k) {
    if (swEls[k]) swEls[k].addEventListener("change", onSwitch(k));
  });

  /* ---------- 효과 설정 드로어 ---------- */
  function setDrawer(open) {
    if (!drawer || !drawerBtn) return;
    drawer.hidden = !open;
    drawerBtn.setAttribute("aria-expanded", open ? "true" : "false");
    drawerBtn.textContent = open ? "효과 설정 ▴" : "효과 설정 ▾";
  }

  if (drawerBtn && drawer) {
    drawerBtn.addEventListener("click", function () { setDrawer(drawer.hidden); });
    document.addEventListener("click", function (e) {
      if (drawer.hidden) return;
      var t = e.target;
      if (t && t.closest && (t.closest("#fxDrawer") || t.closest("#fxDrawerBtn"))) return;
      setDrawer(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !drawer.hidden) setDrawer(false);
    });
  }

  /* =========================================================
     초기화
     ========================================================= */
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () {
    onScroll();
    queueSync();
    if (magHas) queueMag();
  }, { passive: true });
  window.addEventListener("load", function () {
    sweepReveals();
    updateProgress();
    queueSync();
  });

  if (mqReduce && mqReduce.addEventListener) {
    mqReduce.addEventListener("change", function () {
      if (prefersReduce()) {
        if (swEls.scramble) { swEls.scramble.checked = false; state.scramble = false; }
        resetZoom(); stopScramble(); clearTilt(); magHas = false; resetMag();
        syncClasses(); syncSwitchDisabled();
        syncCountup(); applyStagger(false);
      } else {
        paintZoom();
        if (state.scramble) startScramble();
        syncCountup(); applyStagger(true);
      }
      updateProgress();
      sweepReveals();
    });
  }
  if (mqMobile && mqMobile.addEventListener) {
    mqMobile.addEventListener("change", function () { applyRowMode(); sweepReveals(); });
  }

  /* 초기 상태 반영 */
  Object.keys(swEls).forEach(function (k) { if (swEls[k]) swEls[k].checked = state[k]; });
  if (swFx) swFx.checked = state.fx;
  syncClasses();
  syncSwitchDisabled();
  collectCountEls();
  collectMag();
  applyRowMode();
  paintZoom();
  syncCarousel();
  if (state.scramble) startScramble();
  syncCountup();
  applyStagger(true);
  updateProgress();
  sweepReveals();
  window.setTimeout(function () { sweepReveals(); updateProgress(); }, 900);
  window.setTimeout(function () { sweepReveals(); updateProgress(); }, 2600);
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
    document.fonts.ready.then(function () { sweepReveals(); updateProgress(); });
  }
})();
