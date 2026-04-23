# 고나무

> 브라우저에서 바로 두는 반상 보드게임 허브.
> 장기 · 오목 · 체스 — 가입 없음, DB 없음, 방 닫히면 사라짐.

## 특징

- **3가지 게임** — 장기(Janggi), 오목(Omok), 체스(Chess)
- **4가지 대국 모드** — 로컬(핫시트) · vs AI · 친구 초대(링크) · 관전
- **가입·DB·영속 저장 일체 없음** — 방 상태는 서버 메모리, 10분 무활동 시 사라짐
- **인라인 채팅** — 관전자 차단·전체 차단 토글
- **모바일 우선** — 폰으로 친구와 두는 장면이 1순위 시나리오

## 현재 상태 (2026-04-23)

| 영역 | 상태 |
|---|---|
| 장기 룰 엔진 | ✅ 완성 (59 테스트 통과, TypeScript strict) |
| 디자인 번들 (Variant B · Board-forward) | ✅ `design/` 통합 |
| Next.js 16 스캐폴딩 + 디자인 토큰 이식 | ✅ 완료 |
| 디자인 시스템 추출 (`components/ui/`) | ✅ 완료 |
| `/` 랜딩 페이지 | ✅ 완료 |
| `/play`·모드·대국 라우트 | 🟨 진행 예정 |
| 오목·체스 룰 엔진 + 보드 UI | ⬜ |
| WebSocket 방 관리 + 친구 모드 + 채팅 | ⬜ |
| Vercel 배포 | ⬜ |

상세 작업은 [GitHub Issues](https://github.com/whsanha55/gonamu-game/issues) 참고.

## 기술 스택

- **Next.js 16** (App Router, Turbopack)
- **React 19** · **TypeScript 5** (strict + `noUncheckedIndexedAccess`)
- **Tailwind CSS v4** (PostCSS 플러그인)
- **Vitest 2** (룰 엔진 단위 테스트)
- **Bun** (패키지 매니저 + 런타임)
- 배포 타깃: **Vercel** (Fluid Compute + WebSocket)
- UI 타이포그래피: Pretendard (한글) + Inter + Fraunces
- 컬러 시스템: OKLCH 기반 (warm off-white + clay accent)

## 시작하기

```bash
# 의존성
bun install

# 개발 서버
bun dev               # → http://localhost:3000

# 룰 엔진 테스트
bun test              # 한 번 실행
bun test:watch        # watch 모드

# 타입체크 · 빌드
bun typecheck
bun run build
```

## 프로젝트 구조

```
gonamu-game/
├── app/                    Next.js App Router (layout, page, globals.css)
├── components/
│   ├── ui/                 디자인 시스템 (Button · Chip · TopBar · AdSlot · Tweaks · Logo)
│   └── landing/            랜딩 섹션 (Hero · FeatureStrip · GameTiles · Footer + 미니 보드 프리뷰)
├── lib/
│   └── janggi/             장기 룰 엔진 — types/board/moves/game
│       ├── index.ts
│       ├── types.ts        Piece · Board · GameState · Chim
│       ├── board.ts        9×10 보드, 초기 배치(포진 4종), fromAscii
│       ├── moves.ts        차·포·마·상·사·왕·병졸 + 체크 감지
│       ├── game.ts         makeMove, legalMoves, 외통, encode/export
│       └── *.test.ts       59 tests (board · moves · game · perft)
├── design/                 디자인 기준 (React UMD 프로토타입, 수정 금지)
│   ├── index.html          Variant B 엔트리
│   ├── styles.css          OKLCH 토큰 + 기본 컴포넌트 스타일
│   ├── variant-b.jsx       4 스크린 (landing/home/room/gameroom)
│   ├── game-logic.jsx      OmokBoard · ChessBoard · JanggiBoard · ChatPanel
│   └── HANDOFF_README.md   Claude Design 번들 설명
└── DESIGN.md               원본 설계 문서 (범위 확장 전)
```

남은 구현 작업은 [GitHub Issues](https://github.com/whsanha55/gonamu-game/issues) 로 관리합니다.

## 장기 룰 엔진 하이라이트

`lib/janggi/`는 순수 TypeScript 라이브러리 — UI/DOM 의존성 0.

```ts
import { newGame, makeMove, legalMovesFrom, encodeMove } from "@/lib/janggi";

const g = newGame({ han: "마상상마", cho: "상마마상", firstMove: "han" });
const moves = legalMovesFrom(g, { file: 0, rank: 3 }); // 기물 클릭 시 이동 가능 칸
const next = makeMove(g, moves[0]);
console.log(encodeMove(moves[0])); // "a3a4"
```

**지원 기능:**
- 한국 장기 정식 이동 규칙 (차·포·마·상·사·왕·병졸, 궁성 대각선 포함)
- 포진 4종: 마상상마(원앙마) · 상마마상(양귀마) · 마상마상(우귀마) · 상마상마(좌귀마)
- 체크·외통·자기 왕 자살수 필터
- 기보 내보내기/불러오기 (`"a3a4"` 형식 Move 인코딩)
- ASCII 보드 직렬화 (`fromAscii`, `boardToAscii`) — 테스트·디버깅 친화
- Perft 회귀 검증 (depth 1=31, depth 2=961)

## 디자인

- 디자인 방향: **Variant B · Board-forward** (중앙 대형 보드 + 다크 사이드바)
- 로고: "고나무" 워드마크
- 강조색 4종: 점토(clay) · 쪽빛(indigo) · 이끼(moss) · 먹(ink) — Tweaks 패널로 토글
- 상업화: Google Ads 슬롯 5군데 (랜딩 · 홈 · 모드 · 대국 · 채팅)

디자인 기준 파일은 `design/index.html`에서 **그대로 브라우저로 열어 확인** 가능 (CDN React UMD 프로토타입).

## 참고

- [`DESIGN.md`](./DESIGN.md) — 룰 엔진·WebSocket·방 관리 등 아키텍처 결정 기록
- [GitHub Issues](https://github.com/whsanha55/gonamu-game/issues) — 남은 구현 작업
- [`design/HANDOFF_README.md`](./design/HANDOFF_README.md) — 디자인 번들 해석 가이드
