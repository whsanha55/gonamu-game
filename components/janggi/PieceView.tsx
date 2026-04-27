import type { Piece } from "@/lib/janggi/types";
import { PieceIcon, type PieceIconVariant } from "./PieceIcon";

/**
 * 장기 보드·잡은기물·포진 선택 UI용 기물 아이콘 variant.
 * 랜딩 미니 프리뷰의 `"mini"` variant는 `PieceIcon`을 직접 쓴다.
 */
export type PieceVariant = Exclude<PieceIconVariant, "mini">;

export interface PieceViewProps {
  piece: Piece;
  size?: number;
  variant?: PieceVariant;
}

export function PieceView({ piece, size, variant = "board" }: PieceViewProps) {
  return <PieceIcon piece={piece} size={size} variant={variant} />;
}
