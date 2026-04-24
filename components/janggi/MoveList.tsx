"use client";

import { formatMoveForDisplay } from "@/lib/janggi/format";
import type { GameState } from "@/lib/janggi/types";

export interface MoveListProps {
  state: GameState;
}

export function MoveList({ state }: MoveListProps) {
  const count = state.history.length;
  const header = state.outcome
    ? `종국 · ${count}수`
    : count === 0
      ? "아직 둔 수가 없습니다"
      : `${count}수 진행 중`;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div
        style={{
          padding: "10px 12px",
          borderBottom: "1px solid var(--line-2)",
          fontSize: 12,
          fontWeight: 600,
        }}
      >
        {header}
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: "4px 8px" }}>
        {count > 0 && (
          state.history.map((h, i) => (
            <div
              key={i}
              data-move-row
              className="mono small"
              style={{
                padding: "4px 6px",
                color:
                  h.piece.side === "han"
                    ? "var(--color-han)"
                    : "var(--color-cho)",
                borderBottom: "1px solid var(--line-2)",
                display: "flex",
                gap: 8,
              }}
            >
              <span className="muted" style={{ width: 28, textAlign: "right" }}>
                {i + 1}.
              </span>
              <span>{formatMoveForDisplay(h.move, h.piece)}</span>
              {h.captured && <span className="muted">×</span>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
