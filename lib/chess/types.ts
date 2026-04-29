// lib/chess/types.ts

export type Side = "w" | "b"; // w=white, b=black

export type PieceType = "p" | "n" | "b" | "r" | "q" | "k";

export type Piece = Readonly<{ type: PieceType; side: Side }>;

export type Square = string; // standard algebraic notation: "a1", "h8", etc.

export type Move = Readonly<{
  from: Square;
  to: Square;
  promotion?: PieceType;
}>;

export type HistoryEntry = Readonly<{
  move: Move;
  fen: string;
}>;

export type Outcome =
  | Readonly<{ kind: "checkmate"; winner: Side }>
  | Readonly<{ kind: "stalemate" }>
  | Readonly<{ kind: "threefold_repetition" }>
  | Readonly<{ kind: "fifty_move_rule" }>
  | Readonly<{ kind: "insufficient_material" }>
  | Readonly<{ kind: "resign"; winner: Side }>;

export type GameState = Readonly<{
  fen: string;
  turn: Side;
  history: ReadonlyArray<HistoryEntry>;
  outcome: Outcome | null;
}>;
