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
  const shadowId = `${useId()}-shadow`;
  const s = size ?? DEFAULT_SIZE[variant];
  const img = set.pieces[piece.side][piece.type];

  // "contain" 시맨틱: 긴 변이 s와 같도록 스케일. 짧은 변은 letterbox.
  const scale = s / Math.max(img.w, img.h);
  const w = img.w * scale;
  const h = img.h * scale;

  return (
    <g pointerEvents="none">
      <title>{glyphFor(piece)}</title>
      <defs>
        <filter
          id={shadowId}
          x="-30%"
          y="-30%"
          width="160%"
          height="160%"
        >
          <feDropShadow
            dx={0}
            dy={s * 0.03}
            stdDeviation={s * 0.045}
            floodColor="#000"
            floodOpacity={0.35}
          />
        </filter>
      </defs>
      <image
        href={img.url}
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        preserveAspectRatio="xMidYMid meet"
        filter={`url(#${shadowId})`}
      />
    </g>
  );
}
