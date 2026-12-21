// 체스 규칙과 컴퓨터 상대. 칸 번호 = 줄*8 + 열 (0 = a1, 63 = h8). 흰 말은 대문자, 검은 말은 소문자
export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const sqOf = (n) => (n.charCodeAt(1) - 49) * 8 + n.charCodeAt(0) - 97;
export const nameOf = (i) => 'abcdefgh'[i & 7] + ((i >> 3) + 1);
export const colorOf = (pc) => pc && (pc === pc.toUpperCase() ? 'w' : 'b');
const other = (c) => (c === 'w' ? 'b' : 'w');

export function parseFEN(fen) {
  const [pos, turn, cas, ep, half, full] = fen.split(' ');
  const b = Array(64).fill(null);
  pos.split('/').forEach((row, i) => { let f = 0; for (const ch of row) { if (ch >= '1' && ch <= '8') f += +ch; else b[(7 - i) * 8 + f++] = ch; } });
  return { b, turn, cas: cas === '-' ? '' : cas, ep: ep === '-' ? -1 : sqOf(ep), half: +half || 0, full: +full || 1 };
}

const KN = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const KG = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const ROOK = [[1, 0], [-1, 0], [0, 1], [0, -1]], BISHOP = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const at = (f, r) => (f >= 0 && f < 8 && r >= 0 && r < 8 ? r * 8 + f : -1);

// by 쪽 말이 s 칸을 노리고 있나
export function attacked(b, s, by) {
  const f = s & 7, r = s >> 3, W = by === 'w';
  const is = (i, t) => i >= 0 && b[i] === (W ? t.toUpperCase() : t);
  const pr = W ? r - 1 : r + 1;
  if (is(at(f - 1, pr), 'p') || is(at(f + 1, pr), 'p')) return true;
  for (const [x, y] of KN) if (is(at(f + x, r + y), 'n')) return true;
  for (const [x, y] of KG) if (is(at(f + x, r + y), 'k')) return true;
  for (const [dirs, t] of [[ROOK, 'r'], [BISHOP, 'b']]) {
    for (const [x, y] of dirs) {
      for (let k = 1; ; k++) {
        const i = at(f + x * k, r + y * k);
        if (i < 0) break;
        if (b[i]) { if (is(i, t) || is(i, 'q')) return true; break; }
      }
    }
  }
  return false;
}
export const kingSq = (b, c) => b.indexOf(c === 'w' ? 'K' : 'k');
export const inCheck = (s, c = s.turn) => attacked(s.b, kingSq(s.b, c), other(c));

function pseudo(s) {
  const { b } = s, me = s.turn, them = other(me), out = [];
  const add = (from, to, extra) => out.push({ from, to, piece: b[from], cap: b[to], ...extra });
  for (let i = 0; i < 64; i++) {
    const pc = b[i];
    if (!pc || colorOf(pc) !== me) continue;
    const t = pc.toLowerCase(), f = i & 7, r = i >> 3;
    if (t === 'p') {
      const d = me === 'w' ? 1 : -1, last = me === 'w' ? 7 : 0, home = me === 'w' ? 1 : 6;
      const push = (to) => ((to >> 3) === last ? 'qrbn'.split('').forEach((x) => add(i, to, { promo: me === 'w' ? x.toUpperCase() : x })) : add(i, to));
      const one = at(f, r + d);
      if (one >= 0 && !b[one]) {
        push(one);
        const two = at(f, r + 2 * d);
        if (r === home && !b[two]) add(i, two, { double: true });
      }
      for (const x of [-1, 1]) {
        const to = at(f + x, r + d);
        if (to < 0) continue;
        if (b[to] && colorOf(b[to]) === them) push(to);
        else if (to === s.ep) add(i, to, { ep: true, cap: me === 'w' ? 'p' : 'P' });
      }
    } else if (t === 'n' || t === 'k') {
      for (const [x, y] of t === 'n' ? KN : KG) {
        const to = at(f + x, r + y);
        if (to >= 0 && colorOf(b[to]) !== me) add(i, to);
      }
      const base = me === 'w' ? 0 : 56, [K, Q, R] = me === 'w' ? ['K', 'Q', 'R'] : ['k', 'q', 'r'];
      if (t === 'k' && i === base + 4 && !attacked(b, i, them)) {
        if (s.cas.includes(K) && b[base + 7] === R && !b[base + 5] && !b[base + 6] && !attacked(b, base + 5, them) && !attacked(b, base + 6, them)) add(i, base + 6, { castle: 'K' });
        if (s.cas.includes(Q) && b[base] === R && !b[base + 1] && !b[base + 2] && !b[base + 3] && !attacked(b, base + 3, them) && !attacked(b, base + 2, them)) add(i, base + 2, { castle: 'Q' });
      }
    } else {
      for (const [x, y] of t === 'r' ? ROOK : t === 'b' ? BISHOP : [...ROOK, ...BISHOP]) {
        for (let k = 1; ; k++) {
          const to = at(f + x * k, r + y * k);
          if (to < 0) break;
          if (!b[to]) add(i, to);
          else { if (colorOf(b[to]) === them) add(i, to); break; }
        }
      }
    }
  }
  return out;
}

export function play(s, m) {
  const b = s.b.slice(), me = s.turn, base = me === 'w' ? 0 : 56;
  b[m.to] = m.promo || b[m.from]; b[m.from] = null;
  if (m.ep) b[m.to + (me === 'w' ? -8 : 8)] = null;
  if (m.castle) { const [rf, rt] = m.castle === 'K' ? [7, 5] : [0, 3]; b[base + rt] = b[base + rf]; b[base + rf] = null; }
  let cas = s.cas;
  for (const [sq, chars] of [[4, 'KQ'], [60, 'kq'], [0, 'Q'], [7, 'K'], [56, 'q'], [63, 'k']]) {
    if (m.from === sq || m.to === sq) for (const ch of chars) cas = cas.replace(ch, '');
  }
  return { b, turn: other(me), cas, ep: m.double ? (m.from + m.to) / 2 : -1, half: m.piece.toLowerCase() === 'p' || m.cap ? 0 : s.half + 1, full: s.full + (me === 'b' ? 1 : 0) };
}

export const legal = (s) => pseudo(s).filter((m) => !inCheck(play(s, m), s.turn));
export const moveKey = (m) => nameOf(m.from) + nameOf(m.to) + (m.promo ? m.promo.toLowerCase() : '');
const posKey = (s) => s.b.map((x) => x || '.').join('') + s.turn + s.cas + s.ep;

export function perft(s, d) {
  if (!d) return 1;
  let n = 0;
  for (const m of legal(s)) n += perft(play(s, m), d - 1);
  return n;
}

// 한 판의 기록 (되돌리기·이어하기·같은 자리 세 번 판정)
export class Game {
  constructor(fen = START) { this.s = parseFEN(fen); this.hist = []; this.keys = [posKey(this.s)]; }
  moves() { return legal(this.s); }
  move(m) { this.hist.push({ s: this.s, m }); this.s = play(this.s, m); this.keys.push(posKey(this.s)); }
  undo() { const h = this.hist.pop(); if (h) { this.s = h.s; this.keys.pop(); } return h; }
  byKey(k) { return this.moves().find((m) => moveKey(m) === k); }
  status() {
    const s = this.s;
    if (!legal(s).length) return inCheck(s) ? 'mate' : 'stalemate';
    if (s.half >= 100) return 'fifty';
    const k = this.keys[this.keys.length - 1];
    if (this.keys.filter((x) => x === k).length >= 3) return 'repeat';
    const rest = s.b.filter((x) => x && x.toLowerCase() !== 'k');
    if (!rest.length || (rest.length === 1 && 'nNbB'.includes(rest[0]))) return 'material';
    return inCheck(s) ? 'check' : 'play';
  }
}

// ---- 컴퓨터 상대 ----
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
// 자리 점수 (흰 말 기준, 8번째 줄부터 1번째 줄 순서)
const PST = {
  p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20]
};
// 차례인 쪽 기준 점수
export function evaluate(s) {
  let v = 0;
  for (let i = 0; i < 64; i++) {
    const pc = s.b[i];
    if (!pc) continue;
    const t = pc.toLowerCase(), w = pc !== t, idx = w ? (7 - (i >> 3)) * 8 + (i & 7) : i;
    v += (w ? 1 : -1) * (VAL[t] + PST[t][idx]);
  }
  return s.turn === 'w' ? v : -v;
}
const MATE = 100000;
const order = (ms) => ms.sort((a, z) => (z.cap ? VAL[z.cap.toLowerCase()] * 10 - VAL[z.piece.toLowerCase()] : 0) + (z.promo ? 800 : 0) - ((a.cap ? VAL[a.cap.toLowerCase()] * 10 - VAL[a.piece.toLowerCase()] : 0) + (a.promo ? 800 : 0)));

function quiesce(s, alpha, beta, q) {
  const stand = evaluate(s);
  if (stand >= beta || !q) return stand;
  if (stand > alpha) alpha = stand;
  for (const m of order(legal(s).filter((x) => x.cap || x.promo))) {
    const v = -quiesce(play(s, m), -beta, -alpha, q - 1);
    if (v >= beta) return v;
    if (v > alpha) alpha = v;
  }
  return alpha;
}
function search(s, d, alpha, beta, ply, q) {
  const ms = legal(s);
  if (!ms.length) return inCheck(s) ? -MATE + ply : 0;
  if (!d) return quiesce(s, alpha, beta, q);
  for (const m of order(ms)) {
    const v = -search(play(s, m), d - 1, -beta, -alpha, ply + 1, q);
    if (v >= beta) return v;
    if (v > alpha) alpha = v;
  }
  return alpha;
}

// 0 왕초보 · 1 초보 · 2 중급
export const LEVELS = [
  { name: '왕초보', depth: 0, q: 0, noise: 0, random: 0.7 },
  { name: '초보', depth: 2, q: 0, noise: 90, random: 0.08 },
  { name: '중급', depth: 3, q: 4, noise: 18, random: 0 }
];
export function think(game, lv, rnd = Math.random) {
  const L = LEVELS[lv], s = game.s, ms = game.moves();
  if (!ms.length) return null;
  // 한 수에 끝나는 체크메이트는 누구라도 본다 (아이 앞에서 너무 바보 같지 않게)
  const mate = ms.find((m) => { const n = play(s, m); return !legal(n).length && inCheck(n); });
  if (mate) return mate;
  if (rnd() < L.random) return ms[Math.floor(rnd() * ms.length)];
  let best = null, bestV = -Infinity;
  for (const m of order(ms)) {
    const n = play(s, m);
    const v = (L.depth ? -search(n, L.depth - 1, -MATE - 1, MATE + 1, 1, L.q) : -evaluate(n)) + rnd() * L.noise;
    if (v > bestV) { bestV = v; best = m; }
  }
  return best;
}
