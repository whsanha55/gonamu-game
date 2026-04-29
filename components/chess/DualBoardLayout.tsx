"use client";

import type { GameState, Side, ChessMove } from "@/lib/chess/types";
import { ChessBoardSvg } from "./ChessBoardSvg";
import { PlayerBar } from "./PlayerBar";

export interface DualBoardLayoutProps {
  state: GameState;
  selectedSquare: string | null;
  legalMoves: readonly string[];
  onCellClick: (row: number, col: number) => void;
  onResign: () => void;
}

interface SidePanelProps {
  state: GameState;
  selectedSquare: string | null;
  legalMoves: readonly string[];
  onCellClick: (row: number, col: number) => void;
  onResign: () => void;
  shouldRotate: boolean;
}

function SidePanel({
  state,
  selectedSquare,
  legalMoves,
  onCellClick,
  onResign,
  shouldRotate,
}: SidePanelProps) {
  const viewpoint: Side = shouldRotate ? "b" : "w";
  const disabled = state.outcome !== null || state.turn !== viewpoint;
  const viewSelected = disabled ? null : selectedSquare;
  const viewLegalMoves = disabled ? [] : legalMoves;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <PlayerBar state={state} side={viewpoint} onResign={onResign} />
      <div
        style={{
          transform: shouldRotate ? "rotate(180deg)" : undefined,
        }}
      >
        <ChessBoardSvg
          board={state.board}
          turn={state.turn}
          lastMove={state.lastMove}
          inCheck={state.inCheck}
          selectedSquare={viewSelected}
          legalMoves={viewLegalMoves}
          disabled={disabled}
          onCellClick={onCellClick}
        />
      </div>
    </div>
  );
}

export function DualBoardLayout({
  state,
  selectedSquare,
  legalMoves,
  onCellClick,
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
        onCellClick={onCellClick}
        onResign={onResign}
        shouldRotate={false}
      />
      <SidePanel
        state={state}
        selectedSquare={selectedSquare}
        legalMoves={legalMoves}
        onCellClick={onCellClick}
        onResign={onResign}
        shouldRotate={true}
      />
    </div>
  );
}
