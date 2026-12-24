/* =========================================================
   /preview-effects/ 전용 — 홈페이지 웹 효과 비교 미리보기 스크립트
   1) Scroll Zoom-in  : 첫 화면 커버 이미지 1.00 → 1.07 (transform: scale)
   2) Horizontal Scroll: 투어 카드 모바일 스냅 / PC 화살표·그리드 토글
   3) Text Scramble   : 영문 데코 라벨에만 적용 (한국어·가격·안내문 절대 제외)
   ========================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  var mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mqMobile = window.matchMedia("(max-width: 640px)");
  function prefersReduce() { return mqReduce.matches; }
  function isMobile() { return mqMobile.matches; }

  /* ---------- 상태 (기본값: 효과 ON, 스크램블 OFF, PC 가로 보기) ---------- */
  var state = { fx: true, scramble: false, row: true };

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
  var swFx = document.getElementById("fxSwitchOn");
  var swScramble = document.getElementById("fxSwitchScramble");

  /* =========================================================
     1) 첫 화면 Scroll Zoom-in
     ========================================================= */
  var MAX_ZOOM = 0.07; /* 1.00 → 1.07 */
  var zoomTicking = false;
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
    zoomTicking = false;
    if (!state.fx || prefersReduce() || !cover || !coverImgs.length) { resetZoom(); return; }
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

  function onScroll() {
    if (zoomTicking) return;
    zoomTicking = true;
    window.requestAnimationFrame(paintZoom);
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
    var rowMode = isMobile() || state.row;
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
    if (state.fx && state.row) tgrid.classList.add("is-fx-row");
    else tgrid.classList.remove("is-fx-row");
    if (rowToggle) rowToggle.textContent = state.row ? "그리드로 보기" : "가로로 보기";
    if (rowToggle) rowToggle.setAttribute("aria-pressed", state.row ? "true" : "false");
    queueSync();
  }

  if (tgrid) tgrid.addEventListener("scroll", queueSync, { passive: true });
  if (prevBtn) prevBtn.addEventListener("click", function () { stepCarousel(-1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { stepCarousel(1); });
  if (rowToggle) rowToggle.addEventListener("click", function () {
    state.row = !state.row;
    applyRowMode();
  });

  /* =========================================================
     3) Text Scramble — 영문 데코 라벨 전용
     ========================================================= */
  var SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=/<>";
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
    if (!state.fx || !state.scramble || prefersReduce()) return;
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
      if (!state.fx || !state.scramble) { t.el.textContent = raw; t.el.classList.remove("fx-scrambling"); t.raf = 0; return; }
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
    if (!state.fx || !state.scramble || prefersReduce()) return;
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
     효과 ON / OFF 전환
     ========================================================= */
  function setFx(on) {
    state.fx = !!on;
    root.classList.toggle("fx-on", state.fx);
    if (swFx) {
      swFx.checked = state.fx;
      var lab = swFx.parentNode.querySelector(".fx-switch-label");
      if (lab) lab.textContent = state.fx ? "효과 ON" : "효과 OFF";
    }
    if (!state.fx) {
      resetZoom();
      stopScramble();
      if (state.scramble && swScramble) { swScramble.checked = false; state.scramble = false; }
    } else {
      zoomTicking = false;
      paintZoom();
      applyRowMode();
      if (state.scramble) startScramble();
    }
  }

  function setScramble(on) {
    state.scramble = !!on;
    if (swScramble) swScramble.checked = state.scramble;
    if (state.scramble && state.fx && !prefersReduce()) startScramble();
    else stopScramble();
  }

  if (swFx) swFx.addEventListener("change", function () { setFx(swFx.checked); });
  if (swScramble) swScramble.addEventListener("change", function () { setScramble(swScramble.checked); });

  /* =========================================================
     초기화
     ========================================================= */
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () {
    onScroll();
    queueSync();
  }, { passive: true });
  if (mqReduce && mqReduce.addEventListener) {
    mqReduce.addEventListener("change", function () {
      if (prefersReduce()) { resetZoom(); stopScramble(); if (swScramble) swScramble.checked = false; state.scramble = false; }
      else if (state.fx) { paintZoom(); if (state.scramble) startScramble(); }
    });
  }
  if (mqMobile && mqMobile.addEventListener) {
    mqMobile.addEventListener("change", function () { applyRowMode(); });
  }

  /* prefers-reduced-motion 사용자에게는 스크램블 스위치를 안내 문구로 */
  if (prefersReduce() && swScramble) {
    swScramble.disabled = true;
    var scLab = swScramble.parentNode.querySelector(".fx-switch-label");
    if (scLab) scLab.textContent = "스크램블(모션 off)";
  }

  applyRowMode();
  paintZoom();
  syncCarousel();
})();
