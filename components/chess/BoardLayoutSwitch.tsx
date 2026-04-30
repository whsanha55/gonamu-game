"use client";

import { useBoardMode } from "@/hooks/useBoardMode";
import type { GameState, Side, ChessMove } from "@/lib/chess/types";
import { DualBoardLayout } from "./DualBoardLayout";
import { RotatingBoardLayout } from "./RotatingBoardLayout";

export interface BoardLayoutSwitchProps {
  state: GameState;
  selectedSquare: string | null;
  legalMoves: readonly string[];
  onCellClick: (row: number, col: number) => void;
  onResign: () => void;
  onRestart: () => void;
  perspective?: Side;
  mySide?: Side;
}

export function BoardLayoutSwitch({
  state,
  selectedSquare,
  legalMoves,
  onCellClick,
  onResign,
  onRestart,
  perspective,
  mySide,
}: BoardLayoutSwitchProps) {
  const { effective } = useBoardMode();

  if (!perspective && effective === "dual") {
    return (
      <DualBoardLayout
        state={state}
        selectedSquare={selectedSquare}
        legalMoves={legalMoves}
        onCellClick={onCellClick}
        onResign={onResign}
      />
    );
  }

  return (
    <RotatingBoardLayout
      state={state}
      selectedSquare={selectedSquare}
      legalMoves={legalMoves}
      onCellClick={onCellClick}
      onResign={onResign}
      onRestart={onRestart}
      perspective={perspective}
      mySide={mySide}
    />
  );
}
