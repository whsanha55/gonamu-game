# Design: Janggi Web (장기 웹)

Generated: 2026-04-23
Status: SUPERSEDED (범위 확장)
Mode: Builder

> **업데이트:** 이 문서는 "장기 단독 웹게임" 시절의 원본 설계.
> 디자인 확정 후 범위가 **장기 + 오목 + 체스 3게임 허브**로 확장됐다.
> 최신 UI 기준: `design/index.html` (React UMD 프로토타입, Variant B).
> 실구현 작업 목록: `TODO.md`.
> 이 문서의 **룰 엔진/WS 아키텍처/초대코드 등 장기 고유 결정은 여전히 유효**하다.

## Problem Statement
브라우저에서 바로 돌아가는 한국 장기 게임. 혼자(vs AI)도, 같은 화면에서 둘이도, 멀리 있는 친구와도 둘 수 있어야 한다. 계정·DB 없이 "링크 열면 시작, 나가면 끝" 정신.

## What Makes This Cool
- 장기 웹 구현체는 많지만 대부분 로그인·랭킹·광고 덩어리다. 이건 **ephemeral**. 방 만들고, 코드 보내고, 두고, 닫으면 끝. 메모리에만 존재하는 게임.
- **관전자 + 임시 채팅**. 같은 초대 코드로 들어오면 3번째 이후는 자동 관전자. 대국 중 간단히 수다 가능. 채팅도 방 닫히면 사라짐.
- **vs AI 오프라인**. Web Worker에서 돌아서 네트워크 끊겨도 AI랑 둘 수 있다.

## Constraints
- **No DB.** 영속 스토리지 금지. 방·게임·채팅 전부 서버 메모리 Map.
- **No auth.** 닉네임만 입력, 세션 쿠키 같은 것도 없음.
- **Single deploy target:** Vercel.
- 모바일 터치 우선. 데스크톱도 물론 지원.

## Premises (동의됨)
1. 실시간 = WebSocket. 방 상태는 서버 메모리 `Map<roomCode, RoomState>`. 10분 idle timeout으로 GC.
2. AI는 **클라이언트 Web Worker**. 서버 CPU 부담 0. Minimax + alpha-beta depth 3~4 시작.
3. 장기 룰은 한국식 기본: 초(楚) vs 한(漢), 궁성, 차·포·마·상·사·병졸, 빅장, 비김수 처리, 궁중상·면포 등 포진 옵션.
4. 초대 코드: 6자 영숫자 (혼동 글자 제외: `0/O`, `1/I/L`), 서버 Map에 TTL.
5. 폰으로 친구랑 두는 게 제1 시나리오.

## Approach: Next.js 16 단일 레포 + Vercel Fluid Compute

### 스택
- **Next.js 16** App Router, TypeScript strict
- **Tailwind CSS** + shadcn/ui (보드 UI 빠르게)
- **Zustand** 클라이언트 게임 상태 (보드, 선택한 기물, 합법 수)
- **TanStack Query** 필요 시 (REST용 — 거의 안 씀)
- **`ws`** (또는 Socket.io — 결정 보류, PoC에서 비교)
- **Web Worker** AI 엔진용
- **Vitest** 룰 엔진 테스트 (중요)
- 배포: Vercel, Fluid Compute 런타임 (WebSocket 지원)

### 디렉토리 구조 (예상)
```
app/
  page.tsx                    # 홈: 닉네임 + [AI 연습 / 핫싯 / 방 만들기 / 방 참가]
  play/
    ai/page.tsx               # vs AI
    local/page.tsx            # 핫싯
    [code]/page.tsx           # 온라인 대국방
  api/
    ws/route.ts               # WebSocket 업그레이드 엔드포인트
lib/
  janggi/
    board.ts                  # 초기 배치, 좌표계
    pieces.ts                 # 각 기물 이동 규칙
    rules.ts                  # 합법수 생성, 체크, 빅장, 비김
    game.ts                   # 게임 상태 전이
  ai/
    minimax.ts                # 탐색 엔진
    evaluate.ts               # 정적 평가 (기물 가치 + 위치)
    worker.ts                 # Web Worker 엔트리
  room/
    store.ts                  # 서버 메모리 방 Map + TTL
    protocol.ts               # WS 메시지 타입 정의 (zod)
components/
  Board.tsx                   # SVG 또는 CSS grid로 9×10 보드
  Piece.tsx                   # 기물 (한자 글립)
  MoveHistory.tsx
  ChatPanel.tsx
  RoomInfo.tsx                # 초대코드, 참가자 목록
```

### WS 메시지 프로토콜 (초안)
```ts
// client → server
{ type: "join", code: string, name: string }
{ type: "move", from: [x,y], to: [x,y] }
{ type: "chat", text: string }
{ type: "resign" }

// server → client
{ type: "state", board, turn, players, spectators, history }
{ type: "chat", from: string, text: string, ts: number }
{ type: "gameover", winner: "cho"|"han"|"draw", reason }
{ type: "error", message }
```

### 룰 우선순위 (MVP 정의)
- **Must:** 모든 기물 이동, 턴 교대, 빅장(장군)·외통·비김 판정, 각 측 첫 턴 선택적 포진 변경(마상마상 ↔ 상마상마 등 4가지)
- **Should:** 무르기 없음(혹은 양측 동의 시만), 수순 기록, 평가 단순 표시
- **Nice to have:** 훈수 금지 타이머, 기보(PGN-like) 내보내기 — v2

### AI 설계
- 평가 함수: 기물 가치(차=13, 포=7, 마=5, 상=3, 사=3, 병=2, 궁=무한) + 위치 보너스(포 진출, 마 중앙 등)
- Minimax depth 3~4, alpha-beta pruning, iterative deepening
- 3단계 난이도: 쉬움(depth 2, 10% 랜덤 수), 보통(depth 3), 어려움(depth 4 + move ordering)
- 첫 PoC는 depth 3 고정으로 "플레이 가능"만 확인

### 방 상태 & GC
```ts
type Room = {
  code: string
  cho: { id: string, name: string } | null
  han: { id: string, name: string } | null
  spectators: Array<{ id, name }>
  game: GameState
  chat: Array<ChatMsg>  // 최근 50개만 유지
  lastActivityAt: number
}
```
- `setInterval` 1분마다 스캔, 10분 무활동 방 제거.
- 플레이어 disconnect 시 30초 grace period 후 상대 승 처리 or 대기 이탈.

### 배포
- `main` 푸시 → Vercel 자동 빌드 → 프리뷰 URL 즉시 공유 가능.
- 환경변수 없음 (DB도 키도 없음). Vercel `vercel.ts` 기본 설정만.

## Open Questions
1. `ws` vs `socket.io` — 재연결·폴백 때문에 Socket.io가 편하지만 번들 사이즈 부담. PoC에서 `ws`로 시작, 문제 생기면 전환.
2. 보드 렌더: SVG가 한자 기물에 깔끔, CSS grid가 반응형에 유연. SVG 우선 시도.
3. 단일 Next.js 인스턴스가 WS 상태를 들고 있어야 한다 → Vercel Fluid Compute의 instance pinning 동작 재확인 필요. 문제 되면 Approach B로 전환 여지 남김.

## Success Criteria
- [ ] 로컬에서 `bun dev` → 홈 페이지 → vs AI 시작해서 한 판 끝까지 두기
- [ ] 핫싯 모드로 같은 브라우저에서 교대로 두기
- [ ] 두 브라우저로 초대 코드 공유 → 실시간 대국 → 관전자 합류 → 채팅 동작
- [ ] 룰 엔진 유닛 테스트 80%+ 커버리지 (각 기물 이동, 빅장·외통·비김)
- [ ] Vercel 프리뷰 URL에서 친구 한 명이 폰으로 실제로 플레이 완료

## Distribution Plan
- Vercel 배포 한 방. 프로덕션 URL은 `janggi.vercel.app` 또는 커스텀 도메인.
- GitHub 레포 `main` 브랜치 → 자동 프로덕션. PR → 프리뷰 URL.
- "사용자 얻기" 고민은 없음 — 취미 프로젝트. 친구한테 URL 보내면 그게 배포.

## Next Steps (구현 순서)
1. **룰 엔진 먼저** (`lib/janggi/`) + Vitest 테스트. UI 없이 순수 TS로 한 판 시뮬레이션 가능해야 함.
2. **보드 UI + 핫싯 모드.** 가장 쉬운 통합 검증.
3. **AI + Web Worker.** 난이도 보통 하나만.
4. **WebSocket 방/관전/채팅.** 가장 까다로운 파트 맨 뒤.
5. **Vercel 배포 + 친구 테스트.**

## What I noticed about how you think
- "db 는 없고 그냥 그때그때" — 이 한 줄이 제품 정체성 전체를 결정했다. 설계에서 가장 비싼 축(영속성)을 일부러 빼버린 결정. 사이드 프로젝트에서 이걸 먼저 자르고 들어가는 사람은 많지 않다.
- AI/핫싯/온라인 세 모드에 "관전까지 가능, 임시 대화창 가능"을 자연스럽게 붙인 걸 보면, 실제로 친구랑 장기 두는 장면을 머릿속에서 이미 그려놓은 상태다. 설계보다 사용 맥락이 먼저 온 케이스.
- 돈·랭킹·계정 얘기가 한 번도 안 나옴. 만들고 싶어서 만드는 프로젝트 — 이게 제일 잘 끝난다.
