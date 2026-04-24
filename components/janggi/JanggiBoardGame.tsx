"use client";

import { useJanggiGame } from "@/hooks/useJanggiGame";
import type { Outcome } from "@/lib/janggi/types";
import { BoardLayoutSwitch } from "./BoardLayoutSwitch";
import { FormationSelector } from "./FormationSelector";
import { MoveList } from "./MoveList";

function outcomeBanner(o: Outcome): string {
  const w = o.winner === "han" ? "한" : "초";
  const k =
    o.kind === "checkmate" ? "외통수" : o.kind === "stalemate" ? "빅장" : "기권";
  return `${w} 승 — ${k}`;
}

export function JanggiBoardGame() {
  const g = useJanggiGame();

  if (g.phase === "formation-first" || g.phase === "formation-second") {
    return (
      <FormationSelector
        side={g.phase === "formation-first" ? "han" : "cho"}
        onSelect={g.selectFormation}
      />
    );
  }

  if (!g.state) return null;
  const state = g.state;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 320px",
        gap: 16,
        height: "100%",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
          padding: 12,
          overflow: "auto",
        }}
      >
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
        />
      </div>
      <aside
        style={{
          borderLeft: "1px solid var(--line-2)",
          overflow: "hidden",
        }}
      >
        <MoveList state={state} />
      </aside>
    </div>
  );
}
