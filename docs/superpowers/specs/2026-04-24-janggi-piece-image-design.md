# 장기 기물 한자 → 이미지 교체 (Issue #14) — 설계 문서

- 날짜: 2026-04-24
- 관련 이슈: [#14 기물 한자 텍스트 → 이미지 교체](https://github.com/whsanha55/gonamu-game/issues/14)
- 범위: 장기(janggi) 전용. 체스(#4)·오목(#3)은 별도 이슈에서 동일 패턴을 재사용한다.
- 전제: Next.js + React 19.2+ (`useId()` SSR-safe 필요).

## 1. 배경

현재 장기 기물은 한자 `<text>`로 렌더링된다.

- `components/landing/previews/MiniJanggiPreview.tsx` — 16px 셀 미니 보드
- `components/janggi/PieceView.tsx` — 40/24/32px variant

문제점:

- 한자 자형이 폰트·브라우저·OS마다 달라 의도한 디자인이 깨진다
- 소형 렌더링에서 가독성이 떨어진다
- 정적 텍스트라 시각적 정체성/확장성이 부족하다

## 2. 목표

장기 기물 그림을 한자 `<text>`에서 이미지로 교체한다. 추후 다른 기물 세트(아이콘 팩)를 바꿔 끼울 수 있도록 데이터 구조를 열어두지만, **이번 PR에서는 기본 세트 1종만** 구현한다. 체스·오목은 이번 범위에 포함하지 않는다.

## 3. 에셋

- 출처: `js0823/janggi` 레포의 `assets/janggi_pieces.png` (TexturePacker 스프라이트)
- 스프라이트 규격: 14 프레임 (7 PieceType × 2 Side), 모든 프레임 119×105px로 균일
- 원본 전체 치수: **1694×107** (오른쪽·아래에 1px 패딩이 있어 사용 영역은 `1693×106`)
- 색상: 실제 렌더 색은 **빨강/파랑** (원본 JSON 키의 `Red_*` / `Green_*` 중 `Green`은 실제 파랑이다). 우리 코드·파일명에서는 색상 라벨 대신 **`han`/`cho`** 의미 라벨만 사용한다.
- 저장 위치: `public/janggi/pieces/classic-red-blue.png`
- 좌표는 `piece-sets.ts`에 타입 안전하게 하드코딩하되, **원본 JSON을 `scripts/fixtures/janggi-pieces.json`에 커밋**해 CI에서 좌표 정확성을 검증한다 (§8.1 참조). `fixtures/`에 두어 런타임 코드와 분리하고, 혼동을 주는 `Red_*`/`Green_*` 라벨은 우리 API에는 노출되지 않는다.

### 3.1 프레임 매핑

| PieceType | 한자 (한/초) | 원본 프레임 (한) | 원본 프레임 (초) |
|---|---|---|---|
| king | 漢 / 楚 | `Red_King` | `Green_King` |
| guard | 士 / 士 | `Red_Sa` | `Green_Sa` |
| elephant | 象 / 象 | `Red_Sang` | `Green_Sang` |
| horse | 馬 / 馬 | `Red_Ma` | `Green_Ma` |
| chariot | 車 / 車 | `Red_Cha` | `Green_Cha` |
| cannon | 包 / 砲 | `Red_Po` | `Green_Po` |
| soldier | 卒 / 兵 | `Red_Jol` | `Green_Zol` |

코드에는 원본 프레임 이름이 노출되지 않으며, `frames.han[pieceType]` / `frames.cho[pieceType]`로만 접근한다.

### 3.2 기물 크기 관습

원본 스프라이트는 모든 프레임이 119×105로 균일하지만, 프레임 내부 그림은 기물별로 크기가 다르다(졸·병·사가 원래 작다). 우리가 모든 프레임을 같은 on-board 사이즈로 렌더하면 이 크기 차이가 자연스럽게 유지되므로, **추가 정규화/크롭 없이 프레임을 그대로 렌더**한다.

## 4. 파일 구조

```
public/
  janggi/
    pieces/
      classic-red-blue.png     (신규)

scripts/
  fixtures/
    janggi-pieces.json         (신규) 원본 TexturePacker JSON — 좌표 검증용, 런타임 미사용

lib/
  janggi/
    piece-sets.ts              (신규) PieceSet 타입 + classic-red-blue 상수 + DEFAULT
    piece-sets.test.ts         (신규)

components/
  janggi/
    PieceIcon.tsx              (신규) SVG <image> + <clipPath> 렌더
    PieceIcon.test.tsx         (신규)
    PieceView.tsx              (수정) 텍스트 렌더 → <PieceIcon> 위임
    PieceView.test.tsx         (수정) glyph 단언 → <image> 단언
  landing/previews/
    MiniJanggiPreview.tsx      (수정) <text> → <PieceIcon variant="mini">
    MiniJanggiPreview.test.tsx (신규)
```

`lib/janggi/format.ts`의 `PIECE_GLYPH`는 건들지 않는다 — MoveList 등 텍스트 경로와 `<title>` 접근성 속성에서 계속 사용한다.

## 5. 타입 & 데이터

### 5.1 `lib/janggi/piece-sets.ts`

```ts
import type { PieceType, Side } from "./types";

export type SpriteFrame = Readonly<{
  x: number; y: number; w: number; h: number;
}>;

export type PieceSet = Readonly<{
  id: string;
  name: string;
  spriteUrl: string;
  spriteWidth: number;
  spriteHeight: number;
  frames: Record<Side, Record<PieceType, SpriteFrame>>;
}>;

export const CLASSIC_RED_BLUE: PieceSet = {
  id: "classic-red-blue",
  name: "클래식 (빨강·파랑)",
  spriteUrl: "/janggi/pieces/classic-red-blue.png",
  // 원본 meta.size: 1694×107. 프레임은 (1,1)~(1693,106) 영역에 배치되고
  // 오른쪽·아래 1px은 TexturePacker extrude 패딩.
  spriteWidth: 1694,
  spriteHeight: 107,
  frames: {
    han: {
      king:     { x: 1090, y: 1, w: 119, h: 105 },
      guard:    { x: 1453, y: 1, w: 119, h: 105 },
      elephant: { x: 1574, y: 1, w: 119, h: 105 },
      horse:    { x: 1211, y: 1, w: 119, h: 105 },
      chariot:  { x:  848, y: 1, w: 119, h: 105 },
      cannon:   { x: 1332, y: 1, w: 119, h: 105 },
      soldier:  { x:  969, y: 1, w: 119, h: 105 },
    },
    cho: {
      king:     { x:  122, y: 1, w: 119, h: 105 },
      guard:    { x:  485, y: 1, w: 119, h: 105 },
      elephant: { x:  606, y: 1, w: 119, h: 105 },
      horse:    { x:  243, y: 1, w: 119, h: 105 },
      chariot:  { x:    1, y: 1, w: 119, h: 105 },
      cannon:   { x:  364, y: 1, w: 119, h: 105 },
      soldier:  { x:  727, y: 1, w: 119, h: 105 },
    },
  },
};

export const DEFAULT_PIECE_SET: PieceSet = CLASSIC_RED_BLUE;
```

### 5.2 확장성

`PieceSet` 인터페이스만 준수하면 다른 에셋 세트를 추가할 수 있다. 향후 사용자 설정/테마에서 세트를 교체하는 기능은 **이번 범위 밖**이며 별도 이슈로 분리한다.

## 6. 렌더링 — `<PieceIcon>`

### 6.1 API

```ts
/**
 * 렌더 맥락별 variant:
 * - "board"    — 대국 보드 위 기물 (기본 40px, 배경 원 있음)
 * - "captured" — 잡은 기물 패널 (기본 24px, 배경 원 없음, 기물 이미지만)
 * - "preview"  — FormationSelector 등 기물 선택 UI (기본 32px, 배경 원 있음)
 * - "mini"     — 랜딩 MiniJanggiPreview (기본 14px, 배경 원 있음)
 */
export type PieceIconVariant = "board" | "captured" | "preview" | "mini";

export interface PieceIconProps {
  piece: Piece;
  size?: number;          // 정사각 영역 한 변(px)
  variant?: PieceIconVariant;
  set?: PieceSet;         // 기본값 DEFAULT_PIECE_SET
}
```

variant별 기본 size: `board=40`, `captured=24`, `preview=32`, `mini=14`. 앞 3개는 기존 `PieceView` 동작과 일치한다.

### 6.2 SVG 구조

중심 (0,0) 좌표계. 호출부가 `<g transform="translate(cx,cy)">`로 배치.

1. 배경 원 2개 (`variant !== "captured"`에서만): 내부 채움 + 외곽 테두리. 색상은 `var(--color-han)` / `var(--color-cho)`.
2. `<clipPath id={useId()} clipPathUnits="userSpaceOnUse">`: 반지름 `size/2` 원. `clipPathUnits`를 명시해 Safari 호환성 확보 (기본값이지만 명시적 선언 권장). `useId()`는 React 19의 SSR-safe 구현에 의존 (Next.js hydration 안전).
3. `<image href={set.spriteUrl} width={imgW} height={imgH} x={imgX} y={imgY} preserveAspectRatio="none" clipPath={`url(#${clipId})`}>`
   - 우리가 `imgW`/`imgH`를 `scale * 원본치수`로 계산해 직접 넘기므로 SVG가 다시 fit/align 하지 않도록 `preserveAspectRatio="none"` 명시 (Safari ≤16 clipPath 미적용 이슈 회피).
   - 목표: 프레임 중심이 원점 (0,0)에 오도록, 그리고 프레임이 `size` 정사각 영역에 맞도록 스프라이트 전체를 확대·이동.
   - 배치 공식 — **"contain" 시맨틱** (프레임 긴 변이 `size`와 같도록 맞추고, 짧은 변은 letterbox):
     ```
     scale  = size / max(frame.w, frame.h)        // contain: 프레임 전체가 size×size 안에 들어옴
     imgW   = set.spriteWidth  * scale
     imgH   = set.spriteHeight * scale
     imgX   = -(frame.x + frame.w / 2) * scale    // 프레임 중심 x → 원점
     imgY   = -(frame.y + frame.h / 2) * scale    // 프레임 중심 y → 원점
     ```
   - 가로형 프레임(119×105)은 긴 변이 w=119이므로 세로로 약 `size * (1 - 105/119) / 2`px씩 letterbox. 원형 clipPath 안에서 시각적으로 자연스럽게 자리잡음.
   - 대안 시맨틱(cover/crop)을 채택하지 않은 이유: 졸/병같이 내부 그림이 작은 프레임에서 cover하면 그림이 clip되어 식별력 저하. contain이 안전.
4. `<title>{glyphFor(piece)}</title>`: 스크린리더·호버 툴팁에서 한자 식별 가능. 텍스트→이미지 전환 시 잃을 뻔한 정보 복구.

### 6.3 성능

같은 페이지의 32개 기물이 동일 `spriteUrl`의 `<image>`를 참조. 브라우저는 이미지를 1회 디코드하고 캐시한다.

## 7. 소비처 변경

### 7.1 `PieceView.tsx`

텍스트 렌더 로직 제거. `<PieceIcon piece size variant>`로 위임. prop 시그니처와 기본 사이즈는 그대로. 호출부(`JanggiBoardSvg`, `PlayerBar` 등) 변경 없음.

### 7.2 `MiniJanggiPreview.tsx`

내부 `PIECES` 배열의 `ch: string` 필드를 제거하고 `type: PieceType`으로 바꾼다. 각 항목 렌더를:

```tsx
<g transform={`translate(${PAD + p.c * CELL}, ${PAD + p.r * CELL})`}>
  <PieceIcon piece={{ side: p.side, type: p.type }} variant="mini" />
</g>
```

로 교체. `variant="mini"` 기본 size=14는 기존 원형 반지름 7과 동일한 시각적 envelope. 보드 라인/궁 대각선/viewBox는 그대로.

## 8. 테스트 계획

### 8.1 `lib/janggi/piece-sets.test.ts`

- `DEFAULT_PIECE_SET`이 `CLASSIC_RED_BLUE`와 동일
- 14 프레임 커버리지: 모든 `(side, pieceType)` 조합에 대해 `frames[side][pieceType]`이 정의됨
- 모든 프레임이 `[0, spriteWidth]` × `[0, spriteHeight]` 범위 안
- id·name·spriteUrl이 비어있지 않은 문자열
- **스냅샷 검증**: `scripts/fixtures/janggi-pieces.json`을 `fs.readFileSync`로 로드해서 `CLASSIC_RED_BLUE`의 각 프레임 좌표가 원본 JSON의 대응 프레임과 정확히 일치하는지 검증. 매핑 테이블:
  - `han.king` ↔ `Red_King.png`, `han.chariot` ↔ `Red_Cha.png`, `han.horse` ↔ `Red_Ma.png`, `han.elephant` ↔ `Red_Sang.png`, `han.guard` ↔ `Red_Sa.png`, `han.cannon` ↔ `Red_Po.png`, `han.soldier` ↔ `Red_Jol.png`
  - `cho.king` ↔ `Green_King.png`, `cho.chariot` ↔ `Green_Cha.png`, `cho.horse` ↔ `Green_Ma.png`, `cho.elephant` ↔ `Green_Sang.png`, `cho.guard` ↔ `Green_Sa.png`, `cho.cannon` ↔ `Green_Po.png`, `cho.soldier` ↔ `Green_Zol.png`
  - 원본 `meta.size`와 `spriteWidth`/`spriteHeight` 일치 확인
- 이 스냅샷 테스트가 있으면 프레임이 뒤바뀌거나 좌표가 오염됐을 때 CI에서 즉시 감지된다.

### 8.2 `components/janggi/PieceIcon.test.tsx`

- 각 variant(`board`/`captured`/`preview`/`mini`) 렌더 시 `<image>` 요소 1개 존재 + `href`가 세트 `spriteUrl`과 일치
- `<image>`에 `preserveAspectRatio="none"` 속성이 있는지 확인 (Safari 호환성)
- `<clipPath>`에 `clipPathUnits="userSpaceOnUse"` 속성 확인
- `variant="captured"`에서 배경 `<circle>` 없음, 다른 variant에서는 2개 존재 (채움 + 테두리)
- `<title>` 텍스트가 예상 glyph와 일치 (예: `{side:"han",type:"king"}` → "漢", `{side:"cho",type:"soldier"}` → "兵")
- 동일 페이지에 2개 인스턴스 렌더 시 clipPath id가 서로 다름 (`useId()` 유일성 검증)

### 8.3 `components/janggi/PieceView.test.tsx` (수정)

- 기존 텍스트 glyph 단언 제거 (`screen.getByText("馬")` 같은 것)
- `<image>` 요소가 정확히 1개 존재, `href` 속성이 `DEFAULT_PIECE_SET.spriteUrl`
- `variant="captured"`에서는 배경 `<circle>` 없음, 다른 variant에서는 존재
- `size` prop 생략 시 variant별 기본값(board=40, captured=24, preview=32)이 적용되는지 확인 (`<image width>` 또는 컨테이너 치수로 검증)

### 8.4 `components/landing/previews/MiniJanggiPreview.test.tsx` (신규)

- **32개 기물 모두 렌더** — 분해: 한 16개 (1 king + 2 guard + 2 elephant + 2 horse + 2 chariot + 2 cannon + 5 soldier) + 초 16개 (동일 구성) = 총 32
- 각 기물의 `<g transform>` 좌표가 기존 `PIECES` 배열과 일치 (회귀 방지). 위치 스냅샷 형태로 단언.
- 모든 기물이 `variant="mini"`로 렌더되는지 확인 (예: `<image>` 요소 32개, 각각 `href`가 `DEFAULT_PIECE_SET.spriteUrl`)
- 보드 viewBox / 수평·수직 선 / 궁 대각선 구조 유지 (`hLines`, `vLines`, `PALACE` 개수)

## 9. 수동 검증 체크리스트

`bun dev` 실행 후 브라우저:

- [ ] `/` 랜딩의 MiniJanggiPreview — 32개 기물 위치·색·크기 정상, 14px에서도 식별 가능
- [ ] `/play/janggi/...` 대국 보드 — 40px 기물 렌더, 클릭/이동/하이라이트 동작 유지
- [ ] PlayerBar(잡은기물, TurnBar 포함) — captured variant, 배경 없이도 **PlayerBar 배경색 대비로 기물이 명확히 보이는지** 확인. 어두운 배경에서 가독성 문제 있으면 후속 이슈로 분리.
- [ ] FormationSelector(`/play/janggi/mode`) — preview variant(32px)에서 말 선택 UI가 기존과 동등한 크기/인터랙션
- [ ] DevTools Network — `classic-red-blue.png` 1회 로드, 이후 캐시 히트
- [ ] Safari 포함 멀티 브라우저에서 `<clipPath>` + `<image>` 정상 렌더 확인 (Chromium, Safari, Firefox)
- [ ] VoiceOver(macOS) 등 스크린리더에서 `<title>` 한자 읽기 확인 (샘플 2~3개)

## 10. 롤아웃 순서 (단일 PR)

1. `scripts/fixtures/janggi-pieces.json` 추가 (원본 JSON 다운로드 — 좌표 스냅샷 테스트 기반 자료)
2. `lib/janggi/piece-sets.ts` + 테스트 (TDD, §8.1의 스냅샷 테스트 포함)
3. `public/janggi/pieces/classic-red-blue.png` 추가 + `components/janggi/PieceIcon.tsx` + 테스트
   → PNG는 첫 consumer 구현과 같은 커밋에 묶어 dead asset 구간 제거
4. `components/janggi/PieceView.tsx` 교체 + 기존 테스트 수정
5. `components/landing/previews/MiniJanggiPreview.tsx` 교체 + 신규 테스트
6. `bun test`, `bun lint`, `bun typecheck` 전부 통과
7. 섹션 9 수동 검증 (멀티 브라우저 포함)
8. PR 생성: `feat(ui): 장기 기물 한자 → 이미지 교체 (#14)`

## 11. 범위 밖 (별도 이슈로 분리)

- 기물 세트 선택 UI / 사용자 설정 저장
- 체스(#4)·오목(#3) 기물 에셋 — 해당 이슈에서 같은 `PieceSet` 패턴 재사용
- `DESIGN.md`의 `--color-cho` 토큰 재조정
- 라이선스/크레딧 고지 — 이번 PR에서는 생략

## 12. 리스크 / 롤백

### 수용된 리스크

- **색감 미세 불일치**: 스프라이트 빨강·파랑이 `--color-han`/`--color-cho` 토큰과 완벽히 일치하지 않음. 대국 보드에서만 노출되므로 영향 제한적. DESIGN.md 토큰 재조정은 별도 이슈.
- **MIT 라이선스 고지 누락**: 원본 에셋은 js0823/janggi (MIT, © 2019 Jongseo Yoon)이나 사용자 결정으로 이번 PR에 고지 파일을 포함하지 않음. 리뷰 의견으로 최소 `CREDITS.md` 추가가 제안되었으나 범위 밖. 추후 필요 시 별도 이슈에서 보강 가능.
- **captured variant 대비**: 어두운 배경의 PlayerBar에서 기물 가독성 저하 가능. 기존 `PieceView`의 변경 없는 동작과 parity 유지. 수동 검증에서 문제 관찰 시 별도 이슈.

### 완화된 리스크

- **Safari clipPath 호환성**: `clipPathUnits="userSpaceOnUse"` + `<image preserveAspectRatio="none">` 명시로 Safari ≤16 알려진 이슈 회피 (§6.2).
- **좌표 오염**: 원본 JSON을 `scripts/fixtures/`에 커밋하고 스냅샷 테스트로 런타임 좌표와 교차 검증 (§8.1).
- **SSR hydration**: React 19의 SSR-safe `useId()` 사용 (§6.2).

### 롤백

`PieceView.tsx` / `MiniJanggiPreview.tsx`만 이전 커밋으로 되돌리면 텍스트 렌더로 복귀. `piece-sets.ts`·`PieceIcon.tsx`·PNG·fixture JSON은 남아 있어도 소비처가 없으면 번들에 포함되지 않음.
