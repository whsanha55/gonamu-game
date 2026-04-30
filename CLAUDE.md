# Project Rules

- `docs/superpowers/` 는 .gitignore에 의도적으로 제외됨 — force add 금지
- .gitignore된 파일/디렉토리는 절대 `git add -f` 하지 말 것

## Stack
- Next.js App Router + React + TypeScript, Bun 런타임 (`server.ts` HTTP+WS 동시)
- Zustand, Tailwind, Vitest (`*.test.ts` 모듈 옆)

## Codebase Map (큰 그림만 — 세부는 직접 확인)

- `app/` — 라우팅
- `components/{game}/`, `components/play/`, `components/ui/`
- `lib/{game}/` — 게임별 엔진/타입
- `lib/ws/` — WebSocket 프로토콜·룸 상태
- `lib/games.ts` — 게임 레지스트리
- `hooks/` — 게임 훅, 룸 WS 훅, 보드 모드/회전
- `server.ts` — Bun 엔트리

**게임 모듈 패턴**: 게임당 `lib/{game}/` + `components/{game}/` + `hooks/use{Game}Game.ts` + `lib/games.ts` 등록.

**보드 회전**: `hooks/useBoardMode.ts` + `useBoardRotation.ts` + `components/janggi/*Layout*` (3게임 공통).

**WebSocket**: `lib/ws/protocol.ts`(스키마) ↔ `lib/ws/room-store.ts`(서버) ↔ `hooks/use-room-ws.ts`(클라).

## 작업별 — 건드릴 디렉토리

- 새 게임: `lib/{game}/` + `components/{game}/` + `hooks/use{Game}Game.ts` + `lib/games.ts`
- 새 WS 이벤트: `lib/ws/protocol.ts` + `lib/ws/room-store.ts` + `hooks/use-room-ws.ts`
- 보드 레이아웃 변경: `hooks/useBoardMode.ts` + `components/janggi/` 레이아웃들

## 탐색 규칙

3곳 이상 봐야 하면 Explore subagent로 한 번에 위임. 단일 파일이면 Read.
