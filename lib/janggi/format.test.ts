import { describe, it, expect } from "vitest";
import { formatMoveForDisplay } from "./format.js";
import type { Move, Piece } from "./types.js";

describe("formatMoveForDisplay", () => {
  it("한 측 차의 이동을 '車 a0→a1'로 포맷한다", () => {
    const piece: Piece = { type: "chariot", side: "han" };
    const move: Move = { from: { file: 0, rank: 0 }, to: { file: 0, rank: 1 } };
    expect(formatMoveForDisplay(move, piece)).toBe("車 a0→a1");
  });

  it("초 측 병은 '兵'으로 표기한다", () => {
    const piece: Piece = { type: "soldier", side: "cho" };
    const move: Move = { from: { file: 4, rank: 6 }, to: { file: 4, rank: 5 } };
    expect(formatMoveForDisplay(move, piece)).toBe("兵 e6→e5");
  });

  it("초 측 포는 '砲', 한 측 포는 '包' 로 구분한다", () => {
    const han: Piece = { type: "cannon", side: "han" };
    const cho: Piece = { type: "cannon", side: "cho" };
    const m: Move = { from: { file: 1, rank: 2 }, to: { file: 1, rank: 9 } };
    expect(formatMoveForDisplay(m, han).startsWith("包")).toBe(true);
    expect(formatMoveForDisplay(m, cho).startsWith("砲")).toBe(true);
  });

  it("파일 9개(a..i)를 올바르게 매핑한다", () => {
    const p: Piece = { type: "chariot", side: "han" };
    const m: Move = { from: { file: 8, rank: 0 }, to: { file: 8, rank: 9 } };
    expect(formatMoveForDisplay(m, p)).toBe("車 i0→i9");
  });

  it("한 측 병/졸은 '卒'로 표기한다", () => {
    const piece: Piece = { type: "soldier", side: "han" };
    const move: Move = { from: { file: 4, rank: 3 }, to: { file: 4, rank: 4 } };
    expect(formatMoveForDisplay(move, piece)).toBe("卒 e3→e4");
  });
});
