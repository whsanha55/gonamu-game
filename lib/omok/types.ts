// lib/omok/types.ts

export type Stone = 1 | 2; // 1=흑, 2=백

export type Cell = 0 | Stone; // 0=빈칸

export type Board = ReadonlyArray<ReadonlyArray<Cell>>;

export type Position = Readonly<{ row: number; col: number }>;

export type Outcome = Readonly<{
  winner: Stone;
  positions: readonly Position[];
}>;

export type GameState = Readonly<{
  board: Board;
  turn: Stone;
  lastMove: Position | null;
  moveCount: number;
  outcome: Outcome | null;
  history: readonly Position[];
}>;