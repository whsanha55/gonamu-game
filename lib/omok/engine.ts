// lib/omok/engine.ts

import type { Board, Cell, GameState, Outcome, Position, Stone } from "./types";

export const SIZE = 15;

export function createBoard(): Board {
  return Array.from({ length: SIZE }, () =>
    Array.from<Cell>({ length: SIZE }).fill(0),
  );
}

export function createInitialState(): GameState {
  return {
    board: createBoard(),
    turn: 1,
    lastMove: null,
    moveCount: 0,
    outcome: null,
    history: [],
  };
}

export function isValidPosition(pos: Position): boolean {
  return pos.row >= 0 && pos.row < SIZE && pos.col >= 0 && pos.col < SIZE;
}

export function cellAt(board: Board, pos: Position): Cell {
  return board[pos.row]![pos.col]!;
}

export function oppositeStone(stone: Stone): Stone {
  return stone === 1 ? 2 : 1;
}
