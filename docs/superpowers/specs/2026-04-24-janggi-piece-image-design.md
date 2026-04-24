# 장기 기물 한자 → 이미지 교체 (Issue #14) — 설계 문서

- 날짜: 2026-04-24
- 관련 이슈: [#14 기물 한자 텍스트 → 이미지 교체](https://github.com/whsanha55/gonamu-game/issues/14)
- 범위: 장기(janggi) 전용. 체스(#4)·오목(#3)은 별도 이슈에서 동일 패턴을 재사용한다.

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
- 색상: 실제 렌더 색은 **빨강/파랑** (원본 JSON 키의 `Red_*` / `Green_*` 중 `Green`은 실제 파랑이다). 우리 코드·파일명에서는 색상 라벨 대신 **`han`/`cho`** 의미 라벨만 사용한다.
- 저장 위치: `public/janggi/pieces/classic-red-blue.png`
- 원본 JSON은 프로젝트에 커밋하지 않는다. 좌표는 `piece-sets.ts`에 타입 안전하게 하드코딩한다.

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
    MiniJanggiPreview.tsx      (수정) <text> → <PieceIcon>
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
export type PieceIconVariant = "board" | "captured" | "preview";

export interface PieceIconProps {
  piece: Piece;
  size?: number;          // 정사각 영역 한 변(px)
  variant?: PieceIconVariant;
  set?: PieceSet;         // 기본값 DEFAULT_PIECE_SET
}
```

`size`의 variant별 기본값은 현행 `PieceView`와 동일: board=40, captured=24, preview=32.

### 6.2 SVG 구조

중심 (0,0) 좌표계. 호출부가 `<g transform="translate(cx,cy)">`로 배치.

1. 배경 원 2개 (`variant !== "captured"`에서만): 내부 채움 + 외곽 테두리. 색상은 `var(--color-han)` / `var(--color-cho)`.
2. `<clipPath id={useId()}>`: 반지름 `s/2` 원. 인스턴스별 유일 id.
3. `<image href={set.spriteUrl} ... clipPath={...}>`
   - 목표: 프레임 중심이 원점 (0,0)에 오도록, 그리고 프레임이 `size` 정사각 영역에 맞도록 스프라이트 전체를 확대·이동.
   - 배치 공식 (`frame` 중심을 원점에 맞추기):
     ```
     scale  = size / max(frame.w, frame.h)        // 프레임의 긴 변이 size와 같도록
     imgW   = set.spriteWidth  * scale
     imgH   = set.spriteHeight * scale
     imgX   = -(frame.x + frame.w / 2) * scale    // 프레임 중심 x → 원점
     imgY   = -(frame.y + frame.h / 2) * scale    // 프레임 중심 y → 원점
     ```
   - 가로형 프레임(119×105)의 경우 긴 변이 w=119이므로 세로로 약 2.35px씩 letterbox. 원형 clipPath 안에서 시각적으로 자연스럽게 자리잡음.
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
  <PieceIcon piece={{ side: p.side, type: p.type }} size={14} variant="preview" />
</g>
```

로 교체. 보드 라인/궁 대각선/viewBox는 그대로.

## 8. 테스트 계획

### 8.1 `lib/janggi/piece-sets.test.ts`

- `DEFAULT_PIECE_SET`이 `CLASSIC_RED_BLUE`와 동일
- 14 프레임 커버리지: 모든 `(side, pieceType)` 조합에 대해 `frames[side][pieceType]`이 정의됨
- 모든 프레임이 `[0, spriteWidth]` × `[0, spriteHeight]` 범위 안
- id·name·spriteUrl이 비어있지 않은 문자열

### 8.2 `components/janggi/PieceIcon.test.tsx`

- 각 variant 렌더 시 `<image>` 요소 1개 존재 + `href`가 세트 `spriteUrl`과 일치
- `variant="captured"`일 때 배경 `<circle>` 없음, `"board"`/`"preview"`일 때 2개 존재 (채움 + 테두리)
- `<title>` 텍스트가 예상 glyph와 일치 (예: `{side:"han",type:"king"}` → "漢", `{side:"cho",type:"soldier"}` → "兵")
- 동일 페이지에 2개 인스턴스 렌더 시 clipPath id가 서로 다름 (`useId()` 검증)

### 8.3 `components/janggi/PieceView.test.tsx` (수정)

- 기존 텍스트 glyph 단언 제거 (`screen.getByText("馬")` 같은 것)
- `<image>` 요소가 정확히 1개 존재, `href` 속성이 `DEFAULT_PIECE_SET.spriteUrl`
- `variant="captured"`에서는 배경 `<circle>` 없음, 다른 variant에서는 존재
- `size` prop 생략 시 variant별 기본값(board=40, captured=24, preview=32)이 적용되는지 확인 (`<image width>` 또는 컨테이너 치수로 검증)

### 8.4 `components/landing/previews/MiniJanggiPreview.test.tsx` (신규)

- 32개 기물 모두 렌더 (han 16 + cho 16)
- 각 기물 위치가 원본 좌표와 일치 (회귀 방지)
- 보드 viewBox / 선 / 궁 대각선 구조 유지

## 9. 수동 검증 체크리스트

`bun dev` 실행 후 브라우저:

- [ ] `/` 랜딩의 MiniJanggiPreview — 32개 기물 위치·색·크기 정상
- [ ] `/play/janggi/...` 대국 보드 — 40px 기물 렌더, 클릭/이동/하이라이트 동작 유지
- [ ] PlayerBar(잡은기물) — captured variant, 배경 없이 기물만 깔끔히
- [ ] DevTools Network — `classic-red-blue.png` 1회 로드, 이후 캐시 히트
- [ ] VoiceOver(macOS) 등 스크린리더에서 `<title>` 한자 읽기 확인 (샘플 2~3개)

## 10. 롤아웃 순서 (단일 PR)

1. `public/janggi/pieces/classic-red-blue.png` 추가 (원본 PNG 다운로드)
2. `lib/janggi/piece-sets.ts` + 테스트 (TDD)
3. `components/janggi/PieceIcon.tsx` + 테스트
4. `components/janggi/PieceView.tsx` 교체 + 기존 테스트 수정
5. `components/landing/previews/MiniJanggiPreview.tsx` 교체 + 신규 테스트
6. `bun test`, `bun lint`, `bun typecheck` 전부 통과
7. 섹션 9 수동 검증
8. PR 생성: `feat(ui): 장기 기물 한자 → 이미지 교체 (#14)`

## 11. 범위 밖 (별도 이슈로 분리)

- 기물 세트 선택 UI / 사용자 설정 저장
- 체스(#4)·오목(#3) 기물 에셋 — 해당 이슈에서 같은 `PieceSet` 패턴 재사용
- `DESIGN.md`의 `--color-cho` 토큰 재조정
- 라이선스/크레딧 고지 — 이번 PR에서는 생략

## 12. 리스크 / 롤백

- **리스크**: 기존 시각 디자인과 스프라이트 색감(빨강 vs 우리 `--color-han`) 미세 불일치. 대국 보드에서만 보이므로 영향 제한적.
- **리스크**: SVG `<image>` clip-path 렌더가 Safari 등 일부 브라우저에서 미묘하게 다름. 수동 검증 시 Safari 포함 확인.
- **롤백**: `PieceView.tsx` / `MiniJanggiPreview.tsx`만 이전 커밋으로 되돌리면 텍스트 렌더로 복귀. `piece-sets.ts`·`PieceIcon.tsx`·PNG는 남아 있어도 소비처가 없으면 영향 없음.
