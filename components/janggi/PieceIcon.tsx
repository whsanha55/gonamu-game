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
  /** false면 그림자 필터를 생략합니다. mini 변형 등 작은 크기에서 DOM 노드를 줄일 때 사용. */
  useShadow?: boolean;
}

const DEFAULT_SIZE: Record<PieceIconVariant, number> = {
  board: 40,
  captured: 24,
  preview: 32,
  mini: 14,
};

const SHADOW_DY_RATIO = 0.03;
const SHADOW_STD_DEV_RATIO = 0.045;
const SHADOW_OPACITY = 0.35;
const SHADOW_FILTER_MARGIN = "-30%";
const SHADOW_FILTER_EXTENT = "160%";

export function PieceIcon({
  piece,
  size,
  variant = "board",
  set = DEFAULT_PIECE_SET,
  useShadow = true,
}: PieceIconProps) {
  const filterId = useId();
  const displaySize = size ?? DEFAULT_SIZE[variant];
  const pieceImage = set.pieces[piece.side][piece.type];

  const scale = displaySize / Math.max(pieceImage.w, pieceImage.h);
  const w = pieceImage.w * scale;
  const h = pieceImage.h * scale;

  return (
    <g pointerEvents="none">
      <title>{glyphFor(piece)}</title>
      {useShadow && (
        <defs>
          <filter
            id={filterId}
            x={SHADOW_FILTER_MARGIN}
            y={SHADOW_FILTER_MARGIN}
            width={SHADOW_FILTER_EXTENT}
            height={SHADOW_FILTER_EXTENT}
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
      <image
        href={pieceImage.url}
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        preserveAspectRatio="xMidYMid meet"
        filter={useShadow ? `url(#${filterId})` : undefined}
      />
    </g>
  );
}
