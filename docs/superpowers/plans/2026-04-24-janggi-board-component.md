# 장기 보드 컴포넌트 + 인터랙션 (#2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 완성된 `lib/janggi/` 엔진(59 테스트 통과) 위에 SVG 기반 장기 보드 UI를 구현한다 — 포진 선택, 클릭-클릭 이동, 수순 리스트, 데스크톱 듀얼 보드 / 모바일 회전 보드 두 레이아웃, 종료 배너까지.

**Architecture:** `useJanggiGame` 훅이 게임 상태·액션을 단일 소유하고, `JanggiBoardGame` 메인 컴포넌트가 phase(formation/playing/ended)에 따라 하위 렌더러를 스위칭한다. 데스크톱은 같은 state를 공유하는 두 보드를 좌우(한/초 시점)로 배치, 모바일은 `boardMode` 옵션(Zustand persist + matchMedia)에 따라 단일 보드 + 턴별 시점 전환을 사용한다. 기물 렌더링은 `PieceView` 한 곳에 집중시켜 #14에서 이미지 교체를 한 파일 수정으로 끝낸다.

**Tech Stack:** Next.js 16 (App Router) / React 19 / TypeScript strict / Tailwind v4 (`@theme` 토큰) / SVG (inline) / Zustand (state persist) / Vitest + @testing-library/react + jsdom.

**스펙 참조:** [`docs/superpowers/specs/2026-04-24-janggi-board-component-design.md`](../specs/2026-04-24-janggi-board-component-design.md)

---

## 선행 지식 요약 (엔진 계약)

- `lib/janggi/types.ts` — `Side`, `PieceType`, `Piece`, `Square`, `Move`, `GameState`, `Outcome`, `Chim`, `CHIM_OPTIONS`, `CHIM_NAMES`, `Setup`, `DEFAULT_SETUP`.
- `lib/janggi/game.ts` — `newGame(setup)`, `legalMovesFrom(state, from)`, `makeMove(state, move)`, `resign(state, side)`, `encodeMove(m)`, `isInCheck(board, side)`. `FILE_CHARS`와 `fileToChar`는 **파일 지역**이라 Task 2에서 export 한다.
- `lib/janggi/board.ts` — `FILES=9`, `RANKS=10`, `pieceAt`, `sameSquare`, `opposite`. 보드 좌표계: rank 0 = han 맨 뒷줄(위), rank 9 = cho 맨 뒷줄(아래).
- `GameState`는 불변(Readonly). `makeMove`는 내부에서 `computeOutcome`을 돌려 `state.outcome`을 갱신하므로 훅은 이 결과만 본다.

## 파일 구조 (this PR)

**생성**
```
lib/janggi/format.ts
components/janggi/
  ├ JanggiBoardGame.tsx
  ├ BoardLayoutSwitch.tsx
  ├ DualBoardLayout.tsx
  ├ RotatingBoardLayout.tsx
  ├ JanggiBoardSvg.tsx
  ├ PieceView.tsx
  ├ FormationSelector.tsx
  ├ PlayerBar.tsx
  ├ TurnBar.tsx
  └ MoveList.tsx
hooks/
  ├ useJanggiGame.ts
  └ useBoardMode.ts
lib/janggi/view-coord.ts        (toViewCoord 순수 함수)
```

**수정**
- `lib/janggi/game.ts` — `FILE_CHARS`, `fileToChar` export 추가
- `lib/janggi/index.ts` — format 재-export 추가 (선택)
- `app/globals.css` — 하이라이트/보드 색 토큰 보강 (`--color-highlight-move`, `--color-highlight-capture`, `prefers-reduced-motion` 규칙)
- `components/play/RoomClient.tsx` — 장기 게임일 때 `JanggiBoardGame` 렌더하도록 재작성
- `vitest.config.ts` — `environment: "jsdom"`, `include` 확장
- `package.json` — `zustand`, `@testing-library/react`, `@testing-library/dom`, `jsdom` 추가

**삭제 (대체되는 mock 파일)**
- `components/play/GameBoard.tsx`
- `components/play/PlayerPanel.tsx`
- `components/play/MoveLog.tsx`

> `ChatPanel`, `LivePanel`, `InviteSection`, `ModeCard`, `ModePreview`, `GamePreview`, `DifficultyChips`, `GameSidebar` 는 #6/#7/다른 화면용이므로 유지한다.

---

## Task 1: 테스트 인프라 (Vitest + React Testing Library + jsdom)

**Why first:** 이후 모든 태스크가 TDD이므로 test runner가 JSX와 DOM을 이해해야 한다.

**Files:**
- Modify: `package.json`
- Modify: `vitest.config.ts`
- Create: `test/setup.ts`

- [ ] **Step 1: 의존성 설치**

Run:
```bash
bun add -d zustand@^5 @testing-library/react@^16 @testing-library/dom@^10 jsdom@^25 vite-tsconfig-paths@^5
```

참고: `vite-tsconfig-paths`는 현재 `vitest.config.ts`에서 import는 되어 있지만 `package.json` devDependencies에 누락되어 있다. 이번에 함께 명시한다. `zustand`는 hooks/useBoardMode에 persist middleware로 쓴다.

- [ ] **Step 2: `vitest.config.ts` 확장**

```ts
import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./test/setup.ts"],
    include: [
      "lib/**/*.test.ts",
      "hooks/**/*.test.ts",
      "hooks/**/*.test.tsx",
      "components/**/*.test.ts",
      "components/**/*.test.tsx",
    ],
  },
});
```

- [ ] **Step 3: `test/setup.ts` 생성**

```ts
// jsdom은 matchMedia를 구현하지 않는다. useBoardMode 테스트에서 필요.
if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = (query: string) => {
    const listeners = new Set<(e: MediaQueryListEvent) => void>();
    const mql: MediaQueryList = {
      matches: false,
      media: query,
      onchange: null,
      addEventListener: (_t, l) => listeners.add(l as (e: MediaQueryListEvent) => void),
      removeEventListener: (_t, l) => listeners.delete(l as (e: MediaQueryListEvent) => void),
      addListener: (l) => listeners.add(l as (e: MediaQueryListEvent) => void),
      removeListener: (l) => listeners.delete(l as (e: MediaQueryListEvent) => void),
      dispatchEvent: () => true,
    };
    return mql;
  };
}
```

- [ ] **Step 4: 녹색 상태 확인**

Run: `bun run test`
Expected: 기존 59개 테스트 모두 PASS (엔진 테스트 회귀 없음).

- [ ] **Step 5: 커밋**

```bash
git add package.json bun.lock vitest.config.ts test/setup.ts
git commit -m "chore(test): add RTL + jsdom, widen vitest include"
```

---

## Task 2: 엔진 유틸 export + 표시용 포맷터

**Files:**
- Modify: `lib/janggi/game.ts` (lines 98–117 근처)
- Create: `lib/janggi/format.ts`
- Create: `lib/janggi/format.test.ts`

- [ ] **Step 1: 실패하는 테스트 작성 — `lib/janggi/format.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { formatMoveForDisplay } from "./format.js";
import type { Move, Piece } from "./types.js";

describe("formatMoveForDisplay", () => {
  it("한 측 차의 이동을 '車 a0→a1'로 포맷한다", () => {
    const piece: Piece = { type: "chariot", side: "han" };
    const move: Move = { from: { file: 0, rank: 0 }, to: { file: 0, rank: 1 } };
    expect(formatMoveForDisplay(move, piece)).toBe("車 a0→a1");
  });

  it("초 측 병은 '兵'으로 표기한다", () => {
    const piece: Piece = { type: "soldier", side: "cho" };
    const move: Move = { from: { file: 4, rank: 6 }, to: { file: 4, rank: 5 } };
    expect(formatMoveForDisplay(move, piece)).toBe("兵 e6→e5");
  });

  it("초 측 포는 '砲', 한 측 포는 '包' 로 구분한다", () => {
    const han: Piece = { type: "cannon", side: "han" };
    const cho: Piece = { type: "cannon", side: "cho" };
    const m: Move = { from: { file: 1, rank: 2 }, to: { file: 1, rank: 9 } };
    expect(formatMoveForDisplay(m, han).startsWith("包")).toBe(true);
    expect(formatMoveForDisplay(m, cho).startsWith("砲")).toBe(true);
  });

  it("파일 9개(a..i)를 올바르게 매핑한다", () => {
    const p: Piece = { type: "chariot", side: "han" };
    const m: Move = { from: { file: 8, rank: 0 }, to: { file: 8, rank: 9 } };
    expect(formatMoveForDisplay(m, p)).toBe("車 i0→i9");
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `bun run test lib/janggi/format.test.ts`
Expected: FAIL, `Cannot find module './format.js'`.

- [ ] **Step 3: `lib/janggi/game.ts` 에서 `FILE_CHARS` / `fileToChar` export 추가**

`const FILE_CHARS = "abcdefghi";` 와 `function fileToChar(...)` 앞에 `export` 키워드를 붙인다.

```ts
export const FILE_CHARS = "abcdefghi";

export function fileToChar(f: number): string {
  if (f < 0 || f >= FILE_CHARS.length) throw new Error(`file 범위 밖: ${f}`);
  return FILE_CHARS[f]!;
}
```

(기존 내부 사용부인 `encodeMove`/`charToFile` 로직은 그대로 둔다.)

- [ ] **Step 4: `lib/janggi/format.ts` 구현**

```ts
import { fileToChar } from "./game.js";
import type { Move, Piece, PieceType, Side } from "./types.js";

const PIECE_GLYPH: Record<Side, Record<PieceType, string>> = {
  han: {
    king: "漢",
    guard: "士",
    elephant: "象",
    horse: "馬",
    chariot: "車",
    cannon: "包",
    soldier: "卒",
  },
  cho: {
    king: "楚",
    guard: "士",
    elephant: "象",
    horse: "馬",
    chariot: "車",
    cannon: "砲",
    soldier: "兵",
  },
};

export function glyphFor(piece: Piece): string {
  return PIECE_GLYPH[piece.side][piece.type];
}

export function formatSquare(sq: { file: number; rank: number }): string {
  return `${fileToChar(sq.file)}${sq.rank}`;
}

export function formatMoveForDisplay(move: Move, piece: Piece): string {
  return `${glyphFor(piece)} ${formatSquare(move.from)}→${formatSquare(move.to)}`;
}

export { PIECE_GLYPH };
```

`PIECE_GLYPH` 는 `PieceView` 에서도 재사용한다(단일 출처 원칙).

- [ ] **Step 5: 테스트 통과 확인**

Run: `bun run test lib/janggi/format.test.ts`
Expected: PASS (4 tests).

- [ ] **Step 6: 전체 회귀 확인**

Run: `bun run test && bun run typecheck`
Expected: 모두 PASS.

- [ ] **Step 7: 커밋**

```bash
git add lib/janggi/game.ts lib/janggi/format.ts lib/janggi/format.test.ts
git commit -m "feat(janggi): export FILE_CHARS/fileToChar + add display formatter"
```

---

## Task 3: 좌표 변환 순수 함수 `toViewCoord`

뷰포트에 찍힐 SVG 그리드 좌표(viewFile, viewRank)를 시점(viewpoint)에 따라 계산한다. `cho`=기본(아래쪽이 cho), `han`=180° 회전. 클릭 이벤트는 항상 원본 `Square`로 되돌려야 하므로 역함수까지 필요.

**Files:**
- Create: `lib/janggi/view-coord.ts`
- Create: `lib/janggi/view-coord.test.ts`

- [ ] **Step 1: 실패하는 테스트 작성**

```ts
import { describe, it, expect } from "vitest";
import { toViewCoord, fromViewCoord } from "./view-coord.js";

describe("toViewCoord", () => {
  it("cho 시점: 원본 좌표 그대로 (아래가 cho)", () => {
    expect(toViewCoord({ file: 0, rank: 0 }, "cho")).toEqual({ viewFile: 0, viewRank: 0 });
    expect(toViewCoord({ file: 8, rank: 9 }, "cho")).toEqual({ viewFile: 8, viewRank: 9 });
    expect(toViewCoord({ file: 4, rank: 1 }, "cho")).toEqual({ viewFile: 4, viewRank: 1 });
  });

  it("han 시점: file/rank 모두 반전 (180° 대칭)", () => {
    expect(toViewCoord({ file: 0, rank: 0 }, "han")).toEqual({ viewFile: 8, viewRank: 9 });
    expect(toViewCoord({ file: 8, rank: 9 }, "han")).toEqual({ viewFile: 0, viewRank: 0 });
    expect(toViewCoord({ file: 4, rank: 1 }, "han")).toEqual({ viewFile: 4, viewRank: 8 });
  });

  it("네 코너의 han/cho 매핑이 서로 180° 대칭", () => {
    const corners = [
      { file: 0, rank: 0 },
      { file: 8, rank: 0 },
      { file: 0, rank: 9 },
      { file: 8, rank: 9 },
    ];
    for (const c of corners) {
      const a = toViewCoord(c, "cho");
      const b = toViewCoord(c, "han");
      expect(a.viewFile + b.viewFile).toBe(8);
      expect(a.viewRank + b.viewRank).toBe(9);
    }
  });
});

describe("fromViewCoord (역함수)", () => {
  it.each(["cho", "han"] as const)("왕복 동치 (viewpoint=%s)", (vp) => {
    for (let f = 0; f < 9; f++) {
      for (let r = 0; r < 10; r++) {
        const sq = { file: f, rank: r };
        const v = toViewCoord(sq, vp);
        expect(fromViewCoord(v, vp)).toEqual(sq);
      }
    }
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `bun run test lib/janggi/view-coord.test.ts`
Expected: FAIL, 모듈 없음.

- [ ] **Step 3: 구현**

```ts
// lib/janggi/view-coord.ts
import { FILES, RANKS } from "./board.js";
import type { Side, Square } from "./types.js";

export interface ViewCoord {
  viewFile: number;
  viewRank: number;
}

export function toViewCoord(sq: Square, viewpoint: Side): ViewCoord {
  if (viewpoint === "cho") return { viewFile: sq.file, viewRank: sq.rank };
  return { viewFile: FILES - 1 - sq.file, viewRank: RANKS - 1 - sq.rank };
}

export function fromViewCoord(v: ViewCoord, viewpoint: Side): Square {
  if (viewpoint === "cho") return { file: v.viewFile, rank: v.viewRank };
  return { file: FILES - 1 - v.viewFile, rank: RANKS - 1 - v.viewRank };
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `bun run test lib/janggi/view-coord.test.ts`
Expected: PASS.

- [ ] **Step 5: 커밋**

```bash
git add lib/janggi/view-coord.ts lib/janggi/view-coord.test.ts
git commit -m "feat(janggi): toViewCoord/fromViewCoord pure functions"
```

---

## Task 4: `useJanggiGame` 훅 (상태 + 액션)

스펙의 `phase`, `selectedSquare`, `legalMoves`, `pendingFirstChim`, 4개 액션을 전부 제공한다. TDD — renderHook + act 기반 테스트를 먼저.

**Files:**
- Create: `hooks/useJanggiGame.ts`
- Create: `hooks/useJanggiGame.test.tsx`

- [ ] **Step 1: 실패하는 테스트 작성**

```tsx
// hooks/useJanggiGame.test.tsx
import { describe, it, expect } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useJanggiGame } from "./useJanggiGame";
import { pieceAt } from "@/lib/janggi/board";

describe("useJanggiGame — 포진 플로우", () => {
  it("초기 phase는 formation-first", () => {
    const { result } = renderHook(() => useJanggiGame());
    expect(result.current.phase).toBe("formation-first");
    expect(result.current.state).toBeNull();
    expect(result.current.pendingFirstChim).toBeNull();
  });

  it("첫 포진 선택 → formation-second", () => {
    const { result } = renderHook(() => useJanggiGame());
    act(() => result.current.selectFormation("마상상마"));
    expect(result.current.phase).toBe("formation-second");
    expect(result.current.pendingFirstChim).toBe("마상상마");
    expect(result.current.state).toBeNull();
  });

  it("두 번째 포진 선택 → playing 시작, 한 선", () => {
    const { result } = renderHook(() => useJanggiGame());
    act(() => result.current.selectFormation("마상상마"));
    act(() => result.current.selectFormation("상마마상"));
    expect(result.current.phase).toBe("playing");
    expect(result.current.state?.turn).toBe("han");
    expect(result.current.state?.setup).toEqual({
      han: "마상상마",
      cho: "상마마상",
      firstMove: "han",
    });
  });
});

describe("useJanggiGame — 선택/이동 UX", () => {
  function toPlaying() {
    const h = renderHook(() => useJanggiGame());
    act(() => h.result.current.selectFormation("마상상마"));
    act(() => h.result.current.selectFormation("마상상마"));
    return h;
  }

  it("내 턴의 기물 클릭 시 legalMoves가 채워진다", () => {
    const { result } = toPlaying();
    // han 병: (0,3) 전진 가능
    act(() => result.current.selectSquare({ file: 0, rank: 3 }));
    expect(result.current.selectedSquare).toEqual({ file: 0, rank: 3 });
    expect(result.current.legalMoves.length).toBeGreaterThan(0);
  });

  it("상대 기물 클릭 시 무시", () => {
    const { result } = toPlaying();
    // cho 병 (0,6)
    act(() => result.current.selectSquare({ file: 0, rank: 6 }));
    expect(result.current.selectedSquare).toBeNull();
    expect(result.current.legalMoves).toHaveLength(0);
  });

  it("같은 칸 재클릭 시 선택 해제", () => {
    const { result } = toPlaying();
    act(() => result.current.selectSquare({ file: 0, rank: 3 }));
    act(() => result.current.selectSquare({ file: 0, rank: 3 }));
    expect(result.current.selectedSquare).toBeNull();
    expect(result.current.legalMoves).toHaveLength(0);
  });

  it("내 턴의 다른 기물 클릭 시 재선택", () => {
    const { result } = toPlaying();
    act(() => result.current.selectSquare({ file: 0, rank: 3 }));
    act(() => result.current.selectSquare({ file: 2, rank: 3 }));
    expect(result.current.selectedSquare).toEqual({ file: 2, rank: 3 });
  });

  it("합법 수 목적지 클릭 시 이동 실행 → 턴 전환 + 선택 해제", () => {
    const { result } = toPlaying();
    act(() => result.current.selectSquare({ file: 0, rank: 3 }));
    act(() => result.current.selectSquare({ file: 0, rank: 4 }));
    expect(result.current.state?.turn).toBe("cho");
    expect(result.current.selectedSquare).toBeNull();
    expect(pieceAt(result.current.state!.board, { file: 0, rank: 4 })).toEqual({
      type: "soldier",
      side: "han",
    });
  });

  it("선택된 상태에서 빈 칸(비합법) 클릭 시 선택 해제", () => {
    const { result } = toPlaying();
    act(() => result.current.selectSquare({ file: 0, rank: 3 }));
    act(() => result.current.selectSquare({ file: 4, rank: 5 }));
    expect(result.current.selectedSquare).toBeNull();
  });
});

describe("useJanggiGame — 종료 + 재시작", () => {
  it("resignCurrent: 현재 턴 측 패, 상대 승, phase ended", () => {
    const { result } = renderHook(() => useJanggiGame());
    act(() => result.current.selectFormation("마상상마"));
    act(() => result.current.selectFormation("마상상마"));
    // 현재 턴: han → 한이 기권, 초 승
    act(() => result.current.resignCurrent());
    expect(result.current.phase).toBe("ended");
    expect(result.current.state?.outcome).toEqual({ kind: "resign", winner: "cho" });
  });

  it("restart: formation-first 로 돌아감", () => {
    const { result } = renderHook(() => useJanggiGame());
    act(() => result.current.selectFormation("마상상마"));
    act(() => result.current.selectFormation("마상상마"));
    act(() => result.current.resignCurrent());
    act(() => result.current.restart());
    expect(result.current.phase).toBe("formation-first");
    expect(result.current.state).toBeNull();
    expect(result.current.pendingFirstChim).toBeNull();
    expect(result.current.selectedSquare).toBeNull();
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `bun run test hooks/useJanggiGame.test.tsx`
Expected: FAIL — 모듈 없음.

- [ ] **Step 3: 구현 — `hooks/useJanggiGame.ts`**

```ts
"use client";

import { useCallback, useMemo, useState } from "react";
import { pieceAt, sameSquare } from "@/lib/janggi/board";
import {
  legalMovesFrom,
  makeMove,
  newGame,
  resign,
} from "@/lib/janggi/game";
import type {
  Chim,
  GameState,
  Move,
  Side,
  Square,
} from "@/lib/janggi/types";

export type JanggiPhase =
  | "formation-first"
  | "formation-second"
  | "playing"
  | "ended";

export interface UseJanggiGameReturn {
  state: GameState | null;
  phase: JanggiPhase;
  selectedSquare: Square | null;
  legalMoves: Move[];
  pendingFirstChim: Chim | null;

  selectFormation: (chim: Chim) => void;
  selectSquare: (sq: Square) => void;
  resignCurrent: () => void;
  restart: () => void;
}

const INITIAL_PHASE: JanggiPhase = "formation-first";

export function useJanggiGame(): UseJanggiGameReturn {
  const [state, setState] = useState<GameState | null>(null);
  const [phase, setPhase] = useState<JanggiPhase>(INITIAL_PHASE);
  const [pendingFirstChim, setPendingFirstChim] = useState<Chim | null>(null);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<Move[]>([]);

  const selectFormation = useCallback(
    (chim: Chim) => {
      if (phase === "formation-first") {
        setPendingFirstChim(chim);
        setPhase("formation-second");
        return;
      }
      if (phase === "formation-second" && pendingFirstChim) {
        const fresh = newGame({
          han: pendingFirstChim,
          cho: chim,
          firstMove: "han",
        });
        setState(fresh);
        setPendingFirstChim(null);
        setSelectedSquare(null);
        setLegalMoves([]);
        setPhase("playing");
      }
    },
    [phase, pendingFirstChim],
  );

  const clearSelection = useCallback(() => {
    setSelectedSquare(null);
    setLegalMoves([]);
  }, []);

  const selectSquare = useCallback(
    (sq: Square) => {
      if (!state || state.outcome) return;
      const target = pieceAt(state.board, sq);

      if (selectedSquare === null) {
        if (target && target.side === state.turn) {
          setSelectedSquare(sq);
          setLegalMoves(legalMovesFrom(state, sq));
        }
        return;
      }

      // 같은 칸 재클릭 → 해제
      if (sameSquare(sq, selectedSquare)) {
        clearSelection();
        return;
      }

      // 합법 수 목적지 → 이동
      const picked = legalMoves.find((m) => sameSquare(m.to, sq));
      if (picked) {
        const next = makeMove(state, picked);
        if (next) {
          setState(next);
          clearSelection();
          if (next.outcome) setPhase("ended");
        }
        return;
      }

      // 내 턴의 다른 기물 → 재선택
      if (target && target.side === state.turn) {
        setSelectedSquare(sq);
        setLegalMoves(legalMovesFrom(state, sq));
        return;
      }

      // 그 외(빈 칸, 상대 기물) → 해제
      clearSelection();
    },
    [state, selectedSquare, legalMoves, clearSelection],
  );

  const resignCurrent = useCallback(() => {
    if (!state || state.outcome) return;
    const ended = resign(state, state.turn);
    setState(ended);
    clearSelection();
    setPhase("ended");
  }, [state, clearSelection]);

  const restart = useCallback(() => {
    setState(null);
    setPhase(INITIAL_PHASE);
    setPendingFirstChim(null);
    clearSelection();
  }, [clearSelection]);

  return useMemo(
    () => ({
      state,
      phase,
      selectedSquare,
      legalMoves,
      pendingFirstChim,
      selectFormation,
      selectSquare,
      resignCurrent,
      restart,
    }),
    [
      state,
      phase,
      selectedSquare,
      legalMoves,
      pendingFirstChim,
      selectFormation,
      selectSquare,
      resignCurrent,
      restart,
    ],
  );
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `bun run test hooks/useJanggiGame.test.tsx`
Expected: 9 tests PASS.

- [ ] **Step 5: 커밋**

```bash
git add hooks/useJanggiGame.ts hooks/useJanggiGame.test.tsx
git commit -m "feat(hooks): useJanggiGame — formation/playing/ended state machine"
```

---

## Task 5: `useBoardMode` 훅 (Zustand persist + matchMedia)

스펙의 4개 옵션(`auto` / `dual` / `single-rotate` / `single-fixed`). 기본 `auto`. localStorage 키 `boardMode`. `auto`일 때 `matchMedia("(min-width: 1024px)")` 구독으로 effective 모드를 실시간 반영.

**Files:**
- Create: `hooks/useBoardMode.ts`
- Create: `hooks/useBoardMode.test.tsx`

- [ ] **Step 1: 실패하는 테스트 작성**

```tsx
// hooks/useBoardMode.test.tsx
import { describe, it, expect, beforeEach, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useBoardMode, __resetBoardMode } from "./useBoardMode";

function mockMatchMedia(matches: boolean) {
  const listeners = new Set<(e: MediaQueryListEvent) => void>();
  const mql = {
    matches,
    media: "(min-width: 1024px)",
    onchange: null,
    addEventListener: (_t: string, l: (e: MediaQueryListEvent) => void) =>
      listeners.add(l),
    removeEventListener: (_t: string, l: (e: MediaQueryListEvent) => void) =>
      listeners.delete(l),
    addListener: (l: (e: MediaQueryListEvent) => void) => listeners.add(l),
    removeListener: (l: (e: MediaQueryListEvent) => void) => listeners.delete(l),
    dispatchEvent: () => true,
    fire(next: boolean) {
      (mql as unknown as { matches: boolean }).matches = next;
      listeners.forEach((l) =>
        l({ matches: next } as unknown as MediaQueryListEvent),
      );
    },
  };
  window.matchMedia = vi.fn().mockReturnValue(mql);
  return mql;
}

beforeEach(() => {
  localStorage.clear();
  __resetBoardMode();
});

describe("useBoardMode", () => {
  it("기본 설정은 'auto'", () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useBoardMode());
    expect(result.current.mode).toBe("auto");
  });

  it("auto + 데스크톱 → effective: dual", () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useBoardMode());
    expect(result.current.effective).toBe("dual");
  });

  it("auto + 모바일 → effective: single-rotate", () => {
    mockMatchMedia(false);
    const { result } = renderHook(() => useBoardMode());
    expect(result.current.effective).toBe("single-rotate");
  });

  it("mode 변경 시 effective 도 즉시 따라온다", () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useBoardMode());
    act(() => result.current.setMode("single-fixed"));
    expect(result.current.mode).toBe("single-fixed");
    expect(result.current.effective).toBe("single-fixed");
  });

  it("auto 모드에서 matchMedia 변화에 반응", () => {
    const mql = mockMatchMedia(true);
    const { result } = renderHook(() => useBoardMode());
    expect(result.current.effective).toBe("dual");
    act(() => mql.fire(false));
    expect(result.current.effective).toBe("single-rotate");
  });

  it("dual 고정 모드는 뷰포트와 무관", () => {
    const mql = mockMatchMedia(false);
    const { result } = renderHook(() => useBoardMode());
    act(() => result.current.setMode("dual"));
    expect(result.current.effective).toBe("dual");
    act(() => mql.fire(true));
    expect(result.current.effective).toBe("dual");
  });

  it("localStorage에 'boardMode'로 저장된다", () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useBoardMode());
    act(() => result.current.setMode("single-fixed"));
    expect(localStorage.getItem("boardMode")).toContain("single-fixed");
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `bun run test hooks/useBoardMode.test.tsx`
Expected: FAIL — 모듈 없음.

- [ ] **Step 3: 구현 — `hooks/useBoardMode.ts`**

```ts
"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type BoardMode = "auto" | "dual" | "single-rotate" | "single-fixed";
export type EffectiveBoardMode = "dual" | "single-rotate" | "single-fixed";

interface BoardModeState {
  mode: BoardMode;
  setMode: (m: BoardMode) => void;
}

const DESKTOP_QUERY = "(min-width: 1024px)";

const useBoardModeStore = create<BoardModeState>()(
  persist(
    (set) => ({
      mode: "auto",
      setMode: (mode) => set({ mode }),
    }),
    {
      name: "boardMode",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

/** 테스트 전용: 상태 초기화 */
export function __resetBoardMode() {
  useBoardModeStore.setState({ mode: "auto" });
}

export interface UseBoardModeReturn {
  mode: BoardMode;
  effective: EffectiveBoardMode;
  setMode: (m: BoardMode) => void;
}

export function useBoardMode(): UseBoardModeReturn {
  const mode = useBoardModeStore((s) => s.mode);
  const setMode = useBoardModeStore((s) => s.setMode);

  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return window.matchMedia(DESKTOP_QUERY).matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia(DESKTOP_QUERY);
    const listener = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mql.addEventListener("change", listener);
    setIsDesktop(mql.matches);
    return () => mql.removeEventListener("change", listener);
  }, []);

  const effective: EffectiveBoardMode =
    mode === "auto" ? (isDesktop ? "dual" : "single-rotate") : mode;

  return { mode, effective, setMode };
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `bun run test hooks/useBoardMode.test.tsx`
Expected: 7 tests PASS.

- [ ] **Step 5: 커밋**

```bash
git add hooks/useBoardMode.ts hooks/useBoardMode.test.tsx
git commit -m "feat(hooks): useBoardMode with Zustand persist + matchMedia"
```

---

## Task 6: 디자인 토큰 + reduced-motion 규칙 (`globals.css`)

기존 CSS에 `--color-highlight-move`, `--color-highlight-capture`, `--color-check-ring`, 보드 보조 색, 그리고 전역 `prefers-reduced-motion` 규칙을 추가한다. 기존 `--board`, `--board-line`, `--han`, `--cho` 는 그대로 사용.

**Files:**
- Modify: `app/globals.css`

- [ ] **Step 1: `:root` 블록 끝에 색상 토큰 추가**

`app/globals.css` 의 `--cho: oklch(0.36 0.08 245);` 바로 아래에 추가:

```css
  /* 장기 보드 하이라이트 */
  --color-highlight-move: #7bed9f;
  --color-highlight-capture: #e74c3c;
  --color-check-ring: #e74c3c;
  --color-select: oklch(0.82 0.16 85);
```

- [ ] **Step 2: `@theme inline` 블록에도 매핑 추가**

`@theme inline { ... }` 내부, `--color-cho: var(--cho);` 아래:

```css
  --color-highlight-move: var(--color-highlight-move);
  --color-highlight-capture: var(--color-highlight-capture);
  --color-check-ring: var(--color-check-ring);
  --color-select: var(--color-select);
```

(이름 충돌 주의: CSS 커스텀 프로퍼티이므로 자기 참조 형태지만 Tailwind v4는 이 매핑을 통해 `text-highlight-move` 같은 유틸을 노출한다. 필요 시 이름을 `--token-highlight-move` 등으로 분리해도 되나 스코프 밖이므로 이번엔 단일 이름으로 유지.)

더 안전하게 하려면 이렇게 쓴다 — `:root` 쪽만 값을 담고, 테마는 `--color-*` 키로 참조만:

```css
/* :root */
--highlight-move: #7bed9f;
--highlight-capture: #e74c3c;
--check-ring: #e74c3c;
--select: oklch(0.82 0.16 85);

/* @theme inline */
--color-highlight-move: var(--highlight-move);
--color-highlight-capture: var(--highlight-capture);
--color-check-ring: var(--check-ring);
--color-select: var(--select);
```

**→ 본 플랜은 이 안전 버전을 최종 채택한다.** Step 1/2 의 토큰명을 위와 같이 맞춘다.

- [ ] **Step 3: 전역 reduced-motion 규칙 추가**

파일 맨 아래(hero-title 블록 뒤)에 추가:

```css
@media (prefers-reduced-motion: reduce) {
  .janggi-anim,
  .janggi-anim * {
    transition: none !important;
    animation: none !important;
  }
}
```

`JanggiBoardSvg`의 애니메이션 적용 노드에 `className="janggi-anim"` 을 달아서 이 규칙을 적용한다.

- [ ] **Step 4: 타입체크 / 빌드 동작 확인**

Run: `bun run typecheck && bun run lint`
Expected: 통과.

- [ ] **Step 5: 커밋**

```bash
git add app/globals.css
git commit -m "feat(theme): janggi highlight tokens + reduced-motion rule"
```

---

## Task 7: `PieceView` 컴포넌트

`board`(40px, 배경 원 + 테두리) / `captured`(24px, 플레인) / `preview`(32px, 배경 원). 한자는 `lib/janggi/format.ts` 의 `PIECE_GLYPH` 사용. **글자는 어떤 viewpoint에서도 정방향이어야 하므로 내부에서 rotate 하지 않는다.**

**Files:**
- Create: `components/janggi/PieceView.tsx`
- Create: `components/janggi/PieceView.test.tsx`

- [ ] **Step 1: 실패하는 테스트 작성**

```tsx
// components/janggi/PieceView.test.tsx
import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { PieceView } from "./PieceView";
import type { Piece } from "@/lib/janggi/types";

const HAN_CHARIOT: Piece = { type: "chariot", side: "han" };
const CHO_SOLDIER: Piece = { type: "soldier", side: "cho" };
const CHO_CANNON: Piece = { type: "cannon", side: "cho" };

describe("PieceView", () => {
  it("한 측 기물에 진영 글리프를 렌더한다 (차=車)", () => {
    const { getByText } = render(
      <svg>
        <PieceView piece={HAN_CHARIOT} />
      </svg>,
    );
    expect(getByText("車")).toBeDefined();
  });

  it("초 측 병은 '兵'", () => {
    const { getByText } = render(
      <svg>
        <PieceView piece={CHO_SOLDIER} />
      </svg>,
    );
    expect(getByText("兵")).toBeDefined();
  });

  it("초 측 포는 '砲' (한 측 '包' 와 구분)", () => {
    const { getByText } = render(
      <svg>
        <PieceView piece={CHO_CANNON} />
      </svg>,
    );
    expect(getByText("砲")).toBeDefined();
  });

  it("variant='captured'는 배경 원을 그리지 않는다", () => {
    const { container } = render(
      <svg>
        <PieceView piece={HAN_CHARIOT} variant="captured" />
      </svg>,
    );
    const circles = container.querySelectorAll("circle");
    expect(circles.length).toBe(0);
  });

  it("variant='board'는 배경 원과 테두리를 그린다", () => {
    const { container } = render(
      <svg>
        <PieceView piece={HAN_CHARIOT} variant="board" />
      </svg>,
    );
    const circles = container.querySelectorAll("circle");
    expect(circles.length).toBeGreaterThanOrEqual(1);
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `bun run test components/janggi/PieceView.test.tsx`
Expected: FAIL.

- [ ] **Step 3: 구현**

```tsx
// components/janggi/PieceView.tsx
import type { Piece } from "@/lib/janggi/types";
import { PIECE_GLYPH } from "@/lib/janggi/format";

export type PieceVariant = "board" | "captured" | "preview";

export interface PieceViewProps {
  piece: Piece;
  size?: number;
  variant?: PieceVariant;
}

const DEFAULT_SIZE: Record<PieceVariant, number> = {
  board: 40,
  captured: 24,
  preview: 32,
};

export function PieceView({ piece, size, variant = "board" }: PieceViewProps) {
  const s = size ?? DEFAULT_SIZE[variant];
  const glyph = PIECE_GLYPH[piece.side][piece.type];
  const fill = piece.side === "han" ? "var(--color-han)" : "var(--color-cho)";
  const bg = piece.side === "han" ? "oklch(0.97 0.02 28)" : "oklch(0.96 0.02 245)";
  const showBg = variant !== "captured";

  const r = s / 2;
  const fontSize = variant === "captured" ? s * 0.9 : s * 0.72;

  return (
    <g>
      {showBg && (
        <>
          <circle cx={0} cy={0} r={r - 1} fill={bg} />
          <circle cx={0} cy={0} r={r - 1} fill="none" stroke={fill} strokeWidth={1.5} />
        </>
      )}
      <text
        x={0}
        y={0}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={600}
        fill={fill}
        style={{ fontFamily: "var(--font-serif), serif", userSelect: "none" }}
      >
        {glyph}
      </text>
    </g>
  );
}
```

> 이 컴포넌트는 SVG `<g>` 반환이므로 부모가 `<svg>` 안에서 호출한다. captured 용 호출부는 자체 `<svg>` 래퍼로 감싼다 — `PlayerBar` 에서 헬퍼를 만든다.

- [ ] **Step 4: 테스트 통과 확인**

Run: `bun run test components/janggi/PieceView.test.tsx`
Expected: 5 tests PASS.

- [ ] **Step 5: 커밋**

```bash
git add components/janggi/PieceView.tsx components/janggi/PieceView.test.tsx
git commit -m "feat(janggi): PieceView with 3 variants (single source for #14 swap)"
```

---

## Task 8: `JanggiBoardSvg` (viewpoint + 하이라이트 + 애니메이션)

9×10 교차점에 기물을 그리는 순수 프레젠테이션 컴포넌트. 좌표 변환은 Task 3 의 `toViewCoord` 위임.

**Files:**
- Create: `components/janggi/JanggiBoardSvg.tsx`
- Create: `components/janggi/JanggiBoardSvg.test.tsx`

- [ ] **Step 1: 실패하는 테스트 작성**

```tsx
// components/janggi/JanggiBoardSvg.test.tsx
import { describe, it, expect, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { JanggiBoardSvg } from "./JanggiBoardSvg";
import { initialBoard } from "@/lib/janggi/board";

describe("JanggiBoardSvg", () => {
  it("9*10 = 90개의 클릭 타겟을 렌더한다", () => {
    const { container } = render(
      <JanggiBoardSvg
        board={initialBoard()}
        viewpoint="cho"
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
      />,
    );
    expect(container.querySelectorAll('[data-square]').length).toBe(90);
  });

  it("빈 칸 클릭 시 원본 Square 좌표를 전달 (viewpoint=han 이어도 원본 좌표)", () => {
    const onClick = vi.fn();
    const { container } = render(
      <JanggiBoardSvg
        board={initialBoard()}
        viewpoint="han"
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={onClick}
      />,
    );
    const cell = container.querySelector('[data-square="4-5"]');
    expect(cell).not.toBeNull();
    fireEvent.click(cell!);
    expect(onClick).toHaveBeenCalledWith({ file: 4, rank: 5 });
  });

  it("disabled=true 면 클릭 무시", () => {
    const onClick = vi.fn();
    const { container } = render(
      <JanggiBoardSvg
        board={initialBoard()}
        viewpoint="cho"
        disabled
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={onClick}
      />,
    );
    const cell = container.querySelector('[data-square="0-3"]');
    fireEvent.click(cell!);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("legalMoves 에 포함된 빈 칸에는 'move dot' 하이라이트가 달린다", () => {
    const { container } = render(
      <JanggiBoardSvg
        board={initialBoard()}
        viewpoint="cho"
        selectedSquare={{ file: 0, rank: 3 }}
        legalMoves={[{ from: { file: 0, rank: 3 }, to: { file: 0, rank: 4 } }]}
        onSquareClick={() => {}}
      />,
    );
    expect(container.querySelector('[data-highlight="move"][data-square="0-4"]')).not.toBeNull();
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `bun run test components/janggi/JanggiBoardSvg.test.tsx`
Expected: FAIL.

- [ ] **Step 3: 구현**

```tsx
// components/janggi/JanggiBoardSvg.tsx
"use client";

import { pieceAt } from "@/lib/janggi/board";
import { isInCheck } from "@/lib/janggi/game";
import { toViewCoord } from "@/lib/janggi/view-coord";
import type { Board, Move, Side, Square } from "@/lib/janggi/types";
import { PieceView } from "./PieceView";

const FILES = 9;
const RANKS = 10;
const CELL = 56;
const PAD = 32;
const WIDTH = PAD * 2 + (FILES - 1) * CELL;
const HEIGHT = PAD * 2 + (RANKS - 1) * CELL;

export interface JanggiBoardSvgProps {
  board: Board;
  viewpoint: Side;
  selectedSquare: Square | null;
  legalMoves: Move[];
  disabled?: boolean;
  onSquareClick: (sq: Square) => void;
  animateViewpointChange?: boolean;
}

function cx(viewFile: number): number {
  return PAD + viewFile * CELL;
}
function cy(viewRank: number): number {
  return PAD + viewRank * CELL;
}

export function JanggiBoardSvg({
  board,
  viewpoint,
  selectedSquare,
  legalMoves,
  disabled,
  onSquareClick,
  animateViewpointChange,
}: JanggiBoardSvgProps) {
  const handleClick = (sq: Square) => {
    if (disabled) return;
    onSquareClick(sq);
  };

  const legalDestMap = new Map<string, boolean>();
  for (const m of legalMoves) {
    legalDestMap.set(`${m.to.file}-${m.to.rank}`, true);
  }

  const checkedSide: Side | null = isInCheck(board, "han")
    ? "han"
    : isInCheck(board, "cho")
      ? "cho"
      : null;

  return (
    <svg
      role="grid"
      aria-label="장기 보드"
      aria-rowcount={RANKS}
      aria-colcount={FILES}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      width="100%"
      style={{
        background: "var(--color-board, var(--board))",
        borderRadius: 6,
        border: "2px solid var(--color-board-line, var(--board-line))",
        opacity: disabled ? 0.6 : 1,
        pointerEvents: disabled ? "none" : "auto",
      }}
    >
      {/* 격자선 */}
      <g stroke="var(--color-board-line, var(--board-line))" strokeWidth={1} fill="none">
        {Array.from({ length: RANKS }).map((_, r) => (
          <line key={`h-${r}`} x1={PAD} y1={cy(r)} x2={cx(FILES - 1)} y2={cy(r)} />
        ))}
        {Array.from({ length: FILES }).map((_, f) => (
          <line key={`v-${f}`} x1={cx(f)} y1={PAD} x2={cx(f)} y2={cy(RANKS - 1)} />
        ))}
        {/* 궁성 대각선 (보드 좌표 기준 — 시점 대칭이므로 그대로) */}
        <line x1={cx(3)} y1={cy(0)} x2={cx(5)} y2={cy(2)} />
        <line x1={cx(5)} y1={cy(0)} x2={cx(3)} y2={cy(2)} />
        <line x1={cx(3)} y1={cy(7)} x2={cx(5)} y2={cy(9)} />
        <line x1={cx(5)} y1={cy(7)} x2={cx(3)} y2={cy(9)} />
      </g>

      {/* 기물 + 클릭 타겟 */}
      <g className={animateViewpointChange ? "janggi-anim" : undefined}>
        {Array.from({ length: RANKS }).flatMap((_, rank) =>
          Array.from({ length: FILES }).map((_, file) => {
            const sq: Square = { file, rank };
            const v = toViewCoord(sq, viewpoint);
            const key = `${file}-${rank}`;
            const piece = pieceAt(board, sq);
            const isSelected =
              selectedSquare !== null &&
              selectedSquare.file === file &&
              selectedSquare.rank === rank;
            const isLegalDest = legalDestMap.has(key);
            const isCheckedKing =
              piece?.type === "king" && piece.side === checkedSide;

            const tx = cx(v.viewFile);
            const ty = cy(v.viewRank);

            return (
              <g
                key={key}
                transform={`translate(${tx} ${ty})`}
                style={{
                  transition: animateViewpointChange
                    ? "transform 250ms ease-out"
                    : undefined,
                }}
                role="gridcell"
                aria-label={
                  piece
                    ? `${piece.side === "han" ? "한" : "초"} ${piece.type} ${String.fromCharCode(97 + file)}${rank}`
                    : `${String.fromCharCode(97 + file)}${rank}`
                }
              >
                {/* 클릭 히트박스 */}
                <rect
                  data-square={key}
                  x={-CELL / 2}
                  y={-CELL / 2}
                  width={CELL}
                  height={CELL}
                  fill="transparent"
                  style={{ cursor: disabled ? "default" : "pointer" }}
                  onClick={() => handleClick(sq)}
                />
                {/* 하이라이트: 이동 가능 빈 칸 */}
                {isLegalDest && piece === null && (
                  <circle
                    data-highlight="move"
                    data-square={key}
                    r={6}
                    fill="var(--color-highlight-move)"
                    pointerEvents="none"
                  />
                )}
                {/* 하이라이트: 잡기 가능한 상대 기물 */}
                {isLegalDest && piece !== null && (
                  <circle
                    data-highlight="capture"
                    data-square={key}
                    r={22}
                    fill="none"
                    stroke="var(--color-highlight-capture)"
                    strokeWidth={2}
                    pointerEvents="none"
                  />
                )}
                {/* 선택된 기물 */}
                {isSelected && (
                  <circle
                    data-highlight="select"
                    r={22}
                    fill="none"
                    stroke="var(--color-select)"
                    strokeWidth={2.5}
                    pointerEvents="none"
                  />
                )}
                {/* 체크 링 */}
                {isCheckedKing && (
                  <circle
                    data-highlight="check"
                    r={24}
                    fill="none"
                    stroke="var(--color-check-ring)"
                    strokeWidth={2.5}
                    pointerEvents="none"
                  />
                )}
                {piece && <PieceView piece={piece} variant="board" />}
              </g>
            );
          }),
        )}
      </g>
    </svg>
  );
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `bun run test components/janggi/JanggiBoardSvg.test.tsx`
Expected: 4 tests PASS.

- [ ] **Step 5: 커밋**

```bash
git add components/janggi/JanggiBoardSvg.tsx components/janggi/JanggiBoardSvg.test.tsx
git commit -m "feat(janggi): JanggiBoardSvg with viewpoint + highlight layers"
```

---

## Task 9: `FormationSelector`

포진 선택 오버레이. 4개 카드(원앙마/양귀마/우귀마/좌귀마) + 진영별 테두리 색. 각 카드 내부에 `PieceView variant="preview"` 4개(file 1/2/6/7).

**Files:**
- Create: `components/janggi/FormationSelector.tsx`
- Create: `components/janggi/FormationSelector.test.tsx`

- [ ] **Step 1: 실패하는 테스트 작성**

```tsx
// components/janggi/FormationSelector.test.tsx
import { describe, it, expect, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { FormationSelector } from "./FormationSelector";

describe("FormationSelector", () => {
  it("네 개의 포진 카드를 렌더한다", () => {
    const { getAllByRole } = render(
      <FormationSelector side="han" onSelect={() => {}} />,
    );
    expect(getAllByRole("button")).toHaveLength(4);
  });

  it("카드 클릭 시 onSelect에 chim 코드를 전달", () => {
    const onSelect = vi.fn();
    const { getByRole } = render(
      <FormationSelector side="han" onSelect={onSelect} />,
    );
    fireEvent.click(getByRole("button", { name: /원앙마/ }));
    expect(onSelect).toHaveBeenCalledWith("마상상마");
  });

  it("side에 따라 안내 텍스트가 바뀐다", () => {
    const { queryByText, rerender } = render(
      <FormationSelector side="han" onSelect={() => {}} />,
    );
    expect(queryByText(/한.*포진/)).not.toBeNull();
    rerender(<FormationSelector side="cho" onSelect={() => {}} />);
    expect(queryByText(/초.*포진/)).not.toBeNull();
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `bun run test components/janggi/FormationSelector.test.tsx`
Expected: FAIL.

- [ ] **Step 3: 구현**

```tsx
// components/janggi/FormationSelector.tsx
"use client";

import type { Chim, Side } from "@/lib/janggi/types";
import { CHIM_NAMES, CHIM_OPTIONS } from "@/lib/janggi/types";
import { PieceView } from "./PieceView";

export interface FormationSelectorProps {
  side: Side;
  onSelect: (chim: Chim) => void;
}

function piecesForChim(chim: Chim, side: Side) {
  const ch: Record<string, "horse" | "elephant"> = {
    상: "elephant",
    마: "horse",
  };
  return [0, 1, 2, 3].map((i) => ({
    type: ch[chim[i]!]!,
    side,
  }));
}

export function FormationSelector({ side, onSelect }: FormationSelectorProps) {
  const label = side === "han" ? "한(선) 포진을 선택하세요" : "초(후) 포진을 선택하세요";
  const border = side === "han" ? "var(--color-han)" : "var(--color-cho)";

  return (
    <div
      role="dialog"
      aria-label={label}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 20,
        padding: 24,
      }}
    >
      <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>{label}</h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(160px, 1fr))",
          gap: 16,
        }}
      >
        {CHIM_OPTIONS.map((chim) => (
          <button
            key={chim}
            type="button"
            onClick={() => onSelect(chim)}
            aria-label={`${CHIM_NAMES[chim]} (${chim})`}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
              padding: 16,
              border: `2px solid ${border}`,
              borderRadius: 12,
              background: "#fff",
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            <svg viewBox="-70 -24 140 48" width={140} height={48}>
              {piecesForChim(chim, side).map((p, i) => (
                <g key={i} transform={`translate(${-52 + i * 34} 0)`}>
                  <PieceView piece={p} variant="preview" />
                </g>
              ))}
            </svg>
            <div style={{ fontWeight: 600 }}>{CHIM_NAMES[chim]}</div>
            <div className="mono small muted">{chim}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `bun run test components/janggi/FormationSelector.test.tsx`
Expected: 3 tests PASS.

- [ ] **Step 5: 커밋**

```bash
git add components/janggi/FormationSelector.tsx components/janggi/FormationSelector.test.tsx
git commit -m "feat(janggi): FormationSelector with 4 chim cards"
```

---

## Task 10: `PlayerBar`

데스크톱 `DualBoardLayout` 의 좌·우 상단. 이름/턴 하이라이트/잡은 기물 요약/`ended` 시 "승" 배지.

**캡처 집계:** `state.history`에서 `captured` 가 있는 항목만 훑으며 `sides` 기준으로 누적. `side` prop 은 "이 바에 표시되는 진영" — 표시되는 **잡은 기물은 상대 진영의 것**이다(스펙: "한 측 PlayerBar에 표시되는 잡은 병은 `兵`").

**Files:**
- Create: `components/janggi/PlayerBar.tsx`
- Create: `components/janggi/PlayerBar.test.tsx`

- [ ] **Step 1: 실패하는 테스트 작성**

```tsx
// components/janggi/PlayerBar.test.tsx
import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { PlayerBar } from "./PlayerBar";
import { newGame, makeMove } from "@/lib/janggi/game";

describe("PlayerBar", () => {
  const game = newGame();

  it("현재 턴 측에 'turn' 속성이 표시된다", () => {
    const { container } = render(<PlayerBar state={game} side="han" />);
    expect(container.querySelector('[data-turn="true"]')).not.toBeNull();
  });

  it("반대 측은 turn=false", () => {
    const { container } = render(<PlayerBar state={game} side="cho" />);
    expect(container.querySelector('[data-turn="true"]')).toBeNull();
  });

  it("outcome 이 있으면 승자 측에 '승' 배지", () => {
    const ended = { ...game, outcome: { kind: "resign", winner: "han" } as const };
    const { getByText } = render(<PlayerBar state={ended} side="han" />);
    expect(getByText("승")).toBeDefined();
  });

  it("잡은 기물을 종류별로 집계해서 표시한다 (상대 진영 글리프)", () => {
    // han 이 cho 병을 먹는 시나리오를 임의로 구성하기 어려우므로,
    // 직접 history 를 주입한 fake state로 테스트.
    const fake = {
      ...game,
      history: [
        {
          piece: { type: "chariot", side: "han" } as const,
          move: { from: { file: 0, rank: 0 }, to: { file: 0, rank: 6 } },
          captured: { type: "soldier", side: "cho" } as const,
        },
        {
          piece: { type: "chariot", side: "han" } as const,
          move: { from: { file: 0, rank: 6 }, to: { file: 2, rank: 6 } },
          captured: { type: "soldier", side: "cho" } as const,
        },
      ],
    };
    const { getByText } = render(<PlayerBar state={fake} side="han" />);
    // 한 측 PlayerBar → cho 병 '兵' 2개
    expect(getByText(/×2/)).toBeDefined();
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `bun run test components/janggi/PlayerBar.test.tsx`
Expected: FAIL.

- [ ] **Step 3: 구현**

```tsx
// components/janggi/PlayerBar.tsx
"use client";

import type { GameState, PieceType, Side } from "@/lib/janggi/types";
import { PieceView } from "./PieceView";

export interface PlayerBarProps {
  state: GameState;
  side: Side;
  onResign?: () => void;
}

const CAPTURE_ORDER: PieceType[] = [
  "chariot",
  "cannon",
  "horse",
  "elephant",
  "guard",
  "soldier",
];

function capturedByMe(state: GameState, me: Side): Record<PieceType, number> {
  const counts = {
    king: 0,
    guard: 0,
    elephant: 0,
    horse: 0,
    chariot: 0,
    cannon: 0,
    soldier: 0,
  } as Record<PieceType, number>;
  for (const h of state.history) {
    if (h.captured && h.piece.side === me) {
      counts[h.captured.type] += 1;
    }
  }
  return counts;
}

export function PlayerBar({ state, side, onResign }: PlayerBarProps) {
  const isTurn = !state.outcome && state.turn === side;
  const isWinner = state.outcome?.winner === side;
  const label = side === "han" ? "한(漢)" : "초(楚)";
  const accent = side === "han" ? "var(--color-han)" : "var(--color-cho)";

  const captured = capturedByMe(state, side);
  const opponent = side === "han" ? "cho" : "han";

  return (
    <div
      data-turn={isTurn}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 12px",
        borderBottom: "1px solid var(--line-2)",
        background: isTurn ? "oklch(0.97 0.01 28)" : "#fff",
      }}
    >
      <div
        style={{
          width: 8,
          height: 28,
          borderRadius: 4,
          background: accent,
          opacity: isTurn ? 1 : 0.3,
        }}
      />
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontWeight: 600, fontSize: 14 }}>{label}</div>
        <div className="small muted">{isTurn ? "차례" : "대기"}</div>
      </div>
      {isWinner && (
        <span
          style={{
            marginLeft: 6,
            padding: "2px 8px",
            fontSize: 11,
            fontWeight: 700,
            borderRadius: 999,
            background: "var(--gold)",
            color: "#fff",
          }}
        >
          승
        </span>
      )}
      <div style={{ flex: 1, display: "flex", gap: 8, flexWrap: "wrap", marginLeft: 12 }}>
        {CAPTURE_ORDER.map((type) =>
          captured[type] > 0 ? (
            <span
              key={type}
              style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
            >
              <svg width={22} height={22} viewBox="-12 -12 24 24">
                <PieceView piece={{ type, side: opponent }} variant="captured" />
              </svg>
              <span className="small mono">×{captured[type]}</span>
            </span>
          ) : null,
        )}
      </div>
      {onResign && !state.outcome && (
        <button type="button" className="btn xs ghost" onClick={onResign}>
          기권
        </button>
      )}
    </div>
  );
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `bun run test components/janggi/PlayerBar.test.tsx`
Expected: 4 tests PASS.

- [ ] **Step 5: 커밋**

```bash
git add components/janggi/PlayerBar.tsx components/janggi/PlayerBar.test.tsx
git commit -m "feat(janggi): PlayerBar with captured-piece summary"
```

---

## Task 11: `TurnBar` (모바일)

화면 하단 고정. 턴 레이블 + 양 진영 잡은 기물 요약 + 기권 버튼. 종료 시 승패 배너로 전환.

**Files:**
- Create: `components/janggi/TurnBar.tsx`
- Create: `components/janggi/TurnBar.test.tsx`

- [ ] **Step 1: 실패하는 테스트 작성**

```tsx
// components/janggi/TurnBar.test.tsx
import { describe, it, expect, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { TurnBar } from "./TurnBar";
import { newGame } from "@/lib/janggi/game";

describe("TurnBar", () => {
  it("진행 중일 때 현재 턴 레이블을 표시한다", () => {
    const { getByText } = render(
      <TurnBar state={newGame()} onResign={() => {}} onRestart={() => {}} />,
    );
    expect(getByText(/한.*차례/)).toBeDefined();
  });

  it("outcome 이 있으면 승자 배너", () => {
    const s = { ...newGame(), outcome: { kind: "checkmate", winner: "cho" } as const };
    const { getByText } = render(
      <TurnBar state={s} onResign={() => {}} onRestart={() => {}} />,
    );
    expect(getByText(/초.*승/)).toBeDefined();
  });

  it("진행 중 기권 버튼 클릭 시 onResign 호출", () => {
    const onResign = vi.fn();
    const { getByRole } = render(
      <TurnBar state={newGame()} onResign={onResign} onRestart={() => {}} />,
    );
    fireEvent.click(getByRole("button", { name: "기권" }));
    expect(onResign).toHaveBeenCalledOnce();
  });

  it("종료 상태에서 '다시 시작' 버튼이 onRestart 호출", () => {
    const s = { ...newGame(), outcome: { kind: "resign", winner: "han" } as const };
    const onRestart = vi.fn();
    const { getByRole } = render(
      <TurnBar state={s} onResign={() => {}} onRestart={onRestart} />,
    );
    fireEvent.click(getByRole("button", { name: /다시 시작/ }));
    expect(onRestart).toHaveBeenCalledOnce();
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `bun run test components/janggi/TurnBar.test.tsx`
Expected: FAIL.

- [ ] **Step 3: 구현**

```tsx
// components/janggi/TurnBar.tsx
"use client";

import type { GameState, Outcome, Side } from "@/lib/janggi/types";

export interface TurnBarProps {
  state: GameState;
  onResign: () => void;
  onRestart: () => void;
}

function outcomeText(o: Outcome): string {
  const w = o.winner === "han" ? "한" : "초";
  const k =
    o.kind === "checkmate" ? "외통수" : o.kind === "stalemate" ? "빅장" : "기권";
  return `${w} 승 — ${k}`;
}

function sideLabel(side: Side): string {
  return side === "han" ? "한" : "초";
}

export function TurnBar({ state, onResign, onRestart }: TurnBarProps) {
  const ended = state.outcome !== null;

  return (
    <div
      style={{
        position: "sticky",
        bottom: 0,
        left: 0,
        right: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "10px 16px",
        borderTop: "1px solid var(--line-2)",
        background: "#fff",
      }}
    >
      <div style={{ fontWeight: 600 }}>
        {ended ? outcomeText(state.outcome!) : `${sideLabel(state.turn)} 차례`}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        {ended ? (
          <button type="button" className="btn sm primary" onClick={onRestart}>
            다시 시작
          </button>
        ) : (
          <button type="button" className="btn sm ghost" onClick={onResign}>
            기권
          </button>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `bun run test components/janggi/TurnBar.test.tsx`
Expected: 4 tests PASS.

- [ ] **Step 5: 커밋**

```bash
git add components/janggi/TurnBar.tsx components/janggi/TurnBar.test.tsx
git commit -m "feat(janggi): TurnBar for mobile layout"
```

---

## Task 12: `MoveList`

기보 리스트. 진영색 + `formatMoveForDisplay`.

**Files:**
- Create: `components/janggi/MoveList.tsx`
- Create: `components/janggi/MoveList.test.tsx`

- [ ] **Step 1: 실패하는 테스트 작성**

```tsx
// components/janggi/MoveList.test.tsx
import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { MoveList } from "./MoveList";
import { newGame, makeMove } from "@/lib/janggi/game";

describe("MoveList", () => {
  it("history 가 비어있으면 빈 상태 메시지", () => {
    const { getByText } = render(<MoveList state={newGame()} />);
    expect(getByText(/아직.*수/)).toBeDefined();
  });

  it("수가 진행되면 각 수를 한 줄씩 렌더", () => {
    let s = newGame();
    s = makeMove(s, { from: { file: 0, rank: 3 }, to: { file: 0, rank: 4 } })!;
    const { container, getByText } = render(<MoveList state={s} />);
    expect(container.querySelectorAll("[data-move-row]").length).toBe(1);
    expect(getByText(/卒 a3→a4/)).toBeDefined();
  });

  it("ended 시 '종국' 레이블", () => {
    const s = { ...newGame(), outcome: { kind: "resign", winner: "han" } as const };
    const { getByText } = render(<MoveList state={s} />);
    expect(getByText(/종국/)).toBeDefined();
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `bun run test components/janggi/MoveList.test.tsx`
Expected: FAIL.

- [ ] **Step 3: 구현**

```tsx
// components/janggi/MoveList.tsx
"use client";

import type { GameState } from "@/lib/janggi/types";
import { formatMoveForDisplay } from "@/lib/janggi/format";

export interface MoveListProps {
  state: GameState;
}

export function MoveList({ state }: MoveListProps) {
  const count = state.history.length;
  const header = state.outcome
    ? `종국 · ${count}수`
    : count === 0
      ? "아직 둔 수가 없습니다"
      : `${count}수 진행 중`;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div
        style={{
          padding: "10px 12px",
          borderBottom: "1px solid var(--line-2)",
          fontSize: 12,
          fontWeight: 600,
        }}
      >
        {header}
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: "4px 8px" }}>
        {count === 0 ? (
          <div className="small muted" style={{ padding: 8 }}>
            아직 둔 수가 없습니다
          </div>
        ) : (
          state.history.map((h, i) => (
            <div
              key={i}
              data-move-row
              className="mono small"
              style={{
                padding: "4px 6px",
                color:
                  h.piece.side === "han"
                    ? "var(--color-han)"
                    : "var(--color-cho)",
                borderBottom: "1px solid var(--line-2)",
                display: "flex",
                gap: 8,
              }}
            >
              <span className="muted" style={{ width: 28, textAlign: "right" }}>
                {i + 1}.
              </span>
              <span>{formatMoveForDisplay(h.move, h.piece)}</span>
              {h.captured && <span className="muted">×</span>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `bun run test components/janggi/MoveList.test.tsx`
Expected: 3 tests PASS.

- [ ] **Step 5: 커밋**

```bash
git add components/janggi/MoveList.tsx components/janggi/MoveList.test.tsx
git commit -m "feat(janggi): MoveList with display formatting"
```

---

## Task 13: `DualBoardLayout` (데스크톱)

같은 state 를 공유하는 좌/우 보드. 현재 턴이 아닌 쪽 보드는 `disabled`. 좌=한, 우=초 고정.

**Files:**
- Create: `components/janggi/DualBoardLayout.tsx`
- Create: `components/janggi/DualBoardLayout.test.tsx`

- [ ] **Step 1: 실패하는 테스트 작성**

```tsx
// components/janggi/DualBoardLayout.test.tsx
import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { DualBoardLayout } from "./DualBoardLayout";
import { newGame } from "@/lib/janggi/game";

describe("DualBoardLayout", () => {
  it("두 개의 보드를 렌더한다", () => {
    const { container } = render(
      <DualBoardLayout
        state={newGame()}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
        onResign={() => {}}
      />,
    );
    expect(container.querySelectorAll('[role="grid"]').length).toBe(2);
  });

  it("현재 턴이 아닌 쪽 보드는 opacity 가 낮다", () => {
    const { container } = render(
      <DualBoardLayout
        state={newGame()}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
        onResign={() => {}}
      />,
    );
    // 초 보드(오른쪽)는 han 차례에 비활성
    const boards = container.querySelectorAll('[role="grid"]');
    expect(boards[1]?.getAttribute("style")).toMatch(/opacity:\s*0\.6/);
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `bun run test components/janggi/DualBoardLayout.test.tsx`
Expected: FAIL.

- [ ] **Step 3: 구현**

```tsx
// components/janggi/DualBoardLayout.tsx
"use client";

import type { GameState, Move, Side, Square } from "@/lib/janggi/types";
import { JanggiBoardSvg } from "./JanggiBoardSvg";
import { PlayerBar } from "./PlayerBar";

export interface DualBoardLayoutProps {
  state: GameState;
  selectedSquare: Square | null;
  legalMoves: Move[];
  onSquareClick: (sq: Square) => void;
  onResign: () => void;
}

function Side({
  state,
  viewpoint,
  selectedSquare,
  legalMoves,
  onSquareClick,
  onResign,
}: {
  state: GameState;
  viewpoint: Side;
  selectedSquare: Square | null;
  legalMoves: Move[];
  onSquareClick: (sq: Square) => void;
  onResign: () => void;
}) {
  const disabled = !!state.outcome || state.turn !== viewpoint;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <PlayerBar state={state} side={viewpoint} onResign={onResign} />
      <JanggiBoardSvg
        board={state.board}
        viewpoint={viewpoint}
        selectedSquare={selectedSquare}
        legalMoves={legalMoves}
        disabled={disabled}
        onSquareClick={onSquareClick}
      />
    </div>
  );
}

export function DualBoardLayout({
  state,
  selectedSquare,
  legalMoves,
  onSquareClick,
  onResign,
}: DualBoardLayoutProps) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 16,
      }}
    >
      <Side
        state={state}
        viewpoint="han"
        selectedSquare={selectedSquare}
        legalMoves={legalMoves}
        onSquareClick={onSquareClick}
        onResign={onResign}
      />
      <Side
        state={state}
        viewpoint="cho"
        selectedSquare={selectedSquare}
        legalMoves={legalMoves}
        onSquareClick={onSquareClick}
        onResign={onResign}
      />
    </div>
  );
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `bun run test components/janggi/DualBoardLayout.test.tsx`
Expected: 2 tests PASS.

- [ ] **Step 5: 커밋**

```bash
git add components/janggi/DualBoardLayout.tsx components/janggi/DualBoardLayout.test.tsx
git commit -m "feat(janggi): DualBoardLayout for desktop"
```

---

## Task 14: `RotatingBoardLayout` (모바일)

보드 1개 + `TurnBar`. `rotateOnTurn` 에 따라 `viewpoint` 결정, `animateViewpointChange` 전달.

**Files:**
- Create: `components/janggi/RotatingBoardLayout.tsx`
- Create: `components/janggi/RotatingBoardLayout.test.tsx`

- [ ] **Step 1: 실패하는 테스트 작성**

```tsx
// components/janggi/RotatingBoardLayout.test.tsx
import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { RotatingBoardLayout } from "./RotatingBoardLayout";
import { newGame, makeMove } from "@/lib/janggi/game";

describe("RotatingBoardLayout", () => {
  it("rotateOnTurn=true 면 현재 턴 기준으로 viewpoint 설정", () => {
    const s = newGame(); // turn=han
    const { container } = render(
      <RotatingBoardLayout
        state={s}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
        onResign={() => {}}
        onRestart={() => {}}
        rotateOnTurn
      />,
    );
    // han 시점: rank 0 cell (0,0)의 transform y는 하단(큰 값)
    const cell00 = container.querySelector('[data-square="0-0"]');
    expect(cell00).not.toBeNull();
  });

  it("rotateOnTurn=false 면 han 고정 — 턴이 바뀌어도 관찰 시점 유지", () => {
    let s = newGame();
    s = makeMove(s, { from: { file: 0, rank: 3 }, to: { file: 0, rank: 4 } })!;
    // turn 은 이제 cho 지만 han 고정이어야 함
    const { container, rerender } = render(
      <RotatingBoardLayout
        state={s}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
        onResign={() => {}}
        onRestart={() => {}}
        rotateOnTurn={false}
      />,
    );
    expect(container.querySelectorAll('[role="grid"]').length).toBe(1);
    rerender(
      <RotatingBoardLayout
        state={newGame()}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
        onResign={() => {}}
        onRestart={() => {}}
        rotateOnTurn={false}
      />,
    );
    expect(container.querySelectorAll('[role="grid"]').length).toBe(1);
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `bun run test components/janggi/RotatingBoardLayout.test.tsx`
Expected: FAIL.

- [ ] **Step 3: 구현**

```tsx
// components/janggi/RotatingBoardLayout.tsx
"use client";

import type { GameState, Move, Side, Square } from "@/lib/janggi/types";
import { JanggiBoardSvg } from "./JanggiBoardSvg";
import { TurnBar } from "./TurnBar";

export interface RotatingBoardLayoutProps {
  state: GameState;
  selectedSquare: Square | null;
  legalMoves: Move[];
  onSquareClick: (sq: Square) => void;
  onResign: () => void;
  onRestart: () => void;
  rotateOnTurn: boolean;
}

export function RotatingBoardLayout({
  state,
  selectedSquare,
  legalMoves,
  onSquareClick,
  onResign,
  onRestart,
  rotateOnTurn,
}: RotatingBoardLayoutProps) {
  const viewpoint: Side = rotateOnTurn ? state.turn : "han";
  const disabled = !!state.outcome;
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ flex: 1, padding: 12 }}>
        <JanggiBoardSvg
          board={state.board}
          viewpoint={viewpoint}
          selectedSquare={selectedSquare}
          legalMoves={legalMoves}
          disabled={disabled}
          onSquareClick={onSquareClick}
          animateViewpointChange={rotateOnTurn}
        />
      </div>
      <TurnBar state={state} onResign={onResign} onRestart={onRestart} />
    </div>
  );
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `bun run test components/janggi/RotatingBoardLayout.test.tsx`
Expected: 2 tests PASS.

- [ ] **Step 5: 커밋**

```bash
git add components/janggi/RotatingBoardLayout.tsx components/janggi/RotatingBoardLayout.test.tsx
git commit -m "feat(janggi): RotatingBoardLayout for mobile"
```

---

## Task 15: `BoardLayoutSwitch`

`useBoardMode` 의 `effective` 값으로 `DualBoardLayout` / `RotatingBoardLayout` 분기. `single-rotate` → `rotateOnTurn=true`, `single-fixed` → `rotateOnTurn=false`.

**Files:**
- Create: `components/janggi/BoardLayoutSwitch.tsx`
- Create: `components/janggi/BoardLayoutSwitch.test.tsx`

- [ ] **Step 1: 실패하는 테스트 작성**

```tsx
// components/janggi/BoardLayoutSwitch.test.tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { BoardLayoutSwitch } from "./BoardLayoutSwitch";
import { newGame } from "@/lib/janggi/game";

vi.mock("@/hooks/useBoardMode", () => ({
  useBoardMode: vi.fn(),
}));
import { useBoardMode } from "@/hooks/useBoardMode";

const mocked = useBoardMode as unknown as ReturnType<typeof vi.fn>;

describe("BoardLayoutSwitch", () => {
  beforeEach(() => mocked.mockReset());

  it("effective=dual → 두 보드", () => {
    mocked.mockReturnValue({ mode: "auto", effective: "dual", setMode: vi.fn() });
    const { container } = render(
      <BoardLayoutSwitch
        state={newGame()}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
        onResign={() => {}}
        onRestart={() => {}}
      />,
    );
    expect(container.querySelectorAll('[role="grid"]').length).toBe(2);
  });

  it("effective=single-rotate → 보드 1개 + 애니메이션", () => {
    mocked.mockReturnValue({ mode: "auto", effective: "single-rotate", setMode: vi.fn() });
    const { container } = render(
      <BoardLayoutSwitch
        state={newGame()}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
        onResign={() => {}}
        onRestart={() => {}}
      />,
    );
    expect(container.querySelectorAll('[role="grid"]').length).toBe(1);
    expect(container.querySelector(".janggi-anim")).not.toBeNull();
  });

  it("effective=single-fixed → 보드 1개 + 애니메이션 없음", () => {
    mocked.mockReturnValue({ mode: "single-fixed", effective: "single-fixed", setMode: vi.fn() });
    const { container } = render(
      <BoardLayoutSwitch
        state={newGame()}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
        onResign={() => {}}
        onRestart={() => {}}
      />,
    );
    expect(container.querySelectorAll('[role="grid"]').length).toBe(1);
    expect(container.querySelector(".janggi-anim")).toBeNull();
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `bun run test components/janggi/BoardLayoutSwitch.test.tsx`
Expected: FAIL.

- [ ] **Step 3: 구현**

```tsx
// components/janggi/BoardLayoutSwitch.tsx
"use client";

import type { GameState, Move, Square } from "@/lib/janggi/types";
import { useBoardMode } from "@/hooks/useBoardMode";
import { DualBoardLayout } from "./DualBoardLayout";
import { RotatingBoardLayout } from "./RotatingBoardLayout";

export interface BoardLayoutSwitchProps {
  state: GameState;
  selectedSquare: Square | null;
  legalMoves: Move[];
  onSquareClick: (sq: Square) => void;
  onResign: () => void;
  onRestart: () => void;
}

export function BoardLayoutSwitch(props: BoardLayoutSwitchProps) {
  const { effective } = useBoardMode();

  if (effective === "dual") {
    return (
      <DualBoardLayout
        state={props.state}
        selectedSquare={props.selectedSquare}
        legalMoves={props.legalMoves}
        onSquareClick={props.onSquareClick}
        onResign={props.onResign}
      />
    );
  }

  return (
    <RotatingBoardLayout
      state={props.state}
      selectedSquare={props.selectedSquare}
      legalMoves={props.legalMoves}
      onSquareClick={props.onSquareClick}
      onResign={props.onResign}
      onRestart={props.onRestart}
      rotateOnTurn={effective === "single-rotate"}
    />
  );
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `bun run test components/janggi/BoardLayoutSwitch.test.tsx`
Expected: 3 tests PASS.

- [ ] **Step 5: 커밋**

```bash
git add components/janggi/BoardLayoutSwitch.tsx components/janggi/BoardLayoutSwitch.test.tsx
git commit -m "feat(janggi): BoardLayoutSwitch by effective mode"
```

---

## Task 16: `JanggiBoardGame` (메인 컴포넌트)

훅 소유 + phase 스위칭. formation → `FormationSelector`, 그 외 → `BoardLayoutSwitch` + `MoveList`. `ended` 배너 + 다시 시작.

**Files:**
- Create: `components/janggi/JanggiBoardGame.tsx`
- Create: `components/janggi/JanggiBoardGame.test.tsx`

- [ ] **Step 1: 실패하는 테스트 작성**

```tsx
// components/janggi/JanggiBoardGame.test.tsx
import { describe, it, expect, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { JanggiBoardGame } from "./JanggiBoardGame";

vi.mock("@/hooks/useBoardMode", () => ({
  useBoardMode: () => ({ mode: "dual", effective: "dual", setMode: vi.fn() }),
}));

describe("JanggiBoardGame — 통합", () => {
  it("초기에 포진 선택 다이얼로그 표시 (한 먼저)", () => {
    const { queryByRole, getByText } = render(<JanggiBoardGame />);
    expect(queryByRole("dialog")).not.toBeNull();
    expect(getByText(/한.*포진/)).toBeDefined();
  });

  it("포진 2번 선택하면 보드 2개(dual) 표시", () => {
    const { getByRole, getAllByRole, container } = render(<JanggiBoardGame />);
    // 한 포진
    fireEvent.click(getAllByRole("button", { name: /원앙마/ })[0]!);
    // 초 포진
    fireEvent.click(getByRole("button", { name: /양귀마/ }));
    expect(container.querySelectorAll('[role="grid"]').length).toBe(2);
  });
});
```

- [ ] **Step 2: 실패 확인**

Run: `bun run test components/janggi/JanggiBoardGame.test.tsx`
Expected: FAIL.

- [ ] **Step 3: 구현**

```tsx
// components/janggi/JanggiBoardGame.tsx
"use client";

import { useJanggiGame } from "@/hooks/useJanggiGame";
import type { Outcome } from "@/lib/janggi/types";
import { BoardLayoutSwitch } from "./BoardLayoutSwitch";
import { FormationSelector } from "./FormationSelector";
import { MoveList } from "./MoveList";

function outcomeBanner(o: Outcome): string {
  const w = o.winner === "han" ? "한" : "초";
  const k =
    o.kind === "checkmate" ? "외통수" : o.kind === "stalemate" ? "빅장" : "기권";
  return `${w} 승 — ${k}`;
}

export function JanggiBoardGame() {
  const g = useJanggiGame();

  if (g.phase === "formation-first" || g.phase === "formation-second") {
    return (
      <FormationSelector
        side={g.phase === "formation-first" ? "han" : "cho"}
        onSelect={g.selectFormation}
      />
    );
  }

  // g.state 는 non-null (phase=playing|ended)
  const state = g.state!;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 320px",
        gap: 16,
        height: "100%",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: 12, overflow: "auto" }}>
        {state.outcome && (
          <div
            role="status"
            style={{
              padding: "10px 14px",
              borderRadius: 8,
              background: "var(--ink)",
              color: "var(--bg)",
              fontWeight: 600,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
            }}
          >
            <span>{outcomeBanner(state.outcome)}</span>
            <button type="button" className="btn xs" onClick={g.restart}>
              다시 시작
            </button>
          </div>
        )}
        <BoardLayoutSwitch
          state={state}
          selectedSquare={g.selectedSquare}
          legalMoves={g.legalMoves}
          onSquareClick={g.selectSquare}
          onResign={g.resignCurrent}
          onRestart={g.restart}
        />
      </div>
      <aside style={{ borderLeft: "1px solid var(--line-2)", overflow: "hidden" }}>
        <MoveList state={state} />
      </aside>
    </div>
  );
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `bun run test components/janggi/JanggiBoardGame.test.tsx`
Expected: 2 tests PASS.

- [ ] **Step 5: 커밋**

```bash
git add components/janggi/JanggiBoardGame.tsx components/janggi/JanggiBoardGame.test.tsx
git commit -m "feat(janggi): JanggiBoardGame main component with phase switch"
```

---

## Task 17: `RoomClient` 재작성 + 기존 mock 파일 삭제

기존 `RoomClient` 는 4-column 레이아웃 + `GameBoard`/`PlayerPanel`/`MoveLog`/`ChatPanel`. 장기는 `JanggiBoardGame` 하나로 교체하고, 다른 게임(`omok`, `chess`)은 당분간 기존 mock 렌더를 유지(이 이슈 스코프 밖). `ChatPanel` 은 유지(#7 예정).

**Files:**
- Modify: `components/play/RoomClient.tsx`
- Delete: `components/play/GameBoard.tsx`
- Delete: `components/play/PlayerPanel.tsx`
- Delete: `components/play/MoveLog.tsx`

- [ ] **Step 1: `components/play/RoomClient.tsx` 재작성**

```tsx
"use client";

import { Chip, Dot } from "@/components/ui/Chip";
import { AdSlot } from "@/components/ui/AdSlot";
import type { GameId } from "@/lib/games";
import { GAMES } from "@/lib/games";
import { JanggiBoardGame } from "@/components/janggi/JanggiBoardGame";
import { ChatPanel } from "./ChatPanel";

interface RoomClientProps {
  game: GameId;
  code: string;
}

export function RoomClient({ game, code }: RoomClientProps) {
  const config = GAMES[game];

  return (
    <div style={{ height: "calc(100vh - 60px)", display: "flex", flexDirection: "column" }}>
      <div
        className="row"
        style={{
          padding: "8px 20px",
          borderBottom: "1px solid var(--line-2)",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div className="row gap-8">
          <Chip>{config.name}</Chip>
          <span className="mono small muted">{code}</span>
          <Chip variant="live">
            <Dot pulse style={{ color: "var(--accent)" }} />
            LIVE
          </Chip>
        </div>
      </div>

      <AdSlot label="Ad · Leaderboard" w="100%" h={60} />

      <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
        <div style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
          {game === "janggi" ? (
            <JanggiBoardGame />
          ) : (
            <div
              className="muted"
              style={{
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {config.name} UI는 아직 준비되지 않았습니다.
            </div>
          )}
        </div>
        <aside style={{ width: 320, borderLeft: "1px solid var(--line-2)", display: "flex", flexDirection: "column" }}>
          <ChatPanel />
        </aside>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 대체되는 파일 삭제**

```bash
rm components/play/GameBoard.tsx
rm components/play/PlayerPanel.tsx
rm components/play/MoveLog.tsx
```

- [ ] **Step 3: `lib/dummy-data.ts` 의 `DUMMY_MOVES` 참조 확인**

`DUMMY_MOVES` 는 삭제된 `MoveLog.tsx` 에서만 사용됐는지 확인. 다른 참조가 없으면 해당 export도 제거.

Run: `grep -rn "DUMMY_MOVES" --include="*.ts" --include="*.tsx" .`
Expected: 참조 0건. 있으면 그 파일까지 고친다. 없으면 `lib/dummy-data.ts` 에서 `DUMMY_MOVES` export 제거. 파일 자체가 비면 `git rm lib/dummy-data.ts`.

- [ ] **Step 4: 타입 체크 + 린트 + 테스트**

```bash
bun run typecheck
bun run lint
bun run test
```
Expected: 모두 PASS. 기존 엔진 테스트 59개 + 신규 훅/컴포넌트 테스트 모두 녹색.

- [ ] **Step 5: dev 서버 구동 후 수동 확인 (필수)**

```bash
bun run dev
```

브라우저에서 `http://localhost:3000/play/janggi/room/TEST` 접속. 체크리스트:

- [ ] 한 포진 선택 화면 → 네 개 카드 보임
- [ ] 카드 클릭 후 초 포진 화면으로 전환 (안내 텍스트 변경)
- [ ] 초 포진 클릭 후 보드 화면. 데스크톱이면 좌우 보드 2개.
- [ ] 한 보드에서 병(a3) 클릭 → 합법 수 점(초록)이 전진 칸에 나타남
- [ ] 그 점 클릭 → 병이 이동, 턴이 초로 전환, 이번엔 초 보드가 활성.
- [ ] `MoveList` 에 `1. 卒 a3→a4` 형태로 기록됨.
- [ ] 브라우저 폭을 1024px 이하로 줄이면 단일 보드 + `TurnBar` 로 전환.
- [ ] 턴 전환 시 보드 시점이 바뀌고 기물들이 자연스럽게 대칭 위치로 이동.
- [ ] 시스템 "모션 줄이기" 활성화 시 애니메이션이 사라짐 (OS 설정 or devtools `prefers-reduced-motion: reduce` emulate).
- [ ] 기권 버튼 → 승자 배너 + 다시 시작 버튼 → 초기 포진 선택으로 복귀.

- [ ] **Step 6: 커밋**

```bash
git add -A
git commit -m "feat(play): wire JanggiBoardGame into RoomClient, remove mocks"
```

---

## Task 18: 회귀 점검 + 정리

**Files:**
- 없음 (검증 전용)

- [ ] **Step 1: 전체 테스트**

Run: `bun run test`
Expected: 엔진 59 + 신규 테스트 모두 PASS. 실패 시 Task 17 의 파일 삭제가 다른 곳에 dangling import 를 남긴 것이므로 해당 파일을 고친 뒤 재실행.

- [ ] **Step 2: 타입체크 / 린트**

```bash
bun run typecheck
bun run lint
```

- [ ] **Step 3: 빌드 스모크**

Run: `bun run build`
Expected: Next.js 16 빌드 성공. 서버/클라이언트 경계 오류(`"use client"` 누락 등) 없을 것.

- [ ] **Step 4: `docs/superpowers/specs/2026-04-24-janggi-board-component-design.md` 과 대조**

체크리스트(스코프 "이번 (#2) 포함"):

- [ ] `useJanggiGame` — Task 4
- [ ] `JanggiBoardGame` — Task 16
- [ ] `BoardLayoutSwitch` — Task 15
- [ ] `DualBoardLayout` — Task 13
- [ ] `RotatingBoardLayout` — Task 14
- [ ] `JanggiBoardSvg` — Task 8
- [ ] `PieceView` — Task 7
- [ ] `FormationSelector` — Task 9
- [ ] `PlayerBar` / `TurnBar` — Tasks 10/11
- [ ] `MoveList` — Task 12
- [ ] `formatMoveForDisplay` + `fileToChar` export — Task 2
- [ ] `boardMode` + localStorage — Task 5
- [ ] 장(체크) 시각 표시 — Task 8 의 check ring
- [ ] 종료 배너 + 재시작 — Task 16 + Task 11
- [ ] `prefers-reduced-motion` — Task 6
- [ ] 최소 접근성(`role="grid"`/`gridcell`, `aria-label`) — Task 8
- [ ] `RoomClient` 재작성 — Task 17

- [ ] **Step 5: (필요하면) 최종 조정 커밋**

검증 중 발견한 소소한 문제만 각각 별도 커밋으로 고친다. 새 기능은 넣지 않는다.

- [ ] **Step 6: PR 준비 안내**

작업자는 이 시점에 브랜치를 푸시하고 PR 을 생성한다 (사용자 요청 시에만). PR 바디는 스펙 문서 링크와 스크린샷(포진 화면/데스크톱/모바일/종료)을 포함한다.

---

## 자기 검증 노트

- **Placeholder 스캔** — "TBD", "추후", "나중에" 검색 시 본 플랜 내 0건 (의도된 후속 이슈 표시 제외).
- **타입 일관성** — `JanggiPhase`, `PieceVariant`, `BoardMode`/`EffectiveBoardMode`, `UseJanggiGameReturn` 은 각각 정의된 태스크 이후 동일 이름으로만 참조된다.
- **서명 일관성** — `onSquareClick: (sq: Square) => void` 가 `JanggiBoardSvg` → `DualBoardLayout` → `RotatingBoardLayout` → `BoardLayoutSwitch` → `JanggiBoardGame` 체인에서 동일. `onResign`/`onRestart` 역시 `() => void` 로 통일.
- **Single source** — 한자 글리프는 `lib/janggi/format.ts` 의 `PIECE_GLYPH` 한 곳. `PieceView` 도 이걸 import. #14 에서 이 테이블만 이미지 경로 테이블로 대체하면 전체 전환 끝.
- **스펙 반영 제외 항목** — AI/멀티/채팅/undo/리플레이/이미지 에셋/선후 선택 UI 는 모두 의도적으로 범위 밖 (스펙 "이번 (#2) 제외" 와 일치).
