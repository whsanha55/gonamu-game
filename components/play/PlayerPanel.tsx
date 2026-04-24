"use client";

import { Chip } from "@/components/ui/Chip";

interface PlayerPanelProps {
  name: string;
  side: string;
  rating: number;
  captures: number;
  wins: number;
  losses: number;
  active: boolean;
  timeLeft: string;
}

export function PlayerPanel({
  name,
  side,
  rating,
  captures,
  wins,
  losses,
  active,
  timeLeft,
}: PlayerPanelProps) {
  return (
    <div
      className="flex flex-col"
      style={{
        width: 220,
        flexShrink: 0,
        padding: 16,
        borderRight: "1px solid var(--line-2)",
        background: active ? "oklch(0.97 0.01 28)" : "#fff",
      }}
    >
      <div className="row gap-8" style={{ marginBottom: 12 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: "var(--bg-3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            fontWeight: 600,
          }}
        >
          {name[0]}
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{name}</div>
          <div className="row gap-4">
            <span className="small muted">{side}</span>
            {active && <Chip variant="on">차례</Chip>}
          </div>
        </div>
      </div>

      <div
        className="mono"
        style={{
          padding: "8px 12px",
          borderRadius: 6,
          background: active ? "var(--ink)" : "var(--bg-2)",
          color: active ? "var(--bg)" : "var(--ink-2)",
          fontSize: 20,
          textAlign: "center",
          marginBottom: 12,
        }}
      >
        {timeLeft}
      </div>

      <div className="flex flex-col gap-4 small muted">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <span>레이팅</span>
          <span className="num">{rating}</span>
        </div>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <span>잡은 말</span>
          <span className="num">{captures}</span>
        </div>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <span>승/패</span>
          <span className="num">
            {wins}W {losses}L
          </span>
        </div>
      </div>
    </div>
  );
}
