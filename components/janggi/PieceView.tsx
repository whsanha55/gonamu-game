import type { Piece } from "@/lib/janggi/types";
import { PIECE_GLYPH } from "@/lib/janggi/format";

export type PieceVariant = "board" | "captured" | "preview";

export interface PieceViewProps {
  piece: Piece;
  size?: number;
  variant?: PieceVariant;
}

const DEFAULT_SIZE: Record<PieceVariant, number> = {
  board: 40,
  captured: 24,
  preview: 32,
};

export function PieceView({ piece, size, variant = "board" }: PieceViewProps) {
  const s = size ?? DEFAULT_SIZE[variant];
  const glyph = PIECE_GLYPH[piece.side][piece.type];
  const fill = piece.side === "han" ? "var(--color-han)" : "var(--color-cho)";
  const bg =
    piece.side === "han" ? "oklch(0.97 0.02 28)" : "oklch(0.96 0.02 245)";
  const showBg = variant !== "captured";

  const r = s / 2;
  const fontSize = variant === "captured" ? s * 0.9 : s * 0.72;

  return (
    <g pointerEvents="none">
      {showBg && (
        <>
          <circle cx={0} cy={0} r={r - 1} fill={bg} />
          <circle
            cx={0}
            cy={0}
            r={r - 1}
            fill="none"
            stroke={fill}
            strokeWidth={1.5}
          />
        </>
      )}
      <text
        x={0}
        y={0}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontWeight={600}
        fill={fill}
        style={{ fontFamily: "var(--font-serif), serif", userSelect: "none" }}
      >
        {glyph}
      </text>
    </g>
  );
}
