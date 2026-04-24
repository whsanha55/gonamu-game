import type { PieceType, Side } from "./types";

export type SpriteFrame = Readonly<{
  x: number;
  y: number;
  w: number;
  h: number;
}>;

export type PieceSet = Readonly<{
  id: string;
  name: string;
  spriteUrl: string;
  spriteWidth: number;
  spriteHeight: number;
  frames: Readonly<Record<Side, Readonly<Record<PieceType, SpriteFrame>>>>;
}>;

/**
 * 원본: js0823/janggi (MIT, © 2019 Jongseo Yoon) — assets/janggi_pieces.png
 * meta.size: 1694×107. 14 프레임은 모두 119×105, (1,1) 기준 가로 배치.
 * 원본 프레임명의 Red_* = 한, Green_* = 초 (스펙 §3).
 */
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

/** 소비처(`PieceIcon` 등)가 기본값으로 참조하는 세트. 교체 시 전역 기본이 바뀐다. */
export const DEFAULT_PIECE_SET: PieceSet = CLASSIC_RED_BLUE;
