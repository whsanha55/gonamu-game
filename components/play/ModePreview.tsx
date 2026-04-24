"use client";

import { AdSlot } from "@/components/ui/AdSlot";
import { GAMES, type GameId } from "@/lib/games";
import type { GameMode } from "./ModeCard";
import type { Difficulty } from "./DifficultyChips";

interface ModePreviewProps {
  game: GameId;
  mode: GameMode;
  difficulty: Difficulty;
}

const MODE_LABELS: Record<GameMode, string> = {
  local: "로컬 대국",
  ai: "AI 대국",
  friend: "친구 초대",
  spectate: "관전 모드",
};

export function ModePreview({ game, mode, difficulty }: ModePreviewProps) {
  const config = GAMES[game];

  return (
    <div
      className="flex flex-col"
      style={{ width: 280, flexShrink: 0, padding: "20px 16px" }}
    >
      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 12 }}>설정 미리보기</div>
      <div
        style={{
          padding: 16,
          borderRadius: 8,
          border: "1px solid var(--line-2)",
          background: "var(--bg-2)",
          marginBottom: 16,
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 600 }}>{config.name}</div>
        <div className="muted small" style={{ marginTop: 4 }}>{MODE_LABELS[mode]}</div>
        {mode === "ai" && (
          <div className="small" style={{ marginTop: 4 }}>
            난이도: {difficulty === "easy" ? "쉬움" : difficulty === "normal" ? "보통" : "어려움"}
          </div>
        )}
      </div>

      <AdSlot label="Ad" w={260} h={260} />
    </div>
  );
}
