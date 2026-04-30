import { describe, it, expect } from "bun:test";
import { capturedBy, CAPTURE_ORDER } from "./captures";
import { createInitialState, makeMove } from "./engine";

describe("capturedBy", () => {
  it("returns zeros on initial board", () => {
    const state = createInitialState();
    const result = capturedBy(state.board, "w");
    for (const type of CAPTURE_ORDER) {
      expect(result[type]).toBe(0);
    }
  });

  it("counts a captured pawn", () => {
    let state = createInitialState();
    // e2-e4
    state = makeMove(state, { from: "e2", to: "e4" })!;
    // d7-d5
    state = makeMove(state, { from: "d7", to: "d5" })!;
    // e4xd5 (capture)
    state = makeMove(state, { from: "e4", to: "d5" })!;
    const result = capturedBy(state.board, "w");
    expect(result.p).toBe(1);
    expect(result.q).toBe(0);
  });

  it("counts captures from both sides independently", () => {
    let state = createInitialState();
    // e2-e4
    state = makeMove(state, { from: "e2", to: "e4" })!;
    // d7-d5
    state = makeMove(state, { from: "d7", to: "d5" })!;
    // e4xd5
    state = makeMove(state, { from: "e4", to: "d5" })!;
    // White captured 1 black pawn
    expect(capturedBy(state.board, "w").p).toBe(1);
    // Black captured nothing
    expect(capturedBy(state.board, "b").p).toBe(0);
  });
});
