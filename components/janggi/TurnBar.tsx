"use client";

import type { GameState, Outcome, Side } from "@/lib/janggi/types";

export interface TurnBarProps {
  state: GameState;
  onResign: () => void;
  onRestart: () => void;
}

function outcomeText(o: Outcome): string {
  const w = o.winner === "han" ? "한" : "초";
  const k =
    o.kind === "checkmate" ? "외통수" : o.kind === "stalemate" ? "빅장" : "기권";
  return `${w} 승 — ${k}`;
}

function sideLabel(side: Side): string {
  return side === "han" ? "한" : "초";
}

export function TurnBar({ state, onResign, onRestart }: TurnBarProps) {
  const ended = state.outcome !== null;

  return (
    <div
      style={{
        position: "sticky",
        bottom: 0,
        left: 0,
        right: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "10px 16px",
        borderTop: "1px solid var(--line-2)",
        background: "#fff",
      }}
    >
      <div style={{ fontWeight: 600 }}>
        {state.outcome
          ? outcomeText(state.outcome)
          : `${sideLabel(state.turn)} 차례`}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        {ended ? (
          <button type="button" className="btn sm primary" onClick={onRestart}>
            다시 시작
          </button>
        ) : (
          <button type="button" className="btn sm ghost" onClick={onResign}>
            기권
          </button>
        )}
      </div>
    </div>
  );
}
