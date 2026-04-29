import { Chess } from "chess.js";
import type {
  ChessMove,
  GameState,
  Outcome,
  Piece,
  Position,
  Side,
  Square,
} from "./types";

const INITIAL_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

function getOutcome(chess: Chess): Outcome | null {
  if (chess.isCheckmate()) {
    return { winner: oppositeSide(chess.turn() as Side), reason: "checkmate" };
  }
  if (chess.isStalemate()) {
    return { winner: "draw", reason: "stalemate" };
  }
  if (chess.isThreefoldRepetition()) {
    return { winner: "draw", reason: "threefold" };
  }
  if (chess.isDraw()) {
    if (chess.isInsufficientMaterial()) {
      return { winner: "draw", reason: "insufficient" };
    }
    return { winner: "draw", reason: "fifty-move" };
  }
  return null;
}

function oppositeSide(side: Side): Side {
  return side === "w" ? "b" : "w";
}

function boardToArray(chess: Chess): ReadonlyArray<ReadonlyArray<Piece | null>> {
  const board = chess.board(); // Returns Piece[][] | null
  if (!board) {
    return Array(8).fill(null).map(() => Array(8).fill(null));
  }

  // chess.board() returns board[0] = rank 8, board[7] = rank 1
  // We need board[0] = rank 1, board[7] = rank 8
  // So we reverse the rows
  return board.slice().reverse().map((row) =>
    row.map((square) => {
      if (!square) return null;
      return {
        type: square.type as Piece["type"],
        side: square.color as Side,
      };
    })
  );
}

export function createInitialState(): GameState {
  const chess = new Chess();
  const fen = chess.fen();

  return {
    fen,
    board: boardToArray(chess),
    turn: chess.turn() as Side,
    lastMove: null,
    inCheck: false,
    history: [],
    outcome: null,
  };
}

export function makeMove(state: GameState, move: ChessMove): GameState | null {
  const chess = new Chess(state.fen);

  let result: ReturnType<Chess["move"]>;

  // Try the move as specified
  try {
    result = chess.move({
      from: move.from,
      to: move.to,
      promotion: move.promotion,
    });
  } catch {
    // Invalid move throws
    result = null;
  }

  // Auto queen: if move fails without promotion, check if it's a pawn reaching rank 1 or 8
  if (!result && !move.promotion) {
    const piece = chess.get(move.from);
    if (piece && piece.type === "p") {
      const toRank = parseInt(move.to[1], 10);
      if ((piece.color === "w" && toRank === 8) || (piece.color === "b" && toRank === 1)) {
        try {
          result = chess.move({
            from: move.from,
            to: move.to,
            promotion: "q",
          });
        } catch {
          result = null;
        }
      }
    }
  }

  if (!result) {
    return null;
  }

  const chessMove: ChessMove = {
    from: result.from,
    to: result.to,
    promotion: result.promotion as ChessMove["promotion"] | undefined,
  };

  return {
    fen: chess.fen(),
    board: boardToArray(chess),
    turn: chess.turn() as Side,
    lastMove: chessMove,
    inCheck: chess.isCheck(),
    history: [...state.history, chessMove],
    outcome: getOutcome(chess),
  };
}

export function legalMovesFrom(state: GameState, square: Square): readonly Square[] {
  const chess = new Chess(state.fen);
  const moves = chess.moves({ square, verbose: true });

  return moves.map((m) => m.to);
}

export function pieceAt(state: GameState, square: Square): Piece | null {
  return state.board[parseInt(square[1], 10) - 1][square.charCodeAt(0) - 97] ?? null;
}

export function squareToPos(sq: Square): Position {
  return {
    row: parseInt(sq[1], 10) - 1,
    col: sq.charCodeAt(0) - 97, // 'a' = 97
  };
}

export function posToSquare(pos: Position): Square {
  return String.fromCharCode(97 + pos.col) + (pos.row + 1);
}

export function encodeChessMove(move: ChessMove): string {
  if (move.promotion) {
    return `${move.from}${move.to}${move.promotion}`;
  }
  return `${move.from}${move.to}`;
}

export function decodeChessMove(s: string): ChessMove {
  if (s.length === 4) {
    return { from: s.slice(0, 2), to: s.slice(2, 4) };
  }
  if (s.length === 5) {
    return {
      from: s.slice(0, 2),
      to: s.slice(2, 4),
      promotion: s[4] as ChessMove["promotion"],
    };
  }
  throw new Error(`Invalid chess move string: '${s}'`);
}
