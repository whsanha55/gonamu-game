# Issue #1: 게임 선택/모드/대국 라우트 구현

## 결정 사항

| 항목 | 결정 |
|------|------|
| 디자인 충실도 | 구조 동일, 세부 수치 유연 (반응형 대응) |
| 라우트 | 3개 독립 라우트 (Next.js App Router) |
| 공유 레이아웃 | `layout.tsx`로 TopBar + 광고 공유 |
| 구현 범위 | UI 셸 + 더미 데이터만 (실제 로직은 #2~#7) |
| 파라미터 검증 | janggi/omok/chess만 허용, 나머지 `notFound()` |
| 경로 | `/play/[game]/room/[code]` (r 대신 room 명시적 사용) |
| 아키텍처 | 공유 게임 설정(`lib/games.ts`) + 컴포즈 페이지 |

## 라우트 구조

```
app/play/
  layout.tsx                           → 공유 TopBar + 광고 슬롯
  page.tsx                             → /play 게임 선택
  [game]/
    mode/
      page.tsx                         → /play/janggi/mode 모드 선택
    room/
      [code]/
        page.tsx                       → /play/janggi/room/ABCD-1234 대국
```

## `lib/games.ts` — 게임 설정 중앙 관리

모든 게임 메타데이터를 한 곳에서 관리. 새 게임 추가 시 이 파일에 항목 하나만 추가하면 모든 라우트가 자동 대응.

```ts
export type GameId = 'janggi' | 'omok' | 'chess'

export interface PreviewProps {
  className?: string
}

export interface GameConfig {
  id: GameId
  name: string           // '장기'
  nameEn: string         // 'janggi'
  description: string
  preview: React.ComponentType<PreviewProps>  // MiniXxxPreview 컴포넌트
  boardCols: number       // 보드 열 수 (장기 9, 오목 15, 체스 8)
  boardRows: number       // 보드 행 수 (장기 10, 오목 15, 체스 8)
}

export const GAMES: Record<GameId, GameConfig> = { ... }
export const GAME_IDS = Object.keys(GAMES) as GameId[]
export function isValidGame(id: string): id is GameId { return id in GAMES }
```

## 페이지별 컴포넌트

### `/play` — 게임 선택

3열 레이아웃: 다크 사이드바(280px) / 프리뷰(1fr) / 우측 사이드(260px)

- `GameSidebar` — 게임 목록 + 열린 방 리스트(더미) + 광고 240×160
- `GamePreview` — 선택된 게임 이름 + 큰 프리뷰 보드 + "이 게임으로 →" CTA
- `LivePanel` — LIVE 관전 목록(더미) + Rect 광고 240×200
- 상태: `useState<GameId>('janggi')`

### `/play/[game]/mode` — 모드 선택

- `ModeCard` — 모드 카드 4개 (local/ai/friend/spectate) 2×2 그리드
- `InviteSection` — friend 선택 시 초대 링크 입력/복사 UI (더미)
- `DifficultyChips` — ai 선택 시 쉬움/보통/어려움 칩
- `ModePreview` — 설정 미리보기 + Rect 광고 260×260
- 하단 "대국 시작 →" CTA
- 상태: `useState` (선택 모드, 난이도)

### `/play/[game]/room/[code]` — 대국

TopBar: 게임 칩 + 방 코드 mono + LIVE 칩 + 무르기/설정/기권
Leaderboard 광고 60px
4열 grid 220 / 1fr / 220 / 320:

- `PlayerPanel` — 아바타 + 이름 + 진영 + 타이머 + 레이팅/잡은말/승/패
- `GameBoard` — 게임별 보드 (프리뷰 컴포넌트 재사용)
- `MoveLog` — 기보 그리드 (더미)
- `ChatPanel` — 채팅 + 권한 메뉴 (UI만, WS는 #7)
- 활성 플레이어: 타이머 배경 `var(--ink)` + `차례` 칩
- 상태: `useState<'home' | 'away'>('home')`

## 파일 구성

```
lib/
  games.ts          → GameId, GameConfig, GAMES, isValidGame()
  dummy-data.ts     → TODO: #2~#7에서 실제 데이터로 교체

components/play/
  GameSidebar.tsx
  GamePreview.tsx
  LivePanel.tsx
  ModeCard.tsx
  InviteSection.tsx
  DifficultyChips.tsx
  ModePreview.tsx
  PlayerPanel.tsx
  GameBoard.tsx
  MoveLog.tsx
  ChatPanel.tsx
  RoomClient.tsx        → 대국 페이지 클라이언트 래퍼 (서버 page.tsx에서 호출)

app/play/
  layout.tsx
  page.tsx
  [game]/
    mode/
      page.tsx
    room/
      [code]/
        page.tsx
```

## 서버/클라이언트 분리

| 컴포넌트 | 렌더링 | 이유 |
|----------|--------|------|
| `layout.tsx` | 서버 | 정적 TopBar + children |
| `/play/page.tsx` | 클라이언트 (`'use client'`) | 게임 선택 상태 |
| `[game]/mode/page.tsx` | 클라이언트 | 모드 선택 상태 |
| `[game]/room/[code]/page.tsx` | 서버 | params 검증 후 `RoomClient`에 props 전달 |
| `RoomClient` | 클라이언트 (`'use client'`) | PlayerPanel + GameBoard + MoveLog + ChatPanel 조합 |
| `AdSlot` | 서버 | 정적 |
| 나머지 play 컴포넌트 | 클라이언트 | 인터랙션 |

## 더미 데이터 전략

`lib/dummy-data.ts`에 고정 샘플 데이터. 모든 더미 항목에 `// TODO: #N 이슈에서 실제 데이터로 교체` 주석.

```ts
// TODO: #6 친구 모드 이슈에서 실제 방 목록으로 교체
export const DUMMY_OPEN_ROOMS = [ ... ]

// TODO: #7 채팅 시스템 이슈에서 실제 관전 데이터로 교체
export const DUMMY_LIVE_SPECTATORS = [ ... ]

// TODO: #2 장기 보드 이슈에서 실제 기보 데이터로 교체
export const DUMMY_MOVES = [ ... ]
```

## 범위 외 (후속 이슈)

- 실제 게임 로직 연동 → #2 (장기), #3 (오목), #4 (체스)
- WebSocket/룸 관리 → #6
- 채팅 실제 연동 → #7
- AI Web Worker → #5
- 반응형 모바일 → #9
- 광고 실제 연동 → #8
