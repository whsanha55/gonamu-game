// components/omok/OmokBoardSvg.tsx

"use client";

import { BoardSvg } from "@/components/ui/BoardSvg";
import type { Board, Outcome, Position } from "@/lib/omok/types";
import { SIZE } from "@/lib/omok/engine";

const STAR_POINTS: readonly Position[] = [
  { row: 3, col: 3 }, { row: 3, col: 7 }, { row: 3, col: 11 },
  { row: 7, col: 3 }, { row: 7, col: 7 }, { row: 7, col: 11 },
  { row: 11, col: 3 }, { row: 11, col: 7 }, { row: 11, col: 11 },
];

const CELL = 36;
const PAD = 20;

export interface OmokBoardSvgProps {
  board: Board;
  lastMove: Position | null;
  outcome: Outcome | null;
  disabled?: boolean;
  onCellClick: (pos: Position) => void;
}

function gridX(col: number): number {
  return PAD + col * CELL;
}
function gridY(row: number): number {
  return PAD + row * CELL;
}

const STONE_R = CELL * 0.42;

export function OmokBoardSvg({
  board,
  lastMove,
  outcome,
  disabled,
  onCellClick,
}: OmokBoardSvgProps) {
  const winSet = outcome
    ? new Set(outcome.positions.map((p) => `${p.row}-${p.col}`))
    : null;

  return (
    <BoardSvg
      cols={SIZE}
      rows={SIZE}
      cellSize={CELL}
      padding={PAD}
      aria-label="오목 보드"
      disabled={disabled}
      onClick={({ col, row }) => onCellClick({ row, col })}
    >
      {/* 별점 */}
      <g fill="var(--color-board-line)">
        {STAR_POINTS.map((p) => (
          <circle key={`sp-${p.row}-${p.col}`} cx={gridX(p.col)} cy={gridY(p.row)} r={3} />
        ))}
      </g>

      {/* 돌 */}
      {board.map((row, r) =>
        row.map((cell, c) => {
          if (cell === 0) return null;
          const isBlack = cell === 1;
          const isLast = lastMove !== null && lastMove.row === r && lastMove.col === c;
          const isWin = winSet?.has(`${r}-${c}`) ?? false;

          return (
            <g key={`stone-${r}-${c}`}>
              <circle
                cx={gridX(c)}
                cy={gridY(r)}
                r={STONE_R}
                fill={isBlack ? "#1a1a2e" : "#f0f0f0"}
                stroke={isBlack ? "#0d0d1a" : "#888"}
                strokeWidth={1}
              />
              {isLast && (
                <circle
                  cx={gridX(c)}
                  cy={gridY(r)}
                  r={3}
                  fill="#e74c3c"
                  pointerEvents="none"
                />
              )}
              {isWin && (
                <circle
                  cx={gridX(c)}
                  cy={gridY(r)}
                  r={STONE_R + 2}
                  fill="none"
                  stroke="var(--color-select)"
                  strokeWidth={2.5}
                  pointerEvents="none"
                />
              )}
            </g>
          );
        }),
      )}
    </BoardSvg>
  );
}
