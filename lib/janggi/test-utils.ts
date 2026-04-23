import { BOARD_SIZE, FILES, sq } from "./board.js";
import type { Board, GameState, Move, Piece, PieceType, Side, Square, Setup } from "./types.js";
import { DEFAULT_SETUP } from "./types.js";

type Spec = Readonly<{ type: PieceType; side: Side; at: [number, number] }>;

export function makeBoard(...specs: Spec[]): Board {
  const b: (Piece | null)[] = Array.from({ length: BOARD_SIZE }, () => null);
  for (const s of specs) {
    const [f, r] = s.at;
    b[r * FILES + f] = { type: s.type, side: s.side };
  }
  return b;
}

export const S = (file: number, rank: number): Square => sq(file, rank);

export function piece(type: PieceType, side: Side, file: number, rank: number): Spec {
  return { type, side, at: [file, rank] };
}

export function hasMove(moves: Move[], toFile: number, toRank: number): boolean {
  return moves.some((m) => m.to.file === toFile && m.to.rank === toRank);
}

export function moveCount(moves: Move[]): number {
  return moves.length;
}

// 임의 보드로 GameState 생성 (테스트 전용)
export function stateOf(
  board: Board,
  turn: Side,
  setup: Setup = DEFAULT_SETUP,
): GameState {
  return { setup, board, turn, history: [], outcome: null };
}
