# TODO — 반상(盤上) 보드게임 허브

> 원래 계획은 "장기 단독 웹게임"이었지만 디자인 확정 후 **장기 + 오목 + 체스 3게임 허브**로 범위 확장.
> 디자인 기준: `design/index.html` (React UMD 프로토타입, Variant B · Board-forward).
> 실구현은 Next.js 16 App Router로 픽셀 매칭하되 내부 구조는 자유.

---

## 현재 상태 (2026-04-23)

- ✅ 장기 **룰 엔진** (`lib/janggi/`) 완성 — 59 테스트 통과, TypeScript strict
  - 포진 4종 (마상상마 / 상마마상 / 마상마상 / 상마상마) + 전통 이름 매핑 (원앙마/양귀마/우귀마/좌귀마)
  - `fromAscii`, `boardToAscii` 파서
  - `encodeMove`/`decodeMove`, `exportGame`/`importGame` (기보 입출력)
  - `legalMovesFrom(state, sq)` → UI에서 바로 하이라이트 연결 가능
  - Perft depth 1=31, depth 2=961 회귀 고정
- ✅ 디자인 번들 통합 (`design/`) — handoff 원본 보존
- ✅ Next.js 스캐폴딩 — Next 16.2.4 + React 19 + Tailwind v4 + TS strict + Vitest, App Router, no src
- ✅ §1 프로젝트 기반 — OKLCH 토큰 `app/globals.css` 이식, Pretendard(CDN `<link>`) + Inter/Fraunces(`next/font`), `lang="ko"` + 한국어 메타, `design/` eslint ignore, `typecheck/lint/test/dev` 모두 통과
- ✅ §2 디자인 시스템 추출 — `components/ui/` 에 `Button`, `Chip`/`Dot`, `Logo`, `TopBar`, `AdSlot`, `Tweaks` 완료. `Tweaks` 는 `useSyncExternalStore` 기반 client-only, dev 모드 OR `?tweaks=1` 게이팅. `.btn`/`.input`/`.tweaks`/`.row .col .gap-*` 유틸도 `globals.css` 에 이식.
- ✅ §3 `/` 랜딩 — Hero(오목 프리뷰) + Feature strip + 광고 + Game tiles(장기/오목/체스 SVG 프리뷰) + Footer. puppeteer smoke 3 뷰포트 (desktop 1440/tablet 768/mobile 375) × 11 assertion + 가로 overflow 체크 33/33 통과. 스크린샷 `tmp/qa-landing/*.png` (gitignored).
- ⬜ §3 `/play`, `/play/[game]/mode`, `/play/[game]/r/[code]` (랜딩 이후 라우트)

### §3 `/` 작업 기록 (2026-04-23)

- **미니 보드 프리뷰 전략**: §4 실제 인터랙티브 보드를 기다리지 않고 정적 SVG 3종(`MiniOmokPreview`/`MiniJanggiPreview`/`MiniChessPreview`)을 `components/landing/previews/` 에 격리. CSS 변수 기반이라 Tweaks 강조색 변경에도 반응.
- **CTA HTML 유효성**: `<Link>` 안에 `<Button>` 넣으면 `<a><button>` 무효 HTML — CTA 는 전부 `<Link className="btn primary lg">...` 패턴의 styled anchor 로 통일.
- **AdSlot `w` 시맨틱 수정**: 원래 고정 픽셀 → 모바일 overflow 원인이었음. `inline=true` 일 때만 정확한 픽셀, 기본은 `maxWidth` 로 동작하도록 수정 (`components/ui/AdSlot.tsx`).
- **모바일 TopBar**: 햄버거 메뉴는 §8 으로 보류, 당장은 nav 아이템을 `hidden md:flex` / `hidden sm:flex` 컨테이너로 감싸 모바일에서 `시작하기 →` 만 노출.
- **hero-title 반응형**: `clamp(32px, 6vw, 68px)` + `word-break: keep-all` — 375px 폭에서도 한글 헤드라인 overflow 없음.
- **커밋 전략**: main 직작업 + 태스크당 `feat`/`fix` 커밋 (17 commits, brainstorming → writing-plans → subagent-driven 실행, 태스크마다 spec + quality 2단 리뷰).

---

## 1. 프로젝트 기반

- [x] `bun create next-app@latest` (App Router, TS, Tailwind v4, ESLint, no src dir) — Vitest까지 포함
- [x] `design/styles.css` 의 CSS 변수 전부 `app/globals.css` 로 이식 (OKLCH 토큰 그대로)
  - `--bg`, `--bg-2`, `--bg-3`, `--ink`, `--ink-2`, `--ink-3`
  - `--line`, `--line-2`, `--accent`, `--accent-ink`, `--gold`
  - `--board`, `--board-2`, `--board-line`, `--han`, `--cho`, `--chess-dark`, `--chess-light`
  - `--radius`, `--radius-sm`, `--radius-lg`, shadow 3종
- [x] 폰트: Pretendard (CDN `<link>` in `layout.tsx` — Tailwind v4와 `@import url()` 공존 불가) + Inter/Fraunces (`next/font/google`, `--font-inter` / `--font-fraunces`)
- [x] **shadcn/ui 도입 여부 결정** — 도입 안 함. 디자인 자체 컴포넌트로 충분.
- [x] ~~`tailwind.config.ts`~~ → **Tailwind v4 CSS-first**. `app/globals.css` 의 `@theme inline { ... }` 블록에 OKLCH 컬러/폰트 브릿지 완료 (`--color-bg`, `--color-accent`, `--color-han`, `--font-sans` 등).
- [x] 공통 유틸 클래스(`.caps .muted .mono .serif .chip .dot.pulse` + `html.no-ads [data-ad-slot]`) `globals.css` 에 이식. `.btn` 은 §2에서 `<Button>` 컴포넌트로, 보드/채팅/Tweaks 스타일은 각 §에서 이식 예정.
- [x] `eslint.config.mjs` — `design/**` ignore 추가 (UMD handoff 원본은 lint 대상 아님)

## 2. 디자인 시스템 추출 → `components/ui/`

디자인 번들의 `variant-b.jsx` 공통 컴포넌트를 독립 파일로:

- [x] `<Button>` — variants `default | primary | accent | ghost` × sizes `xs | sm | md | lg` + `block`
- [x] `<Chip>` (variant `default | live | on`, `mono` 옵션) + `<Dot>` (pulse 옵션)
- [x] `<Logo>` — 盤 아이콘 박스 + 고나무 워드마크
- [x] `<TopBar>` — 로고 + 네비 + 우측 슬롯
- [x] `<AdSlot>` — 줄무늬 placeholder, `data-ad-slot` 속성 (Tweaks 토글로 숨김)
- [x] `<Tweaks>` — 강조색 4종(점토/쪽빛/이끼/먹) + 광고 표시/숨김. `useSyncExternalStore` 로 SSR→CSR 일치, `?tweaks=1` 또는 `NODE_ENV==='development'` 일 때만 렌더. `app/layout.tsx` 에 전역 마운트.
- [x] 공통 유틸 클래스 (`.caps .muted .mono .serif .chip .dot.pulse .row .col .gap-*` + `.btn` variants + `.input` + `.tweaks`)은 `app/globals.css` 로 이식.

## 3. 화면 구현 (App Router 라우트)

### `/` — **랜딩**
- [x] Hero: "반상(盤上)에서 — 천천히, 한 수." (accent 컬러로 하이라이트)
- [x] 오른쪽 오목 미니 프리뷰 (작은 보드에 흑/백 몇 수)
- [x] CTA 두 개: "바로 두기" / "룸 만들고 초대"
- [x] 접속자 수 표시 (MVP는 하드코드, 나중에 실데이터)
- [x] Feature strip 4칸 (가입없음/4모드/채팅/3게임)
- [x] Leaderboard 광고 970×90
- [x] 게임 타일 3개 (장기/오목/체스, 각 미니 보드 프리뷰)
- [x] 푸터

### `/play` — **게임 선택** (디자인의 'Home')
- [ ] 3열: 다크 사이드바(280) / 프리뷰 / 오른쪽 사이드(260)
- [ ] 사이드바: GAMES 리스트, 열린 방 리스트(4개 샘플), 하단 Sidebar 광고 240×160
- [ ] 중앙: 선택된 게임 이름 + 큰 프리뷰 보드 + "이 게임으로 →" CTA
- [ ] 우측: LIVE 관전 목록 + Rect 광고 240×200

### `/play/[game]/mode` — **모드 선택**
- [ ] 헤더: 게임 > 모드 breadcrumb
- [ ] 모드 카드 4개: local / ai / friend / spectate
- [ ] 조건부 섹션:
  - `friend` 선택 시: 초대 링크 입력/복사 UI (`pan.games/r/XXXX-XXXX` 스타일)
  - `ai` 선택 시: 난이도 쉬움/보통/어려움 칩
- [ ] 오른쪽 "설정 미리보기" + Rect 광고 260×260
- [ ] 하단 "대국 시작 →" CTA

### `/play/[game]/r/[code]` — **대국**
- [ ] 상단 TopBar: 게임 칩 + 방 코드 mono + LIVE 칩 + 무르기/설정/기권
- [ ] 슬림 Leaderboard 광고 60px
- [ ] 4열 grid `220 / 1fr / 220 / 320`:
  - [ ] 좌: 상대 `PlayerPanel` (아바타 + 이름 + 진영 + 타이머 + 레이팅/잡은말/승/패)
  - [ ] 중: 공통 info strip (`SIDE_INFO[game].extras`) + 큰 보드
  - [ ] 우: 내 `PlayerPanel`
  - [ ] 최우: MOVES(기보 그리드) + CHAT 패널
- [ ] 활성 플레이어는 timer 배경 `var(--ink)` + 칩 `차례`
- [ ] CHAT 헤더 `⋯` 메뉴: 모두허용 / 관전자 차단 / 전체 차단
  - 차단 상태 칩 표시, "전체 차단" 시 채팅 영역 dim 메시지

## 4. 게임 로직

### 장기
- [x] `lib/janggi/` 완성 (엔진)
- [ ] `<JanggiBoardGame>` 컴포넌트 — `GameState` 받아 렌더, 클릭 핸들
- [ ] **기물 클릭 → `legalMovesFrom` 호출 → 빈 칸 연두 점 / 잡기 칸 붉은 테두리 표시**
- [ ] `encodeMove` 쓰는 MOVES 패널 연결
- [ ] 포진 선택 UI (모드 선택 화면의 고급 옵션)

### 오목
- [ ] `lib/omok/` 신규 — `engine.ts` (15×15 보드, 승리 판정), `ai.ts` (`game-logic.jsx`의 휴리스틱 AI 포트)
- [ ] `useOmok({vsAi})` React 훅 → 현 디자인 훅 그대로 포팅
- [ ] `<OmokBoard>` 컴포넌트 (그리드 라인은 repeating-linear-gradient, 별점 9개)
- [ ] 금수(삼삼, 장목) 규칙은 **후순위**

### 체스
- [ ] **결정:** 직접 구현 vs `chess.js` + `chessground`
  - 추천: **chess.js** (룰) + 자체 간단 UI (chessground는 CSS 의존성 큼). 장기 룰 엔진 한 번 만든 것으로 충분.
- [ ] `lib/chess/` — chess.js 래퍼
- [ ] `<ChessBoard>` 컴포넌트 (8×8 grid, light/dark 칸, unicode 기물)
- [ ] AI: `chess.js` 기반 minimax 또는 단순 랜덤 MVP

## 5. 세 가지 대국 모드

### 로컬 (핫싯)
- [ ] 단일 페이지 상태관리, 턴 기반으로 "이제 검은 차례" 안내
- [ ] 장기: 보드 180° 회전 옵션 (상대 시점) — 토글

### AI (Web Worker)
- [ ] `lib/ai/worker.ts` — 공통 Web Worker 엔트리, postMessage 프로토콜
- [ ] 장기 AI: Minimax + alpha-beta + evaluate (기물 가치 차13/포7/마5/상3/사3/병2 + 위치 보너스)
  - depth 3~4, iterative deepening
  - 3단계 난이도: 쉬움(depth 2 + 10% 랜덤) / 보통(depth 3) / 어려움(depth 4 + move ordering)
- [ ] 오목 AI: 이미 휴리스틱 있음, Worker 래핑만
- [ ] 체스 AI: chess.js 기반 minimax, 또는 `stockfish.js` WASM 통합 여부 결정

### 친구 (온라인)
- [ ] 초대 코드 생성: 6자 영숫자, 혼동 글자 제외 (`0/O/1/I/L` 빼기), 예: `K3F9A2`
- [ ] `app/api/ws/route.ts` — WebSocket 업그레이드 엔드포인트 (Next.js 16 + Fluid Compute)
- [ ] `lib/room/store.ts` — `Map<code, RoomState>` 싱글톤, 10분 idle TTL (`setInterval` GC)
- [ ] `lib/room/protocol.ts` — zod 스키마:
  ```ts
  // c→s: join, move, chat, resign
  // s→c: state, chat, gameover, spectator-joined, error
  ```
- [ ] 재접속 grace period: 플레이어 disconnect 후 30초 내 복귀 허용, 이후 상대 승 또는 방 해제
- [ ] 관전자: 3번째 이후 입장자는 spectator 배열에 추가, 수를 둘 수 없음

## 6. 채팅

- [ ] `<ChatPanel>` — 디자인의 심플 버전 (인라인) + 확장 버전 (버블 스타일 `ExpandedChat`)
  - 인라인: 게임 중 우측 패널에
  - 확장: 반응형 모바일에서 탭 전환 시
- [ ] `⋯` 메뉴 3옵션 상태: `none` / `spectators` / `all`
- [ ] 관전자 메시지는 `관전:이름` 프리픽스로 시각적 구분
- [ ] WS 브로드캐스트 (`chat` 타입), 최근 50개만 방 메모리 유지
- [ ] Enter 키로 전송, `send()` debounce 없음 (채팅은 즉시)

## 7. Tweaks / 테마 / 광고

- [x] 강조색 4종 (점토/쪽빛/이끼/먹) — `components/ui/Tweaks.tsx` 에서 `--accent` 직접 덮어쓰기
- [x] 광고 슬롯 표시/숨김: `html.no-ads [data-ad-slot] { display: none }` (`globals.css`) + Tweaks 토글
- [x] Tweaks 패널은 **프로덕션에서 숨김** — `NODE_ENV==='development'` OR `?tweaks=1`
- [ ] **Google AdSense 실제 연동은 배포 후 별도 작업** — 지금은 placeholder만

## 8. 반응형

- [ ] 모바일 우선. DESIGN.md의 1순위 시나리오 = "폰으로 친구와 두기"
- [ ] 대국 화면 모바일 변환:
  - 데스크톱 4열 → 모바일은 **탭 전환** (보드 / 정보 / 채팅)
  - 또는 스크롤 누적 (보드 최상단, 아래로 정보·채팅)
- [ ] 랜딩 hero 1.1fr:1fr → 모바일 단일 컬럼
- [ ] 게임 선택 3열 → 모바일은 드로어(사이드바) + 메인 뷰

## 9. 배포

- [ ] GitHub 저장소 초기화 (`git init`), `main` 브랜치
- [ ] Vercel 연결 (`vercel` CLI, `vercel link`)
- [ ] `vercel.ts` 설정 (Fluid Compute, Node 런타임, WebSocket 라우트 config)
- [ ] **WebSocket on Vercel 확인** — 베타지만 공식 지원. 문제 시 별도 Node 서버로 전환 (Railway/Fly)
- [ ] 프리뷰 URL → 친구 한 명에게 공유, 폰으로 핫싯/친구 모드 완플레이 1회 성공 (**첫 success criterion**)

## 10. 나중에 (명시적으로 미룸)

- 3수 반복 비김, 양왕단 (장기 정식 룰)
- 오목 금수 (삼삼, 사사, 장목)
- 체스 특수수 (캐슬링/앙파상/프로모션)
- 기보 내보내기 **UI** (엔진 레벨은 장기만 완성, 오목·체스는 후)
- 사운드 (수 놓기, 장군, 종료)
- 다크모드
- 관전자 수 라이브 표시, 스포트라이트
- 모바일 터치 제스처 (드래그, 긴 누르기 이동범위)
- i18n (영문)

**§3 리뷰에서 남긴 소소한 follow-up (우선순위 낮음):**

- 사이트 공용 `<SiteHeader>` 추출 — 현재 TopBar 구성이 `app/page.tsx` 에 직접 있음. `/play`·대국 라우트 추가되면 중복 제거 필요.
- `components/landing/index.ts` 배럴 — 현재는 deep path import (`@/components/landing/Hero`). §4 에서 mini 프리뷰를 재사용하고 싶어지면 고려.
- Vitest 컴포넌트 테스트 인프라 (RTL + jsdom) — 현재는 puppeteer smoke 로 대체. 필요 시 별도 셋업.
- `app/page.tsx` 수평 패딩 inline(`"12px 48px"`)  vs Tailwind(`px-12`) 혼용 정리.
- 규칙·소개 버튼 `disabled` 또는 `title="준비 중"` 부여 (현재는 클릭해도 반응 없음).

---

## 결정이 필요한 항목 (구현 시작 전)

1. **체스**: 직접 구현 vs `chess.js` — 추천 `chess.js`
2. **WebSocket**: `ws` vs `socket.io` — 추천 `ws` (간단, 번들 작음)
3. **AI workers**: 3게임 공통 워커 vs 게임별 워커 — 추천 게임별
4. **shadcn/ui**: 도입 vs 자체 컴포넌트만 — 추천 자체 (디자인이 이미 완성형)
5. **모바일 대국 레이아웃**: 탭 vs 스크롤 — 추천 탭 (채팅 항상 접근 가능)

---

## 권장 구현 순서

내 기존 가이드 그대로:

```
B 스캐폴딩 → C (보드 UI + 핫싯) → H 최소 배포
           → A (AI)
           → E/F/G (WebSocket, 온라인, 채팅)
           → H 풀 기능 배포
```

첫 랜드마크: **Next.js 띄우고 `/play/janggi/r/LOCAL` 에서 핫싯으로 한 판 완주 + 프리뷰 URL로 친구에게 공유**.
여기까지가 몇 세션 안에 도달 가능한 첫 "실제로 동작하는 것" 마일스톤.
