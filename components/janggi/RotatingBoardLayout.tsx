"use client";

import { useBoardMode } from "@/hooks/useBoardMode";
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
  /** 주어지면 turn에 따른 회전 대신 이 시점으로 고정 (멀티플레이/관전). */
  perspective?: Side;
}

export function RotatingBoardLayout({
  state,
  selectedSquare,
  legalMoves,
  onSquareClick,
  onResign,
  onRestart,
  perspective,
}: RotatingBoardLayoutProps) {
  const { rotationOn } = useBoardMode();
  const shouldRotate = perspective
    ? perspective === "han"
    : rotationOn && state.turn === "han";
  const animate = perspective ? false : rotationOn;
  const disabled = state.outcome !== null;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          padding: 12,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            // 보드 viewBox 비율(파일 9 × 행 10 + padding) 유지하면서 부모 box 안에 fit
            aspectRatio: "568 / 624",
            maxHeight: "100%",
            maxWidth: "100%",
            height: "100%",
            display: "flex",
          }}
        >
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
      </div>
      <TurnBar state={state} onResign={onResign} onRestart={onRestart} />
    </div>
  );
}
