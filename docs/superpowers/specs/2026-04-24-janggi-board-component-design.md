# 장기 보드 컴포넌트 + 인터랙션 (#2) — 설계 문서

## 개요

`lib/janggi/` 룰 엔진(59 테스트 통과) 위에 UI 레이어를 구현한다. SVG 기반 풀보드, 클릭-클릭 인터랙션, 포진 선택, 수순 리스트를 포함한다.

로컬 2인 모드는 기기별로 두 가지 레이아웃을 지원한다.

- **데스크톱(`lg` 이상, ≥1024px)** — 같은 state를 공유하는 보드 2개를 **좌우로 나란히** 배치한다(왼쪽=한, 오른쪽=초). 두 사람이 컴퓨터 앞에 나란히 앉아 각자 자기 시점 보드만 보고 조작한다. 보드 회전(flip) 토글 불필요.
- **모바일/좁은 화면(`lg` 미만)** — 보드 1개만 렌더링하고, 차례가 바뀔 때 보드 전체를 180° 회전시킨다. 한자 가독성을 위해 회전은 **좌표 변환으로 수행하고 글자는 정방향으로 유지**한다(물리적 `rotate(180deg)` 금지).

## 아키텍처

단일 훅 + 컴포넌트 분리 구조. `useJanggiGame` 훅이 게임 상태와 액션을 관리하고, 렌더링 컴포넌트는 표시에만 집중한다.

```
useJanggiGame()        — 상태 관리 훅
  ├ state: GameState | null   (formation 단계에서는 null)
  ├ phase: "formation-first" | "formation-second" | "playing" | "ended"
  ├ selectedSquare: Square | null
  ├ legalMoves: Move[]
  ├ pendingFirstChim: Chim | null   (선수 포진 임시 저장)
  └ 액션: selectSquare, selectFormation, resignCurrent, restart

JanggiBoardGame        — 메인 컴포넌트 (상태 소유)
  ├ FormationSelector  — formation 단계 오버레이
  ├ BoardLayoutSwitch  — playing/ended 단계 레이아웃 선택기
  │   ├ DualBoardLayout      — 데스크톱: 좌우 보드 2개 + PlayerBar 2개
  │   │   ├ 좌: PlayerBar(한) + JanggiBoardSvg [한 시점]
  │   │   └ 우: PlayerBar(초) + JanggiBoardSvg [초 시점]
  │   └ RotatingBoardLayout  — 모바일: 보드 1개 + 고정 턴 바
  │       ├ JanggiBoardSvg [현재 턴 시점]
  │       └ TurnBar (화면 하단 고정, 회전 대상 아님)
  └ MoveList           — 기보 리스트 (사이드)

PieceView              — 기물 렌더링 전용 컴포넌트 (공용)
```

## 선수 결정

한국 장기 전통 관습에 따른다.

- **차림(포진) 선택 순서**: 한(漢)이 먼저 고르고 초(楚)가 나중에 고른다. 초가 한의 선택을 본 뒤 고를 수 있어 차림에서는 초가 유리.
- **대국의 첫 수(선수)**: 초(楚)가 먼저 둔다. 차림에서 한이 유리하게 먼저 고르는 것을 보상하기 위한 관례.

훅은 두 포진이 모두 결정되면 `newGame({ han, cho, firstMove: "cho" })` 로 게임 상태를 초기화한다. `DEFAULT_SETUP.firstMove: "han"` 은 엔진 자체 기본값이므로 변경하지 않고, 훅에서 명시적으로 덮어쓴다.

별도 선후 선택 UI는 이번 이슈에서 만들지 않는다 (멀티플레이어 이슈에서 재검토).

## 레이아웃 모드 옵션

```ts
type BoardMode =
  | "auto"           // 기본값. 뷰포트에 따라 dual(lg↑) / single-rotate(lg↓) 자동 선택
  | "dual"           // 항상 좌우 보드 2개 (해상도 낮은 기기에선 스크롤)
  | "single-rotate"  // 항상 단일 보드 + 턴마다 180° 회전
  | "single-fixed";  // 항상 단일 보드, 한 시점 고정 (관전/복기용)
```

- 저장: `localStorage`에 `boardMode` 키로 지속. Zustand persist 권장.
- 기본값: `"auto"`.
- 뷰포트 판단 브레이크포인트: Tailwind v4 `lg` (≥1024px).
- `auto`는 `matchMedia("(min-width: 1024px)")` 구독으로 실시간 반응.

## 컴포넌트 명세

### 1. useJanggiGame 훅

```ts
interface UseJanggiGameReturn {
  state: GameState | null;                 // formation 단계에서는 null
  phase: "formation-first" | "formation-second" | "playing" | "ended";
  selectedSquare: Square | null;
  legalMoves: Move[];
  pendingFirstChim: Chim | null;

  selectSquare: (sq: Square) => void;
  selectFormation: (chim: Chim) => void;
  resignCurrent: () => void;
  restart: () => void;
}
```

**초기 상태**
- `phase: "formation-first"`, `state: null`, `pendingFirstChim: null`

**selectFormation 흐름**
- `phase === "formation-first"` → `pendingFirstChim = chim`, `phase = "formation-second"` (한의 포진 저장)
- `phase === "formation-second"` → `newGame({ han: pendingFirstChim, cho: chim, firstMove: "han" })` 호출 → `state` 생성, `phase = "playing"`, `pendingFirstChim = null`

**selectSquare 분기 (재선택 UX 포함)**
```
selectedSquare === null
  └── sq가 내 턴 기물 → legalMovesFrom(sq) 계산 후 selectedSquare + legalMoves 갱신
      그 외 → 무시

selectedSquare !== null
  ├── sq ∈ legalMoves              → makeMove() 실행, state 갱신, 선택 초기화
  ├── sq === selectedSquare        → 선택 해제
  ├── sq가 내 턴의 다른 기물        → 새 기물로 재선택 (legalMovesFrom 재호출)
  └── 그 외 (상대 기물 / 빈 칸)     → 선택 해제
```

**phase "ended" 전환**
- `makeMove()`는 내부에서 `computeOutcome()`을 돌려 `state.outcome`을 갱신한다 (`lib/janggi/game.ts`).
- `makeMove()` 호출 후 `state.outcome !== null` 이면 `phase = "ended"`.
- `outcome.kind`는 `"checkmate" | "stalemate" | "resign"` 세 가지. 승자는 `outcome.winner`.

**restart / resignCurrent**
- `restart()` — 모든 상태를 초기값으로 되돌림 (`phase: "formation-first"`)
- `resignCurrent()` — 현재 턴 측이 기권. `resign(state, state.turn)` 호출 후 `phase: "ended"`

### 2. JanggiBoardGame

- 훅을 소유하고 phase에 따라 하위 컴포넌트를 스위칭
- `formation-*` → `FormationSelector` 오버레이
- `playing | ended` → `BoardLayoutSwitch` + `MoveList`
- `ended` 단계에서 승패 배지와 "다시 시작" 버튼을 렌더

### 3. BoardLayoutSwitch

- 현재 `boardMode` 옵션과 뷰포트를 읽어 `DualBoardLayout` 또는 `RotatingBoardLayout`을 선택한다.
- `"auto"`일 때만 `matchMedia` 구독. 그 외는 옵션 고정 렌더.

### 4. DualBoardLayout (데스크톱)

**같은 게임 상태에 대해 보드를 좌·우로 두 개 렌더링.**

```
┌──────────────────────────┬──────────────────────────┐
│ PlayerBar (초)           │ PlayerBar (한)           │
│ JanggiBoardSvg [초 시점] │ JanggiBoardSvg [한 시점] │
└──────────────────────────┴──────────────────────────┘
  왼쪽 사람이 조작             오른쪽 사람이 조작
```

**props**
```ts
interface DualBoardLayoutProps {
  state: GameState;
  selectedSquare: Square | null;
  legalMoves: Move[];
  onSquareClick: (sq: Square) => void;
}
```

**동작**
- 두 보드는 동일한 `state`, `selectedSquare`, `legalMoves`를 공유한다.
- 각 보드는 자신의 `viewpoint: Side`를 받아 좌표를 시점에 맞게 렌더링한다(`JanggiBoardSvg` 참고).
- 어느 쪽 보드에서 클릭하든 `onSquareClick`에 공통 좌표(file/rank)를 전달한다 — 시점별 좌표 변환은 `JanggiBoardSvg` 내부에서 끝낸다.
- 현재 턴이 아닌 시점 측의 보드는 **`opacity: 0.6` + `pointer-events: none`** 으로 비활성 처리한다.
- 좌/우 배치는 **좌=초, 우=한** 고정. (초가 선수이므로 먼저 둘 쪽이 시야상 왼쪽에 오는 편이 자연스러움.)
- 장(체크) 상태의 왕에 붉은 링은 두 보드 모두에 표시한다.

### 5. RotatingBoardLayout (모바일)

**보드 1개 + 고정 턴 바.**

```
┌──────────────────────────────┐
│ JanggiBoardSvg [현재 턴 시점] │  ← 턴 전환 시 좌표만 뒤집힘
├──────────────────────────────┤
│ TurnBar (화면 하단 고정)     │  ← 회전 대상 아님
│ "○○의 차례 · 잡은 기물 요약" │
└──────────────────────────────┘
```

**props**
```ts
interface RotatingBoardLayoutProps {
  state: GameState;
  selectedSquare: Square | null;
  legalMoves: Move[];
  onSquareClick: (sq: Square) => void;
  rotateOnTurn: boolean;   // single-fixed 모드면 false
}
```

**동작**
- `rotateOnTurn === true`면 `viewpoint = state.turn`. 턴 전환 시 자동으로 시점이 바뀐다.
- `rotateOnTurn === false`면 `viewpoint = "han"` 고정 (single-fixed 모드).
- 시점 전환은 **`JanggiBoardSvg` 내부의 좌표 보간 트랜지션**으로 구현.
  - `<g>` 요소의 `transform` 보간이 아니라, 각 기물의 `cx/cy`에 `transition: 250ms ease-out`를 걸어 자연스럽게 자리가 바뀌는 연출.
  - 한자 글자는 **회전하지 않는다** — 어느 시점에서도 정방향으로 읽힌다.
  - 보드 격자/궁성선 자체는 대칭이므로 고정.
- `prefers-reduced-motion: reduce` 대응 필수 — 애니메이션 없이 즉시 전환.
- TurnBar는 보드와 독립된 DOM 위치에 있어 회전/트랜지션 대상이 아니다.
- 장(체크) 표시는 현재 시점의 왕이 체크 중이면 보드에, 상대 왕이 체크 중이면 TurnBar 배지로 보강 표시.

### 6. JanggiBoardSvg

```ts
interface JanggiBoardSvgProps {
  board: Board;
  viewpoint: Side;                        // "cho" | "han"
  selectedSquare: Square | null;
  legalMoves: Move[];
  disabled?: boolean;
  onSquareClick: (sq: Square) => void;
  animateViewpointChange?: boolean;       // 모바일 회전 모드에서 true
}
```

**렌더링**
- SVG 기반 9×10 바둑판 형태 (줄 교차점에 기물 배치)
- 궁성 대각선 포함
- CSS 변수로 보드 색상 테마 적용 (`--color-board`, `--color-board-line`)
- 기물은 `PieceView` 컴포넌트에 위임 (한자 → 이미지 교체 대비)
- `viewpoint`에 따라 **좌표만 변환**(file/rank를 SVG x/y로 매핑하는 단계에서 뒤집기)
  - `viewpoint: "cho"` — 초가 하단(rank 0이 아래), file은 좌→우
  - `viewpoint: "han"` — 한이 하단. rank와 file을 모두 뒤집어 배치하되, **외부에 노출되는 좌표(onSquareClick에 전달되는 file/rank)는 원본 그대로**
  - **한자 텍스트는 어느 시점에서도 정방향** (물리적 회전 금지)
- `disabled === true`일 때 클릭 무시 + 시각적 dim
- 반응형: `viewBox` 기반, 부모 컨테이너에 맞춤
- `animateViewpointChange === true`면 각 기물 `cx/cy`에 `transition: transform 250ms ease-out`.
  - `@media (prefers-reduced-motion: reduce)`면 트랜지션 제거.

**좌표 변환 유틸 (테스트 대상)**
```ts
// 순수 함수로 분리하여 단위 테스트 가능하게 한다
function toViewCoord(sq: Square, viewpoint: Side): { x: number; y: number };
```

**하이라이트**
- **이동 가능한 빈 칸**: 연두색 점 (`#7bed9f`, radius 4px)
- **잡기 가능한 상대 기물**: 붉은색 테두리 원 (stroke `#e74c3c`, 2px)
- **선택된 기물**: 노란색 테두리 강조
- **장(체크) 상태의 왕**: 붉은 링 (`isInCheck(board, side)` 활용)

### 7. PieceView (공용)

**기물 렌더링을 한 군데로 추상화.** 포진 카드, 보드, 잡은 기물 표시 모두 이 컴포넌트를 사용한다. #14에서 한자 → 이미지로 교체할 때 이 파일만 수정하면 전체가 동시에 바뀐다.

```ts
interface PieceViewProps {
  piece: Piece;
  size?: number;
  variant?: "board" | "captured" | "preview";
}
```

**variant별 규격**

| variant   | 기본 size | 배경 원 | 테두리 | 용도                       |
|-----------|----------:|--------:|-------:|----------------------------|
| board     | 40        | 있음    | 진영색 | `JanggiBoardSvg` 내 기물   |
| captured  | 24        | 없음    | 없음   | `PlayerBar` 잡은 기물 요약 |
| preview   | 32        | 있음    | 진영색 | `FormationSelector` 카드    |

현재 구현:
- 원형 배경 (진영 색: 한=청, 초=홍)
- 한자 텍스트 (아래 매핑 참고)

향후(#14): 내부를 `<image href={...} />` 로 교체. props 시그니처는 유지한다.

### 8. FormationSelector

- formation-first / formation-second 단계의 오버레이
- 4종 포진 카드:
  - 원앙마 (마상상마)
  - 양귀마 (상마마상)
  - 우귀마 (마상마상)
  - 좌귀마 (상마상마)
- 각 카드 내부는 `PieceView variant="preview"`로 기물 4개(file 1,2,6,7의 마/상 조합) 렌더링
- 현재 선택 주체 표시: formation-first는 "한(선) 포진을 선택하세요" / formation-second는 "초(후) 포진을 선택하세요"
- 카드 테두리 색은 **현재 선택 중인 진영의 색**으로: formation-first는 청(`--color-han`), formation-second는 홍(`--color-cho`)

### 9. PlayerBar (DualBoardLayout 전용)

- 좌/우 보드 상단에 각각 배치
- `PieceView variant="captured"`로 잡은 기물 표시
- 잡은 기물 글리프 주체: **상대 진영의 글리프를 그대로 사용** (예: 한 측 PlayerBar에 표시되는 잡은 병은 `兵`, 초 측 PlayerBar의 잡은 졸은 `卒`. 포는 `包`/`砲` 구분 유지)
- 잡은 기물 정렬: **가치 내림차순**으로 종류별 그룹 + 개수 뱃지
  - 순서: 차(車) → 포(包/砲) → 마(馬) → 상(象) → 사(士) → 병/졸
  - 예: `馬×2  象×1`
- 턴 표시 (현재 턴 플레이어 이름 하이라이트)
- `ended` 단계에서 승자 측에 "승" 배지

### 10. TurnBar (RotatingBoardLayout 전용)

- 화면 하단 고정(`position: sticky` 또는 flex 고정 영역). 보드 회전 대상 아님.
- 내용: 현재 턴 레이블("한 차례" / "초 차례") + 양 진영의 잡은 기물 요약(`PieceView variant="captured"`) + 기권 버튼
- 보드가 회전해도 이 바의 방향은 항상 정방향이라, 현재 턴이 누구인지 혼동 없이 파악 가능.
- `ended` 단계에서 승패 배너로 전환.

### 11. MoveList

- 최상단: 현재 진행 수 배지 ("N수 진행 중", `ended` 시 "종국")
- 각 행: 번호 + 기물 한자 + 표시용 포맷 좌표 (예: `1. 車 a0→a1`)
- 진영별 색상으로 턴 구분
- 데스크톱: 보드 우측 컬럼. 모바일: 접이식 패널(`<details>`) 또는 하단 시트로 노출.

## 표시용 유틸

`encodeMove()`는 저장/재현용 4글자 코드(`a0a1`)이므로 UI 표시는 별도 유틸로 포맷팅한다.

```ts
// lib/janggi/format.ts
import { FILE_CHARS, fileToChar } from "./game.js"; // export 추가 필요

export function formatMoveForDisplay(move: Move, piece: Piece): string {
  const from = `${fileToChar(move.from.file)}${move.from.rank}`;
  const to   = `${fileToChar(move.to.file)}${move.to.rank}`;
  return `${PIECE_GLYPH[piece.side][piece.type]} ${from}→${to}`;
}
```

**엔진 변경 사항**: `lib/janggi/game.ts`의 `FILE_CHARS` 상수와 `fileToChar` 함수를 export한다(현재 파일 지역). 대안으로 format.ts에 동일 상수를 복제할 수 있으나 단일 출처 원칙상 export가 낫다.

저장 계층은 `encodeMove()`를, 표시 계층은 `formatMoveForDisplay()`를 쓴다.

## 데이터 흐름

```
[유저 클릭]  (어느 시점/어느 레이아웃에서든 동일한 file/rank 좌표 전달)
    │
    ▼
selectSquare(sq)
    │
    ├── selectedSquare === null
    │   └── sq가 내 턴 기물이면 → legalMovesFrom(sq) → selectedSquare + legalMoves 갱신
    │
    └── selectedSquare !== null
        ├── sq ∈ legalMoves              → makeMove() → state 갱신, 선택 초기화
        │                                  outcome !== null 이면 phase = "ended"
        ├── sq === selectedSquare        → 선택 해제
        ├── sq가 내 턴의 다른 기물        → 새 기물로 재선택
        └── 그 외                         → 선택 해제
```

## 테마 / 스타일링

Tailwind v4의 `@theme` 지시어로 색상 토큰을 선언하고, SVG 내부에서는 CSS 변수를 직접 참조한다.

```css
/* app/globals.css */
@theme {
  --color-board: #f5d388;
  --color-board-line: #6b4423;
  --color-han: #2d67b6;    /* 청(靑) */
  --color-cho: #c0392b;    /* 홍(紅) */
  --color-highlight-move: #7bed9f;
  --color-highlight-capture: #e74c3c;
}
```

컴포넌트는 Tailwind 클래스(`bg-board`, `text-han`)를 사용하고, SVG `stroke`/`fill`은 `var(--color-*)` 를 직접 쓴다.

## 모션 / 접근성

- 회전/트랜지션은 250ms ease-out 이하로 유지.
- 전역 CSS에 `prefers-reduced-motion: reduce` 분기를 두어 모든 기물 트랜지션을 `transition: none`으로 강제.
- 보드 SVG 루트: `role="grid"`, `aria-label="장기 보드"`, `aria-rowcount={10}`, `aria-colcount={9}`.
- 각 교차점: `role="gridcell"` + `aria-label`(예: `"한 차 a0"` 또는 빈 칸이면 `"a0"`).
- `role="application"`은 사용하지 않는다(스크린 리더 기본 내비게이션 유지를 위해).
- 키보드 내비게이션/스크린리더 수순 안내는 후속 이슈로 분리.

## 기물 표시 매핑

한국 장기 관습을 따른다.

| PieceType | 한(漢) | 초(楚) |
|-----------|--------|--------|
| king      | 漢     | 楚     |
| guard     | 士     | 士     |
| elephant  | 象     | 象     |
| horse     | 馬     | 馬     |
| chariot   | 車     | 車     |
| cannon    | 包     | 砲     |
| soldier   | 卒     | 兵     |

진영 색상: **한=청(靑, `--color-han`), 초=홍(紅, `--color-cho`)**.

> 이 매핑은 `PieceView` 내부의 `PIECE_GLYPH[side][type]` 테이블로만 관리한다. #14에서 이미지로 전환할 때는 동일 키로 이미지 경로 테이블을 대체한다.

## 게임 종료 UI

이번 스코프 포함:
- PlayerBar / TurnBar 승자 측 "승" 배지
- 레이아웃 상단 배너 (예: "한 승 — 외통수" / "무승부 — 빅장" / "초 승 — 기권")
- "다시 시작" 버튼 (호출: `restart()`)
- 장(체크) 상태에서 해당 측 왕에 붉은 링 (`isInCheck` 활용) — 두 보드 모두에 동일 표시

이월(후속 이슈):
- 별도 종료 모달 / 리플레이 / 공유 기능
- 기권 전용 메뉴 UX 개선

## 기존 #1 셸과의 관계

`components/play/RoomClient.tsx`는 현재 `gridTemplateColumns: "220px 1fr 220px 320px"` 4-column 고정 레이아웃이다. 신규 `JanggiBoardGame`이 자체 레이아웃(보드/PlayerBar/MoveList)을 소유하므로, **`RoomClient`를 재작성**해 TopBar + `JanggiBoardGame` 하나를 주 영역으로 배치한다.

| 기존 (components/play/) | 신규 (components/janggi/) |
|---|---|
| `GameBoard.tsx`   | `JanggiBoardGame.tsx` (+ `BoardLayoutSwitch`) |
| `PlayerPanel.tsx` | `PlayerBar.tsx` / `TurnBar.tsx` |
| `MoveLog.tsx`     | `MoveList.tsx` |
| `RoomClient.tsx`  | **재작성**: TopBar 유지, 본문은 `JanggiBoardGame`으로 교체 |

대체되는 파일은 이번 PR에서 삭제한다.

## 스코프

### 이번 (#2) 포함
- `useJanggiGame` 커스텀 훅
- `JanggiBoardGame` 메인 컴포넌트
- `BoardLayoutSwitch` — 뷰포트/옵션 기반 레이아웃 선택
- `DualBoardLayout` — 데스크톱 좌우 보드
- `RotatingBoardLayout` — 모바일 단일 보드 + 턴별 시점 전환
- `JanggiBoardSvg` (시점 파라미터 + 애니메이션 지원)
- `PieceView` 공용 기물 렌더러 (variant 3종 규격 확정)
- `FormationSelector`
- `PlayerBar` / `TurnBar`
- `MoveList`
- `formatMoveForDisplay` 표시용 유틸 (+ 엔진의 `fileToChar` export)
- `boardMode` 옵션(`auto` / `dual` / `single-rotate` / `single-fixed`) + localStorage 영속화
- 장(체크) 시각 표시
- 종료 배너 + "다시 시작" 버튼
- `prefers-reduced-motion` 대응
- 최소 접근성(`role="grid"`/`gridcell`, `aria-label`)
- `RoomClient` 재작성

### 이번 (#2) 제외
- 기물 이미지 에셋 (#14)
- AI 대전 (#5)
- WebSocket 멀티플레이어 (#6)
- 채팅 (#7)
- 추가 모바일 세부 반응형/제스처 (#9)
- undo / 무르기
- 별도 종료 모달 / 리플레이
- 본격 키보드 내비게이션 / 스크린리더 수순 안내
- 선후 선택 UI (멀티플레이어 때 재검토)
- 포진 타임아웃 / 기본값 자동 적용 (멀티플레이어 때 재검토)

## 파일 구조

```
components/janggi/
  ├ JanggiBoardGame.tsx       — 메인 컴포넌트 (훅 소유)
  ├ BoardLayoutSwitch.tsx     — 뷰포트/옵션 기반 레이아웃 선택
  ├ DualBoardLayout.tsx       — 데스크톱 좌우 보드
  ├ RotatingBoardLayout.tsx   — 모바일 단일 보드 + 턴 회전
  ├ JanggiBoardSvg.tsx        — SVG 보드 (viewpoint + 애니메이션 지원)
  ├ PieceView.tsx             — 기물 렌더링 전담 (#14에서 이미지 교체 포인트)
  ├ FormationSelector.tsx     — 포진 선택 오버레이
  ├ PlayerBar.tsx             — 데스크톱 플레이어 정보바
  ├ TurnBar.tsx               — 모바일 고정 턴 바
  └ MoveList.tsx              — 기보 리스트

hooks/
  ├ useJanggiGame.ts          — 게임 상태 관리 훅
  └ useBoardMode.ts           — boardMode 옵션 + matchMedia 구독 (Zustand persist)

lib/janggi/
  ├ format.ts                 — formatMoveForDisplay (신규)
  └ game.ts                   — FILE_CHARS / fileToChar export 추가
```

## 의존성 추가

`package.json` devDependencies에 추가한다.

- `@testing-library/react` (React 19 호환, `renderHook` 포함)
- `@testing-library/dom`
- `jsdom` (Vitest environment)

Vitest 설정에서 `environment: "jsdom"` 지정.

## 테스트 전략

### useJanggiGame 훅 (Vitest + renderHook)

기존 흐름:
- 포진 선택 플로우 (formation-first → formation-second → playing)
- 기물 선택 → legal moves 노출
- 이동 실행 → state 갱신, 턴 전환
- 게임 종료 감지 (`outcome` → `phase: "ended"`)

보완:
- 같은 칸 재클릭 시 선택 해제
- 내 턴의 다른 기물 클릭 시 즉시 재선택 (`legalMoves` 교체)
- 상대 기물 / 빈 칸 클릭 시 선택 불가
- 체크 상태에서 왕을 지키지 못하는 수는 `makeMove` 가 실패
- `outcome.kind` 가 `checkmate` / `stalemate` / `resign` 각각에서 `phase: "ended"` + 승자 일치
- `resignCurrent()` 호출 시 현재 턴 측이 패, 상대가 승
- `restart()` 호출 시 초기 상태 복귀

### 좌표 변환 (순수 함수 단위 테스트)

- `toViewCoord({file, rank}, "cho")` 와 `toViewCoord({file, rank}, "han")` 가 서로 180° 대칭 좌표인지 확인
- 네 코너(`a0`, `i0`, `a9`, `i9`)의 시점별 매핑을 명시적으로 검증
- 클릭 역변환: 뷰에서 얻은 x/y가 다시 원본 file/rank로 돌아오는지 (왕복 동치 테스트)

### useBoardMode 훅

- `auto` 모드에서 `matchMedia` 변경 시 내부 상태 전환
- 각 명시 모드(`dual`/`single-rotate`/`single-fixed`)는 뷰포트와 무관하게 고정
- localStorage 지속/복원

### 컴포넌트

- `PieceView`: 진영/종류별 스냅샷 1건 + `variant` 3종 렌더 확인
- `DualBoardLayout`: 현재 턴 아닌 쪽 보드가 `disabled` 속성을 받는지 확인
- `RotatingBoardLayout`: `state.turn` 변경 시 `JanggiBoardSvg`의 `viewpoint` prop이 따라오는지, `rotateOnTurn=false`면 `"han"` 고정인지
- `prefers-reduced-motion` 매체 쿼리에서 트랜지션 클래스가 제거되는지 (CSS 스냅샷 또는 computed style 확인)
- 나머지 시각 확인은 후속 QA 이슈에서 다룬다
