// 소리는 모두 그 자리에서 만든다 (음원 파일 없음). 첫 터치 때 켜지고, 무음 모드 방어는 할머니집 게임과 같은 방식
const KEY = 'londonRescue.sound';
let ctx = null, master = null, music = null, noiseBuf = null, silent = null, timer = null, song = null, step = 0, nextAt = 0;
let on = (() => { try { return localStorage.getItem(KEY) !== '0'; } catch { return true; } })();
export const soundOn = () => on;

function silentWav() {
  const n = 4000, v = new DataView(new ArrayBuffer(44 + n)), str = (o, s) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); str(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' }));
}
export function unlock() {
  if (!on || document.hidden) return;
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
      music = ctx.createGain(); music.gain.value = 0.34; music.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      silent = new Audio(silentWav()); silent.loop = true; silent.volume = 0.01;
    }
    if (silent.paused) silent.play().catch(() => {});
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  } catch { /* 소리가 안 나도 게임은 된다 */ }
}
export function setSound(v) {
  on = v;
  try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* 저장 못 해도 괜찮다 */ }
  if (v) unlock(); else { try { silent?.pause(); ctx?.suspend(); speechSynthesis.cancel(); } catch { /* 무시 */ } }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { silent?.pause(); ctx?.suspend(); } else unlock(); });

function tone(f, t = 0, dur = 0.2, vol = 0.15, type = 'triangle', f2 = 0, out = master) {
  if (!ctx || !on) return;
  const at = ctx.currentTime + t, o = ctx.createOscillator(), a = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, at);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + dur);
  a.gain.setValueAtTime(0.0001, at); a.gain.linearRampToValueAtTime(vol, at + 0.012); a.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(a).connect(out); o.start(at); o.stop(at + dur + 0.03);
}
function hiss(t, dur, vol, f, f2 = f, type = 'bandpass', out = master) {
  if (!ctx || !on) return;
  const at = ctx.currentTime + t, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), a = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, at); b.frequency.exponentialRampToValueAtTime(f2, at + dur);
  a.gain.setValueAtTime(vol, at); a.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  s.connect(b).connect(a).connect(out); s.start(at); s.stop(at + dur + 0.03);
}
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const run = (notes, gap, vol = 0.14, dur = 0.22, type) => notes.forEach((m, i) => tone(hz(m), i * gap, dur, vol, type));

export const sfx = {
  tap: () => tone(620, 0, 0.07, 0.09, 'sine', 820),
  right: () => run([76, 79, 84], 0.09, 0.17),
  wrong: () => { tone(300, 0, 0.22, 0.12, 'triangle', 210); tone(230, 0.18, 0.3, 0.12, 'triangle', 160); },
  shot: () => { hiss(0, 0.1, 0.16, 1800, 500); tone(900, 0, 0.13, 0.1, 'square', 300); },
  kick: () => { tone(170, 0, 0.14, 0.34, 'sine', 60); hiss(0, 0.06, 0.16, 900); },
  hit: () => { tone(240, 0, 0.16, 0.2, 'square', 80); hiss(0, 0.16, 0.2, 1400, 300); },
  ouch: () => { tone(360, 0, 0.24, 0.16, 'sawtooth', 120); hiss(0, 0.2, 0.14, 500, 160); },
  zap: () => { hiss(0, 0.3, 0.2, 5200, 900); [0, 0.06, 0.12].forEach((t) => tone(1500, t, 0.08, 0.1, 'sawtooth', 260)); },
  heal: () => run([72, 76, 79, 84, 88], 0.07, 0.11, 0.3, 'sine'),
  free: () => run([79, 83, 86, 91], 0.07, 0.14, 0.3),
  coin: () => run([88, 93], 0.07, 0.12, 0.2, 'square'),
  up: () => run([67, 71, 74, 79, 83, 86], 0.06, 0.14, 0.26),
  charge: () => { tone(110, 0, 1.5, 0.18, 'sawtooth', 880); tone(220, 0, 1.5, 0.12, 'sine', 1760); },
  beam: () => { hiss(0, 1.9, 0.34, 700, 2600); tone(90, 0, 1.9, 0.3, 'sawtooth', 62); tone(740, 0, 1.8, 0.12, 'square', 1180); },
  boom: () => { hiss(0, 1, 0.5, 900, 60, 'lowpass'); tone(90, 0, 0.8, 0.4, 'sine', 30); },
  boss: () => { run([40, 43, 46, 52], 0.15, 0.22, 0.4, 'sawtooth'); hiss(0, 0.8, 0.16, 120, 400, 'lowpass'); },
  rope: () => { hiss(0, 0.18, 0.24, 3000, 700); run([74, 79], 0.1, 0.14); },
  fanfare: () => { run([67, 67, 67, 72, 76, 79, 84], 0.13, 0.17, 0.36); run([48, 55, 60, 64], 0.2, 0.12, 0.6, 'sine'); }
};

// 배경 음악: 8분음표 16칸짜리 짧은 노래 (0 = 쉼)
const SONGS = {
  town: { bpm: 112, lead: [72, 0, 76, 79, 0, 76, 74, 0, 72, 74, 76, 0, 79, 0, 0, 0, 77, 0, 81, 79, 0, 77, 76, 0, 74, 72, 74, 0, 72, 0, 0, 0], bass: [48, 55, 52, 55, 53, 57, 55, 48], drum: 0.5 },
  battle: { bpm: 138, lead: [69, 69, 0, 72, 0, 76, 74, 72, 69, 0, 67, 69, 0, 0, 72, 74, 76, 76, 0, 77, 0, 76, 74, 72, 74, 0, 71, 67, 69, 0, 0, 0], bass: [45, 45, 48, 48, 41, 41, 43, 40], drum: 1 },
  boss: { bpm: 152, lead: [64, 0, 64, 67, 0, 70, 69, 67, 64, 0, 62, 64, 0, 67, 0, 64, 71, 0, 71, 70, 0, 67, 69, 67, 64, 62, 64, 0, 59, 0, 64, 0], bass: [40, 40, 43, 40, 45, 43, 40, 35], drum: 1.2 },
  run: { bpm: 168, lead: [76, 79, 83, 79, 76, 79, 84, 83, 74, 78, 81, 78, 74, 78, 83, 81, 72, 76, 79, 76, 72, 76, 81, 79, 71, 74, 79, 83, 86, 83, 79, 74], bass: [40, 40, 38, 38, 36, 36, 43, 43], drum: 1.1 }
};
function tick() {
  if (!song || !ctx || !on || ctx.state !== 'running') return;
  const s = SONGS[song], beat = 30 / s.bpm;
  if (nextAt < ctx.currentTime - 0.2) nextAt = ctx.currentTime + 0.05;
  for (; nextAt < ctx.currentTime + 0.35; nextAt += beat, step++) {
    const t = Math.max(0, nextAt - ctx.currentTime), i = step % 32, m = s.lead[i];
    if (m) tone(hz(m), t, beat * 1.5, 0.13, 'triangle', 0, music);
    const b = s.bass[Math.floor(i / 4)];
    if (i % 2 === 0) tone(hz(i % 4 ? b + 12 : b), t, beat * 1.6, 0.2, 'triangle', 0, music);
    if (i % 4 === 0) tone(130, t, 0.12, 0.3 * s.drum, 'sine', 46, music);
    if (i % 2 === 1) hiss(t, 0.05, 0.09 * s.drum, 7000, 7000, 'highpass', music);
  }
}
export function playSong(name) { if (song !== name) { song = name; step = 0; nextAt = 0; } timer ||= setInterval(tick, 110); }

// 영어·이탈리아어 읽어 주기 (기기에 그 목소리가 없으면 조용히 넘어간다)
export function speak(list) {
  if (!on || !window.speechSynthesis || !list.length) return;
  try {
    speechSynthesis.cancel();
    const voices = speechSynthesis.getVoices();
    for (const [text, lang] of list) {
      const u = new SpeechSynthesisUtterance(text), two = lang.slice(0, 2);
      const v = voices.find((x) => x.lang.replace('_', '-') === lang) || voices.find((x) => x.lang.slice(0, 2) === two);
      if (voices.length && !v) continue;
      if (v) u.voice = v;
      u.lang = v ? v.lang : lang; u.rate = 0.85;
      speechSynthesis.speak(u);
    }
  } catch { /* 무시 */ }
}
