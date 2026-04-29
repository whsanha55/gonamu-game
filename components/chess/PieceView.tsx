"use client";

import { useId } from "react";
import type { Piece, Side, PieceType } from "@/lib/chess/types";

export const PIECE_UNICODE: Record<Side, Record<PieceType, string>> = {
  w: { k: "♔", q: "♕", r: "♖", b: "♗", n: "♘", p: "♙" },
  b: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" },
};

export type PieceVariant = "board" | "captured" | "mini";

export interface PieceViewProps {
  piece: Piece;
  size?: number;
  variant?: PieceVariant;
}

const DEFAULT_SIZE: Record<PieceVariant, number> = {
  board: 48,
  captured: 22,
  mini: 16,
};

const SHADOW_DY_RATIO = 0.03;
const SHADOW_STD_DEV_RATIO = 0.045;
const SHADOW_OPACITY = 0.35;

export function PieceView({
  piece,
  size,
  variant = "board",
}: PieceViewProps) {
  const filterId = useId();
  const displaySize = size ?? DEFAULT_SIZE[variant];
  const isWhite = piece.side === "w";
  const useShadow = variant === "board";

  return (
    <g pointerEvents="none">
      <title>{`${isWhite ? "백" : "흑"} ${piece.type}`}</title>
      {useShadow && (
        <defs>
          <filter
            id={filterId}
            x="-30%"
            y="-30%"
            width="160%"
            height="160%"
          >
            <feGaussianBlur
              in="SourceAlpha"
              stdDeviation={displaySize * SHADOW_STD_DEV_RATIO}
              result="blur"
            />
            <feOffset
              in="blur"
              dx={0}
              dy={displaySize * SHADOW_DY_RATIO}
              result="offsetBlur"
            />
            <feFlood
              floodColor="#000"
              floodOpacity={SHADOW_OPACITY}
              result="color"
            />
            <feComposite
              in="color"
              in2="offsetBlur"
              operator="in"
              result="shadow"
            />
            <feMerge>
              <feMergeNode in="shadow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      )}
      <text
        x={0}
        y={0}
        fontSize={displaySize * 0.85}
        textAnchor="middle"
        dominantBaseline="central"
        fill={isWhite ? "#fff" : "#1a1a2e"}
        stroke={isWhite ? "#1a1a2e" : "none"}
        strokeWidth={isWhite ? 1 : 0}
        filter={useShadow ? `url(#${filterId})` : undefined}
      >
        {PIECE_UNICODE[piece.side][piece.type]}
      </text>
    </g>
  );
}
