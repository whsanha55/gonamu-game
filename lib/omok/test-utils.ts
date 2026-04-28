// lib/omok/test-utils.ts

import type { Board, Cell, GameState, Stone } from "./types";
import { createBoard } from "./engine";

export function pos(row: number, col: number) {
  return { row, col };
}

export function makeBoard(
  ...placements: ReadonlyArray<[number, number, Stone]>
): Board {
  const b: Cell[][] = createBoard().map((row) => [...row]);
  for (const [row, col, stone] of placements) {
    b[row]![col] = stone;
  }
  return b as Board;
}

export function stateOf(board: Board, turn: Stone = 1): GameState {
  return {
    board,
    turn,
    lastMove: null,
    moveCount: 0,
    outcome: null,
    history: [],
  };
}
