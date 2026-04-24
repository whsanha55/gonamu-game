"use client";

import type { GameState, Move, Side, Square } from "@/lib/janggi/types";
import { JanggiBoardSvg } from "./JanggiBoardSvg";
import { PlayerBar } from "./PlayerBar";

export interface DualBoardLayoutProps {
  state: GameState;
  selectedSquare: Square | null;
  legalMoves: Move[];
  onSquareClick: (sq: Square) => void;
  onResign: () => void;
}

interface SidePanelProps {
  state: GameState;
  viewpoint: Side;
  selectedSquare: Square | null;
  legalMoves: Move[];
  onSquareClick: (sq: Square) => void;
  onResign: () => void;
}

function SidePanel({
  state,
  viewpoint,
  selectedSquare,
  legalMoves,
  onSquareClick,
  onResign,
}: SidePanelProps) {
  const disabled = state.outcome !== null || state.turn !== viewpoint;
  // 상대 측 보드에는 선택/합법 수 하이라이트를 숨긴다 (정보 누출 방지).
  const viewSelected = disabled ? null : selectedSquare;
  const viewLegalMoves = disabled ? [] : legalMoves;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <PlayerBar state={state} side={viewpoint} onResign={onResign} />
      <JanggiBoardSvg
        board={state.board}
        viewpoint={viewpoint}
        selectedSquare={viewSelected}
        legalMoves={viewLegalMoves}
        disabled={disabled}
        onSquareClick={onSquareClick}
      />
    </div>
  );
}

export function DualBoardLayout({
  state,
  selectedSquare,
  legalMoves,
  onSquareClick,
  onResign,
}: DualBoardLayoutProps) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 16,
      }}
    >
      <SidePanel
        state={state}
        viewpoint="cho"
        selectedSquare={selectedSquare}
        legalMoves={legalMoves}
        onSquareClick={onSquareClick}
        onResign={onResign}
      />
      <SidePanel
        state={state}
        viewpoint="han"
        selectedSquare={selectedSquare}
        legalMoves={legalMoves}
        onSquareClick={onSquareClick}
        onResign={onResign}
      />
    </div>
  );
}
