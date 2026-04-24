"use client";

export type Difficulty = "easy" | "normal" | "hard";

interface DifficultyChipsProps {
  value: Difficulty;
  onChange: (d: Difficulty) => void;
}

const OPTIONS: { id: Difficulty; label: string }[] = [
  { id: "easy", label: "쉬움" },
  { id: "normal", label: "보통" },
  { id: "hard", label: "어려움" },
];

export function DifficultyChips({ value, onChange }: DifficultyChipsProps) {
  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>난이도</div>
      <div className="row gap-6">
        {OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            style={{
              padding: "6px 14px",
              borderRadius: 999,
              fontSize: 13,
              border: value === opt.id ? "1px solid var(--accent)" : "1px solid var(--line-2)",
              background: value === opt.id ? "oklch(0.97 0.02 28)" : "#fff",
              color: value === opt.id ? "var(--accent)" : "var(--ink-2)",
              cursor: "pointer",
              transition: "all 0.15s",
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
