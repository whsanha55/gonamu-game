"use client";

import { CAPTURE_ORDER, capturedBy } from "@/lib/chess/captures";
import type { GameState, Side, PieceType } from "@/lib/chess/types";
import { PIECE_UNICODE } from "./PieceView";

export interface PlayerBarProps {
  state: { board: ReadonlyArray<ReadonlyArray<{ side: Side; type: PieceType } | null>>; turn: Side; outcome: { winner: Side | "draw" } | null };
  side: Side;
  onResign?: () => void;
}

export function PlayerBar({ state, side, onResign }: PlayerBarProps) {
  const isTurn = !state.outcome && state.turn === side;
  const isWinner = state.outcome?.winner === side;
  const label = side === "w" ? "백" : "흑";
  const accent = side === "w" ? "#f0f0f0" : "#1a1a2e";
  const opponent: Side = side === "w" ? "b" : "w";
  const captured = capturedBy(state.board, side);

  return (
    <div
      data-turn={isTurn}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 12px",
        borderBottom: "1px solid var(--line-2)",
        background: isTurn ? "oklch(0.97 0.01 28)" : "#fff",
      }}
    >
      <div
        style={{
          width: 16,
          height: 16,
          borderRadius: "50%",
          background: accent,
          border: side === "w" ? "1px solid #888" : undefined,
        }}
      />
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontWeight: 600, fontSize: 14 }}>{label}</div>
        <div style={{ fontSize: 12, color: "#888" }}>{isTurn ? "차례" : "대기"}</div>
      </div>
      {isWinner && (
        <span
          style={{
            marginLeft: 6,
            padding: "2px 8px",
            fontSize: 11,
            fontWeight: 700,
            borderRadius: 999,
            background: "var(--gold)",
            color: "#fff",
          }}
        >
          승
        </span>
      )}
      <div
        style={{
          flex: 1,
          display: "flex",
          gap: 8,
          flexWrap: "wrap",
          marginLeft: 12,
        }}
      >
        {CAPTURE_ORDER.map((type) =>
          captured[type] > 0 ? (
            <span
              key={type}
              style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
            >
              <span style={{ fontSize: 16 }}>
                {PIECE_UNICODE[opponent][type]}
              </span>
              <span style={{ fontSize: 12, fontFamily: "monospace" }}>×{captured[type]}</span>
            </span>
          ) : null,
        )}
      </div>
      {onResign && !state.outcome && (
        <button type="button" className="btn xs ghost" onClick={onResign}>
          기권
        </button>
      )}
    </div>
  );
}
