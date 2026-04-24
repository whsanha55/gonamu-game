# 게임 선택/모드/대국 라우트 구현 Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/play`, `/play/[game]/mode`, `/play/[game]/room/[code]` 3개 라우트의 UI 셸을 더미 데이터로 구현한다.

**Architecture:** `lib/games.ts`에서 게임 메타데이터를 중앙 관리하고, 각 라우트는 이 설정을 소비하는 컴포즈 페이지 패턴. 서버 컴포넌트는 params 검증만 담당하고, UI는 클라이언트 컴포넌트가 렌더링한다.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, Vitest

---

## File Structure

```
lib/
  games.ts                    → GameId, PreviewProps, GameConfig, GAMES, GAME_IDS, isValidGame()
  games.test.ts               → isValidGame, GAME_IDS 테스트
  dummy-data.ts               → 더미 방/관전/기보 데이터

components/play/
  GameSidebar.tsx             → /play 좌측 사이드바 (게임 목록 + 열린 방 + 광고)
  GamePreview.tsx             → /play 중앙 프리뷰 (선택 게임 보드 + CTA)
  LivePanel.tsx               → /play 우측 (LIVE 관전 + 광고)
  ModeCard.tsx                → 모드 카드 (local/ai/friend/spectate)
  InviteSection.tsx           → friend 모드 초대 링크 UI
  DifficultyChips.tsx         → ai 모드 난이도 칩
  ModePreview.tsx             → 모드 페이지 우측 설정 미리보기 + 광고
  PlayerPanel.tsx             → 대국 플레이어 패널
  GameBoard.tsx               → 대국 보드 (프리뷰 래퍼)
  MoveLog.tsx                 → 기보 그리드
  ChatPanel.tsx               → 채팅 + 권한 메뉴
  RoomClient.tsx              → 대국 페이지 클라이언트 래퍼

app/play/
  layout.tsx                  → 공유 TopBar + main
  page.tsx                    → /play 게임 선택 (클라이언트)
  [game]/
    mode/
      page.tsx                → /play/[game]/mode 모드 선택 (클라이언트)
    room/
      [code]/
        page.tsx              → /play/[game]/room/[code] 대국 (서버 → RoomClient)
```

---

### Task 1: `lib/games.ts` — 게임 설정 (TDD)

**Files:**
- Create: `lib/games.ts`
- Create: `lib/games.test.ts`

- [ ] **Step 1: Write failing test**

```ts
// lib/games.test.ts
import { describe, expect, it } from "vitest";
import { GAME_IDS, GAMES, isValidGame } from "./games.js";

describe("isValidGame", () => {
  it("janggi/omok/chess는 true", () => {
    expect(isValidGame("janggi")).toBe(true);
    expect(isValidGame("omok")).toBe(true);
    expect(isValidGame("chess")).toBe(true);
  });

  it("잘못된 값은 false", () => {
    expect(isValidGame("baduk")).toBe(false);
    expect(isValidGame("")).toBe(false);
  });

  it("true 반환 시 GameId로 타입 좁힘", () => {
    const id: string = "janggi";
    if (isValidGame(id)) {
      const config = GAMES[id];
      expect(config.name).toBe("장기");
    }
  });
});

describe("GAME_IDS", () => {
  it("3개 게임 ID 포함", () => {
    expect(GAME_IDS).toEqual(["janggi", "omok", "chess"]);
  });
});

describe("GAMES config", () => {
  it("각 설정에 필수 필드 존재", () => {
    for (const id of GAME_IDS) {
      const g = GAMES[id];
      expect(g.id).toBe(id);
      expect(g.name.length).toBeGreaterThan(0);
      expect(g.nameEn.length).toBeGreaterThan(0);
      expect(g.description.length).toBeGreaterThan(0);
      expect(g.preview).toBeDefined();
      expect(g.boardCols).toBeGreaterThan(0);
      expect(g.boardRows).toBeGreaterThan(0);
    }
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run lib/games.test.ts`
Expected: FAIL — module not found

- [ ] **Step 3: Write implementation**

```ts
// lib/games.ts
import type { ComponentType } from "react";
import { MiniJanggiPreview } from "@/components/landing/previews/MiniJanggiPreview";
import { MiniOmokPreview } from "@/components/landing/previews/MiniOmokPreview";
import { MiniChessPreview } from "@/components/landing/previews/MiniChessPreview";

export type GameId = "janggi" | "omok" | "chess";

export interface PreviewProps {
  className?: string;
}

export interface GameConfig {
  id: GameId;
  name: string;
  nameEn: string;
  description: string;
  preview: ComponentType<PreviewProps>;
  boardCols: number;
  boardRows: number;
}

export const GAMES: Record<GameId, GameConfig> = {
  janggi: {
    id: "janggi",
    name: "장기",
    nameEn: "Janggi",
    description: "한국 전통 전략",
    preview: MiniJanggiPreview,
    boardCols: 9,
    boardRows: 10,
  },
  omok: {
    id: "omok",
    name: "오목",
    nameEn: "Omok",
    description: "가장 빠르게 배우는 수읽기",
    preview: MiniOmokPreview,
    boardCols: 15,
    boardRows: 15,
  },
  chess: {
    id: "chess",
    name: "체스",
    nameEn: "Chess",
    description: "64칸 위의 고전",
    preview: MiniChessPreview,
    boardCols: 8,
    boardRows: 8,
  },
};

export const GAME_IDS = Object.keys(GAMES) as GameId[];

export function isValidGame(id: string): id is GameId {
  return id in GAMES;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run lib/games.test.ts`
Expected: PASS (4 tests)

- [ ] **Step 5: Commit**

```bash
git add lib/games.ts lib/games.test.ts
git commit -m "feat: add lib/games.ts — game config registry with isValidGame"
```

---

### Task 2: `lib/dummy-data.ts` — 더미 데이터

**Files:**
- Create: `lib/dummy-data.ts`

- [ ] **Step 1: Create dummy data file**

```ts
// lib/dummy-data.ts
import type { GameId } from "./games";

// TODO: #6 친구 모드 이슈에서 실제 방 목록으로 교체
export const DUMMY_OPEN_ROOMS: ReadonlyArray<{
  game: GameId;
  host: string;
  code: string;
  players: number;
}> = [
  { game: "janggi", host: "김장기", code: "ABCD-1234", players: 1 },
  { game: "omok", host: "이오목", code: "EFGH-5678", players: 2 },
  { game: "chess", host: "박체스", code: "IJKL-9012", players: 1 },
  { game: "janggi", host: "최한수", code: "MNOP-3456", players: 2 },
];

// TODO: #7 채팅 시스템 이슈에서 실제 관전 데이터로 교체
export const DUMMY_LIVE_SPECTATORS: ReadonlyArray<{
  game: string;
  player1: string;
  player2: string;
  viewers: number;
}> = [
  { game: "janggi", player1: "한초", player2: "끝수", viewers: 23 },
  { game: "omok", player1: "흑돌", player2: "백돌", viewers: 8 },
  { game: "chess", player1: "킹", player2: "퀸", viewers: 15 },
];

// TODO: #2 장기 보드 이슈에서 실제 기보 데이터로 교체
export const DUMMY_MOVES: ReadonlyArray<{
  turn: number;
  piece: string;
  from: string;
  to: string;
}> = [
  { turn: 1, piece: "車", from: "a1", to: "a2" },
  { turn: 2, piece: "包", from: "b1", to: "b3" },
  { turn: 3, piece: "馬", from: "c1", to: "d3" },
  { turn: 4, piece: "象", from: "e1", to: "f4" },
  { turn: 5, piece: "士", from: "d1", to: "e2" },
];
```

- [ ] **Step 2: Commit**

```bash
git add lib/dummy-data.ts
git commit -m "feat: add lib/dummy-data.ts — sample data for play routes UI"
```

---

### Task 3: `app/play/layout.tsx` — 공유 레이아웃

**Files:**
- Create: `app/play/layout.tsx`

- [ ] **Step 1: Create shared play layout**

```tsx
// app/play/layout.tsx
import type { ReactNode } from "react";
import Link from "next/link";
import { TopBar } from "@/components/ui/TopBar";

export default function PlayLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar
        right={
          <Link href="/play" className="btn sm primary">
            게임 선택
          </Link>
        }
      >
        <div className="row gap-4">
          <Link href="/" className="btn xs ghost">
            홈
          </Link>
          <Link href="/play" className="btn xs ghost" style={{ color: "var(--ink)" }}>
            게임
          </Link>
        </div>
      </TopBar>
      <main className="flex-1">{children}</main>
    </div>
  );
}
```

- [ ] **Step 2: Verify `http://localhost:3000/play` renders TopBar (dev server)**

Run: `bun run dev`
Expected: TopBar with 홈/게임 links + "게임 선택" button. Content area empty.

- [ ] **Step 3: Commit**

```bash
git add app/play/layout.tsx
git commit -m "feat: add app/play/layout.tsx — shared TopBar shell"
```

---

### Task 4: `/play` 게임 선택 — 사이드바/프리뷰/라이브 컴포넌트

**Files:**
- Create: `components/play/GameSidebar.tsx`
- Create: `components/play/GamePreview.tsx`
- Create: `components/play/LivePanel.tsx`

- [ ] **Step 1: Create GameSidebar**

```tsx
// components/play/GameSidebar.tsx
"use client";

import Link from "next/link";
import { AdSlot } from "@/components/ui/AdSlot";
import { GAME_IDS, GAMES, type GameId } from "@/lib/games";
import { DUMMY_OPEN_ROOMS } from "@/lib/dummy-data";

interface GameSidebarProps {
  selected: GameId;
  onSelect: (id: GameId) => void;
}

export function GameSidebar({ selected, onSelect }: GameSidebarProps) {
  return (
    <aside
      className="flex flex-col"
      style={{
        width: 280,
        flexShrink: 0,
        background: "var(--ink)",
        color: "var(--bg)",
        padding: "20px 0",
      }}
    >
      <div className="caps" style={{ padding: "0 20px", marginBottom: 16 }}>
        GAMES
      </div>
      <nav className="flex flex-col gap-1" style={{ padding: "0 8px" }}>
        {GAME_IDS.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(id)}
            className="text-left"
            style={{
              padding: "10px 12px",
              borderRadius: 6,
              fontSize: 14,
              fontWeight: selected === id ? 600 : 400,
              background: selected === id ? "oklch(0.28 0.008 60)" : "transparent",
              color: selected === id ? "#fff" : "oklch(0.65 0.008 70)",
              border: "none",
              cursor: "pointer",
              transition: "background 0.15s",
            }}
          >
            {GAMES[id].name}
            <span className="muted" style={{ marginLeft: 8, fontSize: 11 }}>
              {GAMES[id].nameEn}
            </span>
          </button>
        ))}
      </nav>

      <div
        style={{
          marginTop: 20,
          padding: "0 16px",
          borderTop: "1px solid oklch(0.3 0.008 60)",
          paddingTop: 16,
        }}
      >
        <div className="caps" style={{ marginBottom: 10, fontSize: 10 }}>
          열린 방
        </div>
        {DUMMY_OPEN_ROOMS.slice(0, 4).map((room) => (
          <Link
            key={room.code}
            href={`/play/${room.game}/room/${room.code}`}
            className="flex items-center justify-between"
            style={{
              padding: "6px 4px",
              fontSize: 12,
              color: "oklch(0.7 0.008 70)",
              textDecoration: "none",
            }}
          >
            <span>{room.host}</span>
            <span className="mono" style={{ fontSize: 10 }}>
              {room.players}/2
            </span>
          </Link>
        ))}
      </div>

      <div style={{ marginTop: "auto", padding: "0 16px" }}>
        <AdSlot label="Ad" w={240} h={160} />
      </div>
    </aside>
  );
}
```

- [ ] **Step 2: Create GamePreview**

```tsx
// components/play/GamePreview.tsx
"use client";

import Link from "next/link";
import { GAMES, type GameId } from "@/lib/games";

interface GamePreviewProps {
  game: GameId;
}

export function GamePreview({ game }: GamePreviewProps) {
  const config = GAMES[game];
  const Preview = config.preview;

  return (
    <div
      className="flex flex-col items-center justify-center gap-6"
      style={{ padding: "32px 24px", width: "100%" }}
    >
      <div className="text-center">
        <h2 style={{ fontSize: 28, fontWeight: 700, margin: 0, letterSpacing: "-0.02em" }}>
          {config.name}
        </h2>
        <div className="caps muted" style={{ marginTop: 4 }}>
          {config.nameEn} · {config.boardCols}×{config.boardRows}
        </div>
      </div>

      <div
        className="relative overflow-hidden"
        style={{
          width: "100%",
          maxWidth: 480,
          aspectRatio: "1",
          background: "var(--bg-2)",
          borderRadius: 10,
          border: "1px solid var(--line-2)",
        }}
      >
        <div className="absolute inset-8 flex items-center justify-center">
          <div style={{ width: "90%" }}>
            <Preview />
          </div>
        </div>
      </div>

      <div className="muted" style={{ fontSize: 14, textAlign: "center", maxWidth: 320 }}>
        {config.description}
      </div>

      <Link href={`/play/${game}/mode`} className="btn primary lg">
        이 게임으로 →
      </Link>
    </div>
  );
}
```

- [ ] **Step 3: Create LivePanel**

```tsx
// components/play/LivePanel.tsx
"use client";

import { AdSlot } from "@/components/ui/AdSlot";
import { Chip } from "@/components/ui/Chip";
import { Dot } from "@/components/ui/Chip";
import { DUMMY_LIVE_SPECTATORS } from "@/lib/dummy-data";

export function LivePanel() {
  return (
    <aside
      className="flex flex-col"
      style={{
        width: 260,
        flexShrink: 0,
        padding: "20px 16px",
        borderLeft: "1px solid var(--line-2)",
      }}
    >
      <div className="row gap-6" style={{ marginBottom: 16 }}>
        <Chip variant="live">
          <Dot pulse style={{ color: "var(--accent)" }} />
          LIVE
        </Chip>
        <span className="muted small">관전 가능</span>
      </div>

      <div className="flex flex-col gap-8">
        {DUMMY_LIVE_SPECTATORS.map((match, i) => (
          <div
            key={i}
            style={{
              padding: "8px 10px",
              borderRadius: 6,
              border: "1px solid var(--line-2)",
              background: "#fff",
            }}
          >
            <div className="row gap-6" style={{ marginBottom: 4 }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{match.player1}</span>
              <span className="muted small">vs</span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{match.player2}</span>
            </div>
            <div className="row gap-6 small muted">
              <span>{match.game}</span>
              <span>·</span>
              <span>{match.viewers}명 관전</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: "auto" }}>
        <AdSlot label="Ad" w={240} h={200} />
      </div>
    </aside>
  );
}
```

- [ ] **Step 4: Verify components render without errors**

Run: `bun run build`
Expected: Build succeeds with no type errors.

- [ ] **Step 5: Commit**

```bash
git add components/play/GameSidebar.tsx components/play/GamePreview.tsx components/play/LivePanel.tsx
git commit -m "feat: add /play page components — GameSidebar, GamePreview, LivePanel"
```

---

### Task 5: `/play` page.tsx — 게임 선택 페이지 조합

**Files:**
- Create: `app/play/page.tsx`

- [ ] **Step 1: Create game selection page**

```tsx
// app/play/page.tsx
"use client";

import { useState } from "react";
import { type GameId } from "@/lib/games";
import { GameSidebar } from "@/components/play/GameSidebar";
import { GamePreview } from "@/components/play/GamePreview";
import { LivePanel } from "@/components/play/LivePanel";

export default function PlayPage() {
  const [selected, setSelected] = useState<GameId>("janggi");

  return (
    <div className="flex" style={{ height: "calc(100vh - 60px)" }}>
      <GameSidebar selected={selected} onSelect={setSelected} />
      <GamePreview game={selected} />
      <LivePanel />
    </div>
  );
}
```

- [ ] **Step 2: Verify `/play` renders full 3-column layout**

Run: `bun run dev`
Open: `http://localhost:3000/play`
Expected: Dark sidebar (280px) with game list | Center preview with board | Right live panel (260px). Clicking games switches preview.

- [ ] **Step 3: Commit**

```bash
git add app/play/page.tsx
git commit -m "feat: add /play page — game selection with 3-column layout"
```

---

### Task 6: `/play/[game]/mode` — 모드 선택 컴포넌트

**Files:**
- Create: `components/play/ModeCard.tsx`
- Create: `components/play/InviteSection.tsx`
- Create: `components/play/DifficultyChips.tsx`
- Create: `components/play/ModePreview.tsx`

- [ ] **Step 1: Create ModeCard**

```tsx
// components/play/ModeCard.tsx
"use client";

export type GameMode = "local" | "ai" | "friend" | "spectate";

interface ModeCardProps {
  mode: GameMode;
  label: string;
  desc: string;
  selected: boolean;
  onClick: () => void;
}

const MODE_ICONS: Record<GameMode, string> = {
  local: "👥",
  ai: "🤖",
  friend: "🔗",
  spectate: "👁",
};

export function ModeCard({ mode, label, desc, selected, onClick }: ModeCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        padding: "24px 16px",
        borderRadius: 10,
        border: selected ? "2px solid var(--accent)" : "1px solid var(--line-2)",
        background: selected ? "oklch(0.97 0.02 28)" : "#fff",
        cursor: "pointer",
        transition: "all 0.15s",
        width: "100%",
      }}
    >
      <span style={{ fontSize: 28 }}>{MODE_ICONS[mode]}</span>
      <span style={{ fontSize: 15, fontWeight: 600 }}>{label}</span>
      <span className="muted small" style={{ textAlign: "center" }}>{desc}</span>
    </button>
  );
}
```

- [ ] **Step 2: Create InviteSection**

```tsx
// components/play/InviteSection.tsx
"use client";

import { useState } from "react";

export function InviteSection() {
  // TODO: #6 친구 모드 이슈에서 실제 초대 로직으로 교체
  const [copied, setCopied] = useState(false);
  const dummyCode = "ABCD-1234";

  const handleCopy = () => {
    navigator.clipboard.writeText(`https://gonamu.game/play/janggi/room/${dummyCode}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>초대 링크</div>
      <div className="row gap-8">
        <input
          className="input mono"
          readOnly
          value={`gonamu.game/r/${dummyCode}`}
          style={{ flex: 1, fontSize: 13 }}
        />
        <button type="button" className="btn sm" onClick={handleCopy}>
          {copied ? "복사됨 ✓" : "복사"}
        </button>
      </div>
      <div className="muted small" style={{ marginTop: 6 }}>
        이 링크를 친구에게 공유하세요
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create DifficultyChips**

```tsx
// components/play/DifficultyChips.tsx
"use client";

export type Difficulty = "easy" | "normal" | "hard";

interface DifficultyChipsProps {
  value: Difficulty;
  onChange: (d: Difficulty) => void;
}

const OPTIONS: { id: Difficulty; label: string }[] = [
  { id: "easy", label: "쉬움" },
  { id: "normal", label: "보통" },
  { id: "hard", label: "어려움" },
];

export function DifficultyChips({ value, onChange }: DifficultyChipsProps) {
  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>난이도</div>
      <div className="row gap-6">
        {OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            style={{
              padding: "6px 14px",
              borderRadius: 999,
              fontSize: 13,
              border: value === opt.id ? "1px solid var(--accent)" : "1px solid var(--line-2)",
              background: value === opt.id ? "oklch(0.97 0.02 28)" : "#fff",
              color: value === opt.id ? "var(--accent)" : "var(--ink-2)",
              cursor: "pointer",
              transition: "all 0.15s",
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create ModePreview**

```tsx
// components/play/ModePreview.tsx
"use client";

import { AdSlot } from "@/components/ui/AdSlot";
import { GAMES, type GameId } from "@/lib/games";
import type { GameMode } from "./ModeCard";
import type { Difficulty } from "./DifficultyChips";

interface ModePreviewProps {
  game: GameId;
  mode: GameMode;
  difficulty: Difficulty;
}

const MODE_LABELS: Record<GameMode, string> = {
  local: "로컬 대국",
  ai: "AI 대국",
  friend: "친구 초대",
  spectate: "관전 모드",
};

export function ModePreview({ game, mode, difficulty }: ModePreviewProps) {
  const config = GAMES[game];

  return (
    <div
      className="flex flex-col"
      style={{ width: 280, flexShrink: 0, padding: "20px 16px" }}
    >
      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 12 }}>설정 미리보기</div>
      <div
        style={{
          padding: 16,
          borderRadius: 8,
          border: "1px solid var(--line-2)",
          background: "var(--bg-2)",
          marginBottom: 16,
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 600 }}>{config.name}</div>
        <div className="muted small" style={{ marginTop: 4 }}>{MODE_LABELS[mode]}</div>
        {mode === "ai" && (
          <div className="small" style={{ marginTop: 4 }}>
            난이도: {difficulty === "easy" ? "쉬움" : difficulty === "normal" ? "보통" : "어려움"}
          </div>
        )}
      </div>

      <AdSlot label="Ad" w={260} h={260} />
    </div>
  );
}
```

- [ ] **Step 5: Verify components build**

Run: `bun run build`
Expected: Build succeeds.

- [ ] **Step 6: Commit**

```bash
git add components/play/ModeCard.tsx components/play/InviteSection.tsx components/play/DifficultyChips.tsx components/play/ModePreview.tsx
git commit -m "feat: add mode selection components — ModeCard, InviteSection, DifficultyChips, ModePreview"
```

---

### Task 7: `/play/[game]/mode/page.tsx` — 모드 선택 페이지

**Files:**
- Create: `app/play/[game]/mode/page.tsx`

- [ ] **Step 1: Create mode selection page**

```tsx
// app/play/[game]/mode/page.tsx
"use client";

import { use, useState } from "react";
import Link from "next/link";
import { isValidGame, GAMES } from "@/lib/games";
import { ModeCard, type GameMode } from "@/components/play/ModeCard";
import { InviteSection } from "@/components/play/InviteSection";
import { DifficultyChips, type Difficulty } from "@/components/play/DifficultyChips";
import { ModePreview } from "@/components/play/ModePreview";

const MODES: { id: GameMode; label: string; desc: string }[] = [
  { id: "local", label: "로컬 대국", desc: "같은 화면에서 번감" },
  { id: "ai", label: "AI 대국", desc: "컴퓨터와 연습" },
  { id: "friend", label: "친구 초대", desc: "링크로 친구 초대" },
  { id: "spectate", label: "관전", desc: "진행 중인 판 구경" },
];

export default function ModePage({
  params,
}: {
  params: Promise<{ game: string }>;
}) {
  const { game } = use(params);
  const [mode, setMode] = useState<GameMode>("local");
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");

  if (!isValidGame(game)) {
    return (
      <div className="flex flex-1 items-center justify-center" style={{ padding: 40 }}>
        <div className="text-center">
          <div style={{ fontSize: 18, fontWeight: 600 }}>게임을 찾을 수 없습니다</div>
          <Link href="/play" className="btn sm" style={{ marginTop: 16 }}>
            게임 선택으로 돌아가기
          </Link>
        </div>
      </div>
    );
  }

  const config = GAMES[game];

  return (
    <div className="flex" style={{ minHeight: "calc(100vh - 60px)" }}>
      <div className="flex flex-1 flex-col" style={{ padding: "32px 40px" }}>
        <nav className="row gap-6 muted small" style={{ marginBottom: 24 }}>
          <Link href="/play" className="muted" style={{ textDecoration: "none" }}>
            게임 선택
          </Link>
          <span>›</span>
          <span style={{ color: "var(--ink)" }}>{config.name} · 모드 선택</span>
        </nav>

        <div
          className="grid"
          style={{
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
            maxWidth: 480,
          }}
        >
          {MODES.map((m) => (
            <ModeCard
              key={m.id}
              mode={m.id}
              label={m.label}
              desc={m.desc}
              selected={mode === m.id}
              onClick={() => setMode(m.id)}
            />
          ))}
        </div>

        {mode === "friend" && <InviteSection />}
        {mode === "ai" && (
          <DifficultyChips value={difficulty} onChange={setDifficulty} />
        )}

        <div style={{ marginTop: 32, maxWidth: 480 }}>
          <Link
            href={`/play/${game}/room/DUMMY-CODE`}
            className="btn primary lg block"
            style={{ textAlign: "center" }}
          >
            대국 시작 →
          </Link>
        </div>
      </div>

      <ModePreview game={game} mode={mode} difficulty={difficulty} />
    </div>
  );
}
```

- [ ] **Step 2: Verify `/play/janggi/mode` renders mode selection**

Run: `bun run dev`
Open: `http://localhost:3000/play/janggi/mode`
Expected: Breadcrumb "게임 선택 › 장기 · 모드 선택", 4 mode cards in 2x2 grid. Clicking friend shows invite section. Clicking AI shows difficulty chips.

- [ ] **Step 3: Verify invalid game shows error**

Open: `http://localhost:3000/play/baduk/mode`
Expected: "게임을 찾을 수 없습니다" message with back link.

- [ ] **Step 4: Commit**

```bash
git add app/play/[game]/mode/page.tsx
git commit -m "feat: add /play/[game]/mode page — mode selection with conditional UI"
```

---

### Task 8: `/play/[game]/room/[code]` — 대국 컴포넌트

**Files:**
- Create: `components/play/PlayerPanel.tsx`
- Create: `components/play/GameBoard.tsx`
- Create: `components/play/MoveLog.tsx`
- Create: `components/play/ChatPanel.tsx`

- [ ] **Step 1: Create PlayerPanel**

```tsx
// components/play/PlayerPanel.tsx
"use client";

import { Chip } from "@/components/ui/Chip";

interface PlayerPanelProps {
  name: string;
  side: string;
  rating: number;
  captures: number;
  wins: number;
  losses: number;
  active: boolean;
  timeLeft: string;
}

export function PlayerPanel({
  name,
  side,
  rating,
  captures,
  wins,
  losses,
  active,
  timeLeft,
}: PlayerPanelProps) {
  return (
    <div
      className="flex flex-col"
      style={{
        width: 220,
        flexShrink: 0,
        padding: 16,
        borderRight: "1px solid var(--line-2)",
        background: active ? "oklch(0.97 0.01 28)" : "#fff",
      }}
    >
      <div className="row gap-8" style={{ marginBottom: 12 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: "var(--bg-3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            fontWeight: 600,
          }}
        >
          {name[0]}
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{name}</div>
          <div className="row gap-4">
            <span className="small muted">{side}</span>
            {active && <Chip variant="on">차례</Chip>}
          </div>
        </div>
      </div>

      <div
        className="mono"
        style={{
          padding: "8px 12px",
          borderRadius: 6,
          background: active ? "var(--ink)" : "var(--bg-2)",
          color: active ? "var(--bg)" : "var(--ink-2)",
          fontSize: 20,
          textAlign: "center",
          marginBottom: 12,
        }}
      >
        {timeLeft}
      </div>

      <div className="flex flex-col gap-4 small muted">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <span>레이팅</span>
          <span className="num">{rating}</span>
        </div>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <span>잡은 말</span>
          <span className="num">{captures}</span>
        </div>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <span>승/패</span>
          <span className="num">
            {wins}W {losses}L
          </span>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create GameBoard**

```tsx
// components/play/GameBoard.tsx
"use client";

import { GAMES, type GameId } from "@/lib/games";

interface GameBoardProps {
  game: GameId;
}

export function GameBoard({ game }: GameBoardProps) {
  const config = GAMES[game];
  const Preview = config.preview;

  return (
    <div className="flex flex-col items-center" style={{ width: "100%", padding: "16px 0" }}>
      <div
        className="row gap-12 muted small"
        style={{
          width: "100%",
          justifyContent: "center",
          padding: "6px 0",
          borderBottom: "1px solid var(--line-2)",
          marginBottom: 12,
        }}
      >
        <span>{config.name}</span>
        <span>·</span>
        <span>{config.boardCols}×{config.boardRows}</span>
        <span>·</span>
        <span>한반</span>
      </div>
      <div
        className="relative"
        style={{
          width: "100%",
          maxWidth: 560,
          aspectRatio: `${config.boardCols}/${config.boardRows}`,
          background: "var(--board)",
          borderRadius: 6,
          border: "2px solid var(--board-line)",
        }}
      >
        <div className="absolute inset-0 flex items-center justify-center" style={{ padding: 24 }}>
          <Preview />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create MoveLog**

```tsx
// components/play/MoveLog.tsx
"use client";

import { DUMMY_MOVES } from "@/lib/dummy-data";

export function MoveLog() {
  return (
    <div
      className="flex flex-col"
      style={{ height: "100%", overflow: "hidden" }}
    >
      <div
        className="row"
        style={{
          padding: "10px 12px",
          borderBottom: "1px solid var(--line-2)",
          fontSize: 12,
          fontWeight: 600,
        }}
      >
        MOVES
        <span className="muted" style={{ marginLeft: 8 }}>
          {DUMMY_MOVES.length}수
        </span>
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: "8px 12px" }}>
        {DUMMY_MOVES.map((move) => (
          <div
            key={move.turn}
            className="row gap-8 mono"
            style={{
              padding: "4px 0",
              fontSize: 12,
              borderBottom: "1px solid var(--line-2)",
            }}
          >
            <span className="muted num" style={{ width: 24, textAlign: "right" }}>
              {move.turn}
            </span>
            <span style={{ width: 20 }}>{move.piece}</span>
            <span className="muted">{move.from}</span>
            <span>→</span>
            <span>{move.to}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create ChatPanel**

```tsx
// components/play/ChatPanel.tsx
"use client";

import { useState } from "react";

type ChatPermission = "all" | "spectators-blocked" | "all-blocked";

export function ChatPanel() {
  // TODO: #7 채팅 시스템 이슈에서 실제 채팅 로직으로 교체
  const [permission, setPermission] = useState<ChatPermission>("all");
  const [menuOpen, setMenuOpen] = useState(false);

  const isBlocked = permission === "all-blocked";

  return (
    <div className="flex flex-col" style={{ borderTop: "1px solid var(--line-2)" }}>
      <div
        className="row"
        style={{
          padding: "10px 12px",
          borderBottom: "1px solid var(--line-2)",
          justifyContent: "space-between",
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 600 }}>CHAT</span>
        <div className="relative">
          <button
            type="button"
            className="muted small"
            onClick={() => setMenuOpen(!menuOpen)}
            style={{ background: "none", border: "none", cursor: "pointer" }}
          >
            ⋯
          </button>
          {menuOpen && (
            <div
              style={{
                position: "absolute",
                right: 0,
                top: "100%",
                background: "#fff",
                border: "1px solid var(--line-2)",
                borderRadius: 6,
                boxShadow: "var(--shadow)",
                zIndex: 10,
                minWidth: 140,
              }}
            >
              {(["all", "spectators-blocked", "all-blocked"] as ChatPermission[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setPermission(p);
                    setMenuOpen(false);
                  }}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    padding: "8px 12px",
                    fontSize: 12,
                    border: "none",
                    background: permission === p ? "var(--bg-2)" : "transparent",
                    cursor: "pointer",
                  }}
                >
                  {p === "all"
                    ? "모두 허용"
                    : p === "spectators-blocked"
                      ? "관전자 차단"
                      : "전체 차단"}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div
        style={{
          flex: 1,
          padding: "8px 12px",
          minHeight: 80,
          opacity: isBlocked ? 0.4 : 1,
        }}
      >
        {isBlocked ? (
          <div className="muted small" style={{ textAlign: "center", padding: 16 }}>
            채팅이 차단되었습니다
          </div>
        ) : (
          <div className="small muted">아직 메시지가 없습니다</div>
        )}
      </div>

      {!isBlocked && (
        <div style={{ padding: "8px 12px", borderTop: "1px solid var(--line-2)" }}>
          <input
            className="input"
            placeholder="메시지 입력..."
            style={{ fontSize: 12 }}
          />
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 5: Verify components build**

Run: `bun run build`
Expected: Build succeeds.

- [ ] **Step 6: Commit**

```bash
git add components/play/PlayerPanel.tsx components/play/GameBoard.tsx components/play/MoveLog.tsx components/play/ChatPanel.tsx
git commit -m "feat: add game room components — PlayerPanel, GameBoard, MoveLog, ChatPanel"
```

---

### Task 9: `/play/[game]/room/[code]` — RoomClient + page.tsx

**Files:**
- Create: `components/play/RoomClient.tsx`
- Create: `app/play/[game]/room/[code]/page.tsx`

- [ ] **Step 1: Create RoomClient**

```tsx
// components/play/RoomClient.tsx
"use client";

import { useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { Dot } from "@/components/ui/Chip";
import { AdSlot } from "@/components/ui/AdSlot";
import type { GameId } from "@/lib/games";
import { GAMES } from "@/lib/games";
import { PlayerPanel } from "./PlayerPanel";
import { GameBoard } from "./GameBoard";
import { MoveLog } from "./MoveLog";
import { ChatPanel } from "./ChatPanel";

interface RoomClientProps {
  game: GameId;
  code: string;
}

export function RoomClient({ game, code }: RoomClientProps) {
  const [active, setActive] = useState<"home" | "away">("home");
  const config = GAMES[game];

  return (
    <div style={{ height: "calc(100vh - 60px)", overflow: "hidden" }}>
      {/* Room TopBar */}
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
        <div className="row gap-6">
          <button type="button" className="btn xs ghost">무르기</button>
          <button type="button" className="btn xs ghost">설정</button>
          <button type="button" className="btn xs ghost" style={{ color: "var(--accent)" }}>
            기권
          </button>
        </div>
      </div>

      {/* Leaderboard Ad */}
      <AdSlot label="Ad · Leaderboard" w="100%" h={60} />

      {/* 4-column game area */}
      <div
        className="grid"
        style={{
          gridTemplateColumns: "220px 1fr 220px 320px",
          height: "calc(100vh - 60px - 44px - 60px)",
          overflow: "hidden",
        }}
      >
        <PlayerPanel
          name="상대player"
          side="한(漢)"
          rating={1420}
          captures={3}
          wins={12}
          losses={5}
          active={active === "away"}
          timeLeft="12:45"
        />
        <GameBoard game={game} />
        <PlayerPanel
          name="나player"
          side="초(楚)"
          rating={1380}
          captures={2}
          wins={8}
          losses={9}
          active={active === "home"}
          timeLeft="14:20"
        />
        <div className="flex flex-col" style={{ overflow: "hidden" }}>
          <MoveLog />
          <ChatPanel />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create room page (server component)**

```tsx
// app/play/[game]/room/[code]/page.tsx
import { notFound } from "next/navigation";
import { isValidGame } from "@/lib/games";
import { RoomClient } from "@/components/play/RoomClient";

export default async function RoomPage({
  params,
}: {
  params: Promise<{ game: string; code: string }>;
}) {
  const { game, code } = await params;
  if (!isValidGame(game)) notFound();

  return <RoomClient game={game} code={code} />;
}
```

- [ ] **Step 3: Verify `/play/janggi/room/TEST-1234` renders game room**

Run: `bun run dev`
Open: `http://localhost:3000/play/janggi/room/TEST-1234`
Expected: 4-column layout — opponent PlayerPanel | GameBoard | my PlayerPanel | MoveLog + ChatPanel. TopBar with game chip, room code, LIVE badge.

- [ ] **Step 4: Verify invalid game returns 404**

Open: `http://localhost:3000/play/baduk/room/TEST-1234`
Expected: Next.js 404 page.

- [ ] **Step 5: Full build verification**

Run: `bun run build && bun run test`
Expected: Build succeeds, all tests pass.

- [ ] **Step 6: Commit**

```bash
git add components/play/RoomClient.tsx app/play/[game]/room/[code]/page.tsx
git commit -m "feat: add /play/[game]/room/[code] — game room with 4-column layout"
```

---

### Task 10: 최종 검증

- [ ] **Step 1: Run full test suite**

Run: `npx vitest run`
Expected: All tests pass (existing janggi tests + new games.test.ts).

- [ ] **Step 2: Run build**

Run: `bun run build`
Expected: Build succeeds with no type errors.

- [ ] **Step 3: Verify all 3 routes**

Open each route and verify:
- `/play` — 3-column game selection, sidebar click switches preview
- `/play/janggi/mode` — 4 mode cards, friend shows invite, AI shows difficulty
- `/play/janggi/room/ABCD-1234` — 4-column game room with panels
- `/play/baduk/mode` — "게임을 찾을 수 없습니다" error
- `/play/baduk/room/test` — Next.js 404

- [ ] **Step 4: Final commit (if any fixes needed)**

```bash
git add -A
git commit -m "fix: play routes final adjustments"
```
