"use client";

import type { ReactNode } from "react";
import { useJanggiGame } from "@/hooks/useJanggiGame";
import type { MultiplayerCallbacks, MyRole } from "@/hooks/useJanggiGame";
import type { GameState, Outcome } from "@/lib/janggi/types";
import { BoardLayoutSwitch } from "./BoardLayoutSwitch";
import { FormationSelector } from "./FormationSelector";
import { MoveList } from "./MoveList";

export interface JanggiBoardGameProps {
  /** 오른쪽 사이드바 하단에 끼워 넣을 슬롯 (보통 ChatPanel). */
  chatSlot?: ReactNode;
  multiplayer?: {
    gameState: GameState | null;
    callbacks: MultiplayerCallbacks;
    myRole: MyRole;
  };
}

function outcomeBanner(o: Outcome): string {
  const w = o.winner === "han" ? "한" : "초";
  const k =
    o.kind === "checkmate" ? "외통수" : o.kind === "stalemate" ? "빅장" : "기권";
  return `${w} 승 — ${k}`;
}

export function JanggiBoardGame({ chatSlot, multiplayer }: JanggiBoardGameProps) {
  const g = useJanggiGame(
    multiplayer
      ? {
          externalState: multiplayer.gameState,
          callbacks: multiplayer.callbacks,
          myRole: multiplayer.myRole,
        }
      : undefined,
  );

  if (g.phase === "formation-first" || g.phase === "formation-second") {
    return (
      <div className="janggi-room-formation">
        <FormationSelector
          side={g.phase === "formation-first" ? "han" : "cho"}
          onSelect={g.selectFormation}
        />
      </div>
    );
  }

  if (!g.state) return null;
  const state = g.state;

  return (
    <div className="janggi-room-body">
      <main className="janggi-room-main">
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
            <span>{outcomeBanner(state.outcome)}</span>
            <button type="button" className="btn xs" onClick={g.restart}>
              다시 시작
            </button>
          </div>
        )}
        <BoardLayoutSwitch
          state={state}
          selectedSquare={g.selectedSquare}
          legalMoves={g.legalMoves}
          onSquareClick={g.selectSquare}
          onResign={g.resignCurrent}
          onRestart={g.restart}
          perspective={
            multiplayer
              ? multiplayer.myRole === "han"
                ? "han"
                : "cho"
              : undefined
          }
        />
      </main>
      <aside className="janggi-room-aside">
        <div className="janggi-room-aside-movelist">
          <MoveList state={state} />
        </div>
        {chatSlot && <div className="janggi-room-aside-chat">{chatSlot}</div>}
      </aside>
    </div>
  );
}
