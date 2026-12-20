# ✈️ 로마에서 오산 세마 할머니 집까지! — 수학 방탈출 대모험

리안(토깽이) · 제이(번개맨)를 위한 웹 게임입니다.
`https://thedaytravel.co.kr/kids/math-escape/` 에서 열립니다. (외부 빌드 도구 없이 HTML/CSS/JS 모듈만으로 동작)

## 폴더 구조

```
kids/math-escape/
├─ index.html              화면 뼈대 (홈/게임/엔딩 + 모달·효과 레이어)
├─ css/style.css           전체 스타일 (갤럭시 탭 가로/세로 · 스마트폰 대응)
├─ js/
│  ├─ main.js              시작점 (engine.js 를 불러오기만 함)
│  ├─ engine.js            게임 엔진: 화면 전환, 모달, 저장(localStorage), 진행 로직
│  ├─ audio.js             Web Audio API 효과음 합성 (정답 딩동·문 열림·이륙·팡파레, 무음 모드 방어)
│  ├─ art.js               장면 배경 SVG (romeRoom / fiumicino / airplane / incheon / osan)
│  ├─ art-walks.js         걸어가는 관문 배경 SVG 8장 + 마지막 19층 현관
│  ├─ art-family.js        엔딩 거실: 할머니·할아버지·고모·고모부·준우·시츄 사진
│  └─ stages/
│     ├─ index.js          ★ 여행지(TRIPS)·캐릭터(HEROES)·난이도(LEVELS) 등록표
│     ├─ helpers.js        문제 도구 q · code · ask (파일 맨 위 설명 참고)
│     ├─ walks.js          ★ 걸어가는 관문 8개 (콜로세움·트레비·기차·밤하늘·인천대교·휴게소·오색시장·엘리베이터)
│     ├─ rome.js           관문 1 · 로마 집 & 콜로세움
│     ├─ fiumicino.js      관문 5 · 피우미치노 공항
│     ├─ airplane.js       관문 6 · 비행기 기내
│     ├─ incheon.js        관문 8 · 인천국제공항 도착
│     └─ osan.js           관문 13 · 할머니 집 (아파트 19층 현관)
└─ check.mjs               문제·관문 점검 — 문제를 고친 뒤 꼭 실행: node check.mjs
```

캐릭터 이미지는 옆 폴더의 기존 자산(`../hero-rian.jpg`, `../hero-jay.jpg`, 아바타, 아이콘)을 그대로 씁니다.

## 게임 흐름

1. **홈 화면**: 캐릭터 선택(토깽이 리안 / 번개맨 제이), 난이도 선택(초등 1학년 덧셈·뺄셈 / 초등 2학년 두 자리 덧셈·뺄셈 / 같이 풀기), 여행지 선택(로마→오산 세마 플레이 가능 + 다음 여행지 예고 카드: 피렌체 · 오키나와)
2. **관문(스테이지) 13개** — 두 종류가 번갈아 나옵니다.
   - **걸어가는 관문**(`kind: 'walk'`): 문제를 하나 맞힐 때마다 캐릭터가 한 칸 앞으로. 다섯 칸을 가면 클리어
   - **방탈출 관문**: 장면 속 물건(핫스팟)을 직접 터치해 단서를 모으고 → 마지막 물건(가방·게이트·구름·버스 문·도어락)의 비밀번호를 눌러 열면 클리어
3. **엔딩**: 도어락을 열면 할머니 집 엔딩 + 기록(맞힌 문제·힌트·시간·별) + 다음 여행지 예고

진행 상황은 브라우저 `localStorage`에 자동 저장됩니다(`mathEscape.save.v1`). 홈의 "이어서 하기" 또는 "한 번 더!"로 이어갈 수 있습니다.

## 관문 데이터(hotspot) 쓰는 법

각 관문 파일은 아래 모양의 객체 하나를 `export default` 합니다.

```js
export default {
  id: 'rome', name: '로마 집 & 콜로세움', short: '로마 집',
  icon: '🏠', goal: '잠긴 여행 가방 열기',
  scene: 'romeRoom',            // art.js 의 장면 키
  sfx: 'bagOpen',               // 열 때 나는 효과음 (audio.js 의 함수 이름)
  intro: ['첫 대사', '둘째 대사', ...],
  clearTitle: '...', clearText: '...', clearEmoji: '🧳',
  hotspots: [
    // ① 수학 문제 → 비밀번호 한 자리 (slot: 0=첫째, 1=둘째, 2=셋째)
    { id: 'calendar', kind: 'puzzle', label: '벽 달력', icon: '🗓️', x: 17, y: 30, size: 'md',
      slot: 0, title: '벽 달력에 적힌 문제',
      rewardSays: '달력에서 쪽지가 툭 떨어졌어!',
      questions: { g1: [ q('문제...', 3, '힌트...') ], g2: [ q('문제...', 6, '힌트...') ] } },

    // ② 문제 → 물건(item) 획득 (slot 없음)
    { id: 'xray', kind: 'puzzle', label: '보안검색대', icon: '🧳', x: 24, y: 84, size: 'md',
      title: '보안검색대 X-ray 문제', questions: { g1: [...], g2: [...] },
      item: { id: 'stamp', icon: '✅', label: '보안 통과 도장', desc: '...' } },

    // ③ 그냥 주워 가는 물건
    { id: 'passport', kind: 'item', label: '여권', icon: '🛂', x: 82, y: 62, size: 'md',
      item: { id: 'passport', icon: '🛂', label: '여권', desc: '...' }, itemSays: '여권을 챙겼어!' },

    // ④ 눌러 보면 재미있는 말을 해 주는 물건
    { id: 'window', kind: 'flavor', label: '창문', icon: '🪟', x: 50, y: 13, size: 'sm',
      lines: ['밖에 콜로세움이 보여!'] },

    // ⑤ 마지막 자물쇠 — 모든 단서를 모으면 열린다 (관문에 1개)
    { id: 'suitcase', kind: 'lock', label: '여행 가방', icon: '🧳', x: 50, y: 70, size: 'lg',
      digits: 3, title: '여행 가방 비밀번호', prompt: '3자리 비밀번호를 눌러 줘!',
      requires: ['xray'],          // (선택) 이 핫스팟들을 먼저 해결해야 열 수 있음
      requiresLine: '먼저 보안검색대를 통과해야 해!',
      lockedLine: '아직 단서가 부족해!', wrongLines: ['삐빅!'], openLine: '딸깍!' }
  ]
};
```

- `x, y`는 장면 안의 위치(가로·세로 %), `size`는 `sm | md | lg`.
- `questions`의 `g1` = 1학년(덧셈·뺄셈), `g2` = 2학년(두 자리 덧셈·뺄셈). **"같이 풀기"는 두 목록을 섞어서 출제**하므로 두 목록 모두 넣어 주세요.
- **비밀번호 숫자가 되는 문제(`slot`이 있는 문제)의 정답은 반드시 0~9 한 자리**여야 합니다. (2자리 정답은 물건 획득용 문제에만 쓰세요.)
- 문제는 여러 개 넣으면 매번 무작위로 하나가 나옵니다. `(rng) => q(...)` 함수로 넣어도 됩니다.
- 문제 미리보기: `q(문제, 정답, 힌트)` (`stages/helpers.js`).

## 걸어가는 관문 쓰는 법

`stages/walks.js` 의 `walk({...})` 에 이름·장면과 함께 `asks`(문제 5개), `says`(맞혔을 때 말 5개), `goalAt`(도착 자리)을 적습니다.
문제는 `{ op: '+', pic: '🍊', text: '귤이 {a}개… {b}개 더…' }` 처럼 글만 쓰면 숫자는 매번 새로 뽑히고 힌트도 저절로 만들어집니다.
`op` 은 `+`(a+b) · `-`(a−b) · `?`(a 에서 c 가 되려면 얼마나 더). 숫자 크기는 난이도와 관문 순서에 따라 커집니다.
엘리베이터 관문은 `floor: 19` 가 있어서 다섯 문제 뒤에 층 버튼판이 열리고, `asks` 에 함수(`make19`)를 써서 19 만드는 문제를 냅니다.

저장에는 관문 번호와 함께 `stageId` 가 들어가므로 관문을 중간에 끼워 넣어도 이어하기가 맞습니다. **관문 `id` 는 바꾸지 마세요.**

## 새 여행지 추가하기 (예: 피렌체 · 오키나와)

1. `js/stages/` 에 관문 파일들을 새로 만들고 `export default { ... }` 합니다. (기존 파일을 복사해서 문장과 문제만 바꾸면 됩니다.)
2. 새 장면이 필요하면 `js/art.js` 의 `SCENES` 에 키를 하나 추가합니다. (기존 장면을 재사용해도 됩니다.)
3. `js/stages/index.js` 의 `TRIPS` 배열에서 예고 카드로 잡혀 있는 항목을 아래처럼 바꿉니다.

```js
{
  id: 'firenze',
  title: '피렌체 여행',
  subtitle: '두오모의 비밀 열쇠를 찾아서!',
  emoji: '🏛️',
  available: true,               // ← false 를 true 로!
  route: ['🏠', '🚂', '🏛️', '🔑', '🎁'],
  stages: [firenze1, firenze2, firenze3, firenze4, firenze5]   // ← 새 관문 모듈들
}
```

4. 홈 화면의 "여행지 선택" 카드가 자동으로 "지금 출발 가능" 상태가 됩니다.
   (여러 여행지가 동시에 `available: true`가 되어도 홈의 대표 카드는 첫 번째 항목이므로, 새 여행지를 메인으로 하려면 순서를 바꾸거나 `js/engine.js` 의 홈 렌더링 부분을 조금 손보면 됩니다.)

## 난이도 설정

`js/stages/index.js` 의 `LEVELS` 에서 이름·설명을 바꿀 수 있고, 실제 문제는 각 관문의 `questions.g1 / g2` 가 정합니다.

## 소리

`js/audio.js` — Web Audio API 로 직접 합성합니다 (외부 음원 파일 없음).
- 첫 터치에서 AudioContext `resume()` + 아주 작은 무음 `<audio>` 루프를 함께 재생해 iOS 무음 스위치 상태에서도 소리가 나도록 시도합니다.
- 지원 브라우저에서는 `navigator.audioSession.type = 'playback'`.
- 게임 화면 오른쪽 위 🔊 버튼으로 끄고 켤 수 있으며 설정은 저장됩니다.

## 캐시

JS·CSS 를 고치면 `index.html` 과 모든 `import '…js?v=3'` 의 숫자를 **전부 같은 숫자로** 올립니다(섞이면 옛 파일이 남음).

## 테스트용 손잡이

브라우저 콘솔에서 `window.__ME` 를 볼 수 있습니다.
`__ME.state` (현재 상태), `__ME.question` (열려 있는 문제 `{text, answer}`), `__ME.lock` (열려 있는 비밀번호 `{code}`), `__ME.startRun('jay','g2')`, `__ME.jumpStage(3)`.
