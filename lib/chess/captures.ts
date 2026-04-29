import type { PieceType, Side } from "./types";

export const CAPTURE_ORDER: readonly PieceType[] = [
  "q",
  "r",
  "b",
  "n",
  "p",
];

const INITIAL_COUNTS: Record<PieceType, number> = {
  q: 1,
  r: 2,
  b: 2,
  n: 2,
  p: 8,
  k: 0,
};

type PieceCounts = Record<PieceType, number>;

function countOnBoard(board: ReadonlyArray<ReadonlyArray<{ side: Side; type: PieceType } | null>>): PieceCounts {
  const counts: PieceCounts = { k: 0, q: 0, r: 0, b: 0, n: 0, p: 0 };
  for (const row of board) {
    for (const cell of row) {
      if (cell) counts[cell.type]++;
    }
  }
  return counts;
}

export function capturedBy(
  board: ReadonlyArray<ReadonlyArray<{ side: Side; type: PieceType } | null>>,
  capturer: Side,
): PieceCounts {
  const current = countOnBoard(board);
  const opponent: Side = capturer === "w" ? "b" : "w";
  const result: PieceCounts = { k: 0, q: 0, r: 0, b: 0, n: 0, p: 0 };

  for (const type of CAPTURE_ORDER) {
    const initial = INITIAL_COUNTS[type];
    const remaining = current[type];
    // Count how many of opponent's pieces are missing — those were captured by `capturer`
    // We need to separate by side, but countOnBoard doesn't. Let's redo this.
    result[type] = 0;
  }

  // Recount with side awareness
  const opponentCounts: PieceCounts = { k: 0, q: 0, r: 0, b: 0, n: 0, p: 0 };
  for (const row of board) {
    for (const cell of row) {
      if (cell && cell.side === opponent) opponentCounts[cell.type]++;
    }
  }

  for (const type of CAPTURE_ORDER) {
    result[type] = INITIAL_COUNTS[type] - opponentCounts[type];
  }

  return result;
}
