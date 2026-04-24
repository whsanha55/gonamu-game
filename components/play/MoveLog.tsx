"use client";

import { DUMMY_MOVES } from "@/lib/dummy-data";

export function MoveLog() {
  return (
    <div
      className="flex flex-col"
      style={{ height: "100%", overflow: "hidden" }}
    >
      <div
        className="row"
        style={{
          padding: "10px 12px",
          borderBottom: "1px solid var(--line-2)",
          fontSize: 12,
          fontWeight: 600,
        }}
      >
        MOVES
        <span className="muted" style={{ marginLeft: 8 }}>
          {DUMMY_MOVES.length}수
        </span>
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: "8px 12px" }}>
        {DUMMY_MOVES.map((move) => (
          <div
            key={move.turn}
            className="row gap-8 mono"
            style={{
              padding: "4px 0",
              fontSize: 12,
              borderBottom: "1px solid var(--line-2)",
            }}
          >
            <span className="muted num" style={{ width: 24, textAlign: "right" }}>
              {move.turn}
            </span>
            <span style={{ width: 20 }}>{move.piece}</span>
            <span className="muted">{move.from}</span>
            <span>→</span>
            <span>{move.to}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
