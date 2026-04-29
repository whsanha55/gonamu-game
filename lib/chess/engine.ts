// lib/chess/engine.ts

import { Chess } from "chess.js";
import type {
  GameState,
  HistoryEntry,
  Move,
  Outcome,
  Piece,
  PieceType,
  Side,
  Square,
} from "./types";

const INITIAL_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export function createInitialState(): GameState {
  return {
    fen: INITIAL_FEN,
    turn: "w",
    history: [],
    outcome: null,
  };
}

export function loadFen(fen: string): Chess {
  const chess = new Chess();
  chess.load(fen);
  return chess;
}

export function sideToTurn(side: Side): "w" | "b" {
  return side;
}

export function oppositeSide(side: Side): Side {
  return side === "w" ? "b" : "w";
}

export function getOutcome(chess: Chess): Outcome | null {
  if (chess.isCheckmate()) {
    return { kind: "checkmate", winner: oppositeSide(chess.turn() as Side) };
  }
  if (chess.isStalemate()) {
    return { kind: "stalemate" };
  }
  if (chess.isThreefoldRepetition()) {
    return { kind: "threefold_repetition" };
  }
  if (chess.isDraw()) {
    // chess.js의 isDraw()는 fifty-move rule, insufficient material 등을 모두 포함
    // 우선순위에 따라 분기
    if (chess.isInsufficientMaterial()) {
      return { kind: "insufficient_material" };
    }
    return { kind: "fifty_move_rule" };
  }
  return null;
}

export function makeMove(state: GameState, move: Move): GameState | null {
  if (state.outcome !== null) return null;

  const chess = loadFen(state.fen);

  let result: ReturnType<Chess["move"]>;

  // 폰이 마지막 랭크에 도달하는지 먼저 확인
  const piece = chess.get(move.from as Square);
  const toRank = move.to.charAt(1);
  const needsPromotion =
    piece &&
    piece.type === "p" &&
    ((piece.color === "w" && toRank === "8") ||
      (piece.color === "b" && toRank === "1"));

  // promotion이 필요하면 promotion 파라미터와 함께 시도
  if (needsPromotion && !move.promotion) {
    // 자동으로 퀸으로 승급
    try {
      result = chess.move({
        from: move.from,
        to: move.to,
        promotion: "q",
      });
      if (!result) return null;
    } catch {
      return null;
    }
  } else {
    // 일반적인 수 (promotion 이미 지정됐거나 필요 없음)
    try {
      result = chess.move({
        from: move.from,
        to: move.to,
        promotion: move.promotion,
      });
    } catch {
      // Invalid move throws in chess.js
      return null;
    }

    if (result === null) return null;
  }

  const fen = chess.fen();
  const turn = chess.turn() as Side;
  const outcome = getOutcome(chess);

  return {
    fen,
    turn,
    history: [
      ...state.history,
      {
        move: { from: result.from, to: result.to, promotion: result.promotion },
      } as HistoryEntry,
    ],
    outcome,
  };
}

export function isDraw(state: GameState): boolean {
  const chess = loadFen(state.fen);
  return chess.isDraw();
}

export function getLegalMoves(state: GameState): readonly Move[] {
  const chess = loadFen(state.fen);
  const moves = chess.moves({ verbose: true });

  return moves.map((m) => ({
    from: m.from,
    to: m.to,
    promotion: m.promotion,
  })) as Move[];
}

export function isCheck(state: GameState): boolean {
  const chess = loadFen(state.fen);
  return chess.isCheck();
}

export function isCheckmate(state: GameState): boolean {
  const chess = loadFen(state.fen);
  return chess.isCheckmate();
}

export function isStalemate(state: GameState): boolean {
  const chess = loadFen(state.fen);
  return chess.isStalemate();
}

export function isThreefoldRepetition(state: GameState): boolean {
  // Create a Chess instance and replay all moves to populate history
  const chess = new Chess();
  for (const entry of state.history) {
    try {
      chess.move(entry.move);
    } catch {
      // If move fails, skip it
      continue;
    }
  }
  // Now load the current FEN to set the final position
  chess.load(state.fen);
  return chess.isThreefoldRepetition();
}

export function isInsufficientMaterial(state: GameState): boolean {
  const chess = loadFen(state.fen);
  return chess.isInsufficientMaterial();
}

export function resign(state: GameState, winner: Side): GameState {
  return {
    ...state,
    outcome: { kind: "resign", winner },
  };
}

export function encodeChessMove(move: Move): string {
  if (move.promotion) {
    return `${move.from}-${move.to}-${move.promotion}`;
  }
  return `${move.from}-${move.to}`;
}

export function decodeChessMove(s: string): Move {
  const parts = s.split("-");
  if (parts.length === 2) {
    const [from, to] = parts as [Square, Square];
    return { from, to };
  }
  if (parts.length === 3) {
    const [from, to, promotion] = parts as [Square, Square, PieceType];
    return { from, to, promotion };
  }
  throw new Error(`잘못된 체스 수 형식: '${s}'`);
}

export function getPieceAt(state: GameState, square: Square): Piece | null {
  const chess = loadFen(state.fen);
  const piece = chess.get(square);
  if (!piece) return null;
  return {
    type: piece.type as PieceType,
    side: piece.color as Side,
  };
}
