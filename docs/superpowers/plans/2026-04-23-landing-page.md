# Landing 페이지 구현 Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `design/variant-b.jsx` 의 `Landing()` (라인 83–216) 를 Next.js App Router 루트 라우트 `/` 로 포팅해 디자인 픽셀 매칭.

**Architecture:** 서버 컴포넌트 only. `components/landing/` 에 Landing 전용 컴포넌트 격리. 미니 보드 프리뷰 3종은 정적 SVG (`components/landing/previews/`) 로 §4 실제 보드와 독립. 기존 `components/ui/*` 변경 없음. 스타일은 `app/globals.css` 유틸 클래스 + Tailwind v4 CSS-first 브릿지 재사용.

**Tech Stack:** Next.js 16.2.4 App Router, React 19, Tailwind v4, TypeScript strict, Bun scripts, Vitest (janggi 엔진 회귀 보호용).

**Spec:** `docs/superpowers/specs/2026-04-23-landing-page-design.md`

**Test 전략:** 컴포넌트 단위 테스트 인프라(RTL/jsdom)는 별도 셋업 필요하므로 본 Plan 에서는 도입하지 않는다. 대신:
- 각 태스크에서 `bun run typecheck && bun run lint && bun run test` 통과 (mechanical correctness)
- Task 7 에서 puppeteer 노드 스크립트로 최종 HTML smoke (텍스트·data 속성 존재) + 스크린샷

---

## File Structure

**Create (7 파일):**
- `components/landing/previews/MiniOmokPreview.tsx` — 15×15 격자 + 고정 국면 SVG
- `components/landing/previews/MiniJanggiPreview.tsx` — 9×10 장기판 + 초기 포진 SVG
- `components/landing/previews/MiniChessPreview.tsx` — 8×8 체크 + 초기 기물 SVG
- `components/landing/Hero.tsx` — 2열 grid, 좌측 카피·CTA, 우측 오목 프리뷰
- `components/landing/FeatureStrip.tsx` — 4칸 grid, 상/하 hairline
- `components/landing/GameTiles.tsx` — 3칸 grid, 미니 프리뷰 + 메타
- `components/landing/Footer.tsx` — © 2026 고나무 · v0.1

**Modify (2 파일):**
- `app/page.tsx` — 기존 §2 검증 콘텐츠 → Landing 구성 (Hero + FeatureStrip + 광고 + GameTiles + Footer)
- `app/globals.css` — `.hero-title` 유틸 추가 (fontSize 68px / lineHeight 1.02 / letter-spacing -0.035em)

**Create (QA):**
- `scripts/qa/landing-smoke.mjs` — puppeteer 스크립트 (HTML assert + 스크린샷 3 뷰포트)

---

## Task 1: 미니 오목 프리뷰 (정적 SVG)

**Files:**
- Create: `components/landing/previews/MiniOmokPreview.tsx`

**참고:** `design/variant-b.jsx` 128–137 줄의 Hero 오목 프리뷰 국면 + 220 줄 `tinyOmokBoard()` 데이터.
오목 데이터 좌표: `[[6,6,1],[7,7,2],[6,7,1],[7,6,2],[7,5,1],[5,7,2],[6,8,1],[8,8,2]]` (r,c,value). value 1=흑, 2=백. last = (8,8).

- [ ] **Step 1: 컴포넌트 작성**

```tsx
// components/landing/previews/MiniOmokPreview.tsx
const STONES: ReadonlyArray<readonly [number, number, 1 | 2]> = [
  [6, 6, 1], [7, 7, 2], [6, 7, 1], [7, 6, 2],
  [7, 5, 1], [5, 7, 2], [6, 8, 1], [8, 8, 2],
];
const LAST: readonly [number, number] = [8, 8];

export interface MiniOmokPreviewProps {
  className?: string;
  showLast?: boolean;
}

export function MiniOmokPreview({ className, showLast = true }: MiniOmokPreviewProps) {
  // 15x15 격자, viewBox 150x150, 셀 10px, 첫 셀 중심 (5,5)
  const CELL = 10;
  const OFFSET = 5;
  const lines: React.ReactNode[] = [];
  for (let i = 0; i < 15; i++) {
    const p = OFFSET + i * CELL;
    lines.push(
      <line key={`h${i}`} x1={OFFSET} y1={p} x2={OFFSET + 14 * CELL} y2={p} />,
      <line key={`v${i}`} x1={p} y1={OFFSET} x2={p} y2={OFFSET + 14 * CELL} />,
    );
  }
  // 별점 9개: (3,3),(3,7),(3,11),(7,3),(7,7),(7,11),(11,3),(11,7),(11,11)
  const stars: Array<[number, number]> = [];
  for (const r of [3, 7, 11]) for (const c of [3, 7, 11]) stars.push([r, c]);

  return (
    <svg
      className={className}
      viewBox="0 0 150 150"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="오목 미니 프리뷰"
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      <rect x="0" y="0" width="150" height="150" fill="var(--board)" rx="2" />
      <g stroke="var(--board-line)" strokeWidth="0.6" strokeLinecap="square">
        {lines}
      </g>
      {stars.map(([r, c]) => (
        <circle key={`s${r}-${c}`} cx={OFFSET + c * CELL} cy={OFFSET + r * CELL} r="1.2" fill="var(--board-line)" />
      ))}
      {STONES.map(([r, c, v]) => (
        <circle
          key={`st${r}-${c}`}
          cx={OFFSET + c * CELL}
          cy={OFFSET + r * CELL}
          r="3.6"
          fill={v === 1 ? "#111" : "#fff"}
          stroke={v === 1 ? "#111" : "#333"}
          strokeWidth={v === 2 ? 0.4 : 0}
        />
      ))}
      {showLast && (
        <circle
          cx={OFFSET + LAST[1] * CELL}
          cy={OFFSET + LAST[0] * CELL}
          r="4.8"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="0.8"
        />
      )}
    </svg>
  );
}
```

- [ ] **Step 2: typecheck + lint 통과 확인**

Run:
```bash
bun run typecheck && bun run lint
```
Expected: exit 0 (에러 없음)

- [ ] **Step 3: 커밋**

```bash
git add components/landing/previews/MiniOmokPreview.tsx
git commit -m "feat(landing): add static omok mini preview SVG"
```

---

## Task 2: 미니 장기 프리뷰 (정적 SVG)

**Files:**
- Create: `components/landing/previews/MiniJanggiPreview.tsx`

**참고:** 디자인 원본은 `<JanggiBoard/>` 를 쓰지만 §4 전에는 정적 SVG 로 대체.
장기판: 9열 × 10행 선(= 9×8 점 내부 + 변경). 궁성: 상단 (3,0)-(5,2), 하단 (3,7)-(5,9) 에 대각선. 초기 포진 "상마상마" (가장 표준).

초기 말 배치 (진, r, c, 글자): r 은 0(상단 적)=漢 ↔ 9(하단 아군)=楚 관례. 아래 표는 디자인 무드 맞춰 상단=漢(한자), 하단=楚(한자) — 유니코드 한자 사용.

```
한(상단, 행 0): 車 馬 相 士 .  士 相 馬 車       ← (r=0, c=0..8) 단 궁은 c=4
한 포 (행 2): . 砲 . . . . . 砲 .
한 병 (행 3): 兵 . 兵 . 兵 . 兵 . 兵
(빈 4,5,6)
초 졸 (행 6): 卒 . 卒 . 卒 . 卒 . 卒
초 포 (행 7): . 包 . . . . . 包 .
초(하단, 행 9): 車 馬 象 士 .  士 象 馬 車        ← 장(궁) c=4
궁(漢) c=4, r=1; 궁(楚) c=4, r=8
```

- [ ] **Step 1: 컴포넌트 작성**

```tsx
// components/landing/previews/MiniJanggiPreview.tsx
type Piece = { r: number; c: number; ch: string; side: "han" | "cho" };

const PIECES: Piece[] = [
  // 한 (상단) 행 0: 車 馬 象 士 _ 士 象 馬 車 (궁은 1,4)
  { r: 0, c: 0, ch: "車", side: "han" },
  { r: 0, c: 1, ch: "馬", side: "han" },
  { r: 0, c: 2, ch: "象", side: "han" },
  { r: 0, c: 3, ch: "士", side: "han" },
  { r: 1, c: 4, ch: "漢", side: "han" },
  { r: 0, c: 5, ch: "士", side: "han" },
  { r: 0, c: 6, ch: "象", side: "han" },
  { r: 0, c: 7, ch: "馬", side: "han" },
  { r: 0, c: 8, ch: "車", side: "han" },
  // 한 포 행 2
  { r: 2, c: 1, ch: "砲", side: "han" },
  { r: 2, c: 7, ch: "砲", side: "han" },
  // 한 병 행 3
  { r: 3, c: 0, ch: "兵", side: "han" },
  { r: 3, c: 2, ch: "兵", side: "han" },
  { r: 3, c: 4, ch: "兵", side: "han" },
  { r: 3, c: 6, ch: "兵", side: "han" },
  { r: 3, c: 8, ch: "兵", side: "han" },
  // 초 졸 행 6
  { r: 6, c: 0, ch: "卒", side: "cho" },
  { r: 6, c: 2, ch: "卒", side: "cho" },
  { r: 6, c: 4, ch: "卒", side: "cho" },
  { r: 6, c: 6, ch: "卒", side: "cho" },
  { r: 6, c: 8, ch: "卒", side: "cho" },
  // 초 포 행 7
  { r: 7, c: 1, ch: "包", side: "cho" },
  { r: 7, c: 7, ch: "包", side: "cho" },
  // 초 행 9: 車 馬 象 士 _ 士 象 馬 車 (궁 8,4)
  { r: 9, c: 0, ch: "車", side: "cho" },
  { r: 9, c: 1, ch: "馬", side: "cho" },
  { r: 9, c: 2, ch: "象", side: "cho" },
  { r: 9, c: 3, ch: "士", side: "cho" },
  { r: 8, c: 4, ch: "楚", side: "cho" },
  { r: 9, c: 5, ch: "士", side: "cho" },
  { r: 9, c: 6, ch: "象", side: "cho" },
  { r: 9, c: 7, ch: "馬", side: "cho" },
  { r: 9, c: 8, ch: "車", side: "cho" },
];

export interface MiniJanggiPreviewProps {
  className?: string;
}

export function MiniJanggiPreview({ className }: MiniJanggiPreviewProps) {
  // 9 x 10 점. 셀 16, 보드 내 여백 10. viewBox: (8*16+20) x (9*16+20) = 148 x 164
  const CELL = 16;
  const PAD = 10;
  const width = 8 * CELL + 2 * PAD; // 148
  const height = 9 * CELL + 2 * PAD; // 164

  const hLines: React.ReactNode[] = [];
  for (let r = 0; r < 10; r++) {
    const y = PAD + r * CELL;
    hLines.push(<line key={`h${r}`} x1={PAD} y1={y} x2={PAD + 8 * CELL} y2={y} />);
  }
  const vLines: React.ReactNode[] = [];
  for (let c = 0; c < 9; c++) {
    const x = PAD + c * CELL;
    // 중앙 강(江): 행 4~5 사이는 끊김 — 위 0~4, 아래 5~9 두 선분
    vLines.push(
      <line key={`v${c}t`} x1={x} y1={PAD} x2={x} y2={PAD + 4 * CELL} />,
      <line key={`v${c}b`} x1={x} y1={PAD + 5 * CELL} x2={x} y2={PAD + 9 * CELL} />,
    );
  }
  // 궁 대각선: (3,0)-(5,2), (3,7)-(5,9)
  const palace = [
    { x1: 3, y1: 0, x2: 5, y2: 2 },
    { x1: 5, y1: 0, x2: 3, y2: 2 },
    { x1: 3, y1: 7, x2: 5, y2: 9 },
    { x1: 5, y1: 7, x2: 3, y2: 9 },
  ];

  return (
    <svg
      className={className}
      viewBox={`0 0 ${width} ${height}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="장기 미니 프리뷰"
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      <rect x="0" y="0" width={width} height={height} fill="var(--board)" rx="2" />
      <g stroke="var(--board-line)" strokeWidth="0.5">
        {hLines}
        {vLines}
        {palace.map((p, i) => (
          <line
            key={`p${i}`}
            x1={PAD + p.x1 * CELL}
            y1={PAD + p.y1 * CELL}
            x2={PAD + p.x2 * CELL}
            y2={PAD + p.y2 * CELL}
          />
        ))}
      </g>
      {PIECES.map((p) => (
        <g key={`${p.r}-${p.c}-${p.ch}`}>
          <circle
            cx={PAD + p.c * CELL}
            cy={PAD + p.r * CELL}
            r="7"
            fill="#fff"
            stroke={p.side === "han" ? "var(--han)" : "var(--cho)"}
            strokeWidth="0.8"
          />
          <text
            x={PAD + p.c * CELL}
            y={PAD + p.r * CELL + 2.8}
            textAnchor="middle"
            fontSize="8.5"
            fontFamily="var(--font-serif)"
            fontWeight="700"
            fill={p.side === "han" ? "var(--han)" : "var(--cho)"}
          >
            {p.ch}
          </text>
        </g>
      ))}
    </svg>
  );
}
```

- [ ] **Step 2: typecheck + lint 통과 확인**

Run: `bun run typecheck && bun run lint`
Expected: exit 0

- [ ] **Step 3: 커밋**

```bash
git add components/landing/previews/MiniJanggiPreview.tsx
git commit -m "feat(landing): add static janggi mini preview SVG"
```

---

## Task 3: 미니 체스 프리뷰 (정적 SVG)

**Files:**
- Create: `components/landing/previews/MiniChessPreview.tsx`

- [ ] **Step 1: 컴포넌트 작성**

```tsx
// components/landing/previews/MiniChessPreview.tsx
// 초기 기물. 유니코드 체스 심볼.
// 행 0: 흑 주요말, 행 1: 흑 폰, 행 6: 백 폰, 행 7: 백 주요말
const BLACK_BACK = ["♜", "♞", "♝", "♛", "♚", "♝", "♞", "♜"] as const;
const WHITE_BACK = ["♖", "♘", "♗", "♕", "♔", "♗", "♘", "♖"] as const;

export interface MiniChessPreviewProps {
  className?: string;
}

export function MiniChessPreview({ className }: MiniChessPreviewProps) {
  const CELL = 18;
  const size = 8 * CELL; // 144

  const squares: React.ReactNode[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const dark = (r + c) % 2 === 1;
      squares.push(
        <rect
          key={`sq${r}-${c}`}
          x={c * CELL}
          y={r * CELL}
          width={CELL}
          height={CELL}
          fill={dark ? "var(--chess-dark)" : "var(--chess-light)"}
        />
      );
    }
  }

  const pieces: React.ReactNode[] = [];
  for (let c = 0; c < 8; c++) {
    pieces.push(
      <text key={`b${c}`} x={c * CELL + CELL / 2} y={0 * CELL + CELL * 0.72} textAnchor="middle" fontSize={CELL * 0.78} fill="#111">{BLACK_BACK[c]}</text>,
      <text key={`bp${c}`} x={c * CELL + CELL / 2} y={1 * CELL + CELL * 0.72} textAnchor="middle" fontSize={CELL * 0.78} fill="#111">♟</text>,
      <text key={`wp${c}`} x={c * CELL + CELL / 2} y={6 * CELL + CELL * 0.72} textAnchor="middle" fontSize={CELL * 0.78} fill="#fff" stroke="#222" strokeWidth="0.3">♙</text>,
      <text key={`w${c}`} x={c * CELL + CELL / 2} y={7 * CELL + CELL * 0.72} textAnchor="middle" fontSize={CELL * 0.78} fill="#fff" stroke="#222" strokeWidth="0.3">{WHITE_BACK[c]}</text>,
    );
  }

  return (
    <svg
      className={className}
      viewBox={`0 0 ${size} ${size}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="체스 미니 프리뷰"
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      {squares}
      {pieces}
    </svg>
  );
}
```

- [ ] **Step 2: typecheck + lint 통과 확인**

Run: `bun run typecheck && bun run lint`
Expected: exit 0

- [ ] **Step 3: 커밋**

```bash
git add components/landing/previews/MiniChessPreview.tsx
git commit -m "feat(landing): add static chess mini preview SVG"
```

---

## Task 4: `.hero-title` 유틸 + Hero 섹션

**Files:**
- Modify: `app/globals.css` (유틸 추가, 기존 내용 보존)
- Create: `components/landing/Hero.tsx`

**참고:** `design/variant-b.jsx:97-144`.

- [ ] **Step 1: `app/globals.css` 에 유틸 추가**

기존 파일 끝에 append:
```css
/* Landing hero */
.hero-title {
  font-size: clamp(40px, 6vw, 68px);
  line-height: 1.02;
  font-weight: 700;
  letter-spacing: -0.035em;
  text-wrap: balance;
  margin: 0;
}
```

- [ ] **Step 2: Hero 컴포넌트 작성**

```tsx
// components/landing/Hero.tsx
import Link from "next/link";
import { MiniOmokPreview } from "./previews/MiniOmokPreview";

export function Hero() {
  return (
    <section className="grid grid-cols-1 items-center gap-12 px-12 pb-12 pt-[72px] lg:grid-cols-[1.1fr_1fr]">
      <div>
        <div className="caps muted" style={{ marginBottom: 18 }}>
          장기 · 오목 · 체스
        </div>
        <h1 className="hero-title">
          반상(盤上)에서
          <br />
          <span style={{ color: "var(--accent)" }}>천천히, 한 수.</span>
        </h1>
        <p
          className="muted"
          style={{
            fontSize: 17,
            lineHeight: 1.6,
            color: "var(--ink-2)",
            maxWidth: 460,
            marginTop: 22,
          }}
        >
          친구를 초대하거나, 같은 화면에서 번갈아 두거나, AI와 연습하거나,
          진행 중인 판을 구경하세요. 가입 없이 바로 시작할 수 있습니다.
        </p>
        <div className="row gap-10" style={{ marginTop: 28 }}>
          <Link href="/play" className="btn primary lg">바로 두기</Link>
          <Link href="/play" className="btn lg">룸 만들고 초대</Link>
        </div>
        <div className="row gap-20 small muted" style={{ marginTop: 20, flexWrap: "wrap" }}>
          <span className="row gap-6">
            <span className="dot pulse" style={{ color: "var(--accent)" }} />
            지금 접속 2,148
          </span>
          <span>진행중 317판</span>
          <span>관전 가능 14</span>
        </div>
      </div>

      <div
        className="relative overflow-hidden"
        style={{
          aspectRatio: "1",
          background: "var(--bg-2)",
          borderRadius: 10,
          border: "1px solid var(--line-2)",
        }}
      >
        <div className="absolute inset-8 flex items-center justify-center">
          <div style={{ width: "100%" }}>
            <MiniOmokPreview />
          </div>
        </div>
        <div
          className="mono small muted absolute flex justify-between"
          style={{ bottom: 14, left: 16, right: 16 }}
        >
          <span>OMOK · 5-IN-A-ROW</span>
          <span>TURN 8</span>
        </div>
      </div>
    </section>
  );
}
```

**주의:** 인라인 `<span className="dot pulse" />` 사용으로 `Dot` 컴포넌트의 style prop 이슈 회피. 버튼은 `<Link className="btn ..." />` 로 styled link — `<a><button>` invalid HTML 회피.

- [ ] **Step 3: typecheck + lint 통과 확인**

Run: `bun run typecheck && bun run lint`
Expected: exit 0

- [ ] **Step 4: 커밋**

```bash
git add app/globals.css components/landing/Hero.tsx
git commit -m "feat(landing): add hero section with omok preview and dual CTA"
```

---

## Task 5: Feature Strip

**Files:**
- Create: `components/landing/FeatureStrip.tsx`

**참고:** `design/variant-b.jsx:146-162`.

- [ ] **Step 1: 컴포넌트 작성**

```tsx
// components/landing/FeatureStrip.tsx
const FEATURES: ReadonlyArray<readonly [string, string]> = [
  ["가입 없음", "바로 시작"],
  ["4가지 모드", "로컬 · AI · 친구 · 관전"],
  ["실시간 채팅", "판 위에서 대화"],
  ["3가지 게임", "장기 · 오목 · 체스"],
];

export function FeatureStrip() {
  return (
    <div
      className="mx-12 my-6 grid grid-cols-2 md:grid-cols-4"
      style={{
        borderTop: "1px solid var(--line-2)",
        borderBottom: "1px solid var(--line-2)",
      }}
    >
      {FEATURES.map(([title, subtitle], i) => (
        <div
          key={title}
          style={{
            padding: "22px 20px",
            borderLeft: i === 0 ? "none" : "1px solid var(--line-2)",
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.01em" }}>
            {title}
          </div>
          <div className="muted small" style={{ marginTop: 4 }}>
            {subtitle}
          </div>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: typecheck + lint 통과 확인**

Run: `bun run typecheck && bun run lint`
Expected: exit 0

- [ ] **Step 3: 커밋**

```bash
git add components/landing/FeatureStrip.tsx
git commit -m "feat(landing): add 4-column feature strip"
```

---

## Task 6: Game Tiles

**Files:**
- Create: `components/landing/GameTiles.tsx`

**참고:** `design/variant-b.jsx:169-207`.

- [ ] **Step 1: 컴포넌트 작성**

```tsx
// components/landing/GameTiles.tsx
import Link from "next/link";
import { MiniJanggiPreview } from "./previews/MiniJanggiPreview";
import { MiniOmokPreview } from "./previews/MiniOmokPreview";
import { MiniChessPreview } from "./previews/MiniChessPreview";

type GameId = "janggi" | "omok" | "chess";

const GAMES: ReadonlyArray<{
  id: GameId;
  ko: string;
  en: string;
  desc: string;
}> = [
  { id: "janggi", ko: "장기", en: "Janggi", desc: "한국 전통 전략" },
  { id: "omok", ko: "오목", en: "Omok", desc: "가장 빠르게 배우는 수읽기" },
  { id: "chess", ko: "체스", en: "Chess", desc: "64칸 위의 고전" },
];

function Preview({ id }: { id: GameId }) {
  if (id === "janggi") return <MiniJanggiPreview />;
  if (id === "omok") return <MiniOmokPreview showLast={false} />;
  return <MiniChessPreview />;
}

export function GameTiles() {
  return (
    <section className="px-12 pb-16 pt-8">
      <div
        className="row"
        style={{ justifyContent: "space-between", alignItems: "baseline", marginBottom: 20 }}
      >
        <h2 style={{ margin: 0, fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em" }}>
          어떤 판을 펼칠까요
        </h2>
        <Link href="/play" className="btn sm ghost">모두 보기 →</Link>
      </div>
      <div className="grid grid-cols-1 gap-[18px] md:grid-cols-3">
        {GAMES.map((g) => (
          <Link
            key={g.id}
            href="/play"
            className="group block overflow-hidden transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lg)]"
            style={{
              background: "#fff",
              borderRadius: 10,
              border: "1px solid var(--line-2)",
            }}
          >
            <div
              className="flex items-center justify-center"
              style={{
                aspectRatio: "4/3",
                padding: 22,
                background: "var(--bg-2)",
              }}
            >
              <div style={{ width: "88%" }}>
                <Preview id={g.id} />
              </div>
            </div>
            <div
              className="flex items-center justify-between"
              style={{
                padding: "14px 18px",
                borderTop: "1px solid var(--line-2)",
              }}
            >
              <div>
                <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.01em" }}>
                  {g.ko}
                </div>
                <div className="muted small" style={{ marginTop: 2 }}>
                  {g.desc}
                </div>
              </div>
              <div className="caps muted">{g.en}</div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 2: typecheck + lint 통과 확인**

Run: `bun run typecheck && bun run lint`
Expected: exit 0

- [ ] **Step 3: 커밋**

```bash
git add components/landing/GameTiles.tsx
git commit -m "feat(landing): add 3-column game preview tiles"
```

---

## Task 7: Footer + app/page.tsx 조립

**Files:**
- Create: `components/landing/Footer.tsx`
- Modify: `app/page.tsx` (전면 교체)

**참고:** `design/variant-b.jsx:209-212` (Footer), `83-95` (TopBar 구성).

- [ ] **Step 1: Footer 작성**

```tsx
// components/landing/Footer.tsx
export function Footer() {
  return (
    <footer
      className="small muted flex justify-between"
      style={{
        borderTop: "1px solid var(--line-2)",
        padding: "20px 48px",
      }}
    >
      <span>© 2026 고나무</span>
      <span className="mono">v0.1</span>
    </footer>
  );
}
```

- [ ] **Step 2: `app/page.tsx` 전면 교체**

```tsx
// app/page.tsx
import Link from "next/link";
import { AdSlot } from "@/components/ui/AdSlot";
import { Button } from "@/components/ui/Button";
import { TopBar } from "@/components/ui/TopBar";
import { Hero } from "@/components/landing/Hero";
import { FeatureStrip } from "@/components/landing/FeatureStrip";
import { GameTiles } from "@/components/landing/GameTiles";
import { Footer } from "@/components/landing/Footer";

export default function HomePage() {
  return (
    <>
      <TopBar
        right={
          <>
            <Button size="sm" variant="ghost">규칙</Button>
            <Button size="sm" variant="ghost">소개</Button>
            <Link href="/play" className="btn sm primary">시작하기 →</Link>
          </>
        }
      >
        <Link href="/" className="btn xs ghost" style={{ color: "var(--ink)" }}>홈</Link>
        <Link href="/play" className="btn xs ghost">게임</Link>
        <Link href="/play" className="btn xs ghost">관전</Link>
      </TopBar>

      <main className="flex-1">
        <Hero />
        <FeatureStrip />
        <div style={{ padding: "12px 48px" }}>
          <AdSlot label="Google Ads · Horizontal" w={970} h={90} />
        </div>
        <GameTiles />
        <Footer />
      </main>
    </>
  );
}
```

- [ ] **Step 3: typecheck + lint + test 통과**

Run: `bun run typecheck && bun run lint && bun run test`
Expected: exit 0 (전체). 기존 janggi 59 테스트 그대로.

- [ ] **Step 4: HTTP smoke**

dev 서버가 이미 떠 있다고 가정 (없으면 `bun run dev &` 실행 후 2초 대기).

```bash
curl -s http://localhost:3000/ | grep -q '반상(盤上)에서' && echo "H1 OK"
curl -s http://localhost:3000/ | grep -q '가입 없음' && echo "FEATURE OK"
curl -s http://localhost:3000/ | grep -q 'Google Ads · Horizontal' && echo "AD OK"
curl -s http://localhost:3000/ | grep -q 'data-ad-slot' && echo "DATA-AD OK"
curl -s http://localhost:3000/ | grep -q '어떤 판을 펼칠까요' && echo "TILES OK"
curl -s http://localhost:3000/ | grep -q '© 2026 고나무' && echo "FOOTER OK"
```
Expected: 6 개 라벨 전부 출력.

- [ ] **Step 5: 커밋**

```bash
git add components/landing/Footer.tsx app/page.tsx
git commit -m "feat(landing): wire hero/features/tiles/footer into root route"
```

---

## Task 8: QA — puppeteer 스모크 + 뷰포트 스크린샷

**Files:**
- Create: `scripts/qa/landing-smoke.mjs`

- [ ] **Step 1: puppeteer 노드 스크립트 작성**

```js
// scripts/qa/landing-smoke.mjs
import puppeteer from "puppeteer";
import { mkdir } from "node:fs/promises";

const URL = process.env.QA_URL ?? "http://localhost:3000/";
const OUT = "tmp/qa-landing";

const VIEWPORTS = [
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-375", width: 375, height: 812 },
];

const ASSERTIONS = [
  "반상(盤上)에서",
  "천천히, 한 수.",
  "바로 두기",
  "룸 만들고 초대",
  "가입 없음",
  "4가지 모드",
  "실시간 채팅",
  "3가지 게임",
  "어떤 판을 펼칠까요",
  "Google Ads · Horizontal",
  "© 2026 고나무",
];

await mkdir(OUT, { recursive: true });

const browser = await puppeteer.launch({ headless: "new" });
try {
  for (const vp of VIEWPORTS) {
    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 2 });
    const consoleErrors = [];
    page.on("pageerror", (e) => consoleErrors.push(`pageerror: ${e.message}`));
    page.on("console", (msg) => { if (msg.type() === "error") consoleErrors.push(`console: ${msg.text()}`); });

    await page.goto(URL, { waitUntil: "networkidle0", timeout: 15000 });

    const bodyText = await page.evaluate(() => document.body.innerText);
    const missing = ASSERTIONS.filter((a) => !bodyText.includes(a));
    if (missing.length) {
      console.error(`[${vp.name}] MISSING:`, missing);
      process.exitCode = 1;
    } else {
      console.log(`[${vp.name}] all ${ASSERTIONS.length} assertions passed`);
    }
    if (consoleErrors.length) {
      console.error(`[${vp.name}] console errors:`, consoleErrors);
      process.exitCode = 1;
    }

    await page.screenshot({
      path: `${OUT}/${vp.name}.png`,
      fullPage: true,
    });
    console.log(`[${vp.name}] screenshot → ${OUT}/${vp.name}.png`);
    await page.close();
  }
} finally {
  await browser.close();
}
```

- [ ] **Step 2: 스크립트 실행**

```bash
bun scripts/qa/landing-smoke.mjs
```

Expected 출력:
```
[desktop-1440] all 11 assertions passed
[desktop-1440] screenshot → tmp/qa-landing/desktop-1440.png
[tablet-768] all 11 assertions passed
[tablet-768] screenshot → tmp/qa-landing/tablet-768.png
[mobile-375] all 11 assertions passed
[mobile-375] screenshot → tmp/qa-landing/mobile-375.png
```

exit code 0. 어떤 assertion 이라도 실패하면 exit 1 로 나오니 원인 수정 후 재실행.

- [ ] **Step 3: `tmp/` 는 `.gitignore` 에 있는지 확인, 없으면 추가**

Run:
```bash
grep -q '^tmp/' .gitignore || echo 'tmp/' >> .gitignore
```

- [ ] **Step 4: QA 스크립트만 커밋 (`tmp/` 스크린샷은 gitignore)**

```bash
git add scripts/qa/landing-smoke.mjs .gitignore
git commit -m "chore(qa): add landing-smoke puppeteer assertions + screenshots"
```

---

## Task 9: TODO.md 업데이트

**Files:**
- Modify: `TODO.md` (§3 `/` 랜딩 체크박스 완료 표시, 현재 상태 요약 갱신)

- [ ] **Step 1: `TODO.md` 업데이트**

`현재 상태` 섹션에 한 줄 추가:
```
- ✅ §3 `/` 랜딩 — Hero(오목 프리뷰) + Feature strip + 광고 + Game tiles(3 SVG 프리뷰) + Footer. puppeteer smoke 3 뷰포트 통과.
```

`## 3. 화면 구현` > `### /` — 모든 `- [ ]` 를 `- [x]` 로 교체 (접속자 하드코드 포함 완료, Feature strip/Leaderboard 광고/게임 타일 전부).

- [ ] **Step 2: 커밋**

```bash
git add TODO.md
git commit -m "docs(todo): mark landing route complete"
```

---

## Self-Review 체크리스트 (실행자용)

마지막 Task 완료 후:

- [ ] `bun run typecheck && bun run lint && bun run test` → 전부 통과
- [ ] `bun scripts/qa/landing-smoke.mjs` → 3 뷰포트 assertion + 스크린샷 OK
- [ ] `tmp/qa-landing/*.png` 3 파일 눈으로 확인 (디자인 비교)
- [ ] `git log --oneline` → 8~9 개 커밋, 메시지 규칙 일관
- [ ] `TODO.md` 반영
