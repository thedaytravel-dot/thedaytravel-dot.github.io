// ─────────────────────────────────────────────────────────────
//  여행지(TRIPS) · 캐릭터(HEROES) · 난이도(LEVELS) 등록표
//  새 여행지를 추가하려면: js/stages/ 폴더에 관문 모듈을 만들고
//  아래 TRIPS 배열에 { id, title, available: true, stages: [...] } 를 넣으면 끝!
//  (자세한 방법은 README.md 참고)
// ─────────────────────────────────────────────────────────────
import rome from './rome.js?v=3';
import fiumicino from './fiumicino.js?v=3';
import airplane from './airplane.js?v=3';
import incheon from './incheon.js?v=3';
import osan from './osan.js?v=3';
import { colosseo, trevi, train, sky, bridge, rest, market, elevator } from './walks.js?v=3';

export const HEROES = {
  rian: {
    id: 'rian',
    kid: '리안',
    name: '토깽이',
    title: '토깽이 리안',
    tagline: '귀엽고 용감한 흰 토끼',
    emoji: '🐰',
    avatar: '../hero-rian-avatar.jpg?v=4',
    photo: '../hero-rian.jpg?v=4',
    cheer: '토깽이도 깜짝 놀랐어! 리안, 정말 최고야!',
    hello: '리안아, 토깽이가 도와줄게!'
  },
  jay: {
    id: 'jay',
    kid: '제이',
    name: '번개맨',
    title: '번개맨 제이',
    tagline: '번개처럼 빠른 슈퍼히어로',
    emoji: '⚡',
    avatar: '../hero-jay-avatar.jpg',
    photo: '../hero-jay.jpg',
    cheer: '번개맨 출동 완료! 번개처럼 빠르고 멋졌어!',
    hello: '제이야, 번개맨이 출동했어!'
  }
};

export const LEVELS = {
  g1: {
    id: 'g1',
    grade: '초등 1학년',
    name: '덧셈 · 뺄셈',
    desc: '20까지 수로 차근차근',
    icon: '➕'
  },
  g2: {
    id: 'g2',
    grade: '초등 2학년',
    name: '큰 수 덧셈 · 뺄셈',
    desc: '두 자리 수를 더하고 빼요',
    icon: '➖'
  },
  together: {
    id: 'together',
    grade: '같이 풀기',
    name: '둘 다 출동!',
    desc: '1학년·2학년 문제가 섞여 나와요',
    icon: '🤝'
  }
};

export const TRIPS = [
  {
    id: 'rome-osan',
    title: '로마 → 오산 세마',
    subtitle: '로마에서 오산 세마 할머니 집까지!',
    emoji: '✈️',
    available: true,
    route: ['🏠', '🏛️', '🚆', '✈️', '🚌', '🏡'],
    stages: [rome, colosseo, trevi, train, fiumicino, airplane, sky, incheon, bridge, rest, market, elevator, osan].map((s, i) => ({ ...s, order: i + 1 }))
  },
  {
    id: 'firenze',
    title: '피렌체 여행',
    subtitle: '두오모의 비밀 열쇠를 찾아서!',
    emoji: '🏛️',
    available: false,
    comingSoon: true,
    route: ['🏠', '🚂', '🏛️', '🔑', '🎁']
  },
  {
    id: 'okinawa',
    title: '오키나와 여행',
    subtitle: '보랏빛 바다의 보물 상자를 열어라!',
    emoji: '🏝️',
    available: false,
    comingSoon: true,
    route: ['🏠', '🛫', '🌺', '🌊', '🗝️']
  }
];

export const UPCOMING_TRIPS = TRIPS.filter((t) => !t.available);
export const DEFAULT_TRIP_ID = 'rome-osan';
