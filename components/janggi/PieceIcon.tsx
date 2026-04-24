import { useId } from "react";
import type { Piece } from "@/lib/janggi/types";
import { glyphFor } from "@/lib/janggi/format";
import { DEFAULT_PIECE_SET, type PieceSet } from "@/lib/janggi/piece-sets";

export type PieceIconVariant = "board" | "captured" | "preview" | "mini";

export interface PieceIconProps {
  piece: Piece;
  size?: number;
  variant?: PieceIconVariant;
  set?: PieceSet;
}

const DEFAULT_SIZE: Record<PieceIconVariant, number> = {
  board: 40,
  captured: 24,
  preview: 32,
  mini: 14,
};

export function PieceIcon({
  piece,
  size,
  variant = "board",
  set = DEFAULT_PIECE_SET,
}: PieceIconProps) {
  const clipId = useId();
  const s = size ?? DEFAULT_SIZE[variant];
  const r = s / 2;
  const showBg = variant !== "captured";
  const frame = set.frames[piece.side][piece.type];

  const stroke =
    piece.side === "han" ? "var(--color-han)" : "var(--color-cho)";
  const bg =
    piece.side === "han" ? "oklch(0.97 0.02 28)" : "oklch(0.96 0.02 245)";

  // "contain" 시맨틱: 프레임 긴 변이 s와 같도록 스케일. 짧은 변은 letterbox.
  const scale = s / Math.max(frame.w, frame.h);
  const imgW = set.spriteWidth * scale;
  const imgH = set.spriteHeight * scale;
  const imgX = -(frame.x + frame.w / 2) * scale;
  const imgY = -(frame.y + frame.h / 2) * scale;

  return (
    <g pointerEvents="none">
      <title>{glyphFor(piece)}</title>
      {showBg && (
        <>
          <circle cx={0} cy={0} r={r - 1} fill={bg} />
          <circle
            cx={0}
            cy={0}
            r={r - 1}
            fill="none"
            stroke={stroke}
            strokeWidth={1.5}
          />
        </>
      )}
      <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
        <circle cx={0} cy={0} r={r} />
      </clipPath>
      <image
        href={set.spriteUrl}
        x={imgX}
        y={imgY}
        width={imgW}
        height={imgH}
        preserveAspectRatio="none"
        clipPath={`url(#${clipId})`}
      />
    </g>
  );
}
