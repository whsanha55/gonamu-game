"use client";

import { Chip, Dot } from "@/components/ui/Chip";
import { AdSlot } from "@/components/ui/AdSlot";
import type { GameId } from "@/lib/games";
import { GAMES } from "@/lib/games";
import { JanggiBoardGame } from "@/components/janggi/JanggiBoardGame";
import { ChatPanel } from "./ChatPanel";

interface RoomClientProps {
  game: GameId;
  code: string;
}

export function RoomClient({ game, code }: RoomClientProps) {
  const config = GAMES[game];

  return (
    <div
      style={{
        height: "calc(100vh - 60px)",
        display: "flex",
        flexDirection: "column",
      }}
    >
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
      </div>

      <AdSlot label="Ad · Leaderboard" w="100%" h={60} />

      <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
        <div style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
          {game === "janggi" ? (
            <JanggiBoardGame />
          ) : (
            <div
              className="muted"
              style={{
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {config.name} UI는 아직 준비되지 않았습니다.
            </div>
          )}
        </div>
        <aside
          style={{
            width: 320,
            borderLeft: "1px solid var(--line-2)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <ChatPanel />
        </aside>
      </div>
    </div>
  );
}
