import { fileToChar } from "./game.js";
import type { Move, Piece, PieceType, Side } from "./types.js";

const PIECE_GLYPH: Record<Side, Record<PieceType, string>> = {
  han: {
    king: "漢",
    guard: "士",
    elephant: "象",
    horse: "馬",
    chariot: "車",
    cannon: "包",
    soldier: "卒",
  },
  cho: {
    king: "楚",
    guard: "士",
    elephant: "象",
    horse: "馬",
    chariot: "車",
    cannon: "砲",
    soldier: "兵",
  },
};

export function glyphFor(piece: Piece): string {
  return PIECE_GLYPH[piece.side][piece.type];
}

export function formatSquare(sq: { file: number; rank: number }): string {
  return `${fileToChar(sq.file)}${sq.rank}`;
}

export function formatMoveForDisplay(move: Move, piece: Piece): string {
  return `${glyphFor(piece)} ${formatSquare(move.from)}→${formatSquare(move.to)}`;
}

export { PIECE_GLYPH };
