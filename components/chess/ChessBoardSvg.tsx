// components/chess/ChessBoardSvg.tsx

"use client";

import type { Piece, Side, ChessMove } from "@/lib/chess/types";

const CELL = 60; // 픽셀
const BOARD_SIZE = 8;
const VIEWBOX_SIZE = CELL * BOARD_SIZE;

// 유니코드 체스 기물
const WHITE_PIECES: Record<string, string> = {
  k: "♔", // ♔
  q: "♕", // ♕
  r: "♖", // ♖
  b: "♗", // ♗
  n: "♘", // ♘
  p: "♙", // ♙
};

const BLACK_PIECES: Record<string, string> = {
  k: "♚", // ♚
  q: "♛", // ♛
  r: "♜", // ♜
  b: "♝", // ♝
  n: "♞", // ♞
  p: "♟", // ♟
};

export interface ChessBoardSvgProps {
  board: ReadonlyArray<ReadonlyArray<Piece | null>>;
  turn: Side;
  lastMove: ChessMove | null;
  inCheck: boolean;
  selectedSquare: string | null; // "e4" format
  legalMoves: readonly string[]; // destination squares
  disabled?: boolean;
  flipped?: boolean;
  onCellClick: (row: number, col: number) => void;
}

// 알파벳-숫자 형식("e4")을 행렬 인덱스로 변환
function squareToPosition(square: string): { row: number; col: number } | null {
  if (square.length !== 2) return null;
  const col = square.charCodeAt(0) - 97; // 'a' = 0
  const rowChar = square.at(1);
  if (rowChar === undefined) return null;
  const row = parseInt(rowChar, 10) - 1; // '1' = 0
  if (col < 0 || col > 7 || row < 0 || row > 7) return null;
  return { row, col };
}

// 행렬 인덱스를 알파벳-숫자 형식으로 변환
function positionToSquare(row: number, col: number): string {
  const file = String.fromCharCode(97 + col); // 0 = 'a'
  const rank = row + 1;
  return `${file}${rank}`;
}

export function ChessBoardSvg({
  board,
  turn,
  lastMove,
  inCheck,
  selectedSquare,
  legalMoves,
  disabled = false,
  flipped = false,
  onCellClick,
}: ChessBoardSvgProps) {
  const legalMovesSet = new Set(legalMoves);

  // 체크 상태의 왕 위치 찾기
  let kingInCheckPos: { row: number; col: number } | null = null;
  if (inCheck) {
    outer: for (let r = 0; r < BOARD_SIZE; r++) {
      const row = board[r];
      if (!row) continue;
      for (let c = 0; c < BOARD_SIZE; c++) {
        const piece = row[c];
        if (piece && piece.side === turn && piece.type === "k") {
          kingInCheckPos = { row: r, col: c };
          break outer;
        }
      }
    }
  }

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (disabled) return;
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const scaleX = VIEWBOX_SIZE / rect.width;
    const scaleY = VIEWBOX_SIZE / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    const row = flipped
      ? Math.floor(y / CELL)
      : Math.floor((VIEWBOX_SIZE - y - 1) / CELL);
    const col = flipped
      ? BOARD_SIZE - 1 - Math.floor(x / CELL)
      : Math.floor(x / CELL);

    if (col >= 0 && col < BOARD_SIZE && row >= 0 && row < BOARD_SIZE) {
      onCellClick(row, col);
    }
  };

  const selectedPos = selectedSquare ? squareToPosition(selectedSquare) : null;
  const lastMoveFromPos = lastMove ? squareToPosition(lastMove.from) : null;
  const lastMoveToPos = lastMove ? squareToPosition(lastMove.to) : null;

  return (
    <svg
      role="grid"
      aria-label="체스 보드"
      viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
      preserveAspectRatio="xMidYMid meet"
      className="w-full h-auto aspect-square"
      style={{
        background: "var(--color-board)",
        borderRadius: 6,
        border: "2px solid var(--color-board-line)",
        opacity: disabled ? 0.6 : 1,
        pointerEvents: disabled ? "none" : "auto",
        display: "block",
        touchAction: " manipulation",
      }}
      onClick={handleSvgClick}
    >
      {/* 체스보드 셀 (체크무늬) */}
      {Array.from({ length: BOARD_SIZE }).map((_, row) =>
        Array.from({ length: BOARD_SIZE }).map((_, col) => {
          const svgY = flipped
            ? row * CELL
            : (BOARD_SIZE - 1 - row) * CELL;
          const svgX = flipped
            ? (BOARD_SIZE - 1 - col) * CELL
            : col * CELL;
          const isDark = (row + col) % 2 === 1;
          const square = positionToSquare(row, col);

          const isLastMoveFrom =
            lastMoveFromPos !== null &&
            lastMoveFromPos.row === row &&
            lastMoveFromPos.col === col;
          const isLastMoveTo =
            lastMoveToPos !== null &&
            lastMoveToPos.row === row &&
            lastMoveToPos.col === col;
          const isSelected =
            selectedPos !== null && selectedPos.row === row && selectedPos.col === col;
          const isLegalMove = legalMovesSet.has(square);
          const isKingInCheck =
            kingInCheckPos !== null &&
            kingInCheckPos.row === row &&
            kingInCheckPos.col === col;
          const boardRow = board[row];
          const piece = boardRow?.[col] ?? null;

          return (
            <g key={`${row}-${col}`}>
              {/* 기본 셀 색상 */}
              <rect
                x={svgX}
                y={svgY}
                width={CELL}
                height={CELL}
                fill={isDark
                  ? "var(--color-chess-dark)"
                  : "var(--color-chess-light)"
                }
              />

              {/* 마지막 움직임 하이라이트 (노란색 오버레이) */}
              {(isLastMoveFrom || isLastMoveTo) && (
                <rect
                  x={svgX}
                  y={svgY}
                  width={CELL}
                  height={CELL}
                  fill="rgba(255, 255, 0, 0.3)"
                />
              )}

              {/* 선택된 셀 하이라이트 (파란색 + 테두리) */}
              {isSelected && (
                <>
                  <rect
                    x={svgX}
                    y={svgY}
                    width={CELL}
                    height={CELL}
                    fill="rgba(100, 149, 237, 0.4)"
                  />
                  <rect
                    x={svgX}
                    y={svgY}
                    width={CELL}
                    height={CELL}
                    fill="none"
                    stroke="var(--color-select)"
                    strokeWidth={2}
                  />
                </>
              )}

              {/* 체크 상태의 왕 (빨간색 테두리) */}
              {isKingInCheck && (
                <rect
                  x={svgX}
                  y={svgY}
                  width={CELL}
                  height={CELL}
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth={3}
                />
              )}

              {/* 법적 움직임 표시 */}
              {isLegalMove && (
                <>
                  {piece ? (
                    // 캡처 대상: 링
                    <circle
                      cx={svgX + CELL / 2}
                      cy={svgY + CELL / 2}
                      r={CELL * 0.15}
                      fill="none"
                      stroke="var(--color-ink-3)"
                      strokeWidth={CELL * 0.08}
                    />
                  ) : (
                    // 빈 칸: 점
                    <circle
                      cx={svgX + CELL / 2}
                      cy={svgY + CELL / 2}
                      r={CELL * 0.1}
                      fill="var(--color-ink-3)"
                    />
                  )}
                </>
              )}

              {/* 기물 렌더링 */}
              {piece && (
                <text
                  x={svgX + CELL / 2}
                  y={svgY + CELL / 2}
                  fontSize={CELL * 0.7}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={piece.side === "w" ? "var(--color-bg)" : "var(--color-ink)"}
                  stroke={piece.side === "w" ? "var(--color-ink)" : "none"}
                  strokeWidth={piece.side === "w" ? 0.5 : 0}
                  pointerEvents="none"
                >
                  {piece.side === "w"
                    ? WHITE_PIECES[piece.type]
                    : BLACK_PIECES[piece.type]}
                </text>
              )}

              {/* 스크린 리더용 */}
              <title>
                {square} {piece ? `${piece.side === "w" ? "백" : "흑"} ${piece.type}` : "빈 칸"}
              </title>
            </g>
          );
        }),
      )}
    </svg>
  );
}
