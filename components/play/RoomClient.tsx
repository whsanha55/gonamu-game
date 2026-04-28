"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Chip, Dot } from "@/components/ui/Chip";
import { AdSlot } from "@/components/ui/AdSlot";
import type { GameId } from "@/lib/games";
import { GAMES } from "@/lib/games";
import type { GameState } from "@/lib/janggi/types";
import { DEFAULT_SETUP } from "@/lib/janggi/types";
import { JanggiBoardGame } from "@/components/janggi/JanggiBoardGame";
import { ChatPanel } from "./ChatPanel";
import { InviteSection } from "./InviteSection";
import { useRoomWs } from "@/hooks/use-room-ws";

interface RoomClientProps {
  game: GameId;
  code: string;
}

export function RoomClient({ game, code }: RoomClientProps) {
  const config = GAMES[game];
  const router = useRouter();
  const searchParams = useSearchParams();
  const isCreating = code === "_create";
  const queryName = searchParams.get("name") || "";
  const [playerName, setPlayerName] = useState("");
  const [joined, setJoined] = useState(false);

  const resolvedCode = isCreating ? "NEW" : code;
  const resolvedName = queryName || playerName;

  const ws = useRoomWs(
    joined ? resolvedCode : "",
    joined ? resolvedName : "",
  );

  // 방 생성 시 실제 코드를 받으면 URL 업데이트 (재마운트 시 자동 참가 유지를 위해 name 쿼리 유지)
  useEffect(() => {
    if (isCreating && ws.room && ws.room.code !== "_create" && ws.room.code !== "NEW") {
      const nameQuery = resolvedName ? `?name=${encodeURIComponent(resolvedName)}` : "";
      router.replace(`/play/${game}/room/${ws.room.code}${nameQuery}`);
    }
  }, [isCreating, ws.room, game, router, resolvedName]);

  // 이미 이름이 있는 경우 (방 만들기 또는 name 쿼리로 진입) 자동 참가
  useEffect(() => {
    if (queryName && !joined) {
      setJoined(true);
    }
  }, [queryName, joined]);

  // RoomState → GameState 변환 (multiplayer prop용). early return 이전에 호출해야 Hook 순서 안정.
  const janggiState = useMemo<GameState | null>(
    () =>
      ws.room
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

  // 닉네임 입력 화면 (초대 링크로 접속한 경우)
  if (!isCreating && !joined) {
    return (
      <div
        className="flex flex-col items-center justify-center"
        style={{ height: "calc(100vh - 60px)", gap: 16 }}
      >
        <div style={{ fontSize: 18, fontWeight: 600 }}>
          {config.name} 방 참가
        </div>
        <div className="muted small">방 코드: {code}</div>
        <input
          className="input"
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
          placeholder="닉네임을 입력하세요"
          maxLength={20}
          style={{ fontSize: 14, width: 240 }}
        />
        <button
          type="button"
          className="btn primary lg"
          disabled={playerName.trim().length === 0}
          onClick={() => setJoined(true)}
          style={{ opacity: playerName.trim().length === 0 ? 0.5 : 1 }}
        >
          참가하기
        </button>
      </div>
    );
  }

  // WebSocket 연결 전
  if (!ws.room) {
    return (
      <div
        className="flex items-center justify-center"
        style={{ height: "calc(100vh - 60px)" }}
      >
        <div className="muted">연결 중...</div>
      </div>
    );
  }

  const { room } = ws;
  const isWaiting = room.phase === "waiting";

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
          <span className="mono small muted">{room.code}</span>
          <Chip variant="live">
            <Dot pulse style={{ color: "var(--accent)" }} />
            LIVE
          </Chip>
          {!ws.connected && <Chip variant="default">연결 끊김</Chip>}
        </div>
        {isWaiting && <InviteSection code={room.code} />}
      </div>

      <AdSlot label="Ad · Leaderboard" w="100%" h={60} />

      {isWaiting ? (
        <div
          className="flex flex-col items-center justify-center"
          style={{ flex: 1, gap: 16 }}
        >
          <div style={{ fontSize: 16, fontWeight: 500 }}>상대를 기다리는 중...</div>
          <div className="muted small">초대 링크를 친구에게 공유하세요</div>
          {room.players.cho && (
            <div className="small">
              {room.players.cho.name} (초) 대기 중
            </div>
          )}
        </div>
      ) : game === "janggi" ? (
        <JanggiBoardGame
          chatSlot={<ChatPanel />}
          multiplayer={
            janggiState
              ? {
                  gameState: janggiState,
                  callbacks: {
                    onMove: ws.sendMove,
                    onResign: ws.resign,
                  },
                  myRole: ws.myRole,
                }
              : undefined
          }
        />
      ) : (
        <div className="janggi-room-body">
          <main className="janggi-room-main">
            <div
              className="muted"
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {config.name} UI는 아직 준비되지 않았습니다.
            </div>
          </main>
          <aside className="janggi-room-aside">
            <div className="janggi-room-aside-chat">
              <ChatPanel />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
