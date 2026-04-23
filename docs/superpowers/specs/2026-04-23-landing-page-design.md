# Spec: `/` 랜딩 페이지 구현

날짜: 2026-04-23
대상 TODO: §3 화면 구현 — `/`
원본 디자인: `design/variant-b.jsx` 의 `Landing()` (라인 83–216) + `design/styles.css`

## 목적

Next.js App Router 의 루트 라우트(`app/page.tsx`)를 디자인 번들의 Landing 섹션과 픽셀 매칭.
방문자가 `반상(盤上)` 브랜드 무드를 체감하고, 게임 선택 또는 룸 만들기로 1클릭 진입하도록 한다.

## 범위 (In)

1. **Hero** — 2열 그리드 (`1.1fr 1fr`), 좌측 캡션·H1·설명·CTA·접속 통계, 우측 오목 미니 프리뷰
2. **Feature strip** — 4칸 grid, 상·하단 hairline
3. **Horizontal ad** — 970×90 `<AdSlot>`
4. **Game preview tiles** — 3칸 grid, 각 타일은 aspect 4/3 미니 보드 + 이름/설명/영문 캡스
5. **Footer** — `© 2026 고나무` + `v0.1` mono (디자인 원본은 `판 PAN` 이지만 프로젝트 리네이밍 반영)
6. **전체 스크롤 컨테이너** — `ab-scroll` 대체 구조 (body flex 컬럼에 자연 스크롤)

## 범위 (Out)

- 실제 `<OmokBoard>`/`<JanggiBoard>`/`<ChessBoard>` 인터랙션 보드 (§4)
- CTA 라우팅 대상 화면 (`/play`, `/play/[game]/mode`) — 본 작업에서는 `<Link>` 로 placeholder 경로만 연결
- 접속자/진행중/관전 통계 실데이터 — 하드코드 유지
- 모바일 대응 — §8 에서 별도 처리. 본 작업 기준:
  - 데스크톱(≥1024px): 디자인 픽셀 매칭이 1순위
  - 태블릿/모바일(<1024px): 모든 grid 를 `grid-cols-1` 로 fallback만. 폰트 스케일·간격 최적화는 §8 에서
  - 가로 스크롤·오버플로 금지가 유일한 하드 요건

## 아키텍처 & 구성

```
app/
  page.tsx                   -- Landing 라우트 (서버 컴포넌트, default)
components/
  ui/                        -- 기존
  landing/                   -- 신규, Landing 전용
    Hero.tsx
    FeatureStrip.tsx
    GameTiles.tsx
    Footer.tsx
    previews/
      MiniOmokPreview.tsx    -- 정적 SVG
      MiniJanggiPreview.tsx  -- 정적 SVG
      MiniChessPreview.tsx   -- 정적 SVG
```

**분리 원칙**: Landing 은 `components/landing/` 으로 완전히 격리.
`components/ui/` 는 범용 컴포넌트(여러 라우트에서 재사용)만 유지.
미니 프리뷰는 `landing/previews/` 에 두고, §4 에서 인터랙션 보드를 만들 때 이 디렉터리는 건드리지 않는다.

## 미니 보드 프리뷰 전략 (결정)

**정적 SVG 프리뷰 (승인됨)**. 세 보드 각각:

- **`<MiniOmokPreview>`**: 15×15 격자 + 고정된 중반전 국면(8수), 마지막 수 강조
- **`<MiniJanggiPreview>`**: 9×10 선 + 궁성 대각선 + 초기 포진(상마상마) 16기 유니코드 글리프
- **`<MiniChessPreview>`**: 8×8 체커 패턴 + 초기 32기 유니코드 글리프 (♔♕♖♗♘♙)

공통 props:
```ts
type PreviewProps = { className?: string };
```
모두 `width="100%"` viewBox 기반 SVG, 보드 색은 CSS 변수(`--board`, `--board-line`, `--han`, `--cho`, `--chess-dark`, `--chess-light`) 직접 참조 → Tweaks 강조색 변경에 반응.

## 데이터 흐름

서버 컴포넌트 only. 상태 없음. 게임 타일·통계는 모듈 상수:

```ts
const GAMES = [
  { id: 'janggi', ko: '장기', en: 'Janggi', desc: '한국 전통 전략' },
  { id: 'omok', ko: '오목', en: 'Omok', desc: '가장 빠르게 배우는 수읽기' },
  { id: 'chess', ko: '체스', en: 'Chess', desc: '64칸 위의 고전' },
];
```

## 라우팅

- "바로 두기" / "모두 보기 →" / 게임 타일 → `/play` (아직 없음, 404 허용)
- "룸 만들고 초대" → `/play` (동일, §3 후속에서 세분화)
- TopBar "규칙" / "소개" / "시작하기 →" → 각각 `#rules` / `#about` (앵커, 아직 섹션 없음) / `/play`
- TopBar "홈" / "게임" / "관전" → `/` / `/play` / `/play` (중복 허용, 후속에서 분기)

Next.js `<Link>` 사용. prefetch 자동.

## 스타일

- 기존 `app/globals.css` 유틸 클래스 (`.caps .muted .mono .serif .row .col .gap-*`) 최대 활용
- Hero 의 H1 폰트 사이즈(68px), 자간(-0.035em), 라인하이트(1.02)는 인라인 style 대신 `app/globals.css` 에 `.hero-title` 유틸 추가
- 2열 그리드·4칸 feature·3칸 tiles 는 Tailwind `grid-cols-*` 로 이식
- 모바일(<768px)은 모든 그리드 `grid-cols-1` 로 자동 fallback (추가 작업 없음)

## 에러 처리

- 서버 컴포넌트이고 동적 데이터 없음 → 런타임 에러 경로 없음
- `<Link href="/play">` 는 미구현 라우트로, 404 페이지는 Next.js 기본값 사용
- SVG 프리뷰는 순수 정적 → 실패 경로 없음

## 테스트 계획

Vitest + Testing Library (이미 셋업):

1. `Landing` 렌더: H1 텍스트 "반상(盤上)에서" 포함 확인
2. CTA 링크 2개: "바로 두기" / "룸 만들고 초대" 가 `/play` 로
3. Game tiles 3개: 장기/오목/체스 이름 전부 존재
4. AdSlot `data-ad-slot="Google Ads · Horizontal"` 존재

브라우저 검증 (QA):
- gstack 으로 데스크톱(1440) / 태블릿(768) / 모바일(375) 스크린샷
- Tweaks 강조색 4종 순회하며 `--accent` 반영 확인
- 광고 숨김 토글로 `[data-ad-slot]` display:none 확인

## 성공 기준

- [ ] `bun run typecheck && bun run lint && bun run test --run` 전부 통과
- [ ] `/` 라우트가 design/index.html 의 Landing 과 시각적으로 매칭 (주요 섹션 5개 전부 존재, 타이포/간격/hairline 일치)
- [ ] Lighthouse-like 수치: 서버 컴포넌트 only 라 JS 번들 크지 않음 (클라이언트 컴포넌트 Tweaks 외 없음)
- [ ] 기존 `components/ui/*` 파일 변경 없음 (landing 은 격리)

## 참고

- 디자인 원본 라인: `design/variant-b.jsx:83-216`
- TODO 해당 섹션: `TODO.md` §3 `/` — 랜딩
