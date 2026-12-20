// 문제 만들기: 영어 낱말 · 이탈리아어-영어 짝 · 영어 표현 · 수학 · 한글
// 문제 모양: { kind, tag, title, prompt, pic, key, say, explain, ... }
//   고르기(options, answer=순번) · 짝 맞추기(rows, answers) · 숫자 누르기(answer=숫자, number:true)
// 수학 숫자와 힌트는 할머니집 게임의 것을 그대로 쓴다 (난이도도 똑같이 맞추려고)
import { ask } from '../../math-escape/js/stages/helpers.js?v=3';

const list = (s) => s.trim().split('\n').map((l) => { const [pic, en, it, ko] = l.split('|').map((x) => x.trim()); return { pic, en, it, ko }; });

// 챕터마다 주제 하나. 그림 | 영어 | 이탈리아어 | 한국어
export const THEMES = {
  fruit: list(`
🍎|apple|mela|사과
🍌|banana|banana|바나나
🍇|grapes|uva|포도
🍓|strawberry|fragola|딸기
🍊|orange|arancia|오렌지
🍋|lemon|limone|레몬
🍉|watermelon|anguria|수박
🍑|peach|pesca|복숭아
🍒|cherry|ciliegia|체리
🍐|pear|pera|배
🍍|pineapple|ananas|파인애플`),
  ride: list(`
🚌|bus|autobus|버스
🚗|car|macchina|자동차
🚲|bike|bici|자전거
🚂|train|treno|기차
✈️|plane|aereo|비행기
☂️|umbrella|ombrello|우산
🔑|key|chiave|열쇠
🚪|door|porta|문
🎁|gift|regalo|선물
🗺️|map|mappa|지도`),
  animal: list(`
🐶|dog|cane|강아지
🐱|cat|gatto|고양이
🐰|rabbit|coniglio|토끼
🦁|lion|leone|사자
🐘|elephant|elefante|코끼리
🐻|bear|orso|곰
🐴|horse|cavallo|말
🐢|turtle|tartaruga|거북이
🐸|frog|rana|개구리
🐒|monkey|scimmia|원숭이
🐷|pig|maiale|돼지
🐮|cow|mucca|소`),
  wear: list(`
👑|crown|corona|왕관
🎩|hat|cappello|모자
👟|shoes|scarpe|신발
👗|dress|vestito|원피스
🧦|socks|calze|양말
🧤|gloves|guanti|장갑
👓|glasses|occhiali|안경
👜|bag|borsa|가방
⌚|watch|orologio|손목시계
🧣|scarf|sciarpa|목도리`),
  sport: list(`
⚽|soccer|calcio|축구
🏀|basketball|pallacanestro|농구
🎾|tennis|tennis|테니스
🏐|volleyball|pallavolo|배구
🏊|swimming|nuoto|수영
🏃|running|corsa|달리기
⛷️|skiing|sci|스키
🌳|tree|albero|나무
🌸|flower|fiore|꽃
🦋|butterfly|farfalla|나비
🐝|bee|ape|벌`),
  food: list(`
🍞|bread|pane|빵
🧀|cheese|formaggio|치즈
🥚|egg|uovo|달걀
🥛|milk|latte|우유
🍕|pizza|pizza|피자
🍰|cake|torta|케이크
🍪|cookie|biscotto|쿠키
🍦|ice cream|gelato|아이스크림
🍫|chocolate|cioccolato|초콜릿
🍯|honey|miele|꿀
🥕|carrot|carota|당근
🍅|tomato|pomodoro|토마토`),
  sky: list(`
☀️|sun|sole|해
🌙|moon|luna|달
⭐|star|stella|별
☁️|cloud|nuvola|구름
🌈|rainbow|arcobaleno|무지개
❄️|snow|neve|눈
🚢|ship|nave|배
🔥|fire|fuoco|불
🐙|octopus|polpo|문어
🐳|whale|balena|고래
🐟|fish|pesce|물고기`),
  body: list(`
👁️|eye|occhio|눈
👂|ear|orecchio|귀
👃|nose|naso|코
👄|mouth|bocca|입
✋|hand|mano|손
👶|baby|bambino|아기
👸|princess|principessa|공주
🏰|castle|castello|성
🐦|bird|uccello|새`),
  school: list(`
📖|book|libro|책
✏️|pencil|matita|연필
✂️|scissors|forbici|가위
🎒|backpack|zaino|책가방
📱|phone|telefono|전화기
🛏️|bed|letto|침대
🏫|school|scuola|학교
🏠|house|casa|집
🎈|balloon|palloncino|풍선
🥁|drum|tamburo|북
🎸|guitar|chitarra|기타`)
};
export const THEME_ORDER = Object.keys(THEMES);

// 영어로 맞는 표현 고르기: 상황 | 맞는 말 | 틀린 말 | 틀린 말 | 맞는 말의 뜻
export const PHRASES = `
처음 만난 친구의 이름이 궁금해. 뭐라고 물어볼까?|What's your name?|How old are you?|Good night!|네 이름은 뭐야?
친구가 "What's your name?" 하고 물었어.|My name is Rian.|I'm fine.|It's a cat.|내 이름은 리안이야.
친구가 "How are you?" 하고 물었어.|I'm fine, thank you.|I'm eight.|It's red.|잘 지내, 고마워.
친구의 나이가 궁금해.|How old are you?|Where are you?|What is this?|너는 몇 살이야?
버스 정류장이 어디인지 물어봐.|Where is the bus stop?|What time is it?|I like buses.|버스 정류장이 어디예요?
화장실이 급해! 뭐라고 물어볼까?|Where is the bathroom?|How are you?|See you tomorrow.|화장실이 어디예요?
길을 잃었어! 경찰 아저씨에게 뭐라고 말할까?|I'm lost. Help me, please.|I'm happy. Goodbye.|I like pizza.|길을 잃었어요. 도와주세요.
누가 나를 도와줬어.|Thank you!|I'm sorry.|Good night!|고마워요!
실수로 발을 밟았어.|I'm sorry.|You're welcome.|Good morning!|미안해요.
"Thank you!" 하고 친구가 말했어.|You're welcome.|I'm hungry.|Excuse me.|천만에.
아침에 선생님을 만났어.|Good morning!|Good night!|Goodbye!|좋은 아침이에요!
이제 자러 갈 시간이야.|Good night!|Good morning!|Nice to meet you.|잘 자요!
처음 만난 사람에게 반갑다고 말해 봐.|Nice to meet you.|See you later.|I'm sorry.|만나서 반가워요.
지금 몇 시인지 알고 싶어.|What time is it?|What color is it?|Who is it?|몇 시예요?
가게에서 얼마인지 물어봐.|How much is it?|How old is it?|Where is it?|얼마예요?
물을 마시고 싶어.|Water, please.|Water is blue.|No, thank you.|물 주세요.
배가 고파!|I'm hungry.|I'm sleepy.|I'm eight.|배고파요.
모르는 사람에게 말을 걸 때 먼저 뭐라고 할까?|Excuse me.|Good night.|Goodbye.|실례합니다.
이 물건이 뭔지 궁금해.|What is this?|Who are you?|How are you?|이게 뭐예요?
길을 묻는 사람에게 "쭉 가세요" 하고 알려 줘.|Go straight.|Sit down.|Stand up.|쭉 가세요.
"왼쪽으로 도세요" 하고 알려 줘.|Turn left.|Turn right.|Stop here.|왼쪽으로 도세요.
"오른쪽으로 도세요" 하고 알려 줘.|Turn right.|Turn left.|Go up.|오른쪽으로 도세요.
친구와 헤어질 때 하는 말은?|Goodbye!|Hello!|Come in!|잘 가!
어디에서 왔는지 물어봐.|Where are you from?|How old are you?|What's this?|어디에서 왔어요?
엄마를 찾고 있다고 말해 봐.|I'm looking for my mom.|I'm eating bread.|I have a dog.|엄마를 찾고 있어요.
같이 놀자고 말해 봐.|Let's play!|Be quiet!|Go away!|같이 놀자!`.trim().split('\n').map((l) => { const [ask_, right, w1, w2, ko] = l.split('|'); return { ask: ask_, right, wrong: [w1, w2], ko }; });

// 한글: 그림 | 물음 | 맞는 것 | 틀린 것 | 틀린 것
export const HANGUL = `
🐰|그림에 맞는 글자는?|토끼|톳끼|토기
🍎|그림에 맞는 글자는?|사과|사가|샤과
🌸|그림에 맞는 글자는?|꽃|꼿|꽂
🍚|그림에 맞는 글자는?|밥|밮|박
🌳|그림에 맞는 글자는?|나무|나므|너무
👟|그림에 맞는 글자는?|신발|심발|신빨
☁️|그림에 맞는 글자는?|구름|구룸|그름
📖|그림에 맞는 글자는?|책|첵|챙
👨‍👩‍👦|빈칸에 알맞은 말은? "엄마(  ) 아빠"|와|과|을
🏫|빈칸에 알맞은 말은? "학교(  ) 가요"|에|를에|이
🍞|빈칸에 알맞은 말은? "빵(  ) 먹어요"|을|를|가
🎒|바르게 쓴 문장은?|가방을 메요.|가방을 매요.|가방를 메요.
🙇|바르게 쓴 인사는?|안녕하세요|안녕하새요|않녕하세요
😴|바르게 쓴 인사는?|안녕히 주무세요|안녕이 주무세요|안녕히 주무새요
❓|물어보는 문장 끝에 쓰는 것은? "어디 가니(  )"|?|.|!
😊|'기쁘다'와 뜻이 비슷한 말은?|즐겁다|슬프다|무섭다
🐘|'크다'의 반대말은?|작다|길다|높다
⬆️|'위'의 반대말은?|아래|옆|앞`.trim().split('\n').map((l) => { const [pic, ask_, right, w1, w2] = l.split('|'); return { pic, ask: ask_, right, wrong: [w1, w2] }; });

const MATH = [
  { op: '+', pic: '🚌', text: '빨간 이층 버스 1층에 {a}명, 2층에 {b}명이 탔어. 모두 몇 명일까?' },
  { op: '-', pic: '🍪', text: '쿠키가 {a}개 있었는데 {b}개를 나눠 먹었어. 남은 쿠키는 몇 개일까?' },
  { op: '+', pic: '💂', text: '왼쪽에 근위병이 {a}명, 오른쪽에 {b}명 서 있어. 모두 몇 명일까?' },
  { op: '-', pic: '🐦', text: '새가 {a}마리 앉아 있었는데 {b}마리가 날아갔어. 남은 새는 몇 마리일까?' },
  { op: '?', pic: '👣', text: '계단을 {a}칸 올라왔어. {c}칸까지 가려면 몇 칸 더 올라가야 할까?' },
  { op: '+', pic: '☂️', text: '노란 우산이 {a}개, 파란 우산이 {b}개 있어. 우산은 모두 몇 개일까?' },
  { op: '-', pic: '🎈', text: '풍선 {a}개 중에 {b}개가 펑 터졌어. 남은 풍선은 몇 개일까?' },
  { op: '+', pic: '🪙', text: '동전을 {a}개 모았는데 {b}개를 더 찾았어. 동전은 모두 몇 개일까?' },
  { op: '-', pic: '🔑', text: '열쇠 {a}개 중에 {b}개는 안 맞았어. 안 써 본 열쇠는 몇 개일까?' },
  { op: '?', pic: '⭐', text: '별을 {a}개 모았어. {c}개가 되려면 몇 개 더 모아야 할까?' },
  { op: '+', pic: '⚽', text: '첫 경기에서 {a}골, 두 번째 경기에서 {b}골을 넣었어. 모두 몇 골일까?' },
  { op: '-', pic: '☁️', text: '안개 구름이 {a}개 있었는데 {b}개를 걷어 냈어. 남은 안개 구름은 몇 개일까?' }
].map((t) => ({ ...t, pic: t.pic === '🪙' ? '💰' : t.pic }));   // 🪙 는 옛날 태블릿에 없는 그림

const pick = (rng, a) => a[Math.floor(rng() * a.length)];
const shuffle = (rng, a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// 이번 챕터 주제가 3번에 2번, 나머지는 앞에서 배운 낱말 복습
function pickWord(chapter, rng, used, ok = () => true) {
  const now = THEMES[THEME_ORDER[chapter]] || Object.values(THEMES).flat();
  const before = THEME_ORDER.slice(0, chapter).flatMap((k) => THEMES[k]);
  const pool = (before.length && rng() < 0.33 ? before : now).filter(ok);
  const fresh = pool.filter((w) => !used.has(w.en));
  const w = pick(rng, fresh.length ? fresh : pool);
  used.add(w.en);
  return w;
}
// 헷갈리는 보기: 같은 주제에서 글자가 겹치지 않게
function others(word, n, rng) {
  const theme = Object.values(THEMES).find((t) => t.includes(word));
  return shuffle(rng, theme.filter((w) => w !== word && w.it !== word.it)).slice(0, n);
}

const MAKE = {
  word(ch, lv, rng, used, again) {
    const w = again || pickWord(ch, rng, used);
    const opts = shuffle(rng, [w, ...others(w, 3, rng)]);
    return { kind: 'word', tag: '🇬🇧 영어', title: '이 그림은 영어로 뭘까?', pic: w.pic, options: opts.map((o) => o.en), answer: opts.indexOf(w), word: w, say: [[w.en, 'en-GB']], explain: `${w.pic} ${w.en} = ${w.ko}` };
  },
  pair(ch, lv, rng, used, again) {
    const w = again || pickWord(ch, rng, used, (x) => x.it !== x.en);
    const o = others(w, 2, rng), it = shuffle(rng, [w, ...o]), en = shuffle(rng, [w, ...o]);
    return { kind: 'pair', tag: '🇮🇹 이탈리아어 + 🇬🇧 영어', title: '그림에 맞는 짝을 하나씩 골라 줘!', pic: w.pic, rows: [{ name: '이탈리아어', options: it.map((x) => x.it) }, { name: '영어', options: en.map((x) => x.en) }], answers: [it.indexOf(w), en.indexOf(w)], word: w, say: [[w.it, 'it-IT'], [w.en, 'en-GB']], explain: `${w.pic} ${w.it} = ${w.en} = ${w.ko}` };
  },
  phrase(ch, lv, rng, used) {
    const fresh = PHRASES.filter((x) => !used.has(x.right));
    const x = pick(rng, fresh.length ? fresh : PHRASES);
    used.add(x.right);
    const opts = shuffle(rng, [x.right, ...x.wrong]);
    return { kind: 'phrase', tag: '💬 영어 표현', title: x.ask, pic: '💬', options: opts, answer: opts.indexOf(x.right), say: [[x.right, 'en-GB']], explain: `${x.right} = ${x.ko}`, wide: true };
  },
  math(ch, lv, rng, used) {
    const fresh = MATH.filter((x) => !used.has(x.text));
    const t = pick(rng, fresh.length ? fresh : MATH);
    used.add(t.text);
    const x = ask(Math.min(1, ch / 9), lv, t, rng);
    return { kind: 'math', tag: '🔢 수학', title: x.text, pic: t.pic, number: true, answer: x.answer, say: [], explain: `정답은 ${x.answer}! ${x.hint}` };
  },
  hangul(ch, lv, rng, used) {
    const fresh = HANGUL.filter((x) => !used.has(x.ask + x.right));
    const x = pick(rng, fresh.length ? fresh : HANGUL);
    used.add(x.ask + x.right);
    const opts = shuffle(rng, [x.right, ...x.wrong]);
    return { kind: 'hangul', tag: '🇰🇷 한글', title: x.ask, pic: x.pic, options: opts, answer: opts.indexOf(x.right), say: [], explain: `정답은 “${x.right}”!` };
  }
};
export const makeQuestion = (kind, chapter, level, rng = Math.random, used = new Set(), again = null) => MAKE[kind](chapter, level, rng, used, again);

// 챕터 안에서 문제 종류가 고르게 나오도록 순서를 돌린다
const ORDER = ['word', 'math', 'pair', 'math', 'phrase', 'math'];
export function quizDeck(chapter) {
  const used = new Set(), review = [];
  let n = 0;
  return {
    next(level) {
      const kind = ORDER[n++ % ORDER.length];
      const i = review.findIndex((r) => r.kind === kind && n >= r.after);   // 틀린 낱말은 조금 뒤에 한 번 더
      return makeQuestion(kind, chapter, level, Math.random, used, i >= 0 ? review.splice(i, 1)[0].word : null);
    },
    missed(q) { if (q.word) review.push({ kind: q.kind, word: q.word, after: n + 2 }); }
  };
}
