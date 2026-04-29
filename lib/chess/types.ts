export type Side = "w" | "b";

export type PieceType = "p" | "n" | "b" | "r" | "q" | "k";

export type Piece = Readonly<{ side: Side; type: PieceType }>;

export type Square = string;

export type Position = Readonly<{ row: number; col: number }>;

export type ChessMove = Readonly<{
  from: Square;
  to: Square;
  promotion?: "q" | "r" | "b" | "n";
}>;

export type Outcome = Readonly<{
  winner: Side | "draw";
  reason: "checkmate" | "stalemate" | "insufficient" | "threefold" | "fifty-move" | "resign";
}>;

export type GameState = Readonly<{
  fen: string;
  board: ReadonlyArray<ReadonlyArray<Piece | null>>;
  turn: Side;
  lastMove: ChessMove | null;
  inCheck: boolean;
  history: readonly ChessMove[];
  outcome: Outcome | null;
}>;
