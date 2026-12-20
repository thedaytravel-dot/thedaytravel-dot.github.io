// 스테이지 데이터를 쓰기 쉽게 도와주는 작은 도구들 (문제는 덧셈·뺄셈만 낸다)
//
// 1) q(문제, 정답, 힌트) : 정해진 수학 문제 한 개.
//    - 첫째/둘째/셋째 자리 같은 '비밀번호 숫자' 문제는 정답이 0~9 한 자리여야 한다.
// 2) code(글, 그림)      : 정답이 늘 한 자리(1~9)인 뺄셈. 숫자는 매번 바뀐다. 글 속 {a} − {b}
//    - code(...).g1 은 10~18 에서 빼기, code(...).g2 는 두 자리 − 두 자리
// 3) ask(단계, 난이도, 물음) : 걸어가는 관문의 문제. 물음 = { op:'+', text, pic }
//    - '+' : {a} + {b}   '-' : {a} − {b}   '?' : {a} 에서 {c} 가 되려면 얼마나 더?

export const q = (text, answer, hint) => ({
  text: String(text).trim(),
  answer: Number(answer),
  hint: String(hint || '').trim(),
});

export const int = (rng, lo, hi) => Math.round(lo) + Math.floor(rng() * (Math.round(hi) - Math.round(lo) + 1));

export const eul = (n) => n + ([2, 4, 5, 9].includes(n % 10) ? '를' : '을');   // 3을, 4를

// 어떻게 풀지 알려 주는 힌트. 작은 수는 그림으로도 보여 준다.
function addHint(a, b, pic) {
  const up = 10 - (a % 10), tens = b - (b % 10), ones = b % 10;
  const how = tens ? `${a}에 ${eul(tens)} 먼저 더하면 ${a + tens}!` + (ones ? ` 남은 ${ones}도 더해 봐.` : '')
    : (a % 10) + b > 10 && b < 10 ? `${a}에 ${eul(up)} 먼저 더하면 ${a + up}! 남은 ${b - up}도 더해 봐.` : `${a}에서 ${b}번 더 세어 봐!`;
  return `${a} + ${b} → ${how}` + (pic && a <= 10 && b <= 10 ? `\n${pic.repeat(a)} ➕ ${pic.repeat(b)}` : '');
}
function subHint(a, b, pic) {
  const ones = a % 10, tens = b - (b % 10);
  const how = tens ? `${a}에서 ${eul(tens)} 먼저 빼면 ${a - tens}!` + (b % 10 ? ` ${b % 10}만 더 빼 봐.` : '')
    : b < 10 && ones && ones < b ? `${a}에서 ${eul(ones)} 먼저 빼면 ${a - ones}! ${b - ones}만 더 빼 봐.` : `${a}에서 ${b}번 거꾸로 세어 봐!`;
  return `${a} − ${b} → ${how}` + (pic && a <= 18 ? `\n${pic.repeat(a - b)}${'❌'.repeat(b)}` : '');
}
const fill = (text, v) => text.replace(/\{(\w)\}/g, (_, k) => v[k]);

export const code = (text, pic) => {
  const make = (lo, hi, two) => (rng = Math.random) => {
    const a = int(rng, lo, hi), ans = int(rng, two ? 1 : Math.max(1, a - 9), 9), b = a - ans;
    return q(fill(text, { a, b }), ans, subHint(a, b, pic));
  };
  return { g1: make(10, 18), g2: make(21, 59, true) };
};

// 숫자 크기: 뒤쪽 관문일수록(rank 0 → 1) 조금씩 커진다
function numbers(op, level, rank, rng) {
  if (level === 'g2') {
    if (op === '-') { const a = int(rng, 25 + rank * 20, 50 + rank * 49), b = int(rng, rank < 0.4 ? 4 : 12, rank < 0.4 ? 19 : a - 5); return [a, b]; }
    const a = int(rng, 14, 35 + rank * 30), b = int(rng, rank < 0.4 ? 5 : 12, Math.min(99 - a, rank < 0.4 ? 19 : 48)); return [a, b];
  }
  if (op === '-') { const a = rank < 0.3 ? int(rng, 6, 10) : int(rng, 11, 18 + rank * 2); return [a, int(rng, 2, Math.min(9, a - 1))]; }
  if (rank < 0.3) { const a = int(rng, 2, 7); return [a, int(rng, 2, 10 - a)]; }
  return rank > 0.7 && rng() < 0.4 ? [int(rng, 11, 15), int(rng, 2, 5)] : [int(rng, 3, 9), int(rng, 4, 9)];
}

export function ask(rank, level, t, rng = Math.random) {
  const lv = level === 'together' ? (rng() < 0.5 ? 'g1' : 'g2') : level;
  if (typeof t === 'function') return t(rng, lv);   // 직접 만든 문제 (엘리베이터의 '19 만들기')
  const [a, b] = numbers(t.op === '-' ? '-' : '+', lv, rank, rng), c = a + b;
  if (t.op === '?') return q(fill(t.text, { a, c }), b, `${c}에서 ${eul(a)} 빼면 돼! ${a}부터 ${c}까지 세어 봐도 좋아.`);
  return t.op === '-' ? q(fill(t.text, { a, b }), a - b, subHint(a, b, t.pic)) : q(fill(t.text, { a, b }), c, addHint(a, b, t.pic));
}

// 자리 이름 (비밀번호 단서 표시용)
export const SLOT_NAMES = ['첫째', '둘째', '셋째', '넷째'];
