"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RoomState, ServerMessage } from "@/lib/ws/protocol";
import type { Chim } from "@/lib/janggi/types";

const WS_URL = `ws://${typeof window !== "undefined" ? window.location.host : "localhost:3000"}/api/ws`;
const PING_INTERVAL_MS = 1000;

export interface ChatMessage {
  from: string;
  text: string;
}

export interface UseRoomWsReturn {
  room: RoomState | null;
  messages: ChatMessage[];
  connected: boolean;
  myRole: "cho" | "han" | "spectator" | null;
  sendMove: (move: string) => void;
  sendChat: (text: string) => void;
  sendFormation: (chim: Chim) => void;
  sendChooseColor: (color: "w" | "b") => void;
  resign: () => void;
}

export function useRoomWs(code: string, name: string, game?: "janggi" | "omok" | "chess"): UseRoomWsReturn {
  const wsRef = useRef<WebSocket | null>(null);
  const pingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [connected, setConnected] = useState(false);
  const [myRole, setMyRole] = useState<"cho" | "han" | "spectator" | null>(null);

  const send = useCallback((msg: object) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    }
  }, []);

  const sendMove = useCallback(
    (move: string) => send({ type: "move", move }),
    [send],
  );

  const sendChat = useCallback(
    (text: string) => send({ type: "chat", text }),
    [send],
  );

  const sendFormation = useCallback(
    (chim: Chim) => send({ type: "formation", chim }),
    [send],
  );

  const sendChooseColor = useCallback(
    (color: "w" | "b") => send({ type: "choose-color", color }),
    [send],
  );

  const resign = useCallback(() => send({ type: "resign" }), [send]);

  useEffect(() => {
    // code나 name이 비어있으면 연결하지 않음
    if (!code || !name) return;

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      const joinMsg: Record<string, unknown> = { type: "join", code, name };
      if (game) joinMsg.game = game;
      ws.send(JSON.stringify(joinMsg));
    };

    ws.onmessage = (event) => {
      try {
        const msg: ServerMessage = JSON.parse(event.data as string);

        switch (msg.type) {
          case "state":
            setRoom(msg.room);
            if (!myRole) {
              if (msg.room.players.cho?.name === name) setMyRole("cho");
              else if (msg.room.players.han?.name === name) setMyRole("han");
              else setMyRole("spectator");
            }
            break;
          case "chat":
            setMessages((prev) => [...prev, { from: msg.from, text: msg.text }]);
            break;
          case "pong":
            break;
          case "error":
            console.error("[ws]", msg.message);
            break;
          case "gameover":
            break;
          case "spectator-joined":
            break;
        }
      } catch {
        // ignore
      }
    };

    ws.onclose = () => {
      setConnected(false);
    };

    ws.onerror = () => {
      setConnected(false);
    };

    pingRef.current = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "ping" }));
      }
    }, PING_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.hidden && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "away" }));
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(pingRef.current!);
      document.removeEventListener("visibilitychange", handleVisibility);
      ws.close();
      wsRef.current = null;
    };
  }, [code, name, game]);

  return { room, messages, connected, myRole, sendMove, sendChat, sendFormation, sendChooseColor, resign };
}
