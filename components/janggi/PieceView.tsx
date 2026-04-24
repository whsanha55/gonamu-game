import type { Piece } from "@/lib/janggi/types";
import { PieceIcon } from "./PieceIcon";

export type PieceVariant = "board" | "captured" | "preview";

export interface PieceViewProps {
  piece: Piece;
  size?: number;
  variant?: PieceVariant;
}

export function PieceView({ piece, size, variant = "board" }: PieceViewProps) {
  return <PieceIcon piece={piece} size={size} variant={variant} />;
}
