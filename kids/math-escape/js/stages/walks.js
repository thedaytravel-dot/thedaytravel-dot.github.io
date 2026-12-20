import { q, int, eul } from './helpers.js?v=2';

// 걸어가는 관문들 — 문제를 하나 맞힐 때마다 한 칸 앞으로! 다섯 칸을 가면 도착.
// steps: 발판 다섯 개의 자리(%), start: 출발 자리, goal: 도착 자리
// asks: 발판마다 문제 하나 (op 설명은 helpers.js), says: 맞혔을 때 하는 말
const walk = (o) => {
  const steps = o.steps || [[26, 70], [41, 84], [57, 68], [73, 84], [88, 66]];
  return Object.assign({ kind: 'walk', start: [10, 84] }, o, {
    hotspots: [
      ...steps.map(([x, y], i) => ({ id: `step${i + 1}`, kind: 'step', step: i, label: `${i + 1}번 문제`, icon: o.stepIcon, x, y, size: 'md', title: o.name, ask: o.asks[i], rewardSays: o.says[i] })),
      { id: 'goal', kind: 'goal', label: o.goalLabel, icon: o.goalIcon, x: o.goalAt[0], y: o.goalAt[1], size: 'lg', openLine: o.openLine, floor: o.floor }
    ]
  });
};

export const colosseo = walk({
  id: 'colosseo', name: '콜로세움 산책', short: '콜로세움', icon: '🏛️', scene: 'colosseo', sfx: 'gateOpen',
  goal: '문제 5개를 풀고 콜로세움 문까지 가기', stepIcon: '🐾', goalIcon: '🚪', goalLabel: '콜로세움 문', goalAt: [50, 40],
  intro: ['2천 살 콜로세움이야! 로마를 떠나기 전에 인사하고 가자.', '발판마다 문제가 하나씩 있어. 맞히면 한 칸 앞으로!'],
  asks: [
    { op: '+', pic: '🕊️', text: '광장에 비둘기가 {a}마리 있어. {b}마리가 더 날아왔어! 비둘기는 모두 몇 마리일까?' },
    { op: '-', pic: '🍦', text: '젤라토가 {a}개 있었는데 {b}개가 팔렸어. 남은 젤라토는 몇 개일까?' },
    { op: '+', pic: '🛡️', text: '검투사 방패가 왼쪽에 {a}개, 오른쪽에 {b}개 있어. 모두 몇 개일까?' },
    { op: '-', pic: '🐈', text: '돌기둥 위에 고양이가 {a}마리 있었어. {b}마리가 폴짝 내려왔어. 기둥 위에는 몇 마리 남았을까?' },
    { op: '?', text: '계단을 {a}칸 올라왔어. {c}칸까지 가려면 몇 칸 더 올라가야 할까?' }
  ],
  says: ['비둘기들이 구구~ 길을 비켜 줬어!', '젤라토 아저씨가 손을 흔들어!', '방패가 번쩍! 길이 열렸어.', '고양이가 야옹~ 따라오래!', '마지막 계단까지 올라왔어!'],
  openLine: '커다란 아치 문이 열렸어!', clearTitle: '콜로세움에 인사 끝!', clearText: '콜로세움아 안녕! 다음은 소원을 이루어 주는 분수로 가 보자!', clearEmoji: '🏛️'
});

export const trevi = walk({
  id: 'trevi', name: '트레비 분수', short: '트레비', icon: '⛲', scene: 'trevi', sfx: 'unlock',
  goal: '문제 5개를 풀고 분수에 동전 던지기', stepIcon: '🪙', goalIcon: '⛲', goalLabel: '소원 분수', goalAt: [50, 44],
  intro: ['동전을 던지면 로마에 다시 올 수 있는 분수래!', '문제를 맞히면 반짝이는 동전을 밟고 앞으로 갈 수 있어.'],
  asks: [
    { op: '+', pic: '🪙', text: '주머니에 동전이 {a}개 있어. 길에서 {b}개를 더 주웠어. 동전은 모두 몇 개일까?' },
    { op: '+', pic: '💧', text: '물줄기가 위에서 {a}개, 아래에서 {b}개 나와. 모두 몇 개일까?' },
    { op: '-', pic: '🪙', text: '동전 {a}개 중에 {b}개를 분수에 퐁당 던졌어. 손에 남은 동전은 몇 개일까?' },
    { op: '-', pic: '📷', text: '사진을 {a}장 찍었는데 {b}장은 흔들렸어. 잘 나온 사진은 몇 장일까?' },
    { op: '?', text: '소원 동전이 {c}개 필요해. 지금 {a}개 있어. 몇 개 더 있어야 할까?' }
  ],
  says: ['짤랑! 동전이 반짝여.', '물이 시원하게 쏴아아~', '퐁당! 소원이 하나 들어갔어.', '찰칵! 멋진 사진이야.', '소원 동전이 다 모였어!'],
  openLine: '퐁당! 소원이 이루어질 거야!', clearTitle: '소원 빌기 성공!', clearText: '로마에 꼭 다시 오자! 이제 공항으로 가는 기차를 타러 출발!', clearEmoji: '⛲'
});

export const train = walk({
  id: 'train', name: '공항 가는 기차', short: '공항 기차', icon: '🚆', scene: 'train', sfx: 'busOpen',
  goal: '문제 5개를 풀고 공항역에 도착하기', stepIcon: '🛤️', goalIcon: '🚉', goalLabel: '공항역', goalAt: [86, 27],
  start: [8, 82], steps: [[22, 70], [38, 82], [54, 70], [70, 82], [86, 68]],
  intro: ['칙칙폭폭! 공항으로 가는 기차에 탔어.', '문제를 맞히면 기차가 다음 칸으로 달려!'],
  asks: [
    { op: '+', pic: '🧑', text: '기차에 {a}명이 타고 있어. 이번 역에서 {b}명이 더 탔어. 모두 몇 명일까?' },
    { op: '-', pic: '🧑', text: '기차에 {a}명이 타고 있었는데 {b}명이 내렸어. 남은 사람은 몇 명일까?' },
    { op: '+', pic: '🧳', text: '앞 칸에 가방이 {a}개, 뒤 칸에 가방이 {b}개 있어. 가방은 모두 몇 개일까?' },
    { op: '-', pic: '🐑', text: '창밖 언덕에 양이 {a}마리 있어. 그중 {b}마리가 쿨쿨 자고 있어. 안 자는 양은 몇 마리일까?' },
    { op: '?', text: '공항까지 {c}분 걸려. 지금 {a}분 달렸어. 몇 분 더 가면 도착할까?' }
  ],
  says: ['문이 닫힙니다~ 출발!', '칙칙폭폭! 속도가 빨라졌어.', '가방도 얌전히 잘 있어.', '양들아 안녕~', '저기 공항이 보여!'],
  openLine: '공항역에 도착했습니다!', clearTitle: '공항역 도착!', clearText: '기차에서 폴짝! 이제 피우미치노 공항으로 들어가자!', clearEmoji: '🚆'
});

export const sky = walk({
  id: 'sky', name: '별이 빛나는 밤하늘', short: '밤하늘', icon: '🌙', scene: 'sky', sfx: 'takeoff',
  goal: '문제 5개를 풀고 달님까지 날아가기', stepIcon: '⭐', goalIcon: '🌙', goalLabel: '달님', goalAt: [84, 20],
  start: [9, 84], steps: [[23, 68], [38, 52], [54, 72], [70, 54], [86, 68]],
  intro: ['모두 잠든 밤, 비행기가 별 사이를 날고 있어.', '별 징검다리를 건너서 달님을 만나러 가자!'],
  asks: [
    { op: '+', pic: '⭐', text: '노란 별이 {a}개, 파란 별이 {b}개 떠 있어. 별은 모두 몇 개일까?' },
    { op: '-', pic: '☁️', text: '구름이 {a}개 있었는데 {b}개가 바람에 날아갔어. 남은 구름은 몇 개일까?' },
    { op: '+', pic: '💺', text: '잠든 손님이 {a}명, 영화를 보는 손님이 {b}명이야. 모두 몇 명일까?' },
    { op: '-', pic: '🌠', text: '별똥별 {a}개를 보기로 했어. 벌써 {b}개를 봤어! 몇 개 더 보면 될까?' },
    { op: '?', text: '별을 {a}개 모았어. {c}개를 모으면 달님이 웃는대! 몇 개 더 모아야 할까?' }
  ],
  says: ['반짝! 별이 인사해.', '구름이 걷히고 하늘이 맑아졌어.', '쉿! 손님들이 자고 있어.', '슈웅~ 별똥별이다!', '달님이 빙그레 웃었어!'],
  openLine: '달님이 인천 가는 길을 비춰 줬어!', clearTitle: '밤하늘 건너기 성공!', clearText: '해가 떠오른다! 창밖에 한국이 보여. 곧 인천공항이야!', clearEmoji: '🌙'
});

export const bridge = walk({
  id: 'bridge', name: '바다 위 인천대교', short: '인천대교', icon: '🌉', scene: 'bridge', sfx: 'busOpen',
  goal: '문제 5개를 풀고 긴 다리 건너기', stepIcon: '🚌', goalIcon: '🏙️', goalLabel: '다리 끝', goalAt: [88, 38],
  start: [7, 80], steps: [[21, 70], [37, 80], [53, 70], [69, 80], [85, 68]],
  intro: ['공항버스가 바다 위 아주 긴 다리를 건너고 있어!', '문제를 맞히면 버스가 부릉부릉 앞으로 가!'],
  asks: [
    { op: '+', pic: '🚗', text: '다리 위에 빨간 차가 {a}대, 하얀 차가 {b}대 있어. 차는 모두 몇 대일까?' },
    { op: '-', pic: '🐦', text: '갈매기가 {a}마리 날고 있었는데 {b}마리가 배 위에 앉았어. 날고 있는 갈매기는 몇 마리일까?' },
    { op: '+', pic: '⛵', text: '바다에 큰 배가 {a}척, 작은 배가 {b}척 있어. 배는 모두 몇 척일까?' },
    { op: '-', pic: '💡', text: '다리의 전등 {a}개 중에 {b}개가 켜졌어. 아직 안 켜진 전등은 몇 개일까?' },
    { op: '?', text: '다리 기둥이 {c}개야. 벌써 {a}개를 지났어. 몇 개 더 지나면 될까?' }
  ],
  says: ['부릉부릉! 버스가 달려.', '끼룩끼룩~ 갈매기가 인사해.', '배들아, 조심히 가~', '전등이 반짝반짝 켜졌어!', '다리 끝이 보여!'],
  openLine: '긴 다리를 다 건넜어!', clearTitle: '인천대교 통과!', clearText: '부릉부릉! 배가 꼬르륵… 휴게소에서 간식 먹고 가자!', clearEmoji: '🌉'
});

export const rest = walk({
  id: 'rest', name: '고속도로 휴게소', short: '휴게소', icon: '🍢', scene: 'rest', sfx: 'unlock',
  goal: '문제 5개를 풀고 간식 사기', stepIcon: '🥔', goalIcon: '🍢', goalLabel: '간식 가게', goalAt: [50, 42],
  intro: ['휴게소다! 맛있는 냄새가 솔솔~', '문제를 맞히면서 간식 가게까지 걸어가 보자.'],
  asks: [
    { op: '+', pic: '🌰', text: '호두과자를 {a}개 샀는데 아저씨가 {b}개를 더 주셨어! 모두 몇 개일까?' },
    { op: '-', pic: '🥔', text: '알감자가 {a}개 있었는데 둘이서 {b}개를 먹었어. 남은 알감자는 몇 개일까?' },
    { op: '+', pic: '🍢', text: '어묵 꼬치가 {a}개, 떡 꼬치가 {b}개 있어. 꼬치는 모두 몇 개일까?' },
    { op: '-', pic: '🚌', text: '주차장에 버스가 {a}대 있었어. {b}대가 떠났어. 남은 버스는 몇 대일까?' },
    { op: '?', text: '간식 쿠폰이 {a}장 있어. {c}장을 모으면 선물을 준대! 몇 장 더 모아야 할까?' }
  ],
  says: ['따끈따끈 호두과자!', '호호 불어서 냠냠!', '꼬치가 맛있게 익었어.', '빵빵~ 잘 가!', '쿠폰을 다 모았어!'],
  openLine: '맛있는 간식을 샀어!', item: { id: 'walnut', icon: '🌰', label: '호두과자', desc: '할머니랑 나눠 먹을 따끈한 호두과자!' },
  clearTitle: '배가 든든!', clearText: '호두과자도 챙겼어! 이제 오산 시장에 들러 할머니 선물을 사자!', clearEmoji: '🍢'
});

export const market = walk({
  id: 'market', name: '오산 오색시장', short: '오색시장', icon: '🏮', scene: 'market', sfx: 'bagOpen',
  goal: '문제 5개를 풀고 할머니 선물 사기', stepIcon: '🍊', goalIcon: '🎁', goalLabel: '선물 가게', goalAt: [50, 42],
  intro: ['오산 오색시장이야! 할머니가 좋아하시는 귤을 사 가자.', '문제를 맞히면 선물 가게에 점점 가까워져!'],
  asks: [
    { op: '+', pic: '🍊', text: '귤을 {a}개 담았는데 아주머니가 덤으로 {b}개를 더 주셨어. 귤은 모두 몇 개일까?' },
    { op: '-', pic: '🐟', text: '붕어빵이 {a}개 있었는데 {b}개가 팔렸어. 남은 붕어빵은 몇 개일까?' },
    { op: '-', pic: '🪙', text: '동전이 {a}개 있어. 떡을 사고 {b}개를 냈어. 남은 동전은 몇 개일까?' },
    { op: '+', pic: '🏮', text: '등불이 왼쪽에 {a}개, 오른쪽에 {b}개 걸려 있어. 등불은 모두 몇 개일까?' },
    { op: '?', text: '할머니께 꽃 {c}송이를 드릴 거야. 지금 {a}송이 있어. 몇 송이 더 사야 할까?' }
  ],
  says: ['우와, 덤을 받았어!', '붕어빵이 따끈따끈!', '떡도 샀어! 쫄깃쫄깃.', '등불이 환하게 켜졌어.', '꽃다발이 완성됐어!'],
  openLine: '할머니 선물을 샀어!', item: { id: 'gift', icon: '🎁', label: '할머니 선물', desc: '귤이랑 떡이랑 꽃다발! 할머니가 좋아하시겠지?' },
  clearTitle: '선물 준비 끝!', clearText: '귤, 떡, 꽃다발까지! 이제 할머니 아파트로 가자! 할머니 집은 19층이야.', clearEmoji: '🎁'
});

// 할머니 집은 19층! 19 를 덧셈·뺄셈으로 만드는 법을 모은 뒤 엘리베이터 버튼을 누른다.
// □ 에 들어갈 수가 정답. 맞히면 완성된 식(eq)이 엘리베이터 안에 '19 만드는 법'으로 붙는다.
const make19 = (text, eq, answer, hint) => ({ ...q(`${text}\n${eq}`, answer, hint), eq: eq.replace('□', answer) });

export const elevator = walk({
  id: 'elevator', name: '할머니 아파트 엘리베이터', short: '엘리베이터', icon: '🛗', scene: 'elevator', sfx: 'gateOpen', floor: 19,
  goal: '19 만드는 법을 모아서 19층 누르기', stepIcon: '🔑', goalIcon: '🛗', goalLabel: '엘리베이터', goalAt: [50, 40],
  intro: ['할머니 집은 아파트 19층이야! 엘리베이터를 타야 해.', '19를 만드는 방법 5개를 모으면 엘리베이터가 열려. □에 들어갈 수를 찾아 줘!'],
  asks: [
    () => make19('19는 10이랑 몇일까?', '10 + □ = 19', 9, '19는 10 한 묶음이랑 낱개 9개야!\n🟦🟦🟦🟦🟦🟦🟦🟦🟦🟦 ➕ 🟨🟨🟨🟨🟨🟨🟨🟨🟨'),
    (rng, lv) => {
      const a = lv === 'g1' ? int(rng, 11, 17) : int(rng, 3, 9);
      return make19('더해서 19를 만들어 보자!', `${a} + □ = 19`, 19 - a, a > 10 ? `${a}부터 19까지 손가락으로 세어 봐!` : `${a}에 ${eul(10 - a)} 더하면 10! 10에 9를 더하면 19야. ${10 - a} + 9는 얼마일까?`);
    },
    (rng, lv) => {
      const a = lv === 'g1' ? int(rng, 20, 24) : int(rng, 26, 48);
      return make19('이번엔 빼서 19를 만들어 보자!', `${a} − □ = 19`, a - 19, `19에서 20까지는 1, 20에서 ${a}까지는 ${a - 20}! 둘을 더해 봐.`);
    },
    (rng, lv) => {
      const a = int(rng, 2, 7);
      if (lv === 'g1') return make19('세 수를 더해서 19를 만들어 보자!', `10 + ${a} + □ = 19`, 9 - a, `19는 10이랑 9! ${a}에 몇을 더하면 9가 될까?`);
      const b = int(rng, 22, 29);
      return make19('더하고 빼서 19를 만들어 보자!', `${b} + ${a} − □ = 19`, b + a - 19, `${b} + ${a} = ${b + a}! ${b + a}에서 몇을 빼면 19가 될까?`);
    },
    (rng, lv) => {
      const a = lv === 'g1' ? int(rng, 10, 16) : int(rng, 4, 12);
      return make19(`엘리베이터가 ${a}층에 있어. 19층까지 몇 층 더 올라가야 할까?`, `${a} + □ = 19`, 19 - a, `19 − ${a}! 19에서 ${eul(a)} 빼면 돼.`);
    }
  ],
  says: ['19의 비밀을 찾았어!', '더하기로 19 완성!', '빼기로도 19가 되네!', '세 수로도 19 완성!', '이제 19층에 갈 수 있어!'],
  openLine: '띵동! 19층입니다. 문이 열립니다!', clearTitle: '19층 도착!', clearText: '덧셈으로도 뺄셈으로도 19를 만들 수 있어! 저기 할머니 집 현관문이 보여!', clearEmoji: '🛗'
});
