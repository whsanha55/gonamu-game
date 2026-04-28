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
            // 보드 viewBox 비율(파일 9 × 행 10 + padding) 유지하면서 부모 box 안에 fit.
            // height/width를 둘 다 100%로 시작하지 않는 게 핵심 — aspect-ratio + max-* 조합으로
            // 가로/세로 중 더 빠듯한 쪽에 맞춰 비율 보존.
            aspectRatio: "568 / 624",
            height: "100%",
            maxWidth: "100%",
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
