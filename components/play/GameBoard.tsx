"use client";

import { GAMES, type GameId } from "@/lib/games";

interface GameBoardProps {
  game: GameId;
}

export function GameBoard({ game }: GameBoardProps) {
  const config = GAMES[game];
  const Preview = config.preview;

  return (
    <div className="flex flex-col items-center" style={{ width: "100%", padding: "16px 0" }}>
      <div
        className="row gap-12 muted small"
        style={{
          width: "100%",
          justifyContent: "center",
          padding: "6px 0",
          borderBottom: "1px solid var(--line-2)",
          marginBottom: 12,
        }}
      >
        <span>{config.name}</span>
        <span>·</span>
        <span>{config.boardCols}×{config.boardRows}</span>
        <span>·</span>
        <span>한반</span>
      </div>
      <div
        className="relative"
        style={{
          width: "100%",
          maxWidth: 560,
          aspectRatio: `${config.boardCols}/${config.boardRows}`,
          background: "var(--board)",
          borderRadius: 6,
          border: "2px solid var(--board-line)",
        }}
      >
        <div className="absolute inset-0 flex items-center justify-center" style={{ padding: 24 }}>
          <Preview />
        </div>
      </div>
    </div>
  );
}
