# 장기 보드 컴포넌트 + 인터랙션 (#2) — 설계 문서

## 개요

`lib/janggi/` 룰 엔진(59 테스트 통과) 위에 UI 레이어를 구현한다. SVG 기반 풀보드, 클릭-클릭 인터랙션, 포진 선택, MOVES 심플 리스트를 포함한다.

## 아키텍처

단일 컴포넌트 + 커스텀 훅 구조. `useJanggiGame` 훅이 게임 상태와 액션을 관리하고, `JanggiBoardGame` 컴포넌트가 렌더링을 담당한다.

```
useJanggiGame()        — 상태 관리 훅
  ├ GameState (lib/janggi/game.ts)
  ├ selectedSquare
  ├ legalMoves
  └ phase: "formation-cho" | "formation-han" | "playing" | "ended"

JanggiBoardGame        — 메인 컴포넌트
  ├ JanggiBoardSvg     — SVG 보드 렌더링
  ├ FormationSelector  — 포진 선택 오버레이
  ├ PlayerBar          — 플레이어 정보 (상/하)
  └ MoveList           — 기보 리스트
```

## 컴포넌트 명세

### 1. useJanggiGame 훅

```ts
interface UseJanggiGameReturn {
  state: GameState;
  phase: "formation-cho" | "formation-han" | "playing" | "ended";
  selectedSquare: Square | null;
  legalMoves: Move[];
  selectSquare: (sq: Square) => void;   // 기물 선택 / 이동 실행
  selectFormation: (chim: Chim) => void; // 포진 선택
}
```

- `newGame()` 직후 `phase: "formation-cho"` 로 시작
- `selectFormation()` 호출 시 cho 포진 → han 포진 순서로 진행
- 양쪽 포진 완료 시 `phase: "playing"` 전환
- `selectSquare()`:
  - `selectedSquare === null` → 해당 칸의 기물이 내 턴이면 `legalMovesFrom()` 호출 후 상태 저장
  - `selectedSquare !== null` → 클릭한 칸이 legal move면 `makeMove()` 실행
  - 상대 기물이나 빈 칸(legal move 아님) 클릭 시 선택 해제

### 2. JanggiBoardSvg

- SVG 기반 9×10 바둑판 형태 (줄 교차점에 기물 배치)
- 궁성 대각선 포함
- CSS 변수로 보드 색상 테마 적용 (`--board`, `--board-line`)
- 기물은 원형 배경 + 한자 텍스트 (추후 #14에서 이미지로 교체)
- 하이라이트:
  - **빈 칸 이동 가능**: 연두색 점 (`#7bed9f`, radius 4px)
  - **잡기 가능**: 붉은색 테두리 원 (stroke `#e74c3c`, 2px)
- 반응형: `viewBox` 기반, 부모 컨테이너에 맞춤

### 3. FormationSelector

- 게임 시작 전 오버레이
- 4종 포진을 카드 형태로 표시:
  - 원앙마 (마상상마)
  - 양귀마 (상마마상)
  - 우귀마 (마상마상)
  - 좌귀마 (상마상마)
- 각 카드에 실제 기물 SVG가 붙어서 표시 (간격 없이 4개 나열)
- 진영별 색상: 초=파랑(`--cho`), 한=빨강(`--han`)
- 선택 순서: 선수(초) → 후수(한)
- 후수 선택 단계는 선수 선택 완료 후 활성화

### 4. PlayerBar

- 보드 상/하에 배치
- 기물 원형 아바타 + 이름 + 잡은 기물 표시
- 턴 표시 (현재 턴 플레이어 하이라이트)

### 5. MoveList

- 최상단: 현재 진행 수 배지 ("N수 진행 중")
- 리스트: 번호 + 기물이름 + `encodeMove` 결과 (예: "1. 차 a1→a2")
- 한/초 색상으로 턴 구분

## 데이터 흐름

```
[유저 클릭]
    │
    ▼
selectSquare(sq)
    │
    ├── selectedSquare === null
    │   └── legalMovesFrom(sq) → selectedSquare + legalMoves 갱신
    │
    └── selectedSquare !== null
        ├── sq ∈ legalMoves → makeMove() → state 갱신, selectedSquare 초기화
        └── sq ∉ legalMoves → selectedSquare 초기화
```

## 스코프

### 이번 (#2) 포함
- `useJanggiGame` 커스텀 훅
- `JanggiBoardGame` 메인 컴포넌트
- `JanggiBoardSvg` SVG 보드
- `FormationSelector` 포진 선택
- `PlayerBar` 플레이어 정보
- `MoveList` 기보 리스트
- 로컬 2인 플레이 (같은 화면)

### 이번 (#2) 제외
- 기물 이미지 에셋 (#14)
- AI 대전 (#5)
- WebSocket 멀티플레이어 (#6)
- 채팅 (#7)
- 모바일 반응형 (#9)
- undo / 무르기 기능

## 파일 구조

```
components/janggi/
  ├ JanggiBoardGame.tsx       — 메인 컴포넌트
  ├ JanggiBoardSvg.tsx        — SVG 보드 렌더링
  ├ FormationSelector.tsx     — 포진 선택
  ├ PlayerBar.tsx             — 플레이어 정보바
  └ MoveList.tsx              — 기보 리스트

hooks/
  └ useJanggiGame.ts          — 게임 상태 관리 훅
```

## 기물 표시 매핑

| PieceType    | 초(楚) | 한(漢) |
|-------------|--------|--------|
| king        | 楚     | 漢     |
| guard       | 士     | 士     |
| elephant    | 象     | 象     |
| horse       | 馬     | 馬     |
| chariot     | 車     | 車     |
| cannon      | 砲     | 砲     |
| soldier     | 卒     | 兵     |

## 테스트 전략

- `useJanggiGame` 훅: Vitest + react-hooks 렌더링 테스트
  - 포진 선택 플로우 (cho → han → playing)
  - 기물 선택 → legal moves 표시
  - 이동 실행 → 상태 갱신
  - 턴 전환
  - 게임 종료 감지
- 컴포넌트: 시각적 확인 (추후 QA 이슈에서 다룸)
