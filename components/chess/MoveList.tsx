"use client";

import { useEffect, useRef } from "react";
import type { ChessMove, GameState } from "@/lib/chess/types";

export interface MoveListProps {
  state: GameState;
}

function formatChessMove(move: ChessMove): string {
  const base = `${move.from}→${move.to}`;
  if (move.promotion) {
    const promoChar = { q: "Q", r: "R", b: "B", n: "N" }[move.promotion];
    return `${base}=${promoChar}`;
  }
  return base;
}

export function MoveList({ state }: MoveListProps) {
  const count = state.history.length;
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [count]);

  const header = state.outcome
    ? `종국 · ${count}수`
    : count === 0
      ? "아직 둔 수가 없습니다"
      : `${count}수 진행 중`;

  // Group into pairs: [move0, move1], [move2, move3], ...
  const pairs: { num: number; white: ChessMove; black?: ChessMove }[] = [];
  for (let i = 0; i < count; i += 2) {
    pairs.push({
      num: Math.floor(i / 2) + 1,
      white: state.history[i]!,
      black: i + 1 < count ? state.history[i + 1] : undefined,
    });
  }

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
      <div ref={scrollRef} style={{ flex: 1, overflow: "auto", padding: "4px 8px" }}>
        {pairs.map((pair) => {
          const isLastWhite = state.history.length - 1 === (pair.num - 1) * 2;
          const isLastBlack =
            pair.black && state.history.length - 1 === (pair.num - 1) * 2 + 1;

          return (
            <div
              key={pair.num}
              style={{
                padding: "4px 6px",
                borderBottom: "1px solid var(--line-2)",
                display: "flex",
                gap: 8,
                fontSize: 13,
                fontFamily: "monospace",
              }}
            >
              <span style={{ width: 28, textAlign: "right", color: "#888" }}>
                {pair.num}.
              </span>
              <span style={{ background: isLastWhite ? "rgba(100,149,237,0.15)" : undefined, borderRadius: 3, padding: "0 2px" }}>
                {formatChessMove(pair.white)}
              </span>
              {pair.black ? (
                <span style={{ background: isLastBlack ? "rgba(100,149,237,0.15)" : undefined, borderRadius: 3, padding: "0 2px" }}>
                  {formatChessMove(pair.black)}
                </span>
              ) : (
                <span style={{ color: "#888" }}>…</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
