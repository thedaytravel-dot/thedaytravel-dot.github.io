// ─────────────────────────────────────────────────────────────
//  장면 배경 그림 (SVG) — 외부 이미지 없이 코드로 그린다.
//  viewBox 0 0 300 200 (가로:세로 = 3:2), 화면에 꽉 차게 잘라 보여 준다(slice).
//  hotspots 의 x%, y% 를 이 좌표계(0~300, 0~200)와 맞춰 두었다.
//  새 장면을 추가할 때는 SCENES 에 key: () => `svg` 를 하나 더 넣으면 된다.
// ─────────────────────────────────────────────────────────────

const sparkles = (pts, color = '#FFE08A') =>
  pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity=".8"/>`).join('');

const SCENES = {
  // ── 관문 1 · 로마 아이 방 (창밖 콜로세움) ────────────────────
  romeRoom() {
    return `
<svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="r-wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFF6E8"/><stop offset="1" stop-color="#FFE3EC"/>
    </linearGradient>
    <linearGradient id="r-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFD9A0"/><stop offset=".6" stop-color="#FFB9C6"/><stop offset="1" stop-color="#FF9FB8"/>
    </linearGradient>
    <linearGradient id="r-floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#EFC998"/><stop offset="1" stop-color="#E0AE76"/>
    </linearGradient>
  </defs>
  <rect width="300" height="200" fill="url(#r-wall)"/>
  <!-- 벽지 무늬 -->
  <g opacity=".35" fill="#FFC7DA">
    <circle cx="30" cy="20" r="2.5"/><circle cx="120" cy="14" r="2"/><circle cx="210" cy="18" r="2.5"/>
    <circle cx="280" cy="80" r="2"/><circle cx="20" cy="90" r="2"/><circle cx="120" cy="88" r="2"/>
  </g>
  <!-- 바닥 -->
  <rect y="128" width="300" height="72" fill="url(#r-floor)"/>
  <g stroke="#CF9A62" stroke-width="1" opacity=".5">
    <line x1="0" y1="146" x2="300" y2="146"/><line x1="0" y1="164" x2="300" y2="164"/><line x1="0" y1="182" x2="300" y2="182"/>
    <line x1="60" y1="128" x2="45" y2="200"/><line x1="150" y1="128" x2="150" y2="200"/><line x1="240" y1="128" x2="255" y2="200"/>
  </g>
  <!-- 러그 -->
  <ellipse cx="150" cy="166" rx="88" ry="20" fill="#F7C6D8" opacity=".85"/>
  <ellipse cx="150" cy="166" rx="64" ry="13" fill="#FFE3EE" opacity=".8"/>
  <!-- 창문 -->
  <rect x="96" y="8" width="108" height="76" rx="10" fill="#FFFFFF"/>
  <rect x="103" y="15" width="94" height="62" rx="6" fill="url(#r-sky)"/>
  <!-- 해 -->
  <circle cx="178" cy="32" r="12" fill="#FFE66B"/>
  <circle cx="178" cy="32" r="17" fill="#FFE66B" opacity=".25"/>
  <!-- 콜로세움 실루엣 -->
  <g fill="#B0635A">
    <path d="M112 77 v-16 q0 -14 38 -14 q38 0 38 14 v16 z"/>
    <rect x="112" y="60" width="76" height="17"/>
  </g>
  <g fill="#FFC9B5">
    <rect x="121" y="62" width="9" height="12" rx="4.5"/><rect x="136" y="62" width="9" height="12" rx="4.5"/>
    <rect x="151" y="62" width="9" height="12" rx="4.5"/><rect x="166" y="62" width="9" height="12" rx="4.5"/>
    <rect x="128" y="48" width="8" height="9" rx="4"/><rect x="144" y="48" width="8" height="9" rx="4"/>
    <rect x="160" y="48" width="8" height="9" rx="4"/>
  </g>
  <!-- 구름 -->
  <g fill="#FFFFFF" opacity=".85">
    <ellipse cx="124" cy="30" rx="10" ry="5"/><ellipse cx="133" cy="27" rx="8" ry="5"/><ellipse cx="150" cy="34" rx="9" ry="4"/>
  </g>
  <!-- 창틀 -->
  <g stroke="#FFFFFF" stroke-width="4">
    <line x1="150" y1="15" x2="150" y2="77"/><line x1="103" y1="46" x2="197" y2="46"/>
  </g>
  <rect x="96" y="8" width="108" height="76" rx="10" fill="none" stroke="#F2DCC4" stroke-width="3"/>
  <!-- 커튼 -->
  <path d="M92 8 q-8 30 -2 78 h12 q-8 -40 -2 -78 z" fill="#FF9FB8" opacity=".8"/>
  <path d="M208 8 q8 30 2 78 h-12 q8 -40 2 -78 z" fill="#FF9FB8" opacity=".8"/>
  <!-- 왼쪽 서랍장 -->
  <rect x="14" y="104" width="76" height="50" rx="6" fill="#D9A06B"/>
  <rect x="14" y="104" width="76" height="10" rx="4" fill="#C98B5A"/>
  <rect x="20" y="118" width="64" height="14" rx="4" fill="#E9B988"/>
  <rect x="20" y="136" width="64" height="14" rx="4" fill="#E9B988"/>
  <circle cx="52" cy="125" r="2.5" fill="#8C5A36"/><circle cx="52" cy="143" r="2.5" fill="#8C5A36"/>
  <!-- 책 -->
  <g>
    <rect x="18" y="92" width="8" height="12" rx="1.5" fill="#F27BA6"/>
    <rect x="27" y="88" width="8" height="16" rx="1.5" fill="#5B8DEF"/>
    <rect x="36" y="94" width="8" height="10" rx="1.5" fill="#FFC94A"/>
    <rect x="45" y="90" width="8" height="14" rx="1.5" fill="#7ADFA5"/>
  </g>
  <!-- 액자 (콜로세움 그림) -->
  <rect x="220" y="42" width="54" height="42" rx="4" fill="#FFF8EE" stroke="#D9A06B" stroke-width="4"/>
  <path d="M226 76 v-12 q0 -8 21 -8 q21 0 21 8 v12 z" fill="#E39A86"/>
  <g fill="#FFF1E6">
    <rect x="232" y="64" width="6" height="9" rx="3"/><rect x="242" y="64" width="6" height="9" rx="3"/>
    <rect x="252" y="64" width="6" height="9" rx="3"/>
  </g>
  <!-- 작은 테이블 + 여권 놓을 자리 -->
  <rect x="216" y="138" width="66" height="7" rx="3.5" fill="#C98B5A"/>
  <rect x="222" y="145" width="6" height="22" fill="#B67A4B"/><rect x="270" y="145" width="6" height="22" fill="#B67A4B"/>
  <!-- 반짝이 -->
  ${sparkles([[60, 36, 1.6], [252, 108, 1.4], [11, 150, 1.5], [290, 24, 1.6]], '#FFD27A')}
</svg>`;
  },

  // ── 관문 2 · 피우미치노 공항 ────────────────────────────────
  fiumicino() {
    return `
<svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="f-wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#EDF7FF"/><stop offset="1" stop-color="#D6E9FF"/>
    </linearGradient>
    <linearGradient id="f-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8EC8FF"/><stop offset="1" stop-color="#E6F6FF"/>
    </linearGradient>
  </defs>
  <rect width="300" height="200" fill="url(#f-wall)"/>
  <!-- 천장 -->
  <rect width="300" height="22" fill="#FFFFFF" opacity=".75"/>
  <g fill="#FFF3C4">
    <rect x="30" y="9" width="42" height="5" rx="2.5"/><rect x="110" y="9" width="42" height="5" rx="2.5"/>
    <rect x="190" y="9" width="42" height="5" rx="2.5"/>
  </g>
  <!-- 큰 유리창 -->
  <rect x="24" y="24" width="252" height="108" rx="8" fill="url(#f-sky)" stroke="#FFFFFF" stroke-width="6"/>
  <g stroke="#FFFFFF" stroke-width="4" opacity=".9">
    <line x1="88" y1="24" x2="88" y2="132"/><line x1="152" y1="24" x2="152" y2="132"/><line x1="216" y1="24" x2="216" y2="132"/>
  </g>
  <!-- 창밖 비행기 -->
  <g fill="#FFFFFF" opacity=".95">
    <ellipse cx="140" cy="74" rx="80" ry="12"/>
    <path d="M60 74 l-34 -30 h16 l40 30 z"/>
    <path d="M150 80 l44 22 h-26 l-36 -22 z" opacity=".9"/>
    <ellipse cx="176" cy="54" rx="22" ry="11"/>
  </g>
  <g fill="#7FB3E8">
    <circle cx="120" cy="72" r="3.5"/><circle cx="132" cy="72" r="3.5"/><circle cx="144" cy="72" r="3.5"/><circle cx="156" cy="72" r="3.5"/>
  </g>
  <!-- 바닥 -->
  <rect y="132" width="300" height="68" fill="#E7EEF6"/>
  <g stroke="#C9D6E6" stroke-width="1.4">
    <line x1="0" y1="152" x2="300" y2="152"/><line x1="0" y1="174" x2="300" y2="174"/>
  </g>
  <!-- 출발 안내판 -->
  <rect x="22" y="26" width="66" height="38" rx="5" fill="#1C2A50" stroke="#44599A" stroke-width="3"/>
  <g fill="#FFD34D">
    <rect x="28" y="32" width="22" height="4" rx="2"/><rect x="28" y="40" width="54" height="3" rx="1.5" opacity=".85"/>
    <rect x="28" y="46" width="40" height="3" rx="1.5" opacity=".85"/><rect x="28" y="52" width="48" height="3" rx="1.5" opacity=".85"/>
  </g>
  <circle cx="78" cy="34" r="3" fill="#6BE38A"/>
  <!-- 게이트 출입구 -->
  <rect x="194" y="56" width="58" height="98" rx="12" fill="#4F6FD6"/>
  <rect x="201" y="66" width="44" height="86" rx="8" fill="#2C3F8F"/>
  <rect x="196" y="46" width="54" height="13" rx="6" fill="#FFF3C4"/>
  <text x="223" y="56" text-anchor="middle" font-size="9" font-weight="900" fill="#3B4B8F">GATE</text>
  <circle cx="226" cy="60" r="1.8" fill="#4F6FD6" opacity="0"/>
  <!-- 탑승권 카운터(왼쪽 아래 낮은 선반) -->
  <rect x="26" y="146" width="58" height="8" rx="4" fill="#C8D5E6"/>
  <rect x="34" y="154" width="42" height="22" rx="3" fill="#B4C5DA"/>
  <!-- 보안검색대 X-ray 기계 -->
  <rect x="40" y="148" width="66" height="40" rx="9" fill="#A9B8CE"/>
  <rect x="48" y="156" width="26" height="26" rx="5" fill="#3D4C66"/>
  <rect x="72" y="166" width="30" height="6" rx="3" fill="#DCE5F1"/>
  <circle cx="94" cy="156" r="4" fill="#6BE38A"/>
  <!-- 공항 카페 -->
  <rect x="228" y="146" width="64" height="42" rx="8" fill="#FFE3BC"/>
  <g fill="#F28B82">
    <path d="M226 146 h68 l-6 10 h-56 z"/>
  </g>
  <g fill="#FFFFFF"><rect x="240" y="146" width="7" height="10"/><rect x="258" y="146" width="7" height="10"/><rect x="276" y="146" width="7" height="10"/></g>
  <rect x="240" y="164" width="38" height="16" rx="4" fill="#FFF7EA"/>
  ${sparkles([[108, 22, 1.4], [286, 24, 1.5], [16, 110, 1.3]], '#FFFFFF')}
</svg>`;
  },

  // ── 관문 3 · 비행기 기내 ────────────────────────────────────
  airplane() {
    return `
<svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="a-wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F1F5FF"/><stop offset="1" stop-color="#D8E4FB"/>
    </linearGradient>
    <linearGradient id="a-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#63AFFF"/><stop offset="1" stop-color="#D9F0FF"/>
    </linearGradient>
  </defs>
  <rect width="300" height="200" fill="url(#a-wall)"/>
  <!-- 천장 곡선 -->
  <path d="M0 0 h300 v14 q-150 20 -300 0 z" fill="#FFFFFF" opacity=".7"/>
  <g fill="#FFE08A">
    <circle cx="48" cy="10" r="3"/><circle cx="110" cy="13" r="3"/><circle cx="170" cy="13" r="3"/><circle cx="232" cy="10" r="3"/>
  </g>
  <!-- 위쪽 선반 -->
  <rect x="196" y="4" width="96" height="22" rx="7" fill="#C3D1EE"/>
  <rect x="200" y="8" width="88" height="6" rx="3" fill="#E6EDFB"/>
  <circle cx="286" cy="21" r="2.5" fill="#8FA4D4"/><circle cx="216" cy="21" r="2.5" fill="#8FA4D4"/>
  <!-- 좌석 모니터 -->
  <rect x="20" y="30" width="60" height="44" rx="8" fill="#FFFFFF"/>
  <rect x="25" y="35" width="50" height="34" rx="5" fill="#27315A"/>
  <path d="M34 56 l8 -10 l7 6 l9 -13 l8 17 z" fill="#7CD6FF" opacity=".85"/>
  <circle cx="64" cy="42" r="3.5" fill="#FFD34D"/>
  <!-- 비행시간 시계 -->
  <circle cx="138" cy="40" r="17" fill="#FFFFFF" stroke="#7C96E0" stroke-width="4"/>
  <line x1="138" y1="40" x2="138" y2="29" stroke="#39477A" stroke-width="2.6" stroke-linecap="round"/>
  <line x1="138" y1="40" x2="147" y2="44" stroke="#39477A" stroke-width="2.6" stroke-linecap="round"/>
  <circle cx="138" cy="40" r="2.4" fill="#39477A"/>
  <!-- 창문 (구름) -->
  <rect x="180" y="40" width="96" height="86" rx="24" fill="#FFFFFF"/>
  <rect x="188" y="48" width="80" height="70" rx="18" fill="url(#a-sky)"/>
  <g fill="#FFFFFF" opacity=".95">
    <ellipse cx="212" cy="80" rx="18" ry="10"/><ellipse cx="228" cy="74" rx="14" ry="10"/><ellipse cx="244" cy="84" rx="16" ry="9"/>
    <ellipse cx="230" cy="102" rx="24" ry="10" opacity=".9"/>
  </g>
  <!-- 비행기 날개 -->
  <path d="M192 112 l70 -6 v10 l-70 8 z" fill="#B9C7DE"/>
  <rect x="180" y="40" width="96" height="86" rx="24" fill="none" stroke="#D6E1F5" stroke-width="4"/>
  <!-- 기내식 트레이 -->
  <rect x="24" y="126" width="74" height="30" rx="8" fill="#E9E4DA"/>
  <rect x="24" y="126" width="74" height="8" rx="4" fill="#F6F2EA"/>
  <circle cx="44" cy="143" r="9" fill="#FFB95C"/><circle cx="44" cy="143" r="5" fill="#FFE3A8"/>
  <rect x="58" y="134" width="30" height="16" rx="4" fill="#FFF7E8"/>
  <circle cx="66" cy="142" r="3" fill="#F27BA6"/><circle cx="76" cy="142" r="3" fill="#6BE38A"/>
  <!-- 좌석 등받이 -->
  <rect x="6" y="160" width="90" height="44" rx="14" fill="#6C86D9"/>
  <rect x="16" y="166" width="70" height="10" rx="5" fill="#8EA4EC"/>
  <!-- 통로 -->
  <path d="M120 130 q30 40 30 70 h44 q0 -30 30 -70 z" fill="#CBD8F3" opacity=".55"/>
  ${sparkles([[104, 60, 1.5], [170, 100, 1.4], [288, 140, 1.6]], '#FFFFFF')}
</svg>`;
  },

  // ── 관문 4 · 인천국제공항 도착 홀 ───────────────────────────
  incheon() {
    return `
<svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="i-wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F3FBFF"/><stop offset="1" stop-color="#DDEEFB"/>
    </linearGradient>
    <linearGradient id="i-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9AD2FF"/><stop offset="1" stop-color="#EAF7FF"/>
    </linearGradient>
  </defs>
  <rect width="300" height="200" fill="url(#i-wall)"/>
  <!-- 유리 벽 -->
  <rect x="26" y="16" width="248" height="108" rx="8" fill="url(#i-sky)" stroke="#FFFFFF" stroke-width="6"/>
  <g stroke="#FFFFFF" stroke-width="4" opacity=".9">
    <line x1="88" y1="16" x2="88" y2="124"/><line x1="150" y1="16" x2="150" y2="124"/><line x1="212" y1="16" x2="212" y2="124"/>
  </g>
  <!-- 공항 표지판 -->
  <rect x="108" y="4" width="84" height="16" rx="8" fill="#2F5BC6"/>
  <text x="150" y="15" text-anchor="middle" font-size="9.5" font-weight="900" fill="#FFFFFF">ICN 인천국제공항</text>
  <!-- 바닥 -->
  <rect y="124" width="300" height="76" fill="#E8EFF7"/>
  <g stroke="#CCD9E8" stroke-width="1.4">
    <line x1="0" y1="146" x2="300" y2="146"/><line x1="0" y1="170" x2="300" y2="170"/>
  </g>
  <!-- 입국 심사대 -->
  <g>
    <rect x="22" y="40" width="60" height="26" rx="5" fill="#3F6BD0"/>
    <rect x="28" y="46" width="18" height="10" rx="2" fill="#DDE9FF"/>
    <rect x="52" y="44" width="24" height="4" rx="2" fill="#FFD34D"/>
    <rect x="26" y="66" width="52" height="8" rx="4" fill="#A9BCE0"/>
    <rect x="30" y="74" width="6" height="18" fill="#8FA5CE"/><rect x="68" y="74" width="6" height="18" fill="#8FA5CE"/>
  </g>
  <!-- 수하물 컨베이어 벨트 -->
  <rect x="12" y="114" width="112" height="30" rx="10" fill="#8D9AB2"/>
  <rect x="16" y="118" width="104" height="8" rx="4" fill="#B9C4D8"/>
  <g>
    <rect x="30" y="100" width="22" height="18" rx="5" fill="#F28B82"/>
    <rect x="56" y="98" width="24" height="20" rx="5" fill="#6FA8F5"/>
    <rect x="86" y="102" width="20" height="16" rx="5" fill="#FFC94A"/>
  </g>
  <circle cx="22" cy="140" r="4" fill="#5E6B84"/><circle cx="114" cy="140" r="4" fill="#5E6B84"/>
  <!-- 공항버스 (오른쪽) -->
  <rect x="176" y="88" width="68" height="74" rx="12" fill="#4A90E2"/>
  <rect x="188" y="100" width="44" height="56" rx="8" fill="#CFE6FF"/>
  <line x1="210" y1="100" x2="210" y2="156" stroke="#4A90E2" stroke-width="3"/>
  <rect x="176" y="80" width="68" height="10" rx="5" fill="#2F6BBF"/>
  <text x="210" y="88.5" text-anchor="middle" font-size="7" font-weight="900" fill="#FFFFFF">AIRPORT BUS</text>
  <circle cx="192" cy="164" r="8" fill="#34435E"/><circle cx="230" cy="164" r="8" fill="#34435E"/>
  <!-- 공항버스 안내 표지판 -->
  <line x1="252" y1="66" x2="252" y2="130" stroke="#9BB0CC" stroke-width="3"/>
  <circle cx="252" cy="52" r="16" fill="#FFD34D"/>
  <text x="252" y="56.5" text-anchor="middle" font-size="10" font-weight="900" fill="#7A4F00">BUS</text>
  <!-- 편의점 -->
  <rect x="100" y="158" width="52" height="34" rx="6" fill="#FFE3BC"/>
  <path d="M96 158 h60 l-5 9 h-50 z" fill="#5AC37F"/>
  <rect x="108" y="170" width="36" height="16" rx="3" fill="#FFF8EC"/>
  ${sparkles([[60, 20, 1.4], [284, 30, 1.5], [10, 96, 1.3]], '#FFFFFF')}
</svg>`;
  },

  // ── 관문 5 · 오산 세마 할머니 집 (저녁, 눈) ──────────────────
  osan(opts = {}) {
    const open = !!opts.doorOpen;
    return `
<svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="o-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1F2A5C"/><stop offset=".55" stop-color="#4B3F86"/><stop offset="1" stop-color="#B9788E"/>
    </linearGradient>
    <radialGradient id="o-glow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#FFF2A8" stop-opacity=".95"/><stop offset="1" stop-color="#FFF2A8" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="o-door" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9A5638"/><stop offset="1" stop-color="#7C3F27"/>
    </linearGradient>
  </defs>
  <rect width="300" height="200" fill="url(#o-sky)"/>
  <!-- 별 -->
  <g fill="#FFFFFF" opacity=".85">
    <circle cx="24" cy="22" r="1.2"/><circle cx="70" cy="14" r="1"/><circle cx="120" cy="20" r="1.2"/>
    <circle cx="184" cy="12" r="1"/><circle cx="222" cy="30" r="1.2"/><circle cx="288" cy="18" r="1"/>
    <circle cx="16" cy="56" r="1"/><circle cx="236" cy="54" r="1"/>
  </g>
  <!-- 달 -->
  <circle cx="258" cy="28" r="13" fill="#FFF1B8"/>
  <circle cx="264" cy="24" r="11" fill="#2B3270" opacity=".95"/>
  <!-- 눈 쌓인 마당 -->
  <rect y="168" width="300" height="32" fill="#EAF1FF"/>
  <ellipse cx="150" cy="170" rx="160" ry="10" fill="#FFFFFF"/>
  <!-- 지붕 -->
  <path d="M54 62 L150 12 L246 62 Z" fill="#A8493F"/>
  <path d="M54 62 L150 12 L246 62" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".9"/>
  <!-- 집 벽 -->
  <rect x="68" y="60" width="164" height="112" fill="#FFE6BF"/>
  <rect x="68" y="60" width="164" height="10" fill="#F2CD9C"/>
  <!-- 왼쪽 창문 -->
  <rect x="82" y="74" width="36" height="32" rx="4" fill="#FFF3B0"/>
  <rect x="82" y="74" width="36" height="32" rx="4" fill="none" stroke="#C98B5A" stroke-width="4"/>
  <line x1="100" y1="74" x2="100" y2="106" stroke="#C98B5A" stroke-width="3"/>
  <line x1="82" y1="90" x2="118" y2="90" stroke="#C98B5A" stroke-width="3"/>
  <circle cx="100" cy="90" r="26" fill="url(#o-glow)"/>
  <!-- 오른쪽 창문 -->
  <rect x="182" y="74" width="36" height="32" rx="4" fill="#FFF3B0"/>
  <rect x="182" y="74" width="36" height="32" rx="4" fill="none" stroke="#C98B5A" stroke-width="4"/>
  <line x1="200" y1="74" x2="200" y2="106" stroke="#C98B5A" stroke-width="3"/>
  <line x1="182" y1="90" x2="218" y2="90" stroke="#C98B5A" stroke-width="3"/>
  <circle cx="200" cy="90" r="26" fill="url(#o-glow)"/>
  <!-- 현관문 -->
  ${
    open
      ? `<rect x="122" y="72" width="56" height="100" rx="6" fill="#FFF4B8"/>
         <rect x="122" y="72" width="56" height="100" rx="6" fill="url(#o-glow)" opacity=".9"/>
         <circle cx="150" cy="122" r="46" fill="url(#o-glow)"/>`
      : `<rect x="122" y="72" width="56" height="100" rx="6" fill="url(#o-door)"/>
         <rect x="128" y="78" width="44" height="38" rx="4" fill="#8B4B2F"/>
         <rect x="128" y="122" width="44" height="44" rx="4" fill="#8B4B2F"/>
         <circle cx="172" cy="124" r="3" fill="#FFD34D"/>`
  }
  <rect x="122" y="72" width="56" height="100" rx="6" fill="none" stroke="#5E2E1B" stroke-width="3"/>
  <!-- 도어락 (문이 닫혀 있을 때만) -->
  ${open ? '' : `
  <rect x="138" y="88" width="24" height="18" rx="5" fill="#3B3F52"/>
  <g fill="#8FE3A8"><circle cx="144" cy="94" r="1.6"/><circle cx="150" cy="94" r="1.6"/><circle cx="156" cy="94" r="1.6"/><circle cx="144" cy="100" r="1.6"/><circle cx="150" cy="100" r="1.6"/><circle cx="156" cy="100" r="1.6"/></g>`}
  <!-- 현관 등 -->
  <circle cx="204" cy="62" r="18" fill="url(#o-glow)"/>
  <rect x="199" y="54" width="10" height="14" rx="3" fill="#FFE27A"/>
  <rect x="197" y="52" width="14" height="4" rx="2" fill="#8A5A2B"/>
  <!-- 우체통 -->
  <line x1="42" y1="102" x2="42" y2="168" stroke="#7A5A44" stroke-width="4"/>
  <rect x="26" y="98" width="32" height="22" rx="6" fill="#E0574E"/>
  <rect x="32" y="104" width="20" height="4" rx="2" fill="#FFDBD6"/>
  <!-- 화분 자리 -->
  <rect x="40" y="158" width="28" height="12" rx="4" fill="#B5673C"/>
  <g fill="#5AC37F"><circle cx="48" cy="150" r="6"/><circle cx="60" cy="152" r="5"/></g>
  <circle cx="50" cy="145" r="3.5" fill="#F27BA6"/><circle cx="60" cy="146" r="3" fill="#FFD34D"/>
  <!-- 택배 상자 -->
  <rect x="238" y="128" width="32" height="26" rx="4" fill="#D9A76B"/>
  <rect x="238" y="136" width="32" height="4" fill="#F2D49E"/>
  <rect x="250" y="128" width="6" height="26" fill="#F2D49E"/>
  <!-- 눈송이 -->
  <g fill="#FFFFFF" opacity=".9">
    <circle cx="30" cy="80" r="1.8"/><circle cx="120" cy="40" r="1.6"/><circle cx="210" cy="110" r="1.8"/>
    <circle cx="280" cy="96" r="1.6"/><circle cx="66" cy="130" r="1.6"/><circle cx="160" cy="150" r="1.4"/>
    <circle cx="92" cy="184" r="1.8"/><circle cx="228" cy="180" r="1.6"/><circle cx="284" cy="152" r="1.5"/>
  </g>
  ${sparkles([[20, 40, 1.2], [230, 8, 1.2], [124, 6, 1.2]], '#FFE08A')}
</svg>`;
  }
};

export function paintScene(key, opts = {}) {
  const fn = SCENES[key];
  if (!fn) return '';
  return fn(opts);
}

export const SCENE_KEYS = Object.keys(SCENES);
