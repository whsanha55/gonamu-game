import type { CSSProperties } from "react";

export interface AdSlotProps {
  label?: string;
  w?: number | string;
  h?: number | string;
  inline?: boolean;
}

export function AdSlot({ label = "Google Ads", w, h, inline }: AdSlotProps) {
  const style: CSSProperties = {
    background:
      "repeating-linear-gradient(135deg, var(--bg-2), var(--bg-2) 10px, var(--bg-3) 10px, var(--bg-3) 20px)",
    border: "1px dashed oklch(0.8 0.008 70)",
    borderRadius: 6,
    flexShrink: 0,
    ...(w !== undefined ? { width: w } : {}),
    ...(h !== undefined ? { height: h } : {}),
    ...(inline ? {} : { width: "100%" }),
  };

  const dimensions = w !== undefined && h !== undefined ? `${w}×${h}` : "responsive";

  return (
    <div
      data-ad-slot
      style={style}
      className="mono flex items-center justify-center text-[11px] uppercase tracking-[0.08em] text-ink-3"
    >
      <span className="rounded-[3px] bg-bg px-2 py-[3px]">
        {label} · {dimensions}
      </span>
    </div>
  );
}
