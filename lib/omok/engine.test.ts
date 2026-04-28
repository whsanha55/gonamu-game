// lib/omok/engine.test.ts

import { describe, expect, it } from "vitest";
import { cellAt, createBoard, createInitialState, isValidPosition, oppositeStone, SIZE } from "./engine";
import { makeBoard, pos } from "./test-utils";

describe("createBoard", () => {
  it("15×15 보드를 생성한다", () => {
    const board = createBoard();
    expect(board.length).toBe(15);
    for (const row of board) {
      expect(row.length).toBe(15);
    }
  });

  it("모든 칸이 0이다", () => {
    const board = createBoard();
    for (const row of board) {
      for (const cell of row) {
        expect(cell).toBe(0);
      }
    }
  });
});

describe("createInitialState", () => {
  it("흑(1)이 먼저 시작한다", () => {
    const state = createInitialState();
    expect(state.turn).toBe(1);
  });

  it("outcome은 null이다", () => {
    const state = createInitialState();
    expect(state.outcome).toBeNull();
  });

  it("moveCount는 0이다", () => {
    const state = createInitialState();
    expect(state.moveCount).toBe(0);
  });
});

describe("isValidPosition", () => {
  it("정상 범위 내 좌표", () => {
    expect(isValidPosition(pos(0, 0))).toBe(true);
    expect(isValidPosition(pos(14, 14))).toBe(true);
    expect(isValidPosition(pos(7, 7))).toBe(true);
  });

  it("범위 밖 좌표", () => {
    expect(isValidPosition(pos(-1, 0))).toBe(false);
    expect(isValidPosition(pos(0, 15))).toBe(false);
    expect(isValidPosition(pos(15, 0))).toBe(false);
  });
});

describe("cellAt", () => {
  it("지정한 위치의 값을 읽는다", () => {
    const board = makeBoard([3, 4, 1], [5, 6, 2]);
    expect(cellAt(board, pos(3, 4))).toBe(1);
    expect(cellAt(board, pos(5, 6))).toBe(2);
    expect(cellAt(board, pos(0, 0))).toBe(0);
  });
});

describe("oppositeStone", () => {
  it("흑→백, 백→흑", () => {
    expect(oppositeStone(1)).toBe(2);
    expect(oppositeStone(2)).toBe(1);
  });
});
