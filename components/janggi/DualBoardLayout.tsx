"use client";

import type { GameState, Move, Square } from "@/lib/janggi/types";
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
  selectedSquare: Square | null;
  legalMoves: Move[];
  onSquareClick: (sq: Square) => void;
  onResign: () => void;
  shouldRotate: boolean;
}

function SidePanel({
  state,
  selectedSquare,
  legalMoves,
  onSquareClick,
  onResign,
  shouldRotate,
}: SidePanelProps) {
  const viewpoint = shouldRotate ? "han" : "cho";
  const disabled = state.outcome !== null || state.turn !== viewpoint;
  // 상대 측 보드에는 선택/합법 수 하이라이트를 숨긴다 (정보 누출 방지).
  const viewSelected = disabled ? null : selectedSquare;
  const viewLegalMoves = disabled ? [] : legalMoves;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <PlayerBar state={state} side={viewpoint} onResign={onResign} />
      <JanggiBoardSvg
        board={state.board}
        shouldRotate={shouldRotate}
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
        selectedSquare={selectedSquare}
        legalMoves={legalMoves}
        onSquareClick={onSquareClick}
        onResign={onResign}
        shouldRotate={false}
      />
      <SidePanel
        state={state}
        selectedSquare={selectedSquare}
        legalMoves={legalMoves}
        onSquareClick={onSquareClick}
        onResign={onResign}
        shouldRotate={true}
      />
    </div>
  );
}
