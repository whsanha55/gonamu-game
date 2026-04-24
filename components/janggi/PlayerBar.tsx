"use client";

import type { GameState, PieceType, Side } from "@/lib/janggi/types";
import { PieceView } from "./PieceView";

export interface PlayerBarProps {
  state: GameState;
  side: Side;
  onResign?: () => void;
}

const CAPTURE_ORDER: PieceType[] = [
  "chariot",
  "cannon",
  "horse",
  "elephant",
  "guard",
  "soldier",
];

function capturedByMe(state: GameState, me: Side): Record<PieceType, number> {
  const counts: Record<PieceType, number> = {
    king: 0,
    guard: 0,
    elephant: 0,
    horse: 0,
    chariot: 0,
    cannon: 0,
    soldier: 0,
  };
  for (const h of state.history) {
    if (h.captured && h.piece.side === me) {
      counts[h.captured.type] += 1;
    }
  }
  return counts;
}

export function PlayerBar({ state, side, onResign }: PlayerBarProps) {
  const isTurn = !state.outcome && state.turn === side;
  const isWinner = state.outcome?.winner === side;
  const label = side === "han" ? "한(漢)" : "초(楚)";
  const accent = side === "han" ? "var(--color-han)" : "var(--color-cho)";
  const opponent: Side = side === "han" ? "cho" : "han";
  const captured = capturedByMe(state, side);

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
          width: 8,
          height: 28,
          borderRadius: 4,
          background: accent,
          opacity: isTurn ? 1 : 0.3,
        }}
      />
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontWeight: 600, fontSize: 14 }}>{label}</div>
        <div className="small muted">{isTurn ? "차례" : "대기"}</div>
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
              <svg width={22} height={22} viewBox="-12 -12 24 24">
                <PieceView piece={{ type, side: opponent }} variant="captured" />
              </svg>
              <span className="small mono">×{captured[type]}</span>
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
