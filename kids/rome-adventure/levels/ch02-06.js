/* 챕터 2~6 — 맵(plan)은 parts.js 의 조각 이름을 순서대로 적은 것. 배포한 맵을 고치면 rev 를 +1
   boss: { art: Foes 의 그림, plan: 평소 공격 순서, angry: 화났을 때, shot: 던지는 것 색 }
   공격: charge 돌진 · jump 쿵 점프 · throw 던지기 · dive 날아올라 내려찍기 · rain 바닥에서 솟기 · blink 사라졌다 나타나기 */
(function () {
  'use strict';
  const two = [{ who: 'hero', x: 350 }, { who: 'pal', x: 610, flip: true }], win = [{ who: 'hero', x: 350, pose: 'win' }, { who: 'pal', x: 610, flip: true, pose: 'win' }];
  const doc = (pose) => [{ who: 'doctor', x: 480, size: 2, pose: pose }], boss = (who) => [{ who: who, x: 480, size: 2.1 }], both = (who) => [{ who: 'doctor', x: 290 }, { who: who, x: 650, size: 1.9 }];
  const near = { make: 'makeNear', pf: 0.62, bottom: 496, w: 1440, h: 280 }, pines = { make: 'makePines', pf: 0.36, bottom: 488, w: 1920, h: 460 };
  const far = (make, more) => Object.assign({ make: make, pf: 0.17, bottom: 480, w: 1920, h: 420 }, more);

  chapterFromPlan('foro', {
    title: '포로 로마노의 비밀', clearTitle: '포로 로마노를\n통과했어요! 🎉', rev: 1,
    sky: ['#3a7fc4', '#5aa6dc', '#a6d6ee', '#fff0c4', '#ffd08a', '#f0a860', '#e89a55'],
    layers: [far('makeForo'), pines, near],
    bossName: '비둘기 왕', boss: { art: 'bird', plan: ['dive', 'charge'], angry: ['dive', 'throw', 'charge'], shot: ['#dfe8f7', '#7d90ae'] },
    plan: [['start'], ['blocks', 'fire'], ['gap', 3, 'pigeon'], ['hills'], ['cp'], ['crumbles', 3], ['secret', 'L'], ['run'], ['cp'], ['gap', 5, 'pigeon'], ['tower', 'pigeon'], ['crumbles', 4], ['cp'], ['blocks', 'gelato'], ['hills'], ['gap', 3], ['tower'],
      ['cp'], ['crumbles', 5], ['run'], ['secret', 'R'], ['cp'], ['gap', 5, 'pigeon'], ['tower', 'pigeon'], ['cp'], ['rest'], ['boss']],
    intro: [
      { who: 'narr', cast: two, text: '여기는 포로 로마노!\n옛날 로마 사람들이 모여서 장도 보고 이야기도 하던 곳이에요.' },
      { who: 'pal', cast: two, text: '기둥이 다 무너져 있네!\n금이 간 발판은 밟으면 우르르 떨어져. 얼른 건너가자!' },
      { who: 'doctor', cast: [{ who: 'doctor', x: 300 }, { who: 'pigeon', x: 560 }, { who: 'pigeon', x: 760 }], text: '흐흐, 두 번째 조각은 하늘을 나는 친구에게 맡겼지!\n못 잡을걸?' },
      { who: 'hero', cast: [{ who: 'hero', x: 400, pose: 'fire', size: 2 }, { who: 'pal', x: 680, flip: true }], text: '날아다녀도 문제없어!\n두 번째 열쇠 조각을 찾으러 출발!' }
    ],
    bossIntro: [
      { who: 'bird', cast: both('bird'), text: '구구구! 나는 비둘기 왕이다!\n내 빵 부스러기랑 열쇠 조각, 아무도 못 가져가!' },
      { who: 'pal', cast: two, text: '하늘로 올라가면 바닥에 동그란 그림자가 보여!\n얼른 피하고, 쿵 떨어져서 어질어질할 때 콩!' }
    ],
    outro: [
      { who: 'hero', prop: 'piece', sfx: 'chest', cast: [{ who: 'hero', x: 480, pose: 'win' }], text: '두 번째 황금 열쇠 조각이다!' },
      { who: 'bird', cast: boss('bird'), text: '구구… 사실은 배가 고파서 그랬어. 미안해!\n다음 조각은 물소리가 나는 곳에 있어.' },
      { who: 'pal', prop: 'slots', cast: win, text: '물소리? 아하, 트레비 분수!\n이제 네 조각 남았어!' }
    ]
  });

  chapterFromPlan('trevi', {
    title: '트레비 분수의 물보라', clearTitle: '트레비 분수를\n지켜 냈어요! 🎉', rev: 1,
    sky: ['#2f9bd0', '#54b9e2', '#a8e2f2', '#e9fbff', '#ffe6bd', '#f7c590', '#eab27c'], pit: ['#2f9fc4', '#1c7aa6', '#0f4f78'], tint: '#dff3ff', spring: 'jet',
    layers: [far('makeTrevi'), near],
    bossName: '분수의 수호자', boss: { art: 'triton', plan: ['rain', 'jump'], angry: ['rain', 'throw', 'jump', 'charge'], shot: ['#8fe0f2', '#2f8fc0'] },
    plan: [['start'], ['spring'], ['blocks', 'fire'], ['gap', 4, 'fish'], ['hills'], ['cp'], ['hop', 'fish'], ['secret', 'L'], ['gap', 5, 'fish'], ['tower', 'pigeon'], ['cp'], ['hop'], ['run'], ['spring', 'chest'], ['gap', 4, 'fish'], ['cp'], ['crumbles', 4], ['blocks', 'gelato'], ['hop', 'fish'], ['hills'],
      ['cp'], ['secret', 'R'], ['gap', 5, 'fish'], ['tower'], ['cp'], ['rest'], ['boss']],
    intro: [
      { who: 'narr', cast: two, text: '쏴아아— 여기는 트레비 분수!\n뒤로 돌아 동전을 던지면 로마에 다시 온다는 분수예요.' },
      { who: 'hero', cast: two, text: '땅에서 물줄기가 솟아오르고 있어!\n올라타면 퐁! 하고 높이 뛸 수 있겠다!' },
      { who: 'pal', cast: two, text: '물고기가 폴짝 뛰어오르니까 조심해!\n내려갈 때 건너면 돼.' }
    ],
    bossIntro: [
      { who: 'triton', cast: both('triton'), text: '누가 내 분수에서 첨벙거리느냐!\n나는 분수의 수호자다!' },
      { who: 'pal', cast: two, text: '바닥이 반짝이면 거기서 물기둥이 솟아!\n반짝이지 않는 곳으로 피했다가 머리를 콩!' }
    ],
    outro: [
      { who: 'hero', prop: 'piece', sfx: 'chest', cast: [{ who: 'hero', x: 480, pose: 'win' }], text: '분수 속에서 세 번째 조각이 반짝!' },
      { who: 'triton', cast: boss('triton'), text: '몰라 박사가 너희를 나쁜 아이들이라고 속였구나.\n미안하다! 조각은 둥근 지붕 판테온에도 있단다.' },
      { who: 'pal', prop: 'slots', cast: win, text: '벌써 절반이나 모았어!\n다음은 판테온이야!' }
    ]
  });

  chapterFromPlan('pantheon', {
    title: '판테온의 그림자', clearTitle: '판테온의 어둠을\n밝혔어요! 🎉', rev: 1,
    sky: ['#2c2140', '#3b2d52', '#4f3f66', '#6d5872', '#8a6a62', '#8a6a62', '#8a6a62'], indoor: true, tint: '#d9cdea', pit: ['#2a1c3a', '#1a1026', '#0d0716'], dark: { a: 0.72 }, spring: 'mush',
    layers: [far('makePantheon', { fill: '#5b4a6a' })],
    bossName: '장난꾸러기 그림자', boss: { art: 'shadow', plan: ['blink', 'charge', 'throw'], angry: ['blink', 'charge', 'throw', 'dive'], shot: ['#8a6bd0', '#2c1b4d'] },
    plan: [['start'], ['blocks', 'fire'], ['gap', 3, 'bat'], ['tunnel', null, 'bat'], ['cp'], ['roofs', 4, 'bat'], ['secret', 'L'], ['cp'], ['crumbles', 4], ['tower', 'bat'], ['spring', 'chest'], ['cp'], ['tunnel', null, 'bat'], ['gap', 5, 'bat'], ['hills'], ['run'],
      ['cp'], ['secret', 'R'], ['roofs', 4, 'bat'], ['blocks', 'gelato'], ['cp'], ['crumbles', 3], ['tower', 'bat'], ['cp'], ['rest'], ['boss']],
    intro: [
      { who: 'narr', cast: two, text: '판테온의 둥근 지붕에는 구멍이 하나 뚫려 있어요.\n그 구멍으로 햇빛이 쏙 들어오지요.' },
      { who: 'pal', cast: two, text: '어? 왜 이렇게 어둡지?\n횃불 옆은 환하니까 불빛을 따라가자!' },
      { who: 'shadow', cast: boss('shadow'), text: '키득키득! 내가 빛을 조금 가려 놨지!\n나 잡아 봐라~' }
    ],
    bossIntro: [
      { who: 'shadow', cast: both('shadow'), text: '키득키득! 여기까지 왔네?\n나는 여기 있다가… 뿅! 저기에 있지!' },
      { who: 'hero', cast: two, text: '사라지면 반대쪽에서 나타나는구나!\n달려오다 벽에 쿵 하면 그때 콩콩 밟자!' }
    ],
    outro: [
      { who: 'hero', prop: 'piece', sfx: 'chest', cast: [{ who: 'hero', x: 480, pose: 'win' }], text: '네 번째 조각이야!\n판테온에 햇빛이 다시 들어왔어!' },
      { who: 'shadow', cast: boss('shadow'), text: '헤헤, 재미있었어! 사실은 같이 놀고 싶었어.\n꽃이 가득한 계단에 가 봐!' },
      { who: 'pal', prop: 'slots', cast: win, text: '꽃이 가득한 계단? 스페인 광장이다!\n두 조각만 더 찾으면 돼!' }
    ]
  });

  chapterFromPlan('spagna', {
    title: '스페인 광장 지붕 달리기', clearTitle: '스페인 광장을\n달렸어요! 🎉', rev: 1,
    sky: ['#5b76c9', '#8c93d6', '#d6a9cf', '#ffd3c4', '#ffc08f', '#f49a78', '#e98a70'], tint: '#ffe9dc', spring: 'pot',
    dusk: { from: 150, to: 240, color: '90,30,80', a: 0.3 },
    layers: [far('makeSpagna'), near],
    bossName: '스쿠터 대장', boss: { art: 'rider', plan: ['charge', 'charge', 'throw'], angry: ['charge', 'jump', 'charge', 'throw'], shot: ['#ff8fb5', '#c23a70'] },
    plan: [['start'], ['spring'], ['roofs', 4, 'pigeon'], ['blocks', 'fire'], ['cp'], ['hills'], ['hop'], ['tower', 'pigeon'], ['cp'], ['roofs', 5, 'pigeon'], ['secret', 'L'], ['run'], ['cp'], ['crumbles', 5], ['spring', 'chest'], ['gap', 5, 'pigeon'], ['hills'], ['cp'], ['roofs', 4, 'pigeon'], ['run'], ['secret', 'R'],
      ['cp'], ['hop'], ['tower', 'pigeon'], ['cp'], ['rest'], ['boss']],
    intro: [
      { who: 'narr', cast: two, text: '스페인 광장의 계단은 백 개가 넘어요!\n봄이 되면 분홍 꽃이 계단을 가득 채운답니다.' },
      { who: 'pal', cast: two, text: '커다란 화분이 있네!\n폭신한 꽃 위에서 뛰면 지붕까지 올라갈 수 있어!' },
      { who: 'doctor', cast: both('rider'), text: '스쿠터 대장! 저 꼬마들이 오기 전에\n열쇠 조각을 싣고 부릉부릉 도망가라!' }
    ],
    bossIntro: [
      { who: 'rider', cast: boss('rider'), text: '부릉부릉! 로마에서 제일 빠른 스쿠터 대장이다!\n나를 따라잡을 수 있겠어?' },
      { who: 'pal', cast: two, text: '달려오면 폴짝 뛰어넘어!\n벽에 쿵 부딪히면 우리 차례야!' }
    ],
    outro: [
      { who: 'hero', prop: 'piece', sfx: 'chest', cast: [{ who: 'hero', x: 480, pose: 'win' }], text: '다섯 번째 조각 찾았다!\n이제 딱 하나 남았어!' },
      { who: 'rider', cast: boss('rider'), text: '너희, 정말 빠르구나! 내가 졌다!\n몰라 박사는 바티칸 성당 아래 비밀 지하에 숨었어.' },
      { who: 'pal', prop: 'slots', cast: win, text: '마지막 조각은 바티칸에 있어!\n몰라 박사를 만나러 가자!' }
    ]
  });

  chapterFromPlan('vaticano', {
    title: '바티칸과 지하의 비밀', clearTitle: '황금 열쇠를\n모두 모았어요! 👑', rev: 1,
    sky: ['#3f6fb8', '#6b9ad4', '#bcd8ec', '#fff0cf', '#ffd79a', '#f0b878', '#e5a566'], tint: '#f3e6d8', pit: ['#2a1a22', '#180e16', '#0c0610'], spring: 'mush',
    dark: { a: 0.74, from: 66, to: 78 },
    layers: [far('makeVaticano'), near, { make: 'makeCatacomb', pf: 0.3, bottom: 500, w: 1920, h: 540, fill: '#3a2c3c', from: 62, to: 74 }],
    bossName: '몰라 박사 로봇', boss: { art: 'robot', hp: 18, plan: ['charge', 'rain', 'jump'], angry: ['dive', 'throw', 'rain', 'charge'], shot: ['#ffb52e', '#b8402a'] },
    plan: [['start'], ['blocks', 'fire'], ['gap', 4, 'pigeon'], ['hills'], ['run'], ['cp'], ['tunnel', 'bone', 'bat'], ['gap', 4, 'ghost'], ['secret', 'L', 'bone'], ['cp'], ['crumbles', 5], ['tower', 'ghost'], ['tunnel', 'bone', 'bat'], ['cp'], ['roofs', 4, 'ghost'], ['spring', 'chest'], ['blocks', 'gelato', 'bone'], ['cp'], ['hop'],
      ['hills', 'bone'], ['tunnel', 'bone', 'ghost'], ['secret', 'R', 'bone'], ['cp'], ['crumbles', 4], ['gap', 5, 'ghost'], ['tower', 'bat'], ['cp'], ['rest'], ['boss']],
    intro: [
      { who: 'narr', cast: two, text: '드디어 바티칸! 세계에서 가장 작은 나라예요.\n커다란 성당 아래에는 아주 오래된 지하 길이 있대요.' },
      { who: 'doctor', scene: 'night', cast: doc(), text: '으하하! 마지막 조각은 내가 직접 지킨다!\n내 비밀 로봇도 준비됐지!' },
      { who: 'pal', cast: two, text: '지하는 캄캄하고 달그락 뼈다귀 친구들도 있대.\n그래도 우리 둘이면 하나도 안 무서워!' },
      { who: 'hero', cast: [{ who: 'hero', x: 360, pose: 'fire', size: 2 }, { who: 'pal', x: 650, flip: true, pose: 'win' }], text: '마지막 열쇠 조각을 찾으러,\n출발!' }
    ],
    bossIntro: [
      { who: 'doctor', cast: both('robot'), text: '여기까지 오다니, 정말 끈질긴 꼬마들이군!\n나와라, 몰라 로봇!' },
      { who: 'robot', cast: boss('robot'), text: '삐리삐리! 지금까지 나온 공격을 다 배웠다!\n이건 몰랐지?' },
      { who: 'hero', cast: two, text: '우리도 지금까지 다 이겼어!\n반짝이는 바닥을 피하고, 어지러울 때 콩! 가자!' }
    ],
    outro: [
      { who: 'hero', prop: 'slots', sfx: 'chest', cast: win, text: '여섯 번째 조각!\n드디어 모두 모았어!' },
      { who: 'narr', prop: 'key', sfx: 'clear', cast: [], text: '여섯 조각이 반짝반짝 빛나더니…\n하나의 황금 열쇠로 돌아왔어요!' },
      { who: 'doctor', cast: doc('shock'), text: '으앙, 미안해… 나도 보물을 보고 싶었을 뿐이야.\n다시는 몰래 가져가지 않을게!' },
      { who: 'pal', cast: [{ who: 'hero', x: 270, pose: 'win' }, { who: 'doctor', x: 490 }, { who: 'pal', x: 700, flip: true, pose: 'win' }], text: '그럼 이제부터 같이 지키자!\n친구들이랑 보면 더 재미있잖아!' },
      { who: 'narr', prop: 'key', sfx: 'clear', cast: [{ who: 'bird', x: 110, size: 1 }, { who: 'triton', x: 250, size: 1 }, { who: 'hero', x: 400, pose: 'win' }, { who: 'pal', x: 560, flip: true, pose: 'win' }, { who: 'shadow', x: 710, size: 1 }, { who: 'rider', x: 850, size: 1 }], text: '토깽이와 번개맨 덕분에 로마의 보물은 안전해졌어요.\n모두 함께 젤라또 파티! 끝 🎉' }
    ]
  });
})();
