import type { ReactNode } from "react";

// 초기 기물. 유니코드 체스 심볼.
// 행 0: 흑 주요말, 행 1: 흑 폰, 행 6: 백 폰, 행 7: 백 주요말
const BLACK_BACK = ["♜", "♞", "♝", "♛", "♚", "♝", "♞", "♜"] as const;
const WHITE_BACK = ["♖", "♘", "♗", "♕", "♔", "♗", "♘", "♖"] as const;
const CELL = 18;
const size = 8 * CELL; // 144

export interface MiniChessPreviewProps {
  className?: string;
}

export function MiniChessPreview({ className }: MiniChessPreviewProps) {
  const squares: ReactNode[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const dark = (r + c) % 2 === 1;
      squares.push(
        <rect
          key={`sq${r}-${c}`}
          x={c * CELL}
          y={r * CELL}
          width={CELL}
          height={CELL}
          fill={dark ? "var(--chess-dark)" : "var(--chess-light)"}
        />
      );
    }
  }

  const pieces: ReactNode[] = [];
  for (let c = 0; c < 8; c++) {
    pieces.push(
      <text key={`b${c}`} x={c * CELL + CELL / 2} y={0 * CELL + CELL * 0.72} textAnchor="middle" fontSize={CELL * 0.78} fill="#111">{BLACK_BACK[c]}</text>,
      <text key={`bp${c}`} x={c * CELL + CELL / 2} y={1 * CELL + CELL * 0.72} textAnchor="middle" fontSize={CELL * 0.78} fill="#111">♟</text>,
      <text key={`wp${c}`} x={c * CELL + CELL / 2} y={6 * CELL + CELL * 0.72} textAnchor="middle" fontSize={CELL * 0.78} fill="#fff" stroke="#222" strokeWidth="0.3">♙</text>,
      <text key={`w${c}`} x={c * CELL + CELL / 2} y={7 * CELL + CELL * 0.72} textAnchor="middle" fontSize={CELL * 0.78} fill="#fff" stroke="#222" strokeWidth="0.3">{WHITE_BACK[c]}</text>,
    );
  }

  return (
    <svg
      className={className}
      viewBox={`0 0 ${size} ${size}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="체스 미니 프리뷰"
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      {squares}
      {pieces}
    </svg>
  );
}
