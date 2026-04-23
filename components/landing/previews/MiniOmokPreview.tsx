import type { ReactNode } from "react";

const STONES: ReadonlyArray<readonly [number, number, 1 | 2]> = [
  [6, 6, 1], [7, 7, 2], [6, 7, 1], [7, 6, 2],
  [7, 5, 1], [5, 7, 2], [6, 8, 1], [8, 8, 2],
];
const LAST: readonly [number, number] = [8, 8];

export interface MiniOmokPreviewProps {
  className?: string;
  showLast?: boolean;
}

export function MiniOmokPreview({ className, showLast = true }: MiniOmokPreviewProps) {
  // 15x15 격자, viewBox 150x150, 셀 10px, 첫 셀 중심 (5,5)
  const CELL = 10;
  const OFFSET = 5;
  const lines: ReactNode[] = [];
  for (let i = 0; i < 15; i++) {
    const p = OFFSET + i * CELL;
    lines.push(
      <line key={`h${i}`} x1={OFFSET} y1={p} x2={OFFSET + 14 * CELL} y2={p} />,
      <line key={`v${i}`} x1={p} y1={OFFSET} x2={p} y2={OFFSET + 14 * CELL} />,
    );
  }
  // 별점 9개: (3,3),(3,7),(3,11),(7,3),(7,7),(7,11),(11,3),(11,7),(11,11)
  const stars: Array<[number, number]> = [];
  for (const r of [3, 7, 11]) for (const c of [3, 7, 11]) stars.push([r, c]);

  return (
    <svg
      className={className}
      viewBox="0 0 150 150"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="오목 미니 프리뷰"
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      <rect x="0" y="0" width="150" height="150" fill="var(--board)" rx="2" />
      <g stroke="var(--board-line)" strokeWidth="0.6" strokeLinecap="square">
        {lines}
      </g>
      {stars.map(([r, c]) => (
        <circle key={`s${r}-${c}`} cx={OFFSET + c * CELL} cy={OFFSET + r * CELL} r="1.2" fill="var(--board-line)" />
      ))}
      {STONES.map(([r, c, v]) => (
        <circle
          key={`st${r}-${c}`}
          cx={OFFSET + c * CELL}
          cy={OFFSET + r * CELL}
          r="3.6"
          fill={v === 1 ? "#111" : "#fff"}
          stroke={v === 1 ? "#111" : "#333"}
          strokeWidth={v === 2 ? 0.4 : 0}
        />
      ))}
      {showLast && (
        <circle
          cx={OFFSET + LAST[1] * CELL}
          cy={OFFSET + LAST[0] * CELL}
          r="4.8"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="0.8"
        />
      )}
    </svg>
  );
}
