"use client";

import { useState } from "react";
import { type GameId } from "@/lib/games";
import { GameSidebar } from "@/components/play/GameSidebar";
import { GamePreview } from "@/components/play/GamePreview";
import { LivePanel } from "@/components/play/LivePanel";

export default function PlayPage() {
  const [selected, setSelected] = useState<GameId>("janggi");

  return (
    <div className="flex" style={{ height: "calc(100vh - 60px)" }}>
      <GameSidebar selected={selected} onSelect={setSelected} />
      <GamePreview game={selected} />
      <LivePanel />
    </div>
  );
}
