"use client";

import { useBoardMode } from "@/hooks/useBoardMode";
import type { GameState, Move, Side, Square } from "@/lib/janggi/types";
import { DualBoardLayout } from "./DualBoardLayout";
import { RotatingBoardLayout } from "./RotatingBoardLayout";

export interface BoardLayoutSwitchProps {
  state: GameState;
  selectedSquare: Square | null;
  legalMoves: Move[];
  onSquareClick: (sq: Square) => void;
  onResign: () => void;
  onRestart: () => void;
  /** 멀티플레이/관전 등 내 시점이 고정된 경우. 주어지면 dual을 무시하고 single + 해당 시점으로 고정 회전. */
  perspective?: Side;
}

export function BoardLayoutSwitch({
  state,
  selectedSquare,
  legalMoves,
  onSquareClick,
  onResign,
  onRestart,
  perspective,
}: BoardLayoutSwitchProps) {
  const { effective } = useBoardMode();

  if (!perspective && effective === "dual") {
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
      perspective={perspective}
    />
  );
}
