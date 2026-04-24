"use client";

import type { GameState, Move, Side, Square } from "@/lib/janggi/types";
import { JanggiBoardSvg } from "./JanggiBoardSvg";
import { TurnBar } from "./TurnBar";

export interface RotatingBoardLayoutProps {
  state: GameState;
  selectedSquare: Square | null;
  legalMoves: Move[];
  onSquareClick: (sq: Square) => void;
  onResign: () => void;
  onRestart: () => void;
  rotateOnTurn: boolean;
}

export function RotatingBoardLayout({
  state,
  selectedSquare,
  legalMoves,
  onSquareClick,
  onResign,
  onRestart,
  rotateOnTurn,
}: RotatingBoardLayoutProps) {
  const viewpoint: Side = rotateOnTurn ? state.turn : "han";
  const disabled = state.outcome !== null;
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ flex: 1, padding: 12 }}>
        <JanggiBoardSvg
          board={state.board}
          viewpoint={viewpoint}
          selectedSquare={selectedSquare}
          legalMoves={legalMoves}
          disabled={disabled}
          onSquareClick={onSquareClick}
          animateViewpointChange={rotateOnTurn}
        />
      </div>
      <TurnBar state={state} onResign={onResign} onRestart={onRestart} />
    </div>
  );
}
