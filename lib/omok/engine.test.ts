// lib/omok/engine.test.ts

import { describe, expect, it } from "vitest";
import { cellAt, checkWin, createBoard, createInitialState, isValidPosition, oppositeStone, placeStone, isDraw, SIZE, encodeOmokMove, decodeOmokMove } from "./engine";
import type { GameState, Stone } from "./types";
import { makeBoard, pos, stateOf } from "./test-utils";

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

describe("checkWin", () => {
  it("가로 5목 승리", () => {
    const board = makeBoard(
      [7, 3, 1], [7, 4, 1], [7, 5, 1], [7, 6, 1], [7, 7, 1],
    );
    const result = checkWin(board, pos(7, 5));
    expect(result).not.toBeNull();
    expect(result!.winner).toBe(1);
    expect(result!.positions.length).toBe(5);
  });

  it("세로 5목 승리", () => {
    const board = makeBoard(
      [3, 7, 2], [4, 7, 2], [5, 7, 2], [6, 7, 2], [7, 7, 2],
    );
    const result = checkWin(board, pos(5, 7));
    expect(result).not.toBeNull();
    expect(result!.winner).toBe(2);
  });

  it("대각선(↘) 5목 승리", () => {
    const board = makeBoard(
      [0, 0, 1], [1, 1, 1], [2, 2, 1], [3, 3, 1], [4, 4, 1],
    );
    const result = checkWin(board, pos(2, 2));
    expect(result).not.toBeNull();
    expect(result!.winner).toBe(1);
  });

  it("대각선(↗) 5목 승리", () => {
    const board = makeBoard(
      [10, 5, 2], [11, 4, 2], [12, 3, 2], [13, 2, 2], [14, 1, 2],
    );
    const result = checkWin(board, pos(12, 3));
    expect(result).not.toBeNull();
    expect(result!.winner).toBe(2);
  });

  it("4개는 승리 아님", () => {
    const board = makeBoard(
      [7, 3, 1], [7, 4, 1], [7, 5, 1], [7, 6, 1],
    );
    expect(checkWin(board, pos(7, 5))).toBeNull();
  });

  it("6목 이상도 승리", () => {
    const board = makeBoard(
      [7, 2, 1], [7, 3, 1], [7, 4, 1], [7, 5, 1], [7, 6, 1], [7, 7, 1],
    );
    const result = checkWin(board, pos(7, 5));
    expect(result).not.toBeNull();
    expect(result!.positions.length).toBe(6);
  });

  it("빈칸에서는 null", () => {
    const board = createBoard();
    expect(checkWin(board, pos(7, 7))).toBeNull();
  });
});

describe("placeStone", () => {
  it("빈칸에 착수 성공", () => {
    const state = createInitialState();
    const next = placeStone(state, pos(7, 7));
    expect(next).not.toBeNull();
    expect(next!.board[7]![7]).toBe(1);
    expect(next!.turn).toBe(2);
    expect(next!.moveCount).toBe(1);
    expect(next!.lastMove).toEqual(pos(7, 7));
  });

  it("이미 돌이 있는 칸에 착수 시 null", () => {
    const state = createInitialState();
    const first = placeStone(state, pos(7, 7));
    const second = placeStone(first!, pos(7, 7));
    expect(second).toBeNull();
  });

  it("게임 종료 후 착수 시 null", () => {
    const board = makeBoard(
      [7, 3, 1], [7, 4, 1], [7, 5, 1], [7, 6, 1],
    );
    const state: GameState = {
      board,
      turn: 1,
      lastMove: pos(7, 6),
      moveCount: 4,
      outcome: null,
      history: [pos(7, 3), pos(7, 4), pos(7, 5), pos(7, 6)],
    };
    const won = placeStone(state, pos(7, 7));
    expect(won).not.toBeNull();
    expect(won!.outcome).not.toBeNull();
    expect(won!.outcome!.winner).toBe(1);

    const after = placeStone(won!, pos(0, 0));
    expect(after).toBeNull();
  });

  it("착수 후 턴이 교대된다", () => {
    const state = createInitialState();
    const first = placeStone(state, pos(7, 7))!;
    expect(first.turn).toBe(2);
    const second = placeStone(first, pos(0, 0))!;
    expect(second.turn).toBe(1);
  });

  it("history에 착수 위치가 누적된다", () => {
    const state = createInitialState();
    const first = placeStone(state, pos(7, 7))!;
    const second = placeStone(first, pos(0, 0))!;
    expect(second.history).toEqual([pos(7, 7), pos(0, 0)]);
  });

  it("승리 시 turn이 바뀌지 않는다", () => {
    const board = makeBoard(
      [7, 3, 1], [7, 4, 1], [7, 5, 1], [7, 6, 1],
    );
    const state = stateOf(board, 1);
    const won = placeStone(state, pos(7, 7));
    expect(won!.turn).toBe(1);
    expect(won!.outcome!.winner).toBe(1);
  });
});

describe("isDraw", () => {
  it("보드가 꽉 차고 승부가 나지 않으면 무승부", () => {
    const placements: [number, number, Stone][] = [];
    for (let r = 0; r < 15; r++) {
      for (let c = 0; c < 15; c++) {
        placements.push([r, c, ((r + c) % 2 + 1) as Stone]);
      }
    }
    const board = makeBoard(...placements);
    const state: GameState = {
      board,
      turn: 1,
      lastMove: pos(14, 14),
      moveCount: 225,
      outcome: null,
      history: [],
    };
    expect(isDraw(state)).toBe(true);
  });

  it("진행 중이면 무승부 아님", () => {
    const state = createInitialState();
    expect(isDraw(state)).toBe(false);
  });

  it("승리가 있으면 무승부 아님", () => {
    const board = makeBoard(
      [7, 3, 1], [7, 4, 1], [7, 5, 1], [7, 6, 1], [7, 7, 1],
    );
    const state: GameState = {
      board,
      turn: 1,
      lastMove: pos(7, 7),
      moveCount: 5,
      outcome: { winner: 1, positions: [pos(7, 3), pos(7, 4), pos(7, 5), pos(7, 6), pos(7, 7)] },
      history: [],
    };
    expect(isDraw(state)).toBe(false);
  });
});

describe("encodeOmokMove / decodeOmokMove", () => {
  it("좌표를 인코딩/디코딩한다", () => {
    const p = pos(7, 3);
    const encoded = encodeOmokMove(p);
    expect(encoded).toBe("7,3");
    expect(decodeOmokMove(encoded)).toEqual(p);
  });

  it("원점", () => {
    expect(encodeOmokMove(pos(0, 0))).toBe("0,0");
    expect(decodeOmokMove("0,0")).toEqual(pos(0, 0));
  });

  it("끝점", () => {
    expect(encodeOmokMove(pos(14, 14))).toBe("14,14");
    expect(decodeOmokMove("14,14")).toEqual(pos(14, 14));
  });

  it("잘못된 형식은 에러", () => {
    expect(() => decodeOmokMove("abc")).toThrow();
    expect(() => decodeOmokMove("7")).toThrow();
  });
});
