"use client";

import type { GameState, Side, ChessMove } from "@/lib/chess/types";
import { ChessBoardSvg } from "./ChessBoardSvg";
import { TurnBar } from "./TurnBar";

export interface RotatingBoardLayoutProps {
  state: GameState;
  selectedSquare: string | null;
  legalMoves: readonly string[];
  onCellClick: (row: number, col: number) => void;
  onResign: () => void;
  onRestart: () => void;
  perspective?: Side;
  mySide?: Side;
}

export function RotatingBoardLayout({
  state,
  selectedSquare,
  legalMoves,
  onCellClick,
  onResign,
  onRestart,
  perspective,
  mySide,
}: RotatingBoardLayoutProps) {
  const flipped = perspective === "b";
  const disabled = state.outcome !== null;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          minWidth: 0,
          padding: 12,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            aspectRatio: "1 / 1",
            height: "100%",
            maxWidth: "100%",
          }}
        >
          <ChessBoardSvg
            board={state.board}
            turn={state.turn}
            lastMove={state.lastMove}
            inCheck={state.inCheck}
            selectedSquare={selectedSquare}
            legalMoves={legalMoves}
            disabled={disabled}
            flipped={flipped}
            onCellClick={onCellClick}
          />
        </div>
      </div>
      <TurnBar state={state} onResign={onResign} onRestart={onRestart} mySide={mySide} />
    </div>
  );
}
