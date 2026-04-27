"use client";

import { useBoardMode } from "@/hooks/useBoardMode";
import type { GameState, Move, Square } from "@/lib/janggi/types";
import { JanggiBoardSvg } from "./JanggiBoardSvg";
import { TurnBar } from "./TurnBar";

export interface RotatingBoardLayoutProps {
  state: GameState;
  selectedSquare: Square | null;
  legalMoves: Move[];
  onSquareClick: (sq: Square) => void;
  onResign: () => void;
  onRestart: () => void;
}

export function RotatingBoardLayout({
  state,
  selectedSquare,
  legalMoves,
  onSquareClick,
  onResign,
  onRestart,
}: RotatingBoardLayoutProps) {
  const { rotationOn } = useBoardMode();
  const shouldRotate = rotationOn && state.turn === "han";
  const animate = rotationOn;
  const disabled = state.outcome !== null;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ flex: 1, padding: 12 }}>
        <JanggiBoardSvg
          board={state.board}
          shouldRotate={shouldRotate}
          animate={animate}
          selectedSquare={selectedSquare}
          legalMoves={legalMoves}
          disabled={disabled}
          onSquareClick={onSquareClick}
        />
      </div>
      <TurnBar state={state} onResign={onResign} onRestart={onRestart} />
    </div>
  );
}
