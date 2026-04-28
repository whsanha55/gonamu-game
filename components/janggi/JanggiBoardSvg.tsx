"use client";

import { pieceAt } from "@/lib/janggi/board";
import { isInCheck } from "@/lib/janggi/moves";
import type { Board, Move, Side, Square } from "@/lib/janggi/types";
import { useBoardRotation } from "@/hooks/useBoardRotation";
import { PieceView } from "./PieceView";

const FILES = 9;
const RANKS = 10;
const CELL = 56;
const PAD = 32;
const WIDTH = PAD * 2 + (FILES - 1) * CELL;
const HEIGHT = PAD * 2 + (RANKS - 1) * CELL;

export interface JanggiBoardSvgProps {
  board: Board;
  shouldRotate: boolean;
  selectedSquare: Square | null;
  legalMoves: Move[];
  disabled?: boolean;
  onSquareClick: (sq: Square) => void;
  animate?: boolean;
}

function gridCx(file: number): number {
  return PAD + file * CELL;
}
function gridCy(rank: number): number {
  return PAD + rank * CELL;
}

function pieceTypeLabel(type: string): string {
  switch (type) {
    case "king": return "왕";
    case "guard": return "사";
    case "elephant": return "상";
    case "horse": return "마";
    case "chariot": return "차";
    case "cannon": return "포";
    case "soldier": return "병";
    default: return type;
  }
}

export function JanggiBoardSvg({
  board,
  shouldRotate,
  selectedSquare,
  legalMoves,
  disabled,
  onSquareClick,
  animate,
}: JanggiBoardSvgProps) {
  const { boardTransform, pieceRotate } = useBoardRotation({
    shouldRotate,
    boardWidth: WIDTH,
    boardHeight: HEIGHT,
  });

  const handleClick = (sq: Square) => {
    if (disabled) return;
    onSquareClick(sq);
  };

  const legalDestKeys = new Set<string>();
  for (const m of legalMoves) {
    legalDestKeys.add(`${m.to.file}-${m.to.rank}`);
  }

  const checkedSide: Side | null = isInCheck(board, "han")
    ? "han"
    : isInCheck(board, "cho")
      ? "cho"
      : null;

  const fileChar = (f: number) => String.fromCharCode(97 + f);

  return (
    <svg
      role="grid"
      aria-label="장기 보드"
      aria-rowcount={RANKS}
      aria-colcount={FILES}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid meet"
      style={{
        background: "var(--color-board)",
        borderRadius: 6,
        border: "2px solid var(--color-board-line)",
        opacity: disabled ? 0.6 : 1,
        pointerEvents: disabled ? "none" : "auto",
        width: "100%",
        height: "100%",
        display: "block",
      }}
    >
      <g transform={boardTransform} className={animate ? "board-anim" : undefined}>
        <g stroke="var(--color-board-line)" strokeWidth={1} fill="none">
          {Array.from({ length: RANKS }).map((_, r) => (
            <line key={`h-${r}`} x1={PAD} y1={gridCy(r)} x2={gridCx(FILES - 1)} y2={gridCy(r)} />
          ))}
          {Array.from({ length: FILES }).map((_, f) => (
            <line key={`v-${f}`} x1={gridCx(f)} y1={PAD} x2={gridCx(f)} y2={gridCy(RANKS - 1)} />
          ))}
          {/* 한 궁성 대각선 (rank 0~2) */}
          <line x1={gridCx(3)} y1={gridCy(0)} x2={gridCx(5)} y2={gridCy(2)} />
          <line x1={gridCx(5)} y1={gridCy(0)} x2={gridCx(3)} y2={gridCy(2)} />
          {/* 초 궁성 대각선 (rank 7~9) */}
          <line x1={gridCx(3)} y1={gridCy(7)} x2={gridCx(5)} y2={gridCy(9)} />
          <line x1={gridCx(5)} y1={gridCy(7)} x2={gridCx(3)} y2={gridCy(9)} />
        </g>

        <g>
        {Array.from({ length: RANKS }).flatMap((_, rank) =>
          Array.from({ length: FILES }).map((_, file) => {
            const sq: Square = { file, rank };
            const key = `${file}-${rank}`;
            const piece = pieceAt(board, sq);
            const isSelected =
              selectedSquare !== null &&
              selectedSquare.file === file &&
              selectedSquare.rank === rank;
            const isLegalDest = legalDestKeys.has(key);
            const isCheckedKing =
              piece !== null && piece.type === "king" && piece.side === checkedSide;

            const tx = gridCx(file);
            const ty = gridCy(rank);

            const ariaLabel = piece
              ? `${piece.side === "han" ? "한" : "초"} ${pieceTypeLabel(piece.type)} ${fileChar(file)}${rank}`
              : `${fileChar(file)}${rank}`;

            return (
              <g
                key={key}
                transform={`translate(${tx} ${ty}) rotate(${pieceRotate})`}
                className={animate ? "board-anim" : undefined}
                role="gridcell"
                aria-label={ariaLabel}
              >
                <rect
                  data-square={key}
                  x={-CELL / 2}
                  y={-CELL / 2}
                  width={CELL}
                  height={CELL}
                  fill="transparent"
                  style={{ cursor: disabled ? "default" : "pointer" }}
                  onClick={() => handleClick(sq)}
                />
                {isLegalDest && piece === null && (
                  <circle
                    data-highlight="move"
                    data-square={key}
                    r={6}
                    fill="var(--color-highlight-move)"
                    pointerEvents="none"
                  />
                )}
                {isLegalDest && piece !== null && (
                  <circle
                    data-highlight="capture"
                    data-square={key}
                    r={22}
                    fill="none"
                    stroke="var(--color-highlight-capture)"
                    strokeWidth={2}
                    pointerEvents="none"
                  />
                )}
                {isSelected && (
                  <circle
                    data-highlight="select"
                    r={22}
                    fill="none"
                    stroke="var(--color-select)"
                    strokeWidth={2.5}
                    pointerEvents="none"
                  />
                )}
                {isCheckedKing && (
                  <circle
                    data-highlight="check"
                    r={24}
                    fill="none"
                    stroke="var(--color-check-ring)"
                    strokeWidth={2.5}
                    pointerEvents="none"
                  />
                )}
                {piece && <PieceView piece={piece} variant="board" />}
              </g>
            );
          }),
        )}
        </g>
      </g>
    </svg>
  );
}
