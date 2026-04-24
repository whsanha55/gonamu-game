"use client";

import type { Chim, Side } from "@/lib/janggi/types";
import { CHIM_NAMES, CHIM_OPTIONS } from "@/lib/janggi/types";
import { PieceView } from "./PieceView";

export interface FormationSelectorProps {
  side: Side;
  onSelect: (chim: Chim) => void;
}

function piecesForChim(chim: Chim, side: Side) {
  const ch = { 상: "elephant", 마: "horse" } as const;
  return [0, 1, 2, 3].map((i) => ({
    type: ch[chim[i] as keyof typeof ch],
    side,
  }));
}

export function FormationSelector({ side, onSelect }: FormationSelectorProps) {
  // 한국 장기 관습: 한이 차림을 먼저, 초가 대국의 선수.
  // 여기서 "먼저/다음" 은 차림 선택 순서만 의미한다 (대국 선수 아님).
  const label =
    side === "han"
      ? "한 포진을 먼저 선택하세요"
      : "초 포진을 선택하세요 (초가 선수)";
  const border = side === "han" ? "var(--color-han)" : "var(--color-cho)";

  return (
    <div
      role="dialog"
      aria-label={label}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 20,
        padding: 24,
      }}
    >
      <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>{label}</h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(160px, 1fr))",
          gap: 16,
        }}
      >
        {CHIM_OPTIONS.map((chim) => (
          <button
            key={chim}
            type="button"
            onClick={() => onSelect(chim)}
            aria-label={`${CHIM_NAMES[chim]} (${chim})`}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
              padding: 16,
              border: `2px solid ${border}`,
              borderRadius: 12,
              background: "#fff",
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            <svg viewBox="-70 -24 140 48" width={140} height={48}>
              {piecesForChim(chim, side).map((p, i) => (
                <g key={i} transform={`translate(${-52 + i * 34} 0)`}>
                  <PieceView piece={p} variant="preview" />
                </g>
              ))}
            </svg>
            <div style={{ fontWeight: 600 }}>{CHIM_NAMES[chim]}</div>
            <div className="mono small muted">{chim}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
