// 스스로 점검: node kids/rian-chess/check.mjs
import assert from 'node:assert/strict';
import { START, parseFEN, perft, Game, think, play, legal, inCheck, moveKey } from './js/engine.js';
import { CHARS } from './js/chars.js';

// 1) 규칙: 알려진 수 세기 결과와 같아야 한다 (캐슬링·앙파상·승진 포함)
const cases = [
  [START, [20, 400, 8902]],
  ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', [48, 2039, 97862]],
  ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', [14, 191, 2812, 43238]],
  ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', [6, 264, 9467]]
];
for (const [fen, want] of cases) want.forEach((n, i) => assert.equal(perft(parseFEN(fen), i + 1), n, `${fen} 깊이 ${i + 1}`));

// 2) 끝 판정
const st = (fen) => { const g = new Game(fen); return g.status(); };
assert.equal(st('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1'), 'mate');
assert.equal(st('7k/8/6Q1/8/8/8/8/K7 b - - 0 1'), 'stalemate');
assert.equal(st('7k/8/8/8/8/8/8/K5N1 w - - 0 1'), 'material');
assert.equal(st('4k3/8/8/8/8/8/8/4K2R b K - 0 1'), 'play');
const rep = new Game('4k3/8/8/8/8/8/8/R3K3 w - - 0 1');
for (const k of ['a1a2', 'e8d8', 'a2a1', 'd8e8', 'a1a2', 'e8d8', 'a2a1', 'd8e8']) rep.move(rep.byKey(k));
assert.equal(rep.status(), 'repeat');
rep.undo(); assert.notEqual(rep.status(), 'repeat');

// 3) 컴퓨터: 한 수 메이트는 모든 난이도가 둔다. 중급은 공짜 퀸을 먹는다
const scholar = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 1';
for (const lv of [0, 1, 2]) assert.equal(moveKey(think(new Game(scholar), lv)), 'f3f7');
assert.equal(moveKey(think(new Game('4k3/8/8/3q4/8/8/3R4/4K3 w - - 0 1'), 2)), 'd2d5');

// 4) 컴퓨터끼리 끝까지: 중급이 왕초보를 이기고, 한 수 생각이 너무 오래 걸리지 않는다
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const results = [];
let slow = 0;
for (let n = 0; n < 4; n++) {
  const g = new Game();
  while (!['mate', 'stalemate', 'fifty', 'repeat', 'material'].includes(g.status()) && g.hist.length < 300) {
    const lv = g.s.turn === 'w' ? 2 : 0, t = performance.now();
    g.move(think(g, lv, rnd));
    if (lv === 2) slow = Math.max(slow, performance.now() - t);
  }
  results.push(g.status() === 'mate' && g.s.turn === 'b' ? '중급승' : g.status());
}
assert.ok(results.filter((x) => x === '중급승').length >= 3, results.join(','));
assert.ok(slow < 2500, `중급 한 수 ${slow}ms`);

// 5) 캐릭터 10명, 표정 5가지가 모두 그려진다
assert.equal(CHARS.length, 10);
for (const ch of CHARS) for (const m of ['idle', 'shock', 'laugh', 'cry', 'win']) {
  const svg = ch.face(m);
  assert.ok(svg.startsWith('<svg') && !svg.includes('undefined') && !svg.includes('NaN'), `${ch.id} ${m}`);
}
void play; void legal; void inCheck;
console.log(`규칙·끝 판정·컴퓨터 상대·캐릭터 모두 통과 (중급 대 왕초보 ${results.join(', ')}, 가장 오래 생각 ${Math.round(slow)}ms)`);
