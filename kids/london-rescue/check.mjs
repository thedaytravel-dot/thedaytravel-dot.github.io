// 자가 점검: node check.mjs  — 문제·이야기·그림·난이도에 구멍이 없는지 본다
import assert from 'node:assert/strict';
import { THEMES, THEME_ORDER, PHRASES, HANGUL, makeQuestion, quizDeck } from './js/quiz.js';
import * as T from './js/story.js';
import { MOB_IDS, BOSS_IDS, mob, boss } from './js/art-foes.js';
import { PEOPLE, person } from './js/art-people.js';
import { SCENE_IDS, scene } from './js/art-scenes.js';

// 낱말: 영어가 겹치지 않고 칸이 다 차 있다
const words = Object.values(THEMES).flat();
assert.equal(new Set(words.map((w) => w.en)).size, words.length);
for (const w of words) assert.ok(w.pic && w.en && w.it && w.ko, JSON.stringify(w));
assert.equal(THEME_ORDER.length, 9);
for (const x of [...PHRASES, ...HANGUL]) assert.equal(new Set([x.right, ...x.wrong]).size, 3, x.ask);

// 어떤 챕터·난이도에서도 문제는 답이 하나뿐이고 풀 수 있다
for (let ch = 0; ch < 10; ch++) for (const lv of ['g1', 'g2']) for (const kind of ['word', 'pair', 'phrase', 'math', 'hangul']) for (let i = 0; i < 60; i++) {
  const q = makeQuestion(kind, ch, lv);
  assert.ok(q.title && q.explain && !/undefined|NaN|\{[abc]\}/.test(q.title + q.explain), q.title + q.explain);
  if (q.number) assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 1000);
  else if (q.rows) q.rows.forEach((r, k) => { assert.equal(new Set(r.options).size, 3); assert.equal(r.options[q.answers[k]], k ? q.word.en : q.word.it); });
  else { assert.equal(new Set(q.options).size, q.options.length); assert.ok(q.options[q.answer]); }
}
// 틀린 낱말은 나중에 다시 나온다
const d = quizDeck(0), first = d.next('g1');
d.missed(first);
assert.ok(Array.from({ length: 12 }, () => d.next('g1')).some((q) => q.word === first.word));

// 챕터마다 몹 4·보스 1·배경·대사가 있고, 말하는 사람과 그림이 모두 있다
const sayers = [...PEOPLE, 'smog', 'talk', 'boss'];
assert.equal(T.CHAPTERS.length, 10);
assert.equal(new Set(T.CHAPTERS.map((c) => c.boss.id)).size, 10);
for (const c of T.CHAPTERS) { assert.equal(c.mobs.length, 4); c.mobs.forEach((m) => assert.ok(MOB_IDS.includes(m), m)); assert.ok(BOSS_IDS.includes(c.boss.id) && SCENE_IDS.includes(c.id)); }
for (const [who, line, sc, people] of [T.PROLOGUE, T.RESCUED, T.ENDING, ...T.CHAPTERS.flatMap((c) => [c.intro, c.talk, c.outro])].flat()) {
  assert.ok(sayers.includes(who) && line, who); if (sc) assert.ok(SCENE_IDS.includes(sc), sc);
  if (people) people.split(' ').forEach((p) => assert.ok(sayers.includes(p), p));
}
for (const art of [...MOB_IDS.map(mob), ...BOSS_IDS.map(boss), ...SCENE_IDS.map(scene), ...PEOPLE.flatMap((p) => [0, 1, 2, 3].map((tier) => person(p, { tier, tied: tier % 2 })))]) assert.ok(!/undefined|NaN|\[object/.test(art), art.match(/.{60}(undefined|NaN|\[object).{20}/)?.[0]);

// 난이도: 85% 맞히면서 포인트로 강화해 나가면 문제 수가 챕터마다 너무 많거나 적지 않다 / 강화를 안 해도 깰 수 있다
function play(upgrade) {
  const lv = { rian: 1, jay: 1, rabbit: 1, bolt: 1 }, counts = [];
  let pts = 0;
  for (let ch = 0; ch < 10; ch++) {
    let n = 0, streak = 0;
    const fight = (hp, isBoss) => { while (hp > (isBoss ? T.beamPower(lv) : 0)) { n++; if (n % 7 === 6) { streak = 0; continue; } pts += 2; hp -= T.attack(n % 2 ? lv.rian : lv.jay); if (++streak % 3 === 0) hp -= T.zap(lv.bolt); } };
    for (let m = 0; m < 4; m++) { fight(T.mobHp(ch)); pts += T.mobPoints(ch); }
    fight(T.bossHp(ch), true); pts += T.bossPoints(ch); counts.push(n);
    for (;;) { const k = Object.keys(lv).sort((a, b) => lv[a] - lv[b])[0]; if (!upgrade || lv[k] >= 10 || pts < T.upgradeCost(lv[k])) break; pts -= T.upgradeCost(lv[k]); lv[k]++; }
  }
  return counts;
}
const up = play(true), no = play(false);
assert.ok(up.every((n) => n >= 8 && n <= 22), `강화할 때 챕터별 문제 수 ${up}`);
console.log('챕터별 문제 수(강화함)', up.join(' '), '/ (강화 안 함)', no.join(' '));
console.log(`낱말 ${words.length} · 표현 ${PHRASES.length} · 한글 ${HANGUL.length} — 모두 통과`);
