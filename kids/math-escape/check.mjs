// 관문·문제 자체 점검:  node check.mjs
import assert from 'node:assert';
import { TRIPS } from './js/stages/index.js?v=3';
import { ask } from './js/stages/helpers.js?v=3';
import { paintScene } from './js/art.js?v=3';

const stages = TRIPS[0].stages, good = (x, max, where) => {
  assert(Number.isInteger(x.answer) && x.answer >= 0 && x.answer <= max, `${where} 정답 ${x.answer}: ${x.text}`);
  assert(!/[×{}]|undefined|NaN/.test(x.text + x.hint), `${where} 글: ${x.text} / ${x.hint}`);
};
assert.equal(stages.length, 13);
assert.equal(new Set(stages.map((s) => s.id)).size, 13);
stages.forEach((s, i) => {
  assert(paintScene(s.scene).includes('<svg') && !/undefined|NaN/.test(paintScene(s.scene)), s.id + ' 그림');
  for (const h of s.hotspots) for (let n = 0; n < 300; n++) {
    if (h.kind === 'puzzle') for (const lv of ['g1', 'g2']) h.questions[lv].forEach((x) => good(typeof x === 'function' ? x() : x, h.slot == null ? 99 : 9, s.id + '/' + h.id));
    if (h.kind === 'step') for (const lv of ['g1', 'g2', 'together']) {
      const x = ask(i / 12, lv, h.ask);
      if (x.eq) {   // 19 만들기: 완성된 식이 정말 19 인지
        const [left, right] = x.eq.split(' = ');
        good(x, 99, 'elevator');
        assert(x.answer > 0 && right === '19' && eval(left.replaceAll('−', '-')) === 19 && x.text.includes('□'), x.eq);
        continue;
      }
      const m = x.text.match(/\d+/g).map(Number), [a, b] = m.slice(-2);
      good(x, lv === 'g1' ? 20 : 99, s.id + '/' + h.id);
      assert.equal(x.answer, h.ask.op === '+' ? a + b : Math.abs(a - b), x.text);
      assert(x.answer > 0 && (lv !== 'g1' || Math.max(a, b) <= 20), x.text);
    }
  }
});
for (const [lv, r] of [['g1', 0.1], ['g1', 0.9], ['g2', 0.1], ['g2', 0.9]]) for (const op of ['+', '-', '?']) console.log(lv, r, ask(r, lv, { op, pic: '🍊', text: op === '?' ? '{a} → {c}' : `{a} ${op} {b}` }));
console.log('모두 통과');
