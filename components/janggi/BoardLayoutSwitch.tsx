"use client";

import { useBoardMode } from "@/hooks/useBoardMode";
import type { GameState, Move, Square } from "@/lib/janggi/types";
import { DualBoardLayout } from "./DualBoardLayout";
import { RotatingBoardLayout } from "./RotatingBoardLayout";

export interface BoardLayoutSwitchProps {
  state: GameState;
  selectedSquare: Square | null;
  legalMoves: Move[];
  onSquareClick: (sq: Square) => void;
  onResign: () => void;
  onRestart: () => void;
}

export function BoardLayoutSwitch({
  state,
  selectedSquare,
  legalMoves,
  onSquareClick,
  onResign,
  onRestart,
}: BoardLayoutSwitchProps) {
  const { effective } = useBoardMode();

  if (effective === "dual") {
    return (
      <DualBoardLayout
        state={state}
        selectedSquare={selectedSquare}
        legalMoves={legalMoves}
        onSquareClick={onSquareClick}
        onResign={onResign}
      />
    );
  }

  return (
    <RotatingBoardLayout
      state={state}
      selectedSquare={selectedSquare}
      legalMoves={legalMoves}
      onSquareClick={onSquareClick}
      onResign={onResign}
      onRestart={onRestart}
      rotateOnTurn={effective === "single-rotate"}
    />
  );
}
