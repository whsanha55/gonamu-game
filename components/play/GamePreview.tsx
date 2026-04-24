"use client";

import Link from "next/link";
import { GAMES, type GameId } from "@/lib/games";

interface GamePreviewProps {
  game: GameId;
}

export function GamePreview({ game }: GamePreviewProps) {
  const config = GAMES[game];
  const Preview = config.preview;

  return (
    <div
      className="flex flex-col items-center justify-center gap-6"
      style={{ padding: "32px 24px", width: "100%" }}
    >
      <div className="text-center">
        <h2 style={{ fontSize: 28, fontWeight: 700, margin: 0, letterSpacing: "-0.02em" }}>
          {config.name}
        </h2>
        <div className="caps muted" style={{ marginTop: 4 }}>
          {config.nameEn} · {config.boardCols}×{config.boardRows}
        </div>
      </div>

      <div
        className="relative overflow-hidden"
        style={{
          width: "100%",
          maxWidth: 480,
          aspectRatio: "1",
          background: "var(--bg-2)",
          borderRadius: 10,
          border: "1px solid var(--line-2)",
        }}
      >
        <div className="absolute inset-8 flex items-center justify-center">
          <div style={{ width: "90%" }}>
            <Preview />
          </div>
        </div>
      </div>

      <div className="muted" style={{ fontSize: 14, textAlign: "center", maxWidth: 320 }}>
        {config.description}
      </div>

      <Link href={`/play/${game}/mode`} className="btn primary lg">
        이 게임으로 →
      </Link>
    </div>
  );
}
