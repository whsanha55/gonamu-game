import type { ReactNode } from "react";
import type { PieceType, Side } from "@/lib/janggi/types";
import { PieceIcon } from "@/components/janggi/PieceIcon";

type MiniPiece = {
  r: number;
  c: number;
  type: PieceType;
  side: Side;
};

const PIECES: MiniPiece[] = [
  // 한 (상단) 행 0: 車 馬 象 士 _ 士 象 馬 車
  { r: 0, c: 0, type: "chariot", side: "han" },
  { r: 0, c: 1, type: "horse", side: "han" },
  { r: 0, c: 2, type: "elephant", side: "han" },
  { r: 0, c: 3, type: "guard", side: "han" },
  { r: 1, c: 4, type: "king", side: "han" },
  { r: 0, c: 5, type: "guard", side: "han" },
  { r: 0, c: 6, type: "elephant", side: "han" },
  { r: 0, c: 7, type: "horse", side: "han" },
  { r: 0, c: 8, type: "chariot", side: "han" },
  // 한 포 행 2
  { r: 2, c: 1, type: "cannon", side: "han" },
  { r: 2, c: 7, type: "cannon", side: "han" },
  // 한 병 행 3
  { r: 3, c: 0, type: "soldier", side: "han" },
  { r: 3, c: 2, type: "soldier", side: "han" },
  { r: 3, c: 4, type: "soldier", side: "han" },
  { r: 3, c: 6, type: "soldier", side: "han" },
  { r: 3, c: 8, type: "soldier", side: "han" },
  // 초 졸 행 6
  { r: 6, c: 0, type: "soldier", side: "cho" },
  { r: 6, c: 2, type: "soldier", side: "cho" },
  { r: 6, c: 4, type: "soldier", side: "cho" },
  { r: 6, c: 6, type: "soldier", side: "cho" },
  { r: 6, c: 8, type: "soldier", side: "cho" },
  // 초 포 행 7
  { r: 7, c: 1, type: "cannon", side: "cho" },
  { r: 7, c: 7, type: "cannon", side: "cho" },
  // 초 행 9: 車 馬 象 士 _ 士 象 馬 車
  { r: 9, c: 0, type: "chariot", side: "cho" },
  { r: 9, c: 1, type: "horse", side: "cho" },
  { r: 9, c: 2, type: "elephant", side: "cho" },
  { r: 9, c: 3, type: "guard", side: "cho" },
  { r: 8, c: 4, type: "king", side: "cho" },
  { r: 9, c: 5, type: "guard", side: "cho" },
  { r: 9, c: 6, type: "elephant", side: "cho" },
  { r: 9, c: 7, type: "horse", side: "cho" },
  { r: 9, c: 8, type: "chariot", side: "cho" },
];

const CELL = 16;
const PAD = 10;
const width = 8 * CELL + 2 * PAD; // 148
const height = 9 * CELL + 2 * PAD; // 164

// 궁 대각선: (3,0)-(5,2), (3,7)-(5,9) — file/rank 단위 좌표
const PALACE = [
  { c1: 3, r1: 0, c2: 5, r2: 2 },
  { c1: 5, r1: 0, c2: 3, r2: 2 },
  { c1: 3, r1: 7, c2: 5, r2: 9 },
  { c1: 5, r1: 7, c2: 3, r2: 9 },
];

export interface MiniJanggiPreviewProps {
  className?: string;
}

export function MiniJanggiPreview({ className }: MiniJanggiPreviewProps) {
  const hLines: ReactNode[] = [];
  for (let r = 0; r < 10; r++) {
    const y = PAD + r * CELL;
    hLines.push(
      <line key={`h${r}`} x1={PAD} y1={y} x2={PAD + 8 * CELL} y2={y} />,
    );
  }

  const vLines: ReactNode[] = [];
  for (let c = 0; c < 9; c++) {
    const x = PAD + c * CELL;
    // 중앙 강(江): 행 4~5 사이는 끊김 — 위 0~4, 아래 5~9 두 선분
    vLines.push(
      <line
        key={`v${c}t`}
        x1={x}
        y1={PAD}
        x2={x}
        y2={PAD + 4 * CELL}
      />,
      <line
        key={`v${c}b`}
        x1={x}
        y1={PAD + 5 * CELL}
        x2={x}
        y2={PAD + 9 * CELL}
      />,
    );
  }

  return (
    <svg
      className={className}
      viewBox={`0 0 ${width} ${height}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="장기 미니 프리뷰"
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      <rect
        x="0"
        y="0"
        width={width}
        height={height}
        fill="var(--board)"
        rx="2"
      />
      <g stroke="var(--board-line)" strokeWidth="0.5" strokeLinecap="square">
        {hLines}
        {vLines}
        {PALACE.map((p, i) => (
          <line
            key={`p${i}`}
            x1={PAD + p.c1 * CELL}
            y1={PAD + p.r1 * CELL}
            x2={PAD + p.c2 * CELL}
            y2={PAD + p.r2 * CELL}
          />
        ))}
      </g>
      {PIECES.map((p) => (
        <g
          key={`${p.r}-${p.c}-${p.side}-${p.type}`}
          transform={`translate(${PAD + p.c * CELL}, ${PAD + p.r * CELL})`}
        >
          <PieceIcon
            piece={{ side: p.side, type: p.type }}
            variant="mini"
            useShadow={false}
          />
        </g>
      ))}
    </svg>
  );
}
