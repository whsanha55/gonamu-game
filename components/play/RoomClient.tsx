"use client";

import { useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { Dot } from "@/components/ui/Chip";
import { AdSlot } from "@/components/ui/AdSlot";
import type { GameId } from "@/lib/games";
import { GAMES } from "@/lib/games";
import { PlayerPanel } from "./PlayerPanel";
import { GameBoard } from "./GameBoard";
import { MoveLog } from "./MoveLog";
import { ChatPanel } from "./ChatPanel";

interface RoomClientProps {
  game: GameId;
  code: string;
}

export function RoomClient({ game, code }: RoomClientProps) {
  const [active, setActive] = useState<"home" | "away">("home");
  const config = GAMES[game];

  return (
    <div style={{ height: "calc(100vh - 60px)", overflow: "hidden" }}>
      {/* Room TopBar */}
      <div
        className="row"
        style={{
          padding: "8px 20px",
          borderBottom: "1px solid var(--line-2)",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div className="row gap-8">
          <Chip>{config.name}</Chip>
          <span className="mono small muted">{code}</span>
          <Chip variant="live">
            <Dot pulse style={{ color: "var(--accent)" }} />
            LIVE
          </Chip>
        </div>
        <div className="row gap-6">
          <button type="button" className="btn xs ghost">무르기</button>
          <button type="button" className="btn xs ghost">설정</button>
          <button type="button" className="btn xs ghost" style={{ color: "var(--accent)" }}>
            기권
          </button>
        </div>
      </div>

      {/* Leaderboard Ad */}
      <AdSlot label="Ad · Leaderboard" w="100%" h={60} />

      {/* 4-column game area */}
      <div
        className="grid"
        style={{
          gridTemplateColumns: "220px 1fr 220px 320px",
          height: "calc(100vh - 60px - 44px - 60px)",
          overflow: "hidden",
        }}
      >
        <PlayerPanel
          name="상대player"
          side="한(漢)"
          rating={1420}
          captures={3}
          wins={12}
          losses={5}
          active={active === "away"}
          timeLeft="12:45"
        />
        <GameBoard game={game} />
        <PlayerPanel
          name="나player"
          side="초(楚)"
          rating={1380}
          captures={2}
          wins={8}
          losses={9}
          active={active === "home"}
          timeLeft="14:20"
        />
        <div className="flex flex-col" style={{ overflow: "hidden" }}>
          <MoveLog />
          <ChatPanel />
        </div>
      </div>
    </div>
  );
}
