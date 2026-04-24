"use client";

import Link from "next/link";
import { AdSlot } from "@/components/ui/AdSlot";
import { GAME_IDS, GAMES, type GameId } from "@/lib/games";
import { DUMMY_OPEN_ROOMS } from "@/lib/dummy-data";

interface GameSidebarProps {
  selected: GameId;
  onSelect: (id: GameId) => void;
}

export function GameSidebar({ selected, onSelect }: GameSidebarProps) {
  return (
    <aside
      className="flex flex-col"
      style={{
        width: 280,
        flexShrink: 0,
        background: "var(--ink)",
        color: "var(--bg)",
        padding: "20px 0",
      }}
    >
      <div className="caps" style={{ padding: "0 20px", marginBottom: 16 }}>
        GAMES
      </div>
      <nav className="flex flex-col gap-1" style={{ padding: "0 8px" }}>
        {GAME_IDS.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(id)}
            className="text-left"
            style={{
              padding: "10px 12px",
              borderRadius: 6,
              fontSize: 14,
              fontWeight: selected === id ? 600 : 400,
              background: selected === id ? "oklch(0.28 0.008 60)" : "transparent",
              color: selected === id ? "#fff" : "oklch(0.65 0.008 70)",
              border: "none",
              cursor: "pointer",
              transition: "background 0.15s",
            }}
          >
            {GAMES[id].name}
            <span className="muted" style={{ marginLeft: 8, fontSize: 11 }}>
              {GAMES[id].nameEn}
            </span>
          </button>
        ))}
      </nav>

      <div
        style={{
          marginTop: 20,
          padding: "0 16px",
          borderTop: "1px solid oklch(0.3 0.008 60)",
          paddingTop: 16,
        }}
      >
        <div className="caps" style={{ marginBottom: 10, fontSize: 10 }}>
          열린 방
        </div>
        {DUMMY_OPEN_ROOMS.slice(0, 4).map((room) => (
          <Link
            key={room.code}
            href={`/play/${room.game}/room/${room.code}`}
            className="flex items-center justify-between"
            style={{
              padding: "6px 4px",
              fontSize: 12,
              color: "oklch(0.7 0.008 70)",
              textDecoration: "none",
            }}
          >
            <span>{room.host}</span>
            <span className="mono" style={{ fontSize: 10 }}>
              {room.players}/2
            </span>
          </Link>
        ))}
      </div>

      <div style={{ marginTop: "auto", padding: "0 16px" }}>
        <AdSlot label="Ad" w={240} h={160} />
      </div>
    </aside>
  );
}
