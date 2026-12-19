# 🎮 클로드 코드 인수인계서 — 리안·제이 키즈 웹앱 & 게임 아케이드

> 이 문서는 PC의 클로드 코드(Claude Code)가 이 프로젝트를 이어받아 작업할 수 있도록,
> 현재 저장소에 실제로 들어 있는 구조·기능·규칙·요청 사항을 정리한 인수인계서입니다.
> 범위: `work/thedaytravel-site` 저장소의 `kids/` 폴더 전체.
> 최종 확인일: 2026-12-19 (main 브랜치 기준, `kids/rome-adventure/` 추가 커밋 `2f080a6` 이후)

---

## 1. 프로젝트 개요

- **누구를 위한 것인가**: 더데이트래블 대표(대장)의 두 아들
  - **리안** — 초등 저학년(8살), 캐릭터 **`토깽이`** (🐰 귀엽고 용감한 흰 토끼). 테마 색: 핑크 계열(`#EC6A9A` / `#FFF3F8`). 파일명 `hero-rian.jpg`, `hero-rian-avatar.jpg`.
  - **제이** — 유아/초등(7살), 캐릭터 **`번개맨`** (⚡ 번개처럼 빠른 슈퍼히어로). 테마 색: 파랑 계열(`#2159E0` / `#EEF4FF`). 파일명 `hero-jay.jpg`, `hero-jay-avatar.jpg`.
- **무엇인가**: 우리 가족 전용 키즈 웹앱. 앱 안에 AI 히어로 친구와의 대화, 형제 놀이방(이야기·미션·배지·3개국어 사전), 그리고 두 개의 게임(수학 방탈출·로마 탐험)이 들어 있습니다.
- **어디서 도는가**:
  - 실제 **갤럭시 탭**과 **안드로이드 폰**에서 사용.
  - 웹: `https://thedaytravel.co.kr/kids/` (GitHub Pages, 저장소 `thedaytravel-dot/thedaytravel-dot.github.io`의 `kids/` 폴더).
  - 앱: APK WebView 래퍼 **`RianJay-AI.apk`** 가 `https://thedaytravel.co.kr/kids/` 를 불러오는 방식. (APK 빌드 소스는 이 저장소에 없음 — 웹 쪽만 수정하면 앱에도 자동 반영됨.)
- **기술 제약**: 외부 빌드 도구 없음. 순수 HTML/CSS/JS만 사용.
  - `kids/index.html`: 단일 HTML 파일 안에 CSS·JS 인라인.
  - `kids/math-escape/`: ES 모듈(`<script type="module">`), `import/export` 사용.
  - `kids/rome-adventure/`: 클래식 `<script>` 3개(`sprites.js`, `level.js`, `game.js`)가 `window.Sprites / window.Foes / window.Items / window.Level` 로 연결되는 IIFE 구조.
- **폰트**: 모든 화면 공통 **맑은 고딕 계열** — `'Malgun Gothic','맑은 고딕','Apple SD Gothic Neo','Noto Sans KR', system-ui, …`.
- **검색 노출**: 전 페이지 `robots: noindex,nofollow` (가족 전용).

---

## 2. 폴더·파일 구조 (실제 파일 기준)

```
kids/
├─ index.html            메인 허브 앱 (잠금·프로필·AI 대화·놀이방·사전 등 전부 인라인)
├─ manifest.json         PWA 매니페스트 (start_url /kids/, standalone, any)
├─ icon-32.png, icon-180.png, icon-192.png, icon-512.png
├─ hero-rian.jpg, hero-rian-avatar.jpg   토깽이(리안) 이미지
├─ hero-jay.jpg, hero-jay-avatar.jpg     번개맨(제이) 이미지
├─ HANDOFF_GAMES.md      (이 문서)
│
├─ math-escape/          수학 방탈출 대모험
│  ├─ index.html         화면 뼈대 (#screen-home / #screen-game / #screen-ending + 모달·효과 레이어)
│  ├─ README.md          게임 구조·핫스팟 데이터 형식·새 여행지 추가법 (꼭 먼저 읽기)
│  ├─ css/style.css      전체 스타일 (태블릿 가로·세로 / 폰 대응)
│  └─ js/
│     ├─ main.js         시작점 (engine.js 를 불러오기만 함)
│     ├─ engine.js       게임 엔진 (1207줄): 화면 전환, 문제·비밀번호 모달, 단서 수첩,
│     │                  진행 저장(localStorage), 관문 클리어, 엔딩·별점, 사운드 토글
│     ├─ audio.js        Web Audio API 효과음 합성 (외부 음원 파일 없음)
│     ├─ art.js          장면 배경 SVG 페인터 — SCENES: romeRoom / fiumicino / airplane / incheon / osan
│     └─ stages/
│        ├─ index.js     ★ 여행지 TRIPS · 캐릭터 HEROES · 난이도 LEVELS 등록표
│        ├─ helpers.js   q(문제, 정답, 힌트) 도구
│        ├─ rome.js      관문 1 · 로마 집 & 콜로세움
│        ├─ fiumicino.js 관문 2 · 피우미치노 공항
│        ├─ airplane.js  관문 3 · 비행기 기내
│        ├─ incheon.js   관문 4 · 인천국제공항 도착
│        └─ osan.js      관문 5 · 오산 세마 할머니 집
│
├─ rome-drive/           토깽이·번개맨의 로마 드라이브 (3D 운전, 2026-12-19 추가. 라이브러리 없이 WebGL)
│  ├─ engine.js          3D 도구: Mesh(모양 만들기)·GL3(그리기)
│  ├─ map.js             지도 데이터: 길 NODES·EDGES, 랜드마크 LANDMARKS, 레이스 COURSES, 충돌·길 찾기
│  ├─ city.js            건물·랜드마크 12곳·자동차·캐릭터 모양
│  ├─ game.js            운전·도장·레이스·화면·소리. 저장 키 romeDrive.save.v1
│  └─ check.js           지도를 고친 뒤 꼭 실행: node check.js (길이 막혔는지 확인)
│
└─ rome-adventure/       토깽이·번개맨의 로마 탐험 (2D 액션)
   ├─ index.html         캔버스 + HUD + 타이틀/클리어/게임오버/일시정지 + 터치 버튼
   ├─ style.css          레이아웃(가로/세로 data-layout), 오버레이, 터치 패드
   ├─ sprites.js         (907줄) 캐릭터·적·아이템 캔버스 드로잉 (외곽선 paint 방식)
   ├─ level.js           (695줄) 1스테이지 맵(170칸×12행, 타일 48px) + 패럴랙스 배경 이미지 + 타일
   └─ game.js            (1413줄) 엔진: 물리·충돌, 플레이어, 적, 불꽃, 보물상자, 체크포인트,
                         Web Audio 합성 효과음, 파티클, HUD, 저장, 배치 렌더링
```

---

## 3. `kids/index.html` — 메인 허브 앱 (3070줄, 인라인)

### 화면 구성 (`#아이디` 로 화면 전환, `show(id)` 함수)

| 화면 id | 역할 |
|---|---|
| `#gate` | **잠금 화면.** 가족 비밀번호 입력. 비밀번호의 SHA-256 해시를 `PW_HASH` 상수와 비교. "이 태블릿에서는 기억하기" 체크 시 `localStorage`, 아니면 `sessionStorage`에 저장. |
| `#profile` | 캐릭터(내 이름) 선택 — 리안(8살·토깽이) / 제이(7살·번개맨). 아래에 놀이방 진입 버튼들: 형제 놀이방, 수학 방탈출 대모험(`href="math-escape/"`), 토깽이·번개맨의 로마 탐험(`href="rome-adventure/"`), 3개국어 사전. |
| `#chat` | AI 히어로 친구와의 대화. Supabase Edge Function `kids-chat` 호출(`SUPABASE_URL + "/functions/v1/kids-chat"`). 히스토리 불러오기·저장, 타이핑 표시, TTS(읽어주기 — 서버 TTS + 브라우저 SpeechSynthesis 폴백), 마이크 입력(Web Speech), 언어 전환(한국어/이탈리아어/영어), 아빠·엄마 Google Meet 영상통화 버튼, 빠른 질문 버튼(숙제·수학 퀴즈 등). |
| `#dad` | 🔒 **아빠 보기** — 비밀번호를 다시 확인한 뒤(`#askPw`) 자녀별 대화 열람. |
| `#play` | 🎮 **형제 놀이방 허브.** 카드: 형제 번갈아 이야기(`#story`), 3분 출동·보물찾기(`#mission`), 히어로 배지 도감(`#badges`), 3개국어 사전(`#dict`), 수학 방탈출 대모험, 토깽이·번개맨의 로마 탐험. |
| `#story` | 리안 차례 → 제이 차례 번갈아 그림을 골라 모험 이야기를 만듦 (서버 `kids-chat`의 스토리 액션 사용). |
| `#mission` | 3분 타이머 미션(보물찾기 등)과 완료 보상. |
| `#badges` | 히어로 배지 도감 — 자녀별 일반 배지 8개 + 특별 배지, 별(⭐) 적립. |
| `#dict` | 3개국어 사전(이탈리아어·한국어·영어) — 검색, 카테고리, 🔊 발음 듣기, 🙋 물어보기. |
| `#askPw` | 아빠 보기·특수 기능 재인증 비밀번호 모달. |

### 저장·상태
- 비밀번호 인증 여부: `localStorage`/`sessionStorage` 키 `K_AUTH`(해시값 저장).
- 별·배지·사전·미션 기록: `localStorage` (`lsGet/lsSet` 헬퍼).
- 테마: `document.body[data-hero="rian" | "jay"]` 로 색상 변수 전환.

### ⚠️ 이 파일에서 지켜야 할 것
- `PW_HASH` — **잠금 비밀번호 `rianjay` 의 SHA-256 해시**. 값 변경 금지.
- `SUPABASE_URL`, `SUPABASE_KEY`(publishable 키), `CHAT_URL = SUPABASE_URL + "/functions/v1/kids-chat"` — AI 대화·읽어주기·이야기 기능이 전부 이 엔드포인트에 붙어 있음. URL/연동 방식 변경 금지. (키 값을 다른 파일이나 문서·커밋 메시지에 복사하지 말 것.)
- 캐릭터 이름·매핑: 리안 = 토깽이(🐰), 제이 = 번개맨(⚡). 이미지 파일명 `hero-rian*.jpg`, `hero-jay*.jpg` 유지. 이미지 내용을 바꿀 때는 `?v=4` 캐시 버스터를 올릴 것.

---

## 4. `kids/math-escape/` — 수학 방탈출 대모험

- 주소: `https://thedaytravel.co.kr/kids/math-escape/`
- 자세한 데이터 형식은 **`math-escape/README.md`** 에 예시 코드까지 그대로 적혀 있으니 먼저 읽을 것.

### 게임 흐름
1. **홈**: 캐릭터 선택(리안·토깽이 / 제이·번개맨) → 난이도 선택
   - `g1` 초등 1학년 — 덧셈·뺄셈
   - `g2` 초등 2학년 — 구구단·혼합
   - `together` 같이 풀기 — g1·g2 문제를 섞어서 출제
   → 여행지 선택. 현재 플레이 가능: **로마 → 오산 세마**(`rome-osan`). 예고 카드: **피렌체 여행**(`firenze`, 두오모의 비밀 열쇠), **오키나와 여행**(`okinawa`, 보랏빛 바다의 보물 상자) — `available:false, comingSoon:true`.
2. **관문(스테이지)**: 장면 속 반짝이는 물건(핫스팟)을 직접 터치 → 수학 문제 → 맞히면 비밀번호 숫자 한 자리(또는 물건) 획득 → 마지막 잠금 장치(가방·게이트·구름·버스 문·도어락)에 비밀번호를 입력해 열면 클리어.
   - 핫스팟 종류: `puzzle`(문제 — `slot` 있으면 비밀번호 자리, 없으면 물건 획득), `item`(그냥 주움), `flavor`(재미 대사), `lock`(관문당 1개, 마지막 자물쇠 — `digits` 2 또는 3자리, `requires` 선행 핫스팟)
3. **엔딩**: 도어락 열면 할머니 집 엔딩 + 기록(맞힌 문제·힌트·시간·별⭐) + 다음 여행지 예고.

### 현재 구현된 5관문 (총 **문제 핫스팟 16곳**, 난이도별 문제 정의 약 60개 — 핫스팟마다 g1/g2 각 2문제, 무작위 출제)

| 순서 | 파일 | 관문 이름 | 장면 키 | 핫스팟(문제 → 자리) | 마지막 잠금 |
|---|---|---|---|---|---|
| 1 | `stages/rome.js` | 로마 집 & 콜로세움 | `romeRoom` | 벽 달력(0)·양말 서랍(1)·콜로세움 액자(2) + 여권·곰인형·창문 | 여행 가방 (3자리) |
| 2 | `stages/fiumicino.js` | 피우미치노 공항 | `fiumicino` | 탑승권(0)·출발 안내판(1)·**보안검색대 X-ray**(문제 → 보안 통과 도장 물건) + 공항 카페 빵·창밖 비행기·출국 심사대 | 게이트 (2자리, `requires:['xray']`) |
| 3 | `stages/airplane.js` | 비행기 기내 | `airplane` | 좌석 모니터(0)·비행시간 시계(1)·기내식(2) + 음료 카트 쿠키·위쪽 선반 | 창밖 구름 비행 코드 (3자리) |
| 4 | `stages/incheon.js` | 인천국제공항 도착 | `incheon` | 수하물 벨트(0)·입국 심사대(1)·공항버스 안내(2) + 편의점 바나나우유·도착 홀 창문 | 공항버스 문 (3자리) |
| 5 | `stages/osan.js` | 오산 세마 할머니 집 | `osan` | 우체통(0)·화분(1)·택배 상자(2) + 고양이·달·현관 등·할머니 집 | 도어락 (3자리) |

### 규칙
- `slot` 이 있는 문제의 정답은 **반드시 0~9 한 자리**. 2자리 이상 정답은 물건 획득용 문제에만.
- `questions` 는 `g1`, `g2` 둘 다 넣을 것("같이 풀기"는 둘을 섞음). 여러 개 넣으면 무작위 출제, `(rng) => q(...)` 함수도 가능.
- 새 여행지 추가: `js/stages/` 에 관문 모듈 작성 → (새 장면이면 `js/art.js` 의 `SCENES` 에 키 추가) → `js/stages/index.js` 의 `TRIPS` 에 `available:true, stages:[...]` 로 등록. (README "새 여행지 추가하기" 참고.)
- 저장: `localStorage` 키 **`mathEscape.save.v1`** (진행·통계·물건) + **`mathEscape.prefs`** (캐릭터·난이도). 홈의 "이어서 하기" 로 복원.
- 사운드: `js/audio.js` — Web Audio API 합성(정답·오답·문 열림·이륙·팡파레·별 등). 첫 터치에서 `AudioContext.resume()` + 무음 `<audio>` 루프로 iOS/안드로이드 무음 스위치 방어, `navigator.audioSession.type='playback'` 시도. 화면 우측 상단 🔊 토글, 설정 저장.
- 테스트 손잡이(브라우저 콘솔): `window.__ME` — `__ME.state`, `__ME.question`, `__ME.lock`, `__ME.startRun('jay','g2')`, `__ME.jumpStage(3)`.
- 캐릭터 이미지는 `../hero-rian.jpg` 등 상위 폴더 자산을 그대로 참조.

---

## 5. `kids/rome-adventure/` — 토깽이·번개맨의 로마 탐험 (2D 액션 파일럿)

- 주소: `https://thedaytravel.co.kr/kids/rome-adventure/`
- **1단계(기초 공사) 완료 — 2026-12-19**: 챕터 구조·자동 저장/이어하기/챕터 선택·위아래 카메라·폰 세로 버튼 겹침 수정. 아래 "챕터 추가하는 법" 참고.
- **2단계(움직임·타격감) 완료 — 2026-12-19**: 동작별 그림 수는 `sprites.js` 의 `POSES`(달리기·대기 12장 등), 타격 효과는 `game.js` 의 `hitStop`·`shake`·`explode`·`ring`·`smoke`·`sparks`·`after`(시간차 실행). 파티클은 `MAX_PARTS` 까지만. 기기의 "움직임 줄이기" 설정이면 화면 흔들림·번쩍임을 끈다.
- **3단계(챕터 1 완성) 완료 — 2026-12-19**: 맵 170 → 274칸, 비밀 방 2곳(`secret()`), 보스 방(`bossRoom()`)과 검투사 대장(`game.js` "보스" 구역, 그림은 `Foes.captain`), 노을(`dusk`), 보스 이야기(`bossIntro`). 철문은 맵 칸이 아니라 `gateShut()` 으로 막는다(저장에 닫힌 문이 남지 않게). 보스는 질 때마다 체력이 3씩(두 번까지) 줄고, 절반이 되면 젤라또를 준다.
- 플레이 가능한 맵은 아직 챕터 1 "콜로세움의 보물" 1개. → 이를 로마 전역을 무대로 한 장편 다중 챕터 모험으로 확장하는 것이 대장의 핵심 지시 사항이다(아래 **6-1, 6-2** 참고).

### 파일 역할
- `index.html` — `<canvas id="game">`, HUD(하트·동전·보물 0/3·타이머·일시정지·소리), 타이틀(캐릭터 선택 카드), 클리어(별점·기록), 게임오버, 일시정지 오버레이, 터치 컨트롤(◀ ▶ / 🔥 FIRE / ⬆ JUMP).
- `style.css` — `#app[data-layout="landscape|portrait"]` 로 가로/세로 UI 전환. viewport `user-scalable=no, viewport-fit=cover`.
- `sprites.js` — `window.Sprites = { drawHero, getSprite, drawPreview, SW, SH, BASE }`, `window.Foes`, `window.Items`. 모든 캐릭터·적·아이템을 캔버스 코드로 직접 그림(외곽선 먼저 굵게 → 색 채우기). 외부 이미지 없음.
- `level.js` — `window.Level`: 상수(`TILE=48`, `ROWS=12`, `VIEW_W=960`, `VIEW_H=540`, `GROUND_TOP_ROW=10`, 타일 타입 `T`), 챕터 목록 `chapters`(6개, 맵이 없는 챕터는 "준비 중"), `defineChapter(id, def)`, `buildLevel(chapter)`, 패럴랙스 배경 캔버스(하늘·콜로세움·로마 지붕·소나무·구름 등 `buildBackground` 계열), `clouds`.
- `levels/ch01-colosseum.js` — 챕터 1 맵 데이터(170칸×12행, 구멍 4곳, Zone A~E, 보물상자 3개·체크포인트 5곳·결승 165칸).
- **챕터 추가하는 법**: `levels/chNN-이름.js` 에서 `Level.defineChapter('foro', { title, clearTitle, rev, cols, rows, layers, build(b) })` → `index.html` 에 `<script>` 추가(`game.js` 앞). `rows` 가 12보다 크면 위아래로도 움직이는 맵. **이미 배포한 맵을 고치면 `rev` 를 +1** (옛 체크포인트 저장을 무시하게 함). JS·CSS를 고치면 `index.html` 의 `?v=` 도 올릴 것.
- `story.js` — 스토리 카드 그림(`window.Story.draw`: 배경·몰라 박사·황금 열쇠 등). 글은 챕터 파일의 `intro`/`outro` 카드 배열. 챕터를 새로 시작할 때 intro, 클리어 뒤 outro. 이어하기는 intro, "한 번 더"·"처음부터"는 둘 다 생략.
  - 큰 줄거리: **몰라 박사**가 로마의 황금 열쇠를 훔치다 여섯 조각으로 깨뜨림 → 챕터마다 한 조각씩 찾는다(챕터 1 끝에서 첫 조각, 다음은 포로 로마노).
- `game.js` — 엔진.
  - 캐릭터: `rabbit`(토깽이) / `lightning`(번개맨). 둘 다 **2단 점프** 가능(짧게 눌러도 최소 2.8칸 높이 보정), **🔥 불꽃 발사**는 🍕 불꽃 피자(불꽃 파워)를 먹은 동안만 가능(최대 3발 동시, 0.26초 간격). 피격 시 파워 소진+무적, 그 다음은 하트 -1(하트 3개).
  - 적 3종: `soldier`(걷는 병사 — 밟거나 불꽃으로), `pigeon`(날아다니는 비둘기), `stone`(굴러오는 돌). 적은 **머리를 밟아서** 또는 불꽃으로 처치.
  - 아이템·요소: 동전, `QBLOCK`(?블록 — 내용 `coin`/`fire`/`gelato`), 벽돌(머리로 치기), `gelato`(젤라또 — 따라오는 유인 아이템), 보물상자 3개, 체크포인트 깃발, 낙하 구멍(떨어지면 체크포인트 리스폰), 결승 트라이엄프 아치.
  - 조작: 터치 버튼은 `pointerdown/up/cancel` + `setPointerCapture`(꾹 누르기 유지), PC 키보드 `←/→` 또는 `A/D`, `Space/↑` 점프, `F` 불꽃, `P` 일시정지. 멀티터치 스크롤 방지.
  - 화면: 캔버스는 `devicePixelRatio` 최대 2, 세로면 최소 보이는 폭 720·가로면 960 기준으로 꽉 채움(레터박스 없음), `orientationchange`·`ResizeObserver` 대응.
  - 사운드: Web Audio API 합성 `Sfx`(jump, doubleJump, coin, fire, stomp, bump, brick, power, chest, gelato, hurt, fall, checkpoint, clear, over, select). `localStorage` 로 켜짐/꺼짐 저장.
  - 통합 저장 키 `romeAdventure.save.v2`: `{ version, heroes: { rabbit: { run, cleared }, lightning: { run, cleared } } }` — **캐릭터별로 따로 저장**. `run` 은 마지막 체크포인트·동전·상자·블록 상태(체크포인트를 하나 지난 뒤부터 저장), `cleared` 는 챕터별 최고 기록(다음 챕터 해금 기준).
  - 저장 키: `romeAdventure.best.v1`(최고 기록 — 점수·동전·보물·젤라또·시간·캐릭터), `romeAdventure.sound`, `romeAdventure.char`.
  - 결과 화면: 통과 시 별점(⭐3)·기록·신기록 표시, 실패 시 체크포인트부터 재도전.

---

## 6. 대장(사용자)의 요청 및 다음 업그레이드 방향

### 6-1. `rome-adventure` — 방대한 장편 모험 스토리 (최소 며칠 이상 플레이 분량) 【핵심 방향】

단발성 1스테이지 파일럿(현재「콜로세움의 보물」)을 끝이 아니라 시작점으로 보고, **로마 전역을 무대로 한 장편 모험**으로 재구성한다. 아이들이 며칠에 걸쳐 조금씩 이어서 플레이할 수 있어야 한다.

**① 스토리·세계관 (초안 — 구현 시 대장의 아이들이 좋아할 톤으로 다듬을 것)**
- 주인공: 토깽이(리안) 또는 번개맨(제이) — 선택 캐릭터. 둘이 함께 등장하는 대사·컷신도 가능(플레이어 캐릭터가 리드).
- 큰 줄기 예시: 로마의 **잃어버린 황금 유물(예: 고대 로마의 황금 열쇠 조각 / 황금 유물 세트)** 을 되찾는 대모험. 악당(예: 유물을 훔쳐 간 수수께끼의 박사와 부하들)이 로마 명소 곳곳에 유물 조각을 숨겨 놓았고, 챕터를 하나씩 깨며 조각을 모아 마지막에 진짜 보물을 되찾는다.
- 각 챕터 시작·종료 시 **짧은 스토리 대화/컷신**(캐릭터 일러스트 + 말풍선, 건너뛰기 가능, 5~10컷 이내). 다음 챕터로 넘어가는 동기(어디로 왜 가는지)를 대사로 연결.

**② 챕터(다중 스테이지) 구성 — 최소 6개 챕터 이상, 챕터당 여러 구역/웨이브**

| 순서 | 챕터(무대) | 핵심 요소 아이디어 | 보스 |
|---|---|---|---|
| 1 | 콜로세움 | 현재 파일럿 맵을 챕터 1로 흡수·확장. 기본 이동·점프·밟기 학습 | 중간보스: 검투사 병사 대장(또는 거대 돌) |
| 2 | 포로 로마노 | 무너진 기둥·계단·유적 플랫폼, 비둘기 떼·낙하하는 기둥 함정 | 중간보스: 거대 비둘기 |
| 3 | 트레비 분수 | 물대포·분수 위 발판·미끄러운 타일, 동전·분수 퍼즐 | 중간보스: 물대포 장치/분수 수호자 |
| 4 | 판테온 | 실내 돔·빛줄기·천창 구멍, 어둠 속 조명 스위치 요소 | 중간보스: 천창을 지키는 그림자 |
| 5 | 스페인 광장 | 계단·발코니·지붕 경로, 빠른 이동 구간(질주), 꽃가마·연인들 소품 | 중간보스: 지붕 위 추격전 |
| 6 | 바티칸 성당 · 카타콤 | 성당 내부(장엄한 황금·천장화 분위기) → 지하 카타콤(어두운 미로, 촛불·해골·숨은 통로)의 2부 구성 | **최종보스: 유물을 가로챈 악당 보스** (2페이즈) |

- 각 챕터는 **구역(Zone) 여러 개 + 체크포인트 여러 곳 + 보물상자 + 숨겨진 비밀 방**(벽을 밟거나 ?블록·벽돌을 부수면 드러나는 비밀 공간 — 숨은 동전·유물 조각·보너스 하트/아이템)으로 구성.
- 챕터별 **중간보스**(보스 전용 아레나, 체력 게이지, 2~3가지 패턴, 약점: 밟기/불꽃/환경 함정)와 챕터 6의 **최종보스**. 보스 처치 연출(폭발·연쇄 히트·슬로모션·팡파레).
- 현재 `level.js` 의 `buildLevel()` 은 단일 맵을 통째로 만드는 구조 → **챕터/스테이지 데이터를 모듈화**(예: `levels/ch01-colosseum.js` … 또는 `LEVELS` 배열)하여 챕터 선택·해금·다음 챕터 진행이 가능하도록 리팩터링. 기존 1스테이지 맵은 챕터 1로 이전.

**③ 진행도 자동 저장 — 필수 (`localStorage`)**
- **챕터별·체크포인트별 자동 저장 + 이어하기**: 앱을 닫았다가 며칠 뒤 다시 열어도 「이어서 하기」로 마지막 체크포인트(또는 챕터 시작점)부터 재개.
- 저장 항목(예시 스펙): `{ version, char, chapterId, zoneId, checkpointId, coins, treasures, collectedRelics[], secretRoomsFound[], bestTimes{}, totalScore, unlockedChapters[], seenCutscenes[], updatedAt }`
- 기존 키(`romeAdventure.best.v1`, `romeAdventure.sound`, `romeAdventure.char`)는 유지하고, 새 통합 세이브 키(예: `romeAdventure.save.v2`)를 추가. 구버전 세이브가 있으면 마이그레이션 또는 무시하고 정상 시작.
- 타이틀 화면에 **「이어서 하기」(진행 중이면 강조) / 「새로 시작」 / 「챕터 선택」** 버튼. 챕터 선택은 클리어한 챕터까지 열림(또는 클리어한 챕터는 자유 선택).
- 저장 시점: 체크포인트 통과, 챕터 클리어, 보물·유물 획득, 비밀 방 발견, 타이틀 복귀, 일시정지 등. `localStorage` 실패(try/catch) 시에도 게임은 정상 동작.

**④ 숨겨진 비밀 방 · 보물 도감**
- **비밀 방**: 각 챕터에 최소 1~2곳. 눈에 잘 안 띄는 벽/바닥/블록을 밟거나 부수거나, 특정 순서로 스위치·?블록을 건드리면 벽이 열려 들어갈 수 있는 공간. 안에 유물 조각·보너스 목숨·특별 동전·보물상자.
- **보물 도감(수집 화면)**: 획득한 유물 조각·보물·비밀 방을 카드 격자로 보여 주는 화면(미발견은 실루엣/물음표). 챕터별 달성률(예: 3/5)과 전체 달성률 표시. 타이틀/일시정지에서 진입.
- 수집품이 모일수록 최종 엔딩(또는 진엔딩)에 반영되는 구조면 좋음.

**⑤ 규모·난이도 기준**
- 목표 플레이 분량: **최소 1~2시간 이상, 아이 기준 며칠에 걸쳐 나눠 하는 분량**(챕터 6개 이상, 챕터당 2~4개 구역/맵).
- 대상 연령: 리안(초등 저학년)·제이(유아~초등). 너무 어렵지 않게 — 체크포인트 촘촘히, 하트 3개 회복 아이템, 낙사 시 체크포인트 리스폰, 「쉬움 난이도」를 기본으로. 진행 막힘 방지를 위해 다음 챕터 해금은 이전 챕터 클리어로.

### 6-2. `rome-adventure` — 그래픽·애니메이션 목표 수준 【핵심 방향】

최신 3D AAA 게임 수준까지는 필요 없지만, **최소 메탈슬러그(Metal Slug) 수준의 부드러운 프레임 애니메이션 · 다층 패럴랙스 배경 · 화려하고 시원한 타격/불꽃/폭발/파티클 이펙트**를 목표로 한다.

- **캐릭터 모션 세분화** (토깽이·번개맨 각각): 대기(호흡·귀/꼬리 움직임, 4~6프레임 루프) · 달리기(다리·팔·귀 바운스, 6~8프레임) · 점프 1단/2단 상승·정점·하강 · 벽 옆/낙하 자세 · 불꽃 발사 포즈 · 피격·넉백 · 승리/보스 클리어 포즈 · 보물상자·비밀 방 발견 리액션. **프레임 애니메이션(스프라이트 시트 또는 절차적 프레임 보간)** 으로 움직임을 분명히 보이게.
- **배경**: 최소 3~4층 패럴랙스(하늘·원경 로마 스카이라인·중경 명소·근경 지형/소품) + 시차 스크롤 + 반짝임·구름·새·깃발 등 앰비언트 애니메이션. 챕터마다 명소의 실제 특징(콜로세움 아치, 트레비 분수 조각상과 물줄기, 판테온 천창 빛줄기, 바티칸 돔과 카타콤 촛불 등)을 살릴 것.
- **타격·이펙트**: 히트스톱(짧은 정지), 화면 흔들림(강도 차등), 적 피격 시 번쩍임·넉백·연기/별/깃털 파티클, 불꽃 발사체 궤적·잔상·폭발, 적 처치 시 팝콘식 연쇄 폭발, 동전·아이템 획득 팝업(점수 텍스트), 보스 피격 연출, 보물상자 오픈 연출과 광선·색종이. **화면 전체가 「시원하게」 느껴지게** — 이펙트 밀도를 높이고 퍼짐·잔상·글로우를 사용(성능은 태블릿·폰에서 60fps 유지 목표).
- **적 연출**: 등장 경고·대기·공격 모션·피격 짧은 경직·다운 애니메이션. 종류(병사·비둘기·돌·챕터별 신규 적)별 구분되는 실루엣과 색.
- **UI/HUD 폴리싱**: 하트·동전·보물 카운터 애니메이션(획득 시 튀는 효과), 챕터 배너, 보스 체력바, 컷신 말풍선.
- 구현 방식은 자유(캔버스 절차적 드로잉, 스프라이트 시트 PNG, 인라인 SVG, WebGL 등). 다만 **외부 라이브러리·빌드 도구 없이 정적 파일**로, APK WebView와 갤럭시 탭/안드로이드 폰에서 가볍게 돌아야 하며 용량을 과도하게 키우지 말 것(에셋은 필요 시 `kids/rome-adventure/assets/` 등에 추가하고 README·이 문서에 기록).

### 6-3. `math-escape` 스테이지 확장
- **피렌체**(두오모의 비밀 열쇠), **오키나와**(보랏빛 바다의 보물 상자) 등 새 여행 코스 추가 — `js/stages/index.js` 의 `TRIPS` 에 예고 카드가 이미 있으니 관문 모듈과 `art.js` 장면을 만들어 `available:true` 로 전환.
- 기존 5관문(로마→오산 세마)의 데이터 형식·난이도 체계(g1/g2/together)·저장 키는 그대로 유지.

### 6-4. 아이들 기기 호환 유지
- 대상 기기: **갤럭시 탭**(주로 가로)과 **안드로이드 폰**(세로·가로 둘 다). 터치 조작감(버튼 크기·꾹 누르기·멀티터치·화면 전환 시 레이아웃)을 반드시 두 방향에서 확인.
- 사운드는 **Web Audio API 합성** 방식 유지(외부 음원 파일 없음). 첫 사용자 터치 이후 AudioContext가 활성화되도록 하는 현재 패턴을 깨지 말 것.
- APK WebView(`RianJay-AI.apk`)에서도 동일하게 동작해야 함 — 최신 브라우저 전용 API(예: 최신 CSS 기능, top-level await 등)는 WebView 버전을 고려해 조심해서 쓸 것.

---

## 7. 절대 건드리지 말아야 할 규칙

- **`kids/index.html`**
  - 잠금 비밀번호(`rianjay`) 및 그 해시 `PW_HASH` — 변경 금지.
  - Supabase Edge Function **`kids-chat`** URL/연동(`SUPABASE_URL`, `SUPABASE_KEY`, `CHAT_URL`) — 변경 금지. 키 값을 문서·커밋 메시지·다른 파일로 복사하지 말 것.
  - 리안 = **토깽이** 🐰, 제이 = **번개맨** ⚡ — 이름·캐릭터 매핑·프로필 이미지(`hero-rian*.jpg`, `hero-jay*.jpg`) 임의 변경 금지. (이미지 교체 시 `?v=` 캐시 버스터만 올릴 것.)
  - 기존 화면(잠금·프로필·대화·놀이방·이야기·미션·배지·사전·아빠 보기)의 기능과 저장 키 이름을 이유 없이 바꾸지 말 것.
- **폰트**: 맑은 고딕 계열(`Malgun Gothic`, `'맑은 고딕'`, `Apple SD Gothic Neo`, `Noto Sans KR`) 유지. 명조체 등으로 바꾸지 말 것.
- **기존 게임 코드·`kids/index.html`은 이번 인수인계 작업에서 수정하지 않았음** — 앞으로의 작업도 새 기능·버그 수정 목적이 분명할 때만 최소 범위로 수정할 것.
- **가족 개인정보**: 대화 내용·아이 이름·학생 정보·부모 연락처/통화 링크 등이 앱 안에 들어 있으므로 외부로 내보내거나 문서·로그에 새로 복사하지 말 것. 저장소는 public이지만 `noindex` 가족 전용 페이지임을 항상 인지.
- **기존 localStorage 키·진행 데이터 호환**: 아이들이 쓰던 저장 데이터(별·배지·사전·진행도)가 날아가지 않게 키와 구조를 유지할 것.

---

## 8. 배포 방법

- 저장소: `work/thedaytravel-site` ↔ `origin https://github.com/thedaytravel-dot/thedaytravel-dot.github.io.git` (브랜치 `main`).
- GitHub Pages + 커스텀 도메인 `thedaytravel.co.kr` (저장소 루트의 `CNAME`).
- **`main` 브랜치에 커밋 후 `git push origin main` 하면 자동 배포**:
  - `https://thedaytravel.co.kr/kids/`
  - `https://thedaytravel.co.kr/kids/math-escape/`
  - `https://thedaytravel.co.kr/kids/rome-adventure/`
- 푸시 전 `git pull --rebase origin main` 로 원격과 맞출 것.
- 정적 호스팅이므로 서버 빌드 없음. 반영 확인은 푸시 후 1~2분 뒤 URL을 직접 열어 확인(브라우저 캐시가 의심되면 `?v=날짜` 붙여 확인).
- JS·CSS를 고칠 때는 `math-escape/index.html` 의 `?v=1` 같은 캐시 버스터를 올리면 기기 캐시 문제를 줄일 수 있음.

---

## 9. 작업 시작 전 체크리스트 (클로드 코드용)

1. `kids/math-escape/README.md` 를 먼저 읽고, 데이터 형식(`hotspots`, `q`, `TRIPS`)을 그대로 따른다.
2. 수정 범위는 `kids/` 안에서만. 저장소의 다른 폴더(`guild/` 등)는 이 프로젝트와 무관하니 건드리지 않는다.
3. 새 기능은 `https://thedaytravel.co.kr/kids/...` 로컬 확인 → 태블릿 가로/세로 · 폰 세로/가로에서 터치 조작과 소리 확인 → 커밋 메시지는 기존 스타일(`kids: …`, `kids/rome-adventure: …`)을 따른다.
4. 테스트 후 `git push origin main` 하고 원격 반영(`git ls-remote origin main`)과 실제 URL 200 응답을 확인한다.
5. 기존에 아이들이 쌓은 기록(localStorage)이 유지되는지, 잠금·대화·놀이방 진입 경로가 그대로인지 회귀 확인한다.
