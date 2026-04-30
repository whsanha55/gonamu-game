"use client";

import type { ReactNode } from "react";
import { BoardLayoutSwitch } from "./BoardLayoutSwitch";
import { MoveList } from "./MoveList";
import { useChessGame, type ChessMultiplayer } from "@/hooks/useChessGame";

export interface ChessBoardGameProps {
  chatSlot?: ReactNode;
  multiplayer?: ChessMultiplayer;
}

function reasonText(reason: string): string {
  switch (reason) {
    case "checkmate": return "체크메이트";
    case "stalemate": return "스테일메이트";
    case "insufficient": return "기물 부족";
    case "threefold": return "3회 반복";
    case "fifty-move": return "50수 규칙";
    case "resign": return "기권";
    default: return reason;
  }
}

export function ChessBoardGame({ chatSlot, multiplayer }: ChessBoardGameProps) {
  const { state, phase, selectedSquare, legalMoves, handleCellClick, reset } = useChessGame(multiplayer);

  if (!state) return null;

  const outcomeBanner = state.outcome
    ? state.outcome.winner === "draw"
      ? `무승부 (${reasonText(state.outcome.reason)})`
      : `${state.outcome.winner === "w" ? "백" : "흑"} 승리! (${reasonText(state.outcome.reason)})`
    : null;

  const mySide = multiplayer?.mySide
    ?? (multiplayer?.myRole && multiplayer.myRole !== "spectator"
      ? multiplayer.myRole === "cho" ? "w" as const : "b" as const
      : undefined);

  return (
    <div className="chess-room-body">
      <main className="chess-room-main">
        {state.outcome && (
          <div
            role="status"
            style={{
              padding: "10px 14px",
              borderRadius: 8,
              background: "var(--ink)",
              color: "var(--bg)",
              fontWeight: 600,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
            }}
          >
            <span>{outcomeBanner}</span>
            {!multiplayer && (
              <button type="button" className="btn xs" onClick={reset}>
                다시 시작
              </button>
            )}
          </div>
        )}
        <BoardLayoutSwitch
          state={state}
          selectedSquare={selectedSquare}
          legalMoves={legalMoves}
          onCellClick={handleCellClick}
          onResign={() => multiplayer?.callbacks.onResign()}
          onRestart={reset}
          perspective={mySide}
          mySide={mySide}
        />
      </main>
      <aside className="chess-room-aside">
        <div className="chess-room-aside-movelist">
          <MoveList state={state} />
        </div>
        {chatSlot && <div className="chess-room-aside-chat">{chatSlot}</div>}
      </aside>
    </div>
  );
}
