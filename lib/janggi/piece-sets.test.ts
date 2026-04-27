import { describe, it, expect } from "vitest";
import {
  CLASSIC_RED_BLUE,
  DEFAULT_PIECE_SET,
  type PieceSet,
} from "./piece-sets";
import type { PieceType, Side } from "./types";

const ALL_SIDES: Side[] = ["han", "cho"];
const ALL_TYPES: PieceType[] = [
  "king",
  "guard",
  "elephant",
  "horse",
  "chariot",
  "cannon",
  "soldier",
];

describe("piece-sets", () => {
  it("DEFAULT_PIECE_SET은 CLASSIC_RED_BLUE 참조", () => {
    expect(DEFAULT_PIECE_SET).toBe(CLASSIC_RED_BLUE);
  });

  it("기본 메타: id / name 비어있지 않음", () => {
    const s: PieceSet = CLASSIC_RED_BLUE;
    expect(s.id.length).toBeGreaterThan(0);
    expect(s.name.length).toBeGreaterThan(0);
  });

  it("14개 기물 전부 정의 + url/크기 유효", () => {
    const seen = new Set<string>();
    for (const side of ALL_SIDES) {
      for (const t of ALL_TYPES) {
        const img = CLASSIC_RED_BLUE.pieces[side][t];
        expect(img).toBeDefined();
        expect(img.url).toMatch(/^\/janggi\/pieces\/classic\/.+\.png$/);
        expect(img.w).toBeGreaterThan(0);
        expect(img.h).toBeGreaterThan(0);
        seen.add(img.url);
      }
    }
    // 14개 url 모두 고유
    expect(seen.size).toBe(14);
  });

  it("url 네이밍 규약: /classic/{side}-{type}.png", () => {
    for (const side of ALL_SIDES) {
      for (const t of ALL_TYPES) {
        const img = CLASSIC_RED_BLUE.pieces[side][t];
        expect(img.url).toBe(`/janggi/pieces/classic/${side}-${t}.png`);
      }
    }
  });
});
