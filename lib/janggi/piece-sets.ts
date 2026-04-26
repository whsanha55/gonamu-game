import type { PieceType, Side } from "./types";

/**
 * 한 기물 이미지의 URL과 자연 크기.
 * `w`, `h`는 PNG 자체의 픽셀 치수(타이트 크롭 후) — `PieceIcon`이 envelope에
 * "contain"으로 맞출 때 max(w, h)를 기준으로 스케일을 잡는다.
 */
export type PieceImage = Readonly<{
  url: string;
  w: number;
  h: number;
}>;

export type PieceSet = Readonly<{
  id: string;
  name: string;
  pieces: Readonly<Record<Side, Readonly<Record<PieceType, PieceImage>>>>;
}>;

/**
 * 원본: js0823/janggi (MIT, © 2019 Jongseo Yoon) — assets/janggi_pieces.png
 * 추출: scripts/extract-pieces.ts (sharp.trim()으로 흰 여백 제거 → 타이트 크롭)
 * 보존: public/janggi/pieces/_source/classic-red-blue.png (재추출용 원본)
 */
export const CLASSIC_RED_BLUE: PieceSet = {
  id: "classic-red-blue",
  name: "클래식 (빨강·파랑)",
  pieces: {
    han: {
      king:     { url: "/janggi/pieces/classic/han-king.png",     w: 94, h: 95 },
      guard:    { url: "/janggi/pieces/classic/han-guard.png",    w: 63, h: 63 },
      elephant: { url: "/janggi/pieces/classic/han-elephant.png", w: 81, h: 81 },
      horse:    { url: "/janggi/pieces/classic/han-horse.png",    w: 81, h: 81 },
      chariot:  { url: "/janggi/pieces/classic/han-chariot.png",  w: 81, h: 81 },
      cannon:   { url: "/janggi/pieces/classic/han-cannon.png",   w: 81, h: 81 },
      soldier:  { url: "/janggi/pieces/classic/han-soldier.png",  w: 63, h: 63 },
    },
    cho: {
      king:     { url: "/janggi/pieces/classic/cho-king.png",     w: 94, h: 96 },
      guard:    { url: "/janggi/pieces/classic/cho-guard.png",    w: 63, h: 63 },
      elephant: { url: "/janggi/pieces/classic/cho-elephant.png", w: 81, h: 81 },
      horse:    { url: "/janggi/pieces/classic/cho-horse.png",    w: 81, h: 81 },
      chariot:  { url: "/janggi/pieces/classic/cho-chariot.png",  w: 81, h: 81 },
      cannon:   { url: "/janggi/pieces/classic/cho-cannon.png",   w: 81, h: 81 },
      soldier:  { url: "/janggi/pieces/classic/cho-soldier.png",  w: 63, h: 63 },
    },
  },
};

/** 소비처(`PieceIcon` 등)가 기본값으로 참조하는 세트. 교체 시 전역 기본이 바뀐다. */
export const DEFAULT_PIECE_SET: PieceSet = CLASSIC_RED_BLUE;
