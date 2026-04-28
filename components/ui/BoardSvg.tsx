// components/ui/BoardSvg.tsx

"use client";

import type { ReactNode } from "react";

export interface BoardSvgProps {
  cols: number;
  rows: number;
  cellSize?: number;
  padding?: number;
  children: ReactNode;
  onClick?: (pos: { col: number; row: number }) => void;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

export function BoardSvg({
  cols,
  rows,
  cellSize = 36,
  padding = 20,
  children,
  onClick,
  disabled = false,
  className,
  "aria-label": ariaLabel = "게임 보드",
}: BoardSvgProps) {
  const width = padding * 2 + (cols - 1) * cellSize;
  const height = padding * 2 + (rows - 1) * cellSize;

  const gridCx = (col: number) => padding + col * cellSize;
  const gridCy = (row: number) => padding + row * cellSize;

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onClick || disabled) return;
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const scaleX = width / rect.width;
    const scaleY = height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    const col = Math.round((x - padding) / cellSize);
    const row = Math.round((y - padding) / cellSize);
    if (col >= 0 && col < cols && row >= 0 && row < rows) {
      onClick({ col, row });
    }
  };

  return (
    <svg
      role="grid"
      aria-label={ariaLabel}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid meet"
      className={className}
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
      onClick={handleSvgClick}
    >
      <g stroke="var(--color-board-line)" strokeWidth={1} fill="none">
        {Array.from({ length: rows }).map((_, r) => (
          <line
            key={`h-${r}`}
            x1={padding}
            y1={gridCy(r)}
            x2={gridCx(cols - 1)}
            y2={gridCy(r)}
          />
        ))}
        {Array.from({ length: cols }).map((_, c) => (
          <line
            key={`v-${c}`}
            x1={gridCx(c)}
            y1={padding}
            x2={gridCx(c)}
            y2={gridCy(rows - 1)}
          />
        ))}
      </g>
      {children}
    </svg>
  );
}
