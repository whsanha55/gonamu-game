"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Chip, Dot } from "@/components/ui/Chip";
import { AdSlot } from "@/components/ui/AdSlot";
import type { GameId } from "@/lib/games";
import { GAMES } from "@/lib/games";
import type { GameState } from "@/lib/janggi/types";
import { type Chim, type Side, CHIM_NAMES, DEFAULT_SETUP } from "@/lib/janggi/types";
import type { Side as ChessSide } from "@/lib/chess/types";
import { JanggiBoardGame } from "@/components/janggi/JanggiBoardGame";
import { OmokBoardGame } from "@/components/omok/OmokBoardGame";
import { ChessBoardGame } from "@/components/chess/ChessBoardGame";
import { FormationSelector } from "@/components/janggi/FormationSelector";
import { PieceView } from "@/components/janggi/PieceView";
import { ChatPanel } from "./ChatPanel";
import { InviteSection } from "./InviteSection";
import { useRoomWs } from "@/hooks/use-room-ws";
import { randomNickname } from "@/lib/random-name";

function chimPieces(chim: Chim, side: Side) {
  const ch = { 상: "elephant", 마: "horse" } as const;
  return [0, 1, 2, 3].map((i) => ({
    type: ch[chim[i] as keyof typeof ch],
    side,
  }));
}

function OpponentFormationPreview({ chim, side }: { chim: Chim; side: Side }) {
  return (
    <svg viewBox="-70 -24 140 48" width={100} height={34}>
      {chimPieces(chim, side).map((p, i) => (
        <g key={i} transform={`translate(${-52 + i * 34} 0)`}>
          <PieceView piece={p} variant="preview" />
        </g>
      ))}
    </svg>
  );
}

function ColorBadge({ side }: { side: ChessSide }) {
  const isWhite = side === "w";
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "2px 8px", borderRadius: 999,
      background: isWhite ? "#f0f0f0" : "#1a1a2e",
      color: isWhite ? "#333" : "#fff",
      border: isWhite ? "1px solid #888" : undefined,
      fontWeight: 600, fontSize: 12,
    }}>
      <span style={{ width: 10, height: 10, borderRadius: "50%", background: isWhite ? "#f0f0f0" : "#1a1a2e", border: isWhite ? "1px solid #888" : undefined, display: "inline-block" }} />
      {isWhite ? "백" : "흑"}
    </span>
  );
}

interface RoomClientProps {
  game: GameId;
  code: string;
}

export function RoomClient({ game, code }: RoomClientProps) {
  const config = GAMES[game];
  const router = useRouter();
  const searchParams = useSearchParams();
  const isCreating = code === "_create";
  const isLocal = code === "DUMMY-CODE";
  const queryName = searchParams.get("name") || "";
  const [playerName, setPlayerName] = useState("");
  const [joined, setJoined] = useState(false);

  const resolvedCode = isCreating ? "NEW" : code;
  const resolvedName = queryName || playerName;

  const ws = useRoomWs(
    joined && !isLocal ? resolvedCode : "",
    joined && !isLocal ? resolvedName : "",
    game === "omok" ? "omok" : game === "chess" ? "chess" : undefined,
  );

  useEffect(() => {
    if (isCreating && ws.room && ws.room.code !== "_create" && ws.room.code !== "NEW") {
      const nameQuery = resolvedName ? `?name=${encodeURIComponent(resolvedName)}` : "";
      router.replace(`/play/${ws.room.game}/room/${ws.room.code}${nameQuery}`);
    }
  }, [isCreating, ws.room, router, resolvedName]);

  useEffect(() => {
    if (joined) return;
    if (queryName) {
      setJoined(true);
    } else if (!isCreating) {
      setPlayerName(randomNickname());
      setJoined(true);
    }
  }, [queryName, joined, isCreating]);

  const janggiState = useMemo<GameState | null>(
    () =>
      ws.room && ws.room.game === "janggi"
        ? {
            setup: DEFAULT_SETUP,
            board: ws.room.board,
            turn: ws.room.turn,
            history: ws.room.history,
            outcome: ws.room.outcome,
          }
        : null,
    [ws.room],
  );

  if (isLocal && game === "chess") {
    return (
      <div style={{ height: "calc(100vh - 60px)", display: "flex", flexDirection: "column" }}>
        <div className="row" style={{ padding: "8px 20px", borderBottom: "1px solid var(--line-2)", justifyContent: "space-between", gap: 12 }}>
          <div className="row gap-8">
            <Chip>{config.name}</Chip>
            <Chip variant="default">로컬</Chip>
          </div>
        </div>
        <AdSlot label="Ad · Leaderboard" w="100%" h={60} />
        <ChessBoardGame />
      </div>
    );
  }

  if (isLocal && game === "omok") {
    return (
      <div style={{ height: "calc(100vh - 60px)", display: "flex", flexDirection: "column" }}>
        <div className="row" style={{ padding: "8px 20px", borderBottom: "1px solid var(--line-2)", justifyContent: "space-between", gap: 12 }}>
          <div className="row gap-8">
            <Chip>{config.name}</Chip>
            <Chip variant="default">로컬</Chip>
          </div>
        </div>
        <AdSlot label="Ad · Leaderboard" w="100%" h={60} />
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ width: "100%", maxWidth: 600 }}>
            <OmokBoardGame />
          </div>
        </div>
      </div>
    );
  }

  if (!ws.room) {
    return (
      <div className="flex items-center justify-center" style={{ height: "calc(100vh - 60px)" }}>
        <div className="muted">연결 중...</div>
      </div>
    );
  }

  const { room } = ws;
  const isWaiting = room.phase === "waiting";
  const isFormation = room.phase === "formation";
  const isColorSelect = room.phase === "color-select";
  const myRole = ws.myRole;
  const isPlayer = myRole === "cho" || myRole === "han";
  const isJanggi = room.game === "janggi";
  const formations = isJanggi ? room.formations : { cho: null, han: null };
  const myFormation = isPlayer && (myRole === "cho" || myRole === "han") ? formations[myRole] : null;
  const opponentRole = myRole === "cho" ? "han" : myRole === "han" ? "cho" : null;
  const opponentFormation = opponentRole ? formations[opponentRole] : null;

  const chessMySide: ChessSide | undefined = (() => {
    if (room.game !== "chess" || !isPlayer || !myRole) return undefined;
    const cc = room.colorChoice;
    if (!cc) return undefined;
    const s = cc[myRole as "cho" | "han"];
    return s ?? undefined;
  })();

  return (
    <div style={{ height: "calc(100vh - 60px)", display: "flex", flexDirection: "column" }}>
      <div className="row" style={{ padding: "8px 20px", borderBottom: "1px solid var(--line-2)", justifyContent: "space-between", gap: 12 }}>
        <div className="row gap-8">
          <Chip>{config.name}</Chip>
          <span className="mono small muted">{room.code}</span>
          <Chip variant="live">
            <Dot pulse style={{ color: "var(--accent)" }} />
            LIVE
          </Chip>
          {!ws.connected && <Chip variant="default">연결 끊김</Chip>}
        </div>
        {isWaiting && <InviteSection game={game} code={room.code} />}
      </div>

      <AdSlot label="Ad · Leaderboard" w="100%" h={60} />

      {isWaiting ? (
        <div className="flex flex-col items-center justify-center" style={{ flex: 1, gap: 16 }}>
          <div style={{ fontSize: 16, fontWeight: 500 }}>상대를 기다리는 중...</div>
          <div className="muted small">초대 링크를 친구에게 공유하세요</div>
          {room.players.cho && (
            <div className="small">{room.players.cho.name} 대기 중</div>
          )}
        </div>
      ) : isColorSelect && room.game === "chess" ? (
        <div className="flex flex-col items-center justify-center" style={{ flex: 1, gap: 16, padding: 16 }}>
          {!isPlayer ? (
            <div className="muted small">플레이어가 색상을 선택하는 중…</div>
          ) : (() => {
            const cc = room.colorChoice;
            const myColor = cc[myRole as "cho" | "han"];
            if (myColor) {
              return (
                <>
                  <div style={{ fontSize: 16, fontWeight: 500 }}>게임을 시작합니다!</div>
                  <div className="small" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span>당신:</span> <ColorBadge side={myColor} />
                    <span style={{ margin: "0 4px" }}>|</span>
                    <span>상대:</span> <ColorBadge side={myColor === "w" ? "b" : "w"} />
                  </div>
                </>
              );
            }
            return (
              <>
                <div style={{ fontSize: 16, fontWeight: 500 }}>색상을 선택하세요</div>
                <div className="muted small">선수(백) 또는 후수(흑)를 선택하면 게임이 시작됩니다</div>
                <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
                  <button
                    type="button"
                    onClick={() => ws.sendChooseColor("w")}
                    style={{
                      display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
                      padding: "20px 32px", borderRadius: 12,
                      border: "2px solid var(--line-2)", background: "var(--bg-2)",
                      cursor: "pointer", fontSize: 14, fontWeight: 600,
                    }}
                  >
                    <ColorBadge side="w" />
                    <span>선수</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => ws.sendChooseColor("b")}
                    style={{
                      display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
                      padding: "20px 32px", borderRadius: 12,
                      border: "2px solid var(--line-2)", background: "var(--bg-2)",
                      cursor: "pointer", fontSize: 14, fontWeight: 600,
                    }}
                  >
                    <ColorBadge side="b" />
                    <span>후수</span>
                  </button>
                </div>
              </>
            );
          })()}
        </div>
      ) : isFormation ? (
        <div className="flex flex-col items-center justify-center" style={{ flex: 1, gap: 16, padding: 16 }}>
          {!isPlayer ? (
            <div className="muted small">두 플레이어가 포진을 선택하는 중…</div>
          ) : myRole === "han" ? (
            myFormation ? (
              <>
                <div style={{ fontSize: 16, fontWeight: 500 }}>
                  내 포진: {CHIM_NAMES[myFormation]} ({myFormation})
                </div>
                <div className="muted small">초의 포진 선택을 기다리는 중…</div>
              </>
            ) : (
              <FormationSelector side="han" onSelect={(c) => ws.sendFormation(c)} />
            )
          ) : myFormation ? (
            <>
              <div style={{ fontSize: 16, fontWeight: 500 }}>
                내 포진: {CHIM_NAMES[myFormation]} ({myFormation})
              </div>
              <div className="muted small">게임을 시작합니다…</div>
            </>
          ) : opponentFormation ? (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", borderRadius: 8, border: "1px solid var(--line-2)", background: "var(--bg-2)" }}>
                <span style={{ fontSize: 14 }}>한 포진:</span>
                <OpponentFormationPreview chim={opponentFormation} side="han" />
                <span style={{ fontWeight: 600, fontSize: 14 }}>{CHIM_NAMES[opponentFormation]} ({opponentFormation})</span>
              </div>
              <FormationSelector side="cho" onSelect={(c) => ws.sendFormation(c)} />
            </>
          ) : (
            <div className="muted small">한의 포진 선택을 기다리는 중…</div>
          )}
        </div>
      ) : game === "janggi" ? (
        <JanggiBoardGame
          chatSlot={<ChatPanel />}
          multiplayer={janggiState ? { gameState: janggiState, callbacks: { onMove: ws.sendMove, onResign: ws.resign }, myRole: ws.myRole } : undefined}
        />
      ) : game === "omok" ? (
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ width: "100%", maxWidth: 600 }}>
            <OmokBoardGame
              chatSlot={<ChatPanel />}
              multiplayer={ws.room && ws.room.game === "omok" ? { roomState: ws.room, callbacks: { onMove: (row, col) => ws.sendMove(`${row},${col}`), onResign: () => ws.resign() }, myRole: ws.myRole } : undefined}
            />
          </div>
        </div>
      ) : game === "chess" ? (
        <ChessBoardGame
          chatSlot={<ChatPanel />}
          multiplayer={ws.room && ws.room.game === "chess" ? { roomState: ws.room, callbacks: { onMove: (from, to) => ws.sendMove(`${from}${to}`), onResign: () => ws.resign() }, myRole: ws.myRole, mySide: chessMySide } : undefined}
        />
      ) : (
        <div className="janggi-room-body">
          <main className="janggi-room-main">
            <div className="muted" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {config.name} UI는 아직 준비되지 않았습니다.
            </div>
          </main>
          <aside className="janggi-room-aside">
            <div className="janggi-room-aside-chat"><ChatPanel /></div>
          </aside>
        </div>
      )}
    </div>
  );
}
