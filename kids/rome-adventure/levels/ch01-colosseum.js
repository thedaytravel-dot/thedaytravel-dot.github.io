/* 챕터 1 — 콜로세움의 보물 */
window.Level.defineChapter('colosseum', {
  title: '콜로세움의 보물',
  clearTitle: '콜로세움의 보물을\n찾았어요! 🎉',
  rev: 2,                // 맵을 고치면 +1 (예전 맵의 '이어하기' 기록이 엉뚱한 곳으로 가지 않게)
  cols: 274,
  dusk: { from: 176, to: 238, color: '74,20,70', a: 0.42 },   // 이 칸 사이에서 서서히 노을이 진다
  bossName: '검투사 대장',
  // 뒤에서 앞 순서. pf: 가로 따라오는 속도, bottom: 그림 아랫변의 세계 y
  layers: [
    { make: 'makeColosseum', pf: 0.17, bottom: 470, w: 1920, h: 420 },
    { make: 'makePines', pf: 0.36, bottom: 488, w: 1920, h: 460 },
    { make: 'makeNear', pf: 0.62, bottom: 496, w: 1440, h: 280 }
  ],
  // 스토리 카드 (카드 형식은 story.js 맨 위 설명). hero: 고른 친구, pal: 다른 친구
  intro: [
    { who: 'narr', prop: 'key', cast: [], text: '아주 먼 옛날부터 로마에는 반짝반짝 황금 열쇠가 있었어요.\n로마의 모든 보물을 지켜 주는 열쇠였지요.' },
    { who: 'doctor', scene: 'night', prop: 'stolenKey', cast: [{ who: 'doctor', x: 400, size: 2 }], text: '으하하! 황금 열쇠는 이제 내 거다!\n나는야 로마 최고의 천재, 몰라 박사!' },
    { who: 'narr', scene: 'night', prop: 'shatter', sfx: 'brick', cast: [{ who: 'doctor', x: 480, pose: 'shock' }], text: '그런데 그만… 와장창!\n열쇠가 여섯 조각으로 깨져서 로마 곳곳으로 날아갔어요!' },
    { who: 'pal', cast: [{ who: 'hero', x: 330 }, { who: 'pal', x: 630, flip: true, pose: 'jump' }], text: '큰일 났어!\n몰라 박사보다 먼저 열쇠 조각을 찾아야 해!' },
    { who: 'hero', cast: [{ who: 'hero', x: 380, pose: 'fire', size: 2.1 }, { who: 'pal', x: 680, flip: true }], text: '걱정 마, 우리가 꼭 찾을 거야!\n첫 번째 조각은 바로 저기, 콜로세움에 있어!' },
    { who: 'doctor', cast: [{ who: 'soldier', x: 170 }, { who: 'pigeon', x: 330 }, { who: 'doctor', x: 520 }, { who: 'stone', x: 760, size: 2 }], text: '흥! 내 꼬마 병정이랑 데굴데굴 돌을\n지나갈 수 있을 것 같아?' },
    { who: 'hero', cast: [{ who: 'hero', x: 360, pose: 'win' }, { who: 'pal', x: 620, flip: true, pose: 'win' }], text: '머리를 콩! 밟아 주면 되지!\n자, 콜로세움으로 출발!' }
  ],
  bossIntro: [
    { who: 'doctor', cast: [{ who: 'doctor', x: 300 }, { who: 'captain', x: 650, size: 1.9 }], text: '여기까지 오다니! 안 되겠다.\n검투사 대장, 저 꼬마들을 막아라!' },
    { who: 'captain', cast: [{ who: 'captain', x: 480, size: 2.2 }], text: '크하하! 내 방패는 아주 단단하다!\n이 열쇠 조각은 절대 못 준다!' },
    { who: 'pal', cast: [{ who: 'hero', x: 350 }, { who: 'pal', x: 610, flip: true }], text: '대장이 벽에 쾅 부딪히면 어질어질해져!\n그때 머리를 콩콩 밟아 줘!' }
  ],
  outro: [
    { who: 'hero', prop: 'piece', sfx: 'chest', cast: [{ who: 'hero', x: 480, pose: 'win' }], text: '찾았다!\n첫 번째 황금 열쇠 조각이야!' },
    { who: 'pal', prop: 'slots', cast: [{ who: 'hero', x: 350, pose: 'win' }, { who: 'pal', x: 610, flip: true, pose: 'win' }], text: '우아, 정말 최고야!\n이제 다섯 조각 남았어!' },
    { who: 'doctor', cast: [{ who: 'doctor', x: 480, pose: 'shock', size: 2 }], text: '으으, 분하다!\n하지만 다음 조각은 절대 못 찾을걸!' },
    { who: 'narr', prop: 'note', cast: [], text: '몰라 박사가 도망가다 쪽지를 떨어뜨렸어요.\n“두 번째 조각은 무너진 기둥의 도시, 포로 로마노에…”' },
    { who: 'hero', cast: [{ who: 'hero', x: 360, pose: 'fire' }, { who: 'pal', x: 620, flip: true, pose: 'win' }], text: '다음은 포로 로마노야!\n우리의 모험은 계속된다!' }
  ],
  build(b) {
    const { G0, ground, plat, brick, coinbrick, qblock, hard, tileCoin, gelato, soldier, pigeon, stone, chest, checkpoint, secret } = b;

    /* ---------- 지면 (구멍 4개: 31–32, 59–61, 97–99, 131–133) ---------- */
    ground(0, 30);
    ground(33, 58);
    ground(62, 96);
    ground(100, 130);
    ground(134, 195);
    // 구멍 속 디딤돌
    plat(60, 60, 8);
    plat(98, 98, 8);
    plat(132, 132, 8);

    /* ---------- Zone A (0–30): 시작 광장 ---------- */
    tileCoin(4, 8); tileCoin(5, 8); tileCoin(6, 8);
    qblock(9, 6, 'coin'); qblock(10, 6, 'fire'); qblock(11, 6, 'coin');
    tileCoin(9, 4); tileCoin(10, 4); tileCoin(11, 4);
    brick(12, 6); coinbrick(13, 6);
    soldier(17, 14, 21);
    plat(19, 22, 7);
    gelato(20, 7);
    tileCoin(19, 6); tileCoin(21, 6); tileCoin(22, 6);
    tileCoin(24, 8); tileCoin(25, 8);
    checkpoint(27);
    // 시작 표지 깃발 (장식)
    hard(1, 9); hard(1, 8);

    /* ---------- Zone B (33–58): 첫 구멍 너머 ---------- */
    plat(35, 37, 8);
    tileCoin(35, 7); tileCoin(36, 7); tileCoin(37, 7);
    pigeon(42, 6, 3, 55);
    qblock(45, 6, 'coin'); qblock(46, 6, 'gelato');
    tileCoin(44, 4); tileCoin(45, 4); tileCoin(46, 4); tileCoin(47, 4);
    brick(48, 6); coinbrick(49, 6);
    soldier(51, 48, 56);
    plat(52, 55, 7);
    tileCoin(52, 6); tileCoin(53, 6); tileCoin(54, 6); tileCoin(55, 6);
    checkpoint(57);

    /* ---------- Zone C (62–96): 굴러오는 돌 + 보물상자 1 ---------- */
    stone(68, 63, 73);
    brick(66, 6); coinbrick(67, 6); brick(68, 6); brick(69, 6);
    tileCoin(66, 5); tileCoin(67, 5); tileCoin(68, 5); tileCoin(69, 5);
    plat(72, 74, 7);
    tileCoin(73, 6); tileCoin(74, 6);
    plat(76, 78, 5);
    tileCoin(76, 4); tileCoin(77, 4); tileCoin(78, 4);
    plat(80, 83, 4);
    chest(81, 4);                                 // 🧰 보물상자 ①
    tileCoin(80, 3); tileCoin(82, 3); tileCoin(83, 3);
    tileCoin(84, 8); tileCoin(85, 8); tileCoin(86, 8);
    pigeon(87, 6, 2.5, 50);
    soldier(90, 88, 95);
    qblock(91, 6, 'coin'); qblock(92, 6, 'fire'); qblock(93, 6, 'coin');
    checkpoint(95);

    /* ---------- Zone D (100–130): 콜로세움 회랑 ---------- */
    plat(103, 106, 7);
    tileCoin(103, 6); tileCoin(104, 6); tileCoin(105, 6); tileCoin(106, 6);
    pigeon(108, 6, 2.5, 50);
    stone(113, 110, 119);
    brick(115, 6); brick(116, 6); coinbrick(117, 6); brick(118, 6);
    tileCoin(115, 5); tileCoin(116, 5); tileCoin(117, 5); tileCoin(118, 5);
    plat(121, 124, 6);
    chest(122, G0);                   // 🧰 보물상자 ② (플랫폼 밑 아늑한 자리)
    soldier(120, 118, 123);
    soldier(126, 124, 128);
    qblock(127, 6, 'gelato');
    tileCoin(131, 7); tileCoin(132, 7); tileCoin(133, 7);

    /* ---------- Zone E (134–169): 마지막 질주 + 보물상자 3 ---------- */
    checkpoint(136);
    stone(141, 137, 146);
    soldier(148, 146, 151);
    pigeon(152, 5, 2.5, 55);
    plat(154, 156, 7);
    tileCoin(154, 6); tileCoin(155, 6); tileCoin(156, 6);
    plat(158, 161, 5);
    chest(159, 5);                                // 🧰 보물상자 ③
    tileCoin(158, 4); tileCoin(161, 4);
    tileCoin(162, 8); tileCoin(163, 8); tileCoin(164, 8);

    checkpoint(171);

    /* ---------- Zone F (176–205): 무너진 관중석 + 비밀 방 ① ---------- */
    plat(177, 178, 7);
    ground(180, 190, 6);                          // 높은 관중석
    secret(180, 8, 187, 9, 'L');                  // 🤫 왼쪽 벽으로 쏙!
    for (let c = 182; c <= 187; c++) { tileCoin(c, 8); tileCoin(c, 9); }
    gelato(186, 10);
    soldier(185, 182, 190, 6);
    tileCoin(182, 4); tileCoin(184, 4); tileCoin(186, 4); tileCoin(188, 4);
    // 넓은 구멍을 발판으로 건너기
    plat(197, 198, 8); plat(200, 201, 6); plat(203, 204, 8);
    tileCoin(197, 7); tileCoin(198, 7); tileCoin(200, 5); tileCoin(201, 5); tileCoin(203, 7); tileCoin(204, 7);
    pigeon(200, 3, 2.5, 40);

    /* ---------- Zone G (206–239): 경기장 가는 길 + 비밀 방 ② ---------- */
    ground(206, 273);
    checkpoint(208);
    stone(213, 210, 219);
    qblock(212, 6, 'coin'); coinbrick(213, 6); qblock(214, 6, 'coin');
    plat(221, 222, 7);
    ground(224, 231, 6);
    secret(225, 8, 231, 9, 'R');                  // 🤫 지나간 다음 뒤돌아서 쏙!
    for (let c = 225; c <= 229; c++) { tileCoin(c, 8); tileCoin(c, 9); }
    gelato(226, 10);
    soldier(227, 225, 231, 6);
    tileCoin(225, 4); tileCoin(227, 4); tileCoin(229, 4);
    checkpoint(234);
    qblock(237, 6, 'fire'); gelato(238, 10);      // 보스 전에 기운 차리기

    /* ---------- 보스 방 (241–259): 검투사 대장 ---------- */
    b.bossRoom(241, 259);

    b.finish(268);
  }
});
