import type { ReactNode } from "react";

type Piece = { r: number; c: number; ch: string; side: "han" | "cho" };

const PIECES: Piece[] = [
  // 한 (상단) 행 0: 車 馬 象 士 _ 士 象 馬 車 (궁은 1,4)
  { r: 0, c: 0, ch: "車", side: "han" },
  { r: 0, c: 1, ch: "馬", side: "han" },
  { r: 0, c: 2, ch: "象", side: "han" },
  { r: 0, c: 3, ch: "士", side: "han" },
  { r: 1, c: 4, ch: "漢", side: "han" },
  { r: 0, c: 5, ch: "士", side: "han" },
  { r: 0, c: 6, ch: "象", side: "han" },
  { r: 0, c: 7, ch: "馬", side: "han" },
  { r: 0, c: 8, ch: "車", side: "han" },
  // 한 포 행 2
  { r: 2, c: 1, ch: "砲", side: "han" },
  { r: 2, c: 7, ch: "砲", side: "han" },
  // 한 병 행 3
  { r: 3, c: 0, ch: "兵", side: "han" },
  { r: 3, c: 2, ch: "兵", side: "han" },
  { r: 3, c: 4, ch: "兵", side: "han" },
  { r: 3, c: 6, ch: "兵", side: "han" },
  { r: 3, c: 8, ch: "兵", side: "han" },
  // 초 졸 행 6
  { r: 6, c: 0, ch: "卒", side: "cho" },
  { r: 6, c: 2, ch: "卒", side: "cho" },
  { r: 6, c: 4, ch: "卒", side: "cho" },
  { r: 6, c: 6, ch: "卒", side: "cho" },
  { r: 6, c: 8, ch: "卒", side: "cho" },
  // 초 포 행 7
  { r: 7, c: 1, ch: "包", side: "cho" },
  { r: 7, c: 7, ch: "包", side: "cho" },
  // 초 행 9: 車 馬 象 士 _ 士 象 馬 車 (궁 8,4)
  { r: 9, c: 0, ch: "車", side: "cho" },
  { r: 9, c: 1, ch: "馬", side: "cho" },
  { r: 9, c: 2, ch: "象", side: "cho" },
  { r: 9, c: 3, ch: "士", side: "cho" },
  { r: 8, c: 4, ch: "楚", side: "cho" },
  { r: 9, c: 5, ch: "士", side: "cho" },
  { r: 9, c: 6, ch: "象", side: "cho" },
  { r: 9, c: 7, ch: "馬", side: "cho" },
  { r: 9, c: 8, ch: "車", side: "cho" },
];

const CELL = 16;
const PAD = 10;
const width = 8 * CELL + 2 * PAD; // 148
const height = 9 * CELL + 2 * PAD; // 164

// 궁 대각선: (3,0)-(5,2), (3,7)-(5,9)
const PALACE = [
  { x1: 3, y1: 0, x2: 5, y2: 2 },
  { x1: 5, y1: 0, x2: 3, y2: 2 },
  { x1: 3, y1: 7, x2: 5, y2: 9 },
  { x1: 5, y1: 7, x2: 3, y2: 9 },
];

export interface MiniJanggiPreviewProps {
  className?: string;
}

export function MiniJanggiPreview({ className }: MiniJanggiPreviewProps) {
  const hLines: ReactNode[] = [];
  for (let r = 0; r < 10; r++) {
    const y = PAD + r * CELL;
    hLines.push(<line key={`h${r}`} x1={PAD} y1={y} x2={PAD + 8 * CELL} y2={y} />);
  }

  const vLines: ReactNode[] = [];
  for (let c = 0; c < 9; c++) {
    const x = PAD + c * CELL;
    // 중앙 강(江): 행 4~5 사이는 끊김 — 위 0~4, 아래 5~9 두 선분
    vLines.push(
      <line key={`v${c}t`} x1={x} y1={PAD} x2={x} y2={PAD + 4 * CELL} />,
      <line key={`v${c}b`} x1={x} y1={PAD + 5 * CELL} x2={x} y2={PAD + 9 * CELL} />,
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
      <rect x="0" y="0" width={width} height={height} fill="var(--board)" rx="2" />
      <g stroke="var(--board-line)" strokeWidth="0.5" strokeLinecap="square">
        {hLines}
        {vLines}
        {PALACE.map((p, i) => (
          <line
            key={`p${i}`}
            x1={PAD + p.x1 * CELL}
            y1={PAD + p.y1 * CELL}
            x2={PAD + p.x2 * CELL}
            y2={PAD + p.y2 * CELL}
          />
        ))}
      </g>
      {PIECES.map((p) => (
        <g key={`${p.r}-${p.c}-${p.ch}`}>
          <circle
            cx={PAD + p.c * CELL}
            cy={PAD + p.r * CELL}
            r="7"
            fill="#fff"
            stroke={p.side === "han" ? "var(--han)" : "var(--cho)"}
            strokeWidth="0.8"
          />
          <text
            x={PAD + p.c * CELL}
            y={PAD + p.r * CELL + 2.8}
            textAnchor="middle"
            fontSize="8.5"
            fontFamily="var(--font-serif)"
            fontWeight="700"
            fill={p.side === "han" ? "var(--han)" : "var(--cho)"}
          >
            {p.ch}
          </text>
        </g>
      ))}
    </svg>
  );
}
