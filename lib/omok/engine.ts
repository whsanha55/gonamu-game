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

const DIRECTIONS: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

export function checkWin(board: Board, pos: Position): Outcome | null {
  const stone = board[pos.row]![pos.col]!;
  if (stone === 0) return null;

  for (const [dr, dc] of DIRECTIONS) {
    const positions: Position[] = [pos];

    for (let i = 1; i < SIZE; i++) {
      const nr = pos.row + dr * i;
      const nc = pos.col + dc * i;
      if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) break;
      if (board[nr]![nc] !== stone) break;
      positions.push({ row: nr, col: nc });
    }

    for (let i = 1; i < SIZE; i++) {
      const nr = pos.row - dr * i;
      const nc = pos.col - dc * i;
      if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) break;
      if (board[nr]![nc] !== stone) break;
      positions.push({ row: nr, col: nc });
    }

    if (positions.length >= 5) {
      return { winner: stone, positions };
    }
  }

  return null;
}

export function placeStone(state: GameState, pos: Position): GameState | null {
  if (state.outcome !== null) return null;
  if (!isValidPosition(pos)) return null;
  if (cellAt(state.board, pos) !== 0) return null;

  const nextBoard: Cell[][] = state.board.map((row) => [...row]);
  nextBoard[pos.row]![pos.col] = state.turn;
  const board = nextBoard as Board;

  const outcome = checkWin(board, pos);

  return {
    board,
    turn: outcome ? state.turn : oppositeStone(state.turn),
    lastMove: pos,
    moveCount: state.moveCount + 1,
    outcome,
    history: [...state.history, pos],
  };
}

export function isDraw(state: GameState): boolean {
  return state.moveCount === SIZE * SIZE && state.outcome === null;
}

export function encodeOmokMove(pos: Position): string {
  return `${pos.row},${pos.col}`;
}

export function decodeOmokMove(s: string): Position {
  const parts = s.split(",");
  if (parts.length !== 2) throw new Error(`잘못된 오목 수 형식: '${s}'`);
  const row = Number.parseInt(parts[0]!, 10);
  const col = Number.parseInt(parts[1]!, 10);
  if (Number.isNaN(row) || Number.isNaN(col)) {
    throw new Error(`잘못된 오목 수 형식: '${s}'`);
  }
  return { row, col };
}
