// 이야기와 챕터 표. 말하는 사람: rian, jay, rabbit, bolt, mom, dad, boss(그 챕터 보스), smog, talk(설명)
// mobs: 잡몹 4마리 (그림은 art-foes.js)
export const PROLOGUE = [
  ['talk', '겨울방학! 리안이와 제이는 엄마아빠와 함께 영국 런던으로 여행을 왔어요.', 'bigben', 'mom rian jay dad'],
  ['jay', '우와, 빨간 이층 버스다! 형, 저기 빅벤도 보여!', 'bigben'],
  ['dad', '하하, 천천히 보자. 아빠가 지도를 볼 테니까 손 꼭 잡고!', 'bigben'],
  ['talk', '그때, 갑자기 하얀 안개가 온 거리를 뒤덮었어요…', 'fog'],
  ['mom', '리안아! 제이야! 어디 있니?', 'fog', 'mom dad'],
  ['smog', '흐흐흐… 런던에서 길을 제일 잘 찾는 여행 가이드 부부로군. 보물 지도를 읽으려면 너희가 필요해!', 'fog', 'smog mom dad'],
  ['rian', '엄마! 아빠! …안개가 걷혔는데, 아무도 없어.', 'bigben', 'rian jay'],
  ['rabbit', '리안아, 제이야! 울지 마. 토깽이가 왔어!', 'bigben', 'rabbit rian jay'],
  ['bolt', '번개맨도 출동! 엄마아빠를 데려간 건 안개단의 대장, 미스터 스모그야.', 'bigben', 'rabbit rian jay bolt'],
  ['rabbit', '안개단은 똑똑한 친구를 제일 무서워해. 문제를 맞히면 너희 장비에 힘이 생길 거야!', 'bigben'],
  ['rian', '나는 장난감 총! 제이는 축구공! 우리가 꼭 구하러 갈게!', 'bigben'],
  ['jay', '좋아! 안개단, 거기 서라!', 'bigben']
];

export const CHAPTERS = [
  { id: 'bigben', place: '빅벤 광장', icon: '🕰️', mobs: ['fog', 'umbrella', 'pigeon', 'fog'], boss: { id: 'clock', name: '똑딱 시계 로봇' },
    intro: [['rian', '엄마아빠는 어디로 갔을까? 빅벤 광장부터 찾아보자!'], ['bolt', '조심해! 안개에 홀린 친구들이 길을 막고 있어. 문제를 맞혀서 안개를 걷어 주자!']],
    talk: [['boss', '똑딱똑딱! 여기는 못 지나간다. 시간은 내 편이야!'], ['jay', '흥, 내 축구공은 시계보다 빠르거든!']],
    outro: [['boss', '똑… 딱… 어라? 안개가 걷혔다! 고마워, 얘들아.'], ['rian', '바닥에 뭐가 떨어졌어. 지하철 표야! 안개 그림이 그려져 있어.']], clue: ['🎫', '안개단 지하철 표'] },
  { id: 'tube', place: '런던 지하철', icon: '🚇', mobs: ['mouse', 'fog', 'can', 'mouse'], boss: { id: 'mole', name: '두더지 대장 몰리' },
    intro: [['rabbit', '이 표를 보면 안개단은 지하철을 타고 갔어!'], ['jay', '지하철역이 엄청 깊다. 에스컬레이터가 끝이 없어!']],
    talk: [['boss', '두두두두! 땅속은 전부 내 거야!'], ['rian', '그 손수건… 우리 아빠 거잖아! 돌려줘!']],
    outro: [['boss', '으앙, 잘못했어! 손수건 돌려줄게. 스모그 대장은 박물관으로 갔어.'], ['jay', '아빠 냄새가 나. 아빠, 조금만 기다려!']], clue: ['🧻', '아빠 손수건'] },
  { id: 'museum', place: '대영박물관', icon: '🏛️', mobs: ['ghost', 'vase', 'mouse', 'ghost'], boss: { id: 'mummy', name: '꽁꽁 미라 왕' },
    intro: [['bolt', '쉿, 밤의 박물관이야. 공룡 뼈도 있고 미라도 있대.'], ['jay', '혀, 형… 나 안 무서워. 진짜야.']],
    talk: [['boss', '누가 내 낮잠을 깨웠느냐아아~'], ['rabbit', '안개 때문에 깬 거야. 우리가 다시 재워 주자!']],
    outro: [['boss', '하아암… 이제 잠이 온다. 이 지도 조각을 가져가렴.'], ['rian', '지도에 궁전이 그려져 있어. 버킹엄 궁전이다!']], clue: ['🗺️', '보물 지도 조각'] },
  { id: 'palace', place: '버킹엄 궁전', icon: '👑', mobs: ['umbrella', 'teacup', 'post', 'teacup'], boss: { id: 'guard', name: '가짜 근위병 대장' },
    intro: [['rian', '근위병 아저씨들이 줄지어 서 있어. 그런데 한 명이 콧수염을 거꾸로 붙였어!'], ['bolt', '가짜다! 안개단이 변장한 거야.']],
    talk: [['boss', '뒤로 돌아! 앞으로 가! 너희는 집으로 가!'], ['jay', '엄마아빠랑 같이 갈 거야!']],
    outro: [['boss', '에취! 콧수염이 떨어졌네. 들켰다!'], ['rabbit', '큰 모자 속에서 쪽지가 나왔어. "공원에서 만나자" 라고 써 있어!']], clue: ['✉️', '모자 속 비밀 쪽지'] },
  { id: 'park', place: '하이드 파크', icon: '🌳', mobs: ['pigeon', 'shroom', 'fog', 'shroom'], boss: { id: 'fox', name: '여우 백작' },
    intro: [['jay', '공원이 진짜 넓다! 여기서 축구하면 딱인데.'], ['rian', '구하고 나서 아빠랑 하자. 어? 풀밭에 발자국이 있어!']],
    talk: [['boss', '호호호, 나는 여우 백작. 내 수수께끼를 풀 수 있겠니?'], ['rian', '문제라면 자신 있어!']],
    outro: [['boss', '이런, 너희가 나보다 똑똑하구나. 이 머리핀을 돌려주마.'], ['jay', '엄마 머리핀이야! 엄마가 일부러 떨어뜨린 거야!']], clue: ['🎀', '엄마 머리핀'] },
  { id: 'eye', place: '런던 아이', icon: '🎡', mobs: ['can', 'ghost', 'pigeon', 'can'], boss: { id: 'robobird', name: '로봇 비둘기 구구킹' },
    intro: [['rabbit', '커다란 관람차야! 높이 올라가면 안개단이 보일 거야.'], ['bolt', '나처럼 날지 못하는 친구들은 꼭 안전하게 타기!']],
    talk: [['boss', '구구구! 하늘은 내가 지킨다! 삐리삐리!'], ['jay', '공중 슛으로 맞혀 줄게!']],
    outro: [['boss', '구… 구… 충전이 필요해… 이 망원경을 써 봐.'], ['rian', '보인다! 템스강에 안개 깃발을 단 배가 있어!']], clue: ['🔭', '구구킹의 망원경'] },
  { id: 'thames', place: '템스강 안개배', icon: '⛵', mobs: ['crab', 'fog', 'crab', 'can'], boss: { id: 'octo', name: '문어 해적 선장' },
    intro: [['jay', '배 위에 올라탔다! 흔들흔들해~'], ['rabbit', '토깽이는 뱃멀미가… 아니야, 괜찮아! 가자!']],
    talk: [['boss', '먹물 맛 좀 볼래? 다리가 여덟 개라 문제도 여덟 배!'], ['rian', '우리는 넷이 힘을 합치면 백 배야!']],
    outro: [['boss', '다리가 다 꼬였잖아! 항복, 항복!'], ['bolt', '배 안에서 까마귀 깃털을 찾았어. 런던 탑에 사는 까마귀야!']], clue: ['⚓', '안개배의 닻 열쇠'] },
  { id: 'tower', place: '런던 탑', icon: '🏰', mobs: ['ghost', 'knightling', 'post', 'knightling'], boss: { id: 'raven', name: '까마귀 대왕' },
    intro: [['rian', '천 년 된 성이래. 옛날에 왕들이 살았대.'], ['jay', '저기 불빛이 있어! 안개탑이 보이는 것 같아.']],
    talk: [['boss', '까아악! 반짝이는 건 다 내 거다! 왕관도, 열쇠도!'], ['rabbit', '남의 물건을 가져가면 안 돼!']],
    outro: [['boss', '까악… 미안. 안개에 홀려서 그랬어. 열쇠를 돌려줄게.'], ['rian', '안개탑 열쇠야! 이제 다리만 건너면 돼!']], clue: ['🗝️', '안개탑 열쇠'] },
  { id: 'bridge', place: '타워 브리지', icon: '🌉', mobs: ['knightling', 'umbrella', 'crab', 'knightling'], boss: { id: 'knight', name: '강철 기사' },
    intro: [['bolt', '다리가 올라가기 전에 건너야 해!'], ['jay', '다리 건너편에 시커먼 탑이 있어. 저기가 안개탑이야!']],
    talk: [['boss', '멈춰라. 이 다리는 용감한 사람만 건널 수 있다.'], ['rian', '우리는 엄마아빠를 구하러 왔어요. 하나도 안 무서워요!']],
    outro: [['boss', '너희의 용기를 인정한다. 꼬마 기사들이여, 지나가라!'], ['jay', '형, 이제 다 왔어. 엄마아빠가 저기 있어!']], clue: ['🛡️', '꼬마 기사 훈장'] },
  { id: 'fogtower', place: '안개탑 꼭대기', icon: '🌫️', final: true, mobs: ['fog', 'ghost', 'knightling', 'can'], boss: { id: 'smog', name: '미스터 스모그' },
    intro: [['rian', '안개탑이야. 계단이 끝없이 이어져 있어.'], ['rabbit', '마지막이야! 모두 손을 모아. 하나, 둘, 셋!'], ['bolt', '구출 대작전, 출동!']],
    talk: [['mom', '리안아! 제이야! 엄마아빠 여기 있어!'], ['dad', '얘들아, 조심해! 저 악당은 안개를 마음대로 부려!'], ['smog', '흐흐흐, 여기까지 오다니 제법이구나. 하지만 내 안개는 못 이긴다!'], ['jay', '엄마아빠를 돌려줘!'], ['rian', '우리 가족은 절대 안 헤어져!']],
    outro: [['smog', '으아악! 내 안개가… 다 사라진다!'], ['rian', '엄마! 아빠! 지금 풀어 줄게!'], ['mom', '밧줄에 자물쇠가 세 개나 달려 있어. 영어, 수학, 한글 문제를 풀어야 열린대!'], ['jay', '문제라면 이제 우리가 제일 잘해!']], clue: ['❤️', '엄마아빠'] }
];

export const RESCUED = [
  ['mom', '풀렸다! 우리 아기들… 정말 정말 고마워. 사랑해!', 'fogtower', 'rabbit rian mom dad jay bolt'],
  ['dad', '리안이랑 제이가 엄마아빠를 구했네. 세상에서 제일 용감한 형제야!', 'fogtower'],
  ['smog', '아직 안 끝났다! 런던을 통째로 안개로 덮어 버리겠어!', 'fog', 'smog'],
  ['bolt', '탑이 흔들려! 빨간 이층 버스를 불러 놨어. 모두 타!', 'bridge', 'rabbit rian mom dad jay bolt'],
  ['dad', '아빠가 길을 찾을게. 공항까지 출발!', 'bridge'],
  ['rabbit', '문제를 맞히면 버스가 빨라져! 안개보다 먼저 공항에 도착하자!', 'bridge']
];

export const ENDING = [
  ['talk', '빨간 버스는 안개를 따돌리고 공항에 도착했어요!', 'airport', 'rabbit rian mom dad jay bolt'],
  ['smog', '헉헉… 나도 같이 놀고 싶었을 뿐인데… 친구가 없어서 심심했어.', 'airport', 'smog rian jay'],
  ['rian', '그럼 나쁜 짓 말고, 같이 놀자고 말하면 되잖아요. "Let\'s play!" 이렇게요.', 'airport'],
  ['smog', 'Let\'s… play? …미안하다, 얘들아. 이제 안개로는 예쁜 구름만 만들게.', 'airport'],
  ['talk', '비행기가 런던 하늘로 높이높이 날아올라요.', 'plane', ''],
  ['mom', '무서웠지? 이제 엄마가 손 꼭 잡고 있을게.', 'plane'],
  ['dad', '집에 가면 아빠가 피자 쏜다! 축구도 하자!', 'plane'],
  ['jay', '야호! 토깽이랑 번개맨도 같이!', 'plane'],
  ['talk', '리안이와 제이의 런던 구출 대작전, 성공!', 'plane']
];

// 업그레이드: 단계마다 이름이 바뀌는 때(1·4·7·10)
export const GEAR = {
  rian: { who: '리안이', name: '장난감 총', tiers: ['코르크 장난감 총', '비눗방울 총', '별사탕 총', '무지개 총'], effect: (lv) => `공격력 ${attack(lv)}` },
  jay: { who: '제이', name: '축구공', tiers: ['동네 축구공', '번개 축구공', '불꽃 축구공', '황금 축구공'], effect: (lv) => `공격력 ${attack(lv)}` },
  rabbit: { who: '토깽이', name: '친구 레벨', tiers: ['씩씩한 토깽이', '하트 토깽이', '별빛 토깽이', '전설의 토깽이'], effect: (lv) => `연속 3번 맞히면 하트 +1 · 빔 힘 +${lv * 3}` },
  bolt: { who: '번개맨', name: '친구 레벨', tiers: ['씩씩한 번개맨', '찌릿 번개맨', '폭풍 번개맨', '전설의 번개맨'], effect: (lv) => `연속 3번 맞히면 번개 ${zap(lv)} · 빔 힘 +${lv * 3}` }
};
export const MAX_LV = 10;
export const tier = (lv) => Math.min(3, Math.floor((lv - 1) / 3));
export const attack = (lv) => 10 + (lv - 1) * 4;
export const zap = (lv) => 6 + lv * 3;
export const beamPower = (lv) => 12 + (lv.rabbit + lv.bolt) * 3;
export const upgradeCost = (lv) => 20 + (lv - 1) * 12;
export const mobHp = (ch) => Math.round(attack(1 + ch * 0.8) * 1.8);
export const bossHp = (ch) => Math.round(attack(1 + ch * 0.8) * (ch === 9 ? 8 : 6));
export const mobPoints = (ch) => 10 + ch * 3;
export const bossPoints = (ch) => 45 + ch * 10;
