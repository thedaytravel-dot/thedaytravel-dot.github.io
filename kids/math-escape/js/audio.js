// ─────────────────────────────────────────────────────────────
//  Web Audio API 효과음 합성기 (외부 음원 파일 없이 소리를 만든다)
//  · 정답 딩동, 문 열림, 비행기 이륙, 팡파레, 버튼 소리 …
//  · iOS/Android 무음 모드 방어:
//      1) 첫 터치에서 AudioContext 를 만들고 resume()
//      2) 아주 작은 무음 <audio> 루프를 함께 재생해 iOS 를 '재생(playback)' 세션으로 전환
//         → 측면 무음 스위치가 켜져 있어도 효과음이 들린다
//      3) navigator.audioSession.type = 'playback' (지원 브라우저)
//  · 어떤 이유로 소리가 나지 않아도 게임 진행에는 영향이 없다.
// ─────────────────────────────────────────────────────────────

export const AudioFx = (() => {
  let ctx = null;
  let master = null;
  let noiseBuf = null;
  let silentEl = null;
  let silentUrl = null;
  let unlockedOnce = false;

  let enabled = (() => {
    try { return localStorage.getItem('mathEscape.sound') !== '0'; } catch { return true; }
  })();

  // 0.5초짜리 무음 WAV (8kHz, 8-bit mono) 를 그 자리에서 만든다
  function makeSilentWavUrl() {
    const sr = 8000;
    const n = sr * 0.5;
    const buf = new ArrayBuffer(44 + n);
    const v = new DataView(buf);
    const str = (off, s) => { for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i)); };
    str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVE');
    str(12, 'fmt '); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);          // PCM
    v.setUint16(22, 1, true);          // mono
    v.setUint32(24, sr, true);
    v.setUint32(28, sr, true);
    v.setUint16(32, 1, true);          // block align
    v.setUint16(34, 8, true);          // bits per sample
    str(36, 'data'); v.setUint32(40, n, true);
    for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  }

  function ensureCtx() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.85;
      master.connect(ctx.destination);
      // white noise buffer (1초)
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch {
      ctx = null;
    }
    return ctx;
  }

  // 사용자가 처음 화면을 터치할 때 호출 → 오디오 잠금 해제
  function unlock() {
    const c = ensureCtx();
    if (!c) return;
    try {
      if (navigator.audioSession && navigator.audioSession.type !== 'playback') {
        navigator.audioSession.type = 'playback';
      }
    } catch { /* ignore */ }
    if (!silentEl) {
      try {
        silentUrl = silentUrl || makeSilentWavUrl();
        silentEl = new Audio(silentUrl);
        silentEl.loop = true;
        silentEl.volume = 0.01;
        silentEl.setAttribute('playsinline', '');
        silentEl.setAttribute('aria-hidden', 'true');
        const p = silentEl.play();
        if (p && p.catch) p.catch(() => {});
      } catch { /* ignore */ }
    } else if (silentEl.paused) {
      const p = silentEl.play();
      if (p && p.catch) p.catch(() => {});
    }
    if (c.state !== 'running') {
      const p = c.resume();
      if (p && p.catch) p.catch(() => {});
    }
    unlockedOnce = true;
  }

  function isReady() {
    return !!(ctx && ctx.state === 'running');
  }

  function setEnabled(v) {
    enabled = !!v;
    try { localStorage.setItem('mathEscape.sound', enabled ? '1' : '0'); } catch { /* ignore */ }
    if (!enabled) {
      try { if (silentEl) silentEl.pause(); } catch { /* ignore */ }
    } else {
      unlock();
      if (silentEl) { const p = silentEl.play(); if (p && p.catch) p.catch(() => {}); }
    }
  }

  // ── 소리 기본 부품 ──────────────────────────────────────────
  function tone({ freq, freqEnd, type = 'sine', start = 0, dur = 0.2, vol = 0.16, attack = 0.008 }) {
    if (!ctx || !enabled) return;
    try {
      const t0 = ctx.currentTime + start;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), t0);
      if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + Math.min(attack, dur * 0.4));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);
    } catch { /* ignore */ }
  }

  function noise({ start = 0, dur = 0.2, vol = 0.12, type = 'lowpass', freq = 1000, freqEnd = null, q = 0.8 }) {
    if (!ctx || !enabled || !noiseBuf) return;
    try {
      const t0 = ctx.currentTime + start;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;
      const filt = ctx.createBiquadFilter();
      filt.type = type;
      filt.Q.value = q;
      filt.frequency.setValueAtTime(Math.max(30, freq), t0);
      if (freqEnd) filt.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), t0 + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.03, dur * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filt);
      filt.connect(g);
      g.connect(master);
      src.start(t0);
      src.stop(t0 + dur + 0.05);
    } catch { /* ignore */ }
  }

  // ── 효과음 목록 ─────────────────────────────────────────────
  const sfx = {
    /** 버튼 톡 */
    tap() {
      tone({ freq: 720, type: 'triangle', dur: 0.06, vol: 0.07 });
    },
    /** 숫자 키패드 뚝 */
    tick() {
      tone({ freq: 940, type: 'square', dur: 0.035, vol: 0.04 });
    },
    /** 물건 획득 뿅 */
    pop() {
      tone({ freq: 480, freqEnd: 980, type: 'sine', dur: 0.14, vol: 0.13 });
      tone({ freq: 960, freqEnd: 1560, type: 'triangle', start: 0.05, dur: 0.12, vol: 0.06 });
    },
    /** 정답 딩동 */
    correct() {
      // 딩(E5) - 동(C6) + 반짝
      tone({ freq: 659.25, type: 'triangle', start: 0, dur: 0.34, vol: 0.2 });
      tone({ freq: 1318.5, type: 'sine', start: 0, dur: 0.28, vol: 0.06 });
      tone({ freq: 1046.5, type: 'triangle', start: 0.13, dur: 0.5, vol: 0.2 });
      tone({ freq: 2093, type: 'sine', start: 0.13, dur: 0.4, vol: 0.05 });
      tone({ freq: 1567.98, type: 'sine', start: 0.26, dur: 0.34, vol: 0.07 });
      tone({ freq: 2093, type: 'sine', start: 0.34, dur: 0.3, vol: 0.05 });
    },
    /** 오답 삐빅 */
    wrong() {
      tone({ freq: 190, type: 'square', start: 0, dur: 0.14, vol: 0.1 });
      tone({ freq: 150, type: 'square', start: 0.16, dur: 0.2, vol: 0.1 });
    },
    /** 반짝 */
    star() {
      [1318.5, 1567.98, 2093].forEach((f, i) =>
        tone({ freq: f, type: 'sine', start: i * 0.06, dur: 0.22, vol: 0.07 }));
    },
    /** 휙- 지나가는 소리 */
    whoosh() {
      noise({ dur: 0.35, vol: 0.1, type: 'bandpass', freq: 380, freqEnd: 1400, q: 0.9 });
    },
    /** 여행 가방/열쇠 딸깍 + 짤랑 */
    unlock() {
      noise({ dur: 0.035, vol: 0.16, type: 'highpass', freq: 2500 });
      tone({ freq: 150, freqEnd: 70, type: 'sine', start: 0.03, dur: 0.16, vol: 0.24 });
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone({ freq: f, type: 'triangle', start: 0.2 + i * 0.07, dur: 0.32, vol: 0.14 }));
    },
    /** 여행 가방 지퍼 + 딸깍 */
    bagOpen() {
      noise({ dur: 0.28, vol: 0.1, type: 'bandpass', freq: 1800, freqEnd: 900, q: 2 });
      sfx.unlock();
    },
    /** 문이 열리는 소리 (삐걱 + 따뜻한 종소리) */
    doorOpen() {
      tone({ freq: 190, freqEnd: 120, type: 'sawtooth', start: 0, dur: 0.5, vol: 0.06, attack: 0.05 });
      noise({ start: 0.05, dur: 0.45, vol: 0.05, type: 'bandpass', freq: 700, freqEnd: 300, q: 3 });
      noise({ start: 0.5, dur: 0.04, vol: 0.16, type: 'highpass', freq: 2200 });
      tone({ freq: 110, freqEnd: 60, type: 'sine', start: 0.52, dur: 0.2, vol: 0.22 });
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
        tone({ freq: f, type: 'triangle', start: 0.62 + i * 0.08, dur: 0.45, vol: 0.13 }));
    },
    /** 게이트 문 활짝 */
    gateOpen() {
      noise({ dur: 0.3, vol: 0.12, type: 'bandpass', freq: 300, freqEnd: 1200, q: 1 });
      sfx.unlock();
    },
    /** 비행기 이륙! (엔진 굉음 + 상승 + 종소리) */
    takeoff() {
      noise({ dur: 2.1, vol: 0.2, type: 'bandpass', freq: 160, freqEnd: 2400, q: 0.7 });
      tone({ freq: 62, freqEnd: 130, type: 'sawtooth', start: 0, dur: 1.9, vol: 0.09, attack: 0.2 });
      tone({ freq: 220, freqEnd: 880, type: 'triangle', start: 0.3, dur: 1.6, vol: 0.06, attack: 0.2 });
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone({ freq: f, type: 'triangle', start: 1.7 + i * 0.07, dur: 0.4, vol: 0.12 }));
    },
    /** 공항버스 문 열림 (칙- 삑삑) */
    busOpen() {
      noise({ dur: 0.35, vol: 0.16, type: 'highpass', freq: 1800 });
      tone({ freq: 880, type: 'square', start: 0.15, dur: 0.1, vol: 0.06 });
      tone({ freq: 880, type: 'square', start: 0.3, dur: 0.1, vol: 0.06 });
      sfx.unlock();
    },
    /** 관문 클리어 팡파레 */
    fanfare() {
      const melody = [
        [523.25, 0.00, 0.16], [659.25, 0.14, 0.16], [783.99, 0.28, 0.16], [1046.5, 0.42, 0.34],
        [783.99, 0.74, 0.14], [1046.5, 0.88, 0.2], [1318.51, 1.06, 0.5]
      ];
      melody.forEach(([f, s, d]) => {
        tone({ freq: f, type: 'triangle', start: s, dur: d + 0.12, vol: 0.16 });
        tone({ freq: f / 2, type: 'sine', start: s, dur: d + 0.1, vol: 0.08 });
      });
      [261.63, 329.63, 392.0].forEach((f) =>
        tone({ freq: f, type: 'sine', start: 1.06, dur: 0.8, vol: 0.08 }));
      [1567.98, 2093, 2637].forEach((f, i) =>
        tone({ freq: f, type: 'sine', start: 1.2 + i * 0.07, dur: 0.35, vol: 0.05 }));
      noise({ start: 0.0, dur: 0.5, vol: 0.03, type: 'bandpass', freq: 3000, q: 2 });
    },
    /** 관문 통과 짧은 축하 */
    stageClear() {
      sfx.correct();
      [1318.5, 1567.98, 2093].forEach((f, i) =>
        tone({ freq: f, type: 'sine', start: 0.42 + i * 0.08, dur: 0.3, vol: 0.07 }));
    }
  };

  // 첫 사용자 제스처마다 잠금 해제를 다시 시도 (모바일 브라우저는 제스처 안에서만 재생 허용)
  if (typeof window !== 'undefined') {
    const kick = () => { if (!isReady() || !silentEl) unlock(); };
    ['pointerdown', 'touchstart', 'keydown'].forEach((ev) =>
      window.addEventListener(ev, kick, { passive: true }));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && ctx && ctx.state === 'suspended') {
        const p = ctx.resume(); if (p && p.catch) p.catch(() => {});
      }
    });
  }

  return {
    unlock,
    isReady,
    get enabled() { return enabled; },
    setEnabled,
    get unlockedOnce() { return unlockedOnce; },
    ...sfx
  };
})();
