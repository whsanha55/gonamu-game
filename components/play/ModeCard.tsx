"use client";

export type GameMode = "local" | "ai" | "friend" | "spectate";

interface ModeCardProps {
  mode: GameMode;
  label: string;
  desc: string;
  selected: boolean;
  onClick: () => void;
}

const MODE_ICONS: Record<GameMode, string> = {
  local: "👥",
  ai: "🤖",
  friend: "🔗",
  spectate: "👁",
};

export function ModeCard({ mode, label, desc, selected, onClick }: ModeCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        padding: "24px 16px",
        borderRadius: 10,
        border: selected ? "2px solid var(--accent)" : "1px solid var(--line-2)",
        background: selected ? "oklch(0.97 0.02 28)" : "#fff",
        cursor: "pointer",
        transition: "all 0.15s",
        width: "100%",
      }}
    >
      <span style={{ fontSize: 28 }}>{MODE_ICONS[mode]}</span>
      <span style={{ fontSize: 15, fontWeight: 600 }}>{label}</span>
      <span className="muted small" style={{ textAlign: "center" }}>{desc}</span>
    </button>
  );
}
