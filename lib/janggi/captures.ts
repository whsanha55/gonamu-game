import type { GameState, PieceType, Side } from "./types";

export const CAPTURE_ORDER: readonly PieceType[] = [
  "chariot",
  "cannon",
  "horse",
  "elephant",
  "guard",
  "soldier",
];

export function capturedBy(
  state: GameState,
  side: Side,
): Record<PieceType, number> {
  const counts: Record<PieceType, number> = {
    king: 0,
    guard: 0,
    elephant: 0,
    horse: 0,
    chariot: 0,
    cannon: 0,
    soldier: 0,
  };
  for (const h of state.history) {
    if (h.captured && h.piece.side === side) {
      counts[h.captured.type] += 1;
    }
  }
  return counts;
}
