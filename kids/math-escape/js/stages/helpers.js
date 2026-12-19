// 스테이지 데이터를 쓰기 쉽게 도와주는 작은 도구들
//
// 1) q(문제, 정답, 힌트) : 수학 문제 한 개를 만든다.
//    - 첫째/둘째/셋째 자리 같은 '비밀번호 숫자' 문제는 정답이 0~9 한 자리여야 한다.
// 2) pick(list, rng)      : 목록에서 하나를 고른다.

export const q = (text, answer, hint) => ({
  text: String(text).trim(),
  answer: Number(answer),
  hint: String(hint || '').trim(),
});

export const pick = (list, rng = Math.random) => {
  const arr = Array.isArray(list) ? list : [list];
  return arr[Math.floor(rng() * arr.length) % arr.length];
};

// 자리 이름 (비밀번호 단서 표시용)
export const SLOT_NAMES = ['첫째', '둘째', '셋째', '넷째'];
