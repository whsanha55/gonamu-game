import {
  decodeMove,
  makeMove,
  newGame,
  resign as resignGame,
} from "@/lib/janggi/game";
import { opposite } from "@/lib/janggi/board";
import { DEFAULT_SETUP } from "@/lib/janggi/types";
import type { Chim, GameState, Side } from "@/lib/janggi/types";
import {
  type RoomState,
  type PlayerInfo,
  type ServerMessage,
  makeStateMsg,
  makeChatMsg,
  makeGameoverMsg,
  makeSpectatorJoinedMsg,
  makeErrorMsg,
  serialize,
} from "./protocol";
import { createInitialState as omokCreateInitialState, placeStone as omokPlaceStone, decodeOmokMove } from "@/lib/omok/engine";
import type { GameState as OmokGameState } from "@/lib/omok/types";
import { createInitialState as chessCreateInitialState, makeMove as chessMakeMove, decodeChessMove, encodeChessMove } from "@/lib/chess/engine";
import type { GameState as ChessGameState, ChessMove } from "@/lib/chess/types";

const CODE_CHARSET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const CODE_LENGTH = 6;
const IDLE_TTL_MS = 10 * 60 * 1000;
const AWAY_TIMEOUT_MS = 30 * 1000;
const DISCONNECT_TIMEOUT_MS = 30 * 1000;
const GC_INTERVAL_MS = 60 * 1000;
const GAMEOVER_LINGER_MS = 60 * 1000;

interface ServerPlayer {
  name: string;
  ws: any;
  away: boolean;
}

interface ServerRoom {
  code: string;
  game: "janggi" | "omok" | "chess";
  gameState: GameState;
  omokState: OmokGameState | null;
  chessState: ChessGameState | null;
  /** 양쪽 모두 입장 후 포진 선택 단계. 양쪽 chim이 차면 newGame()으로 게임 시작. */
  formationStarted: boolean;
  formations: { cho: Chim | null; han: Chim | null };
  colorChoice: { cho: "w" | "b" | null; han: "w" | "b" | null };
  players: { cho: ServerPlayer | null; han: ServerPlayer | null };
  spectators: ServerPlayer[];
  lastActivity: number;
  awayTimers: Map<Side, NodeJS.Timeout>;
  disconnectTimers: Map<Side, NodeJS.Timeout>;
  ended: boolean;
  endedAt: number | null;
}

interface Connection {
  code: string;
  role: "cho" | "han" | "spectator";
  name: string;
}

export interface JoinResult {
  roomCode: string;
  role: "cho" | "han" | "spectator";
  error?: string;
}

function generateCode(existing: Set<string>): string {
  let code: string;
  do {
    code = "";
    for (let i = 0; i < CODE_LENGTH; i++) {
      code += CODE_CHARSET[Math.floor(Math.random() * CODE_CHARSET.length)];
    }
  } while (existing.has(code));
  return code;
}

function toPlayerInfo(sp: ServerPlayer | null): PlayerInfo | null {
  if (!sp) return null;
  return { name: sp.name, away: sp.away };
}

function serializeRoom(room: ServerRoom): RoomState {
  const bothPlayersJoined = room.players.cho !== null && room.players.han !== null;

  if (room.game === "omok") {
    const gs = room.omokState!;
    return {
      code: room.code,
      game: "omok",
      phase: room.ended
        ? "ended"
        : !bothPlayersJoined
          ? "waiting"
          : "playing",
      players: {
        cho: toPlayerInfo(room.players.cho),
        han: toPlayerInfo(room.players.han),
      },
      spectators: room.spectators.map((s) => ({ name: s.name })),
      board: gs.board,
      turn: gs.turn,
      lastMove: gs.lastMove,
      moveCount: gs.moveCount,
      outcome: gs.outcome,
    };
  }

  if (room.game === "chess") {
    const gs = room.chessState!;
    const chessPhase: "waiting" | "color-select" | "playing" | "ended" = room.ended
      ? "ended"
      : !bothPlayersJoined
        ? "waiting"
        : room.colorChoice.cho !== null && room.colorChoice.han !== null
          ? "playing"
          : "color-select";
    return {
      code: room.code,
      game: "chess",
      phase: chessPhase,
      players: {
        cho: toPlayerInfo(room.players.cho),
        han: toPlayerInfo(room.players.han),
      },
      spectators: room.spectators.map((s) => ({ name: s.name })),
      fen: gs.fen,
      board: gs.board,
      turn: gs.turn,
      lastMove: gs.lastMove,
      inCheck: gs.inCheck,
      history: gs.history,
      outcome: gs.outcome,
      colorChoice: { cho: room.colorChoice.cho, han: room.colorChoice.han },
    };
  }

  // 장기
  const gs = room.gameState;
  const phase: "waiting" | "formation" | "playing" | "ended" = room.ended
    ? "ended"
    : !bothPlayersJoined
      ? "waiting"
      : room.formationStarted
        ? "playing"
        : "formation";

  return {
    code: room.code,
    game: "janggi",
    phase,
    players: {
      cho: toPlayerInfo(room.players.cho),
      han: toPlayerInfo(room.players.han),
    },
    formations: { cho: room.formations.cho, han: room.formations.han },
    spectators: room.spectators.map((s) => ({ name: s.name })),
    board: gs.board as any,
    turn: gs.turn,
    history: [...gs.history],
    outcome: gs.outcome,
  };
}

export class RoomStore {
  private rooms = new Map<string, ServerRoom>();
  private connections = new Map<any, Connection>();
  private gcTimer: NodeJS.Timeout | null = null;

  constructor() {
    this.gcTimer = setInterval(() => this.gc(), GC_INTERVAL_MS);
  }

  destroy(): void {
    if (this.gcTimer) {
      clearInterval(this.gcTimer);
      this.gcTimer = null;
    }
  }

  joinRoom(code: string, name: string, ws: any, game?: "janggi" | "omok" | "chess"): JoinResult {
    if (code === "NEW") {
      return this.createAndJoin(name, ws, game);
    }

    const room = this.rooms.get(code);
    if (!room) {
      return { roomCode: code, role: "spectator", error: "존재하지 않는 방입니다" };
    }

    if (room.ended) {
      return { roomCode: code, role: "spectator", error: "이미 종료된 방입니다" };
    }

    room.lastActivity = Date.now();

    // 같은 이름으로 재접속
    for (const side of ["cho", "han"] as const) {
      const player = room.players[side];
      if (player && player.name === name && !player.ws) {
        player.ws = ws;
        player.away = false;
        this.clearDisconnectTimer(room, side);
        this.connections.set(ws, { code, role: side, name });
        this.send(ws, makeStateMsg(serializeRoom(room)));
        this.broadcastRoom(room, ws);
        return { roomCode: code, role: side };
      }
    }

    let role: "cho" | "han" | "spectator";

    if (!room.players.cho) {
      room.players.cho = { name, ws, away: false };
      role = "cho";
    } else if (!room.players.han) {
      room.players.han = { name, ws, away: false };
      role = "han";
    } else {
      room.spectators.push({ name, ws, away: false });
      role = "spectator";
      this.broadcastRoom(room, undefined, makeSpectatorJoinedMsg(name));
    }

    this.connections.set(ws, { code, role, name });
    this.send(ws, makeStateMsg(serializeRoom(room)));
    this.broadcastRoom(room, ws);
    return { roomCode: code, role };
  }

  private createAndJoin(name: string, ws: any, game: "janggi" | "omok" | "chess" = "janggi"): JoinResult {
    const code = generateCode(new Set(this.rooms.keys()));
    // 포진 선택 전이라 board는 placeholder. 양쪽 chim 받으면 newGame()로 갱신.
    const gameState = newGame({ ...DEFAULT_SETUP, firstMove: "cho" });
    const room: ServerRoom = {
      code,
      game,
      gameState,
      omokState: game === "omok" ? omokCreateInitialState() : null,
      chessState: game === "chess" ? chessCreateInitialState() : null,
      formationStarted: false,
      formations: { cho: null, han: null },
      colorChoice: { cho: null, han: null },
      players: { cho: { name, ws, away: false }, han: null },
      spectators: [],
      lastActivity: Date.now(),
      awayTimers: new Map(),
      disconnectTimers: new Map(),
      ended: false,
      endedAt: null,
    };
    this.rooms.set(code, room);
    this.connections.set(ws, { code, role: "cho", name });
    this.send(ws, makeStateMsg(serializeRoom(room)));
    return { roomCode: code, role: "cho" };
  }

  setFormation(ws: any, chim: Chim): void {
    const conn = this.connections.get(ws);
    if (!conn || conn.role === "spectator") return;
    const room = this.rooms.get(conn.code);
    if (!room || room.ended) return;
    if (room.game === "omok") return;
    if (!room.players.cho || !room.players.han) return;
    if (room.formationStarted) return;

    const side = conn.role as Side;
    if (room.formations[side]) return; // 이미 선택함
    // 한국 장기 관습: 한이 차림 먼저 → 초는 한 차림을 보고 선택
    if (side === "cho" && !room.formations.han) {
      this.send(ws, makeErrorMsg("한의 포진을 먼저 기다려주세요"));
      return;
    }
    room.formations[side] = chim;
    room.lastActivity = Date.now();

    if (room.formations.cho && room.formations.han) {
      room.gameState = newGame({
        cho: room.formations.cho,
        han: room.formations.han,
        firstMove: "cho",
      });
      room.formationStarted = true;
    }

    this.broadcastRoom(room);
  }

  chooseColor(ws: any, color: "w" | "b"): void {
    const conn = this.connections.get(ws);
    if (!conn || conn.role === "spectator") return;
    const room = this.rooms.get(conn.code);
    if (!room || room.ended) return;
    if (room.game !== "chess") return;
    if (!room.players.cho || !room.players.han) return;
    if (room.colorChoice.cho !== null && room.colorChoice.han !== null) return;

    const side = conn.role as "cho" | "han";
    if (room.colorChoice[side] !== null) return;

    const otherSide = side === "cho" ? "han" : "cho";
    const otherColor: "w" | "b" = color === "w" ? "b" : "w";

    if (room.colorChoice[otherSide] === color) {
      this.send(ws, makeErrorMsg("상대가 이미 선택한 색상입니다"));
      return;
    }

    room.colorChoice[side] = color;
    room.colorChoice[otherSide] = otherColor;
    room.lastActivity = Date.now();

    this.broadcastRoom(room);
  }

  move(ws: any, moveStr: string): void {
    const conn = this.connections.get(ws);
    if (!conn) return;
    if (conn.role === "spectator") {
      this.send(ws, makeErrorMsg("관전자는 수를 둘 수 없습니다"));
      return;
    }

    const room = this.rooms.get(conn.code);
    if (!room) return;
    if (room.ended) {
      this.send(ws, makeErrorMsg("이미 종료된 게임입니다"));
      return;
    }
    if (!room.players.cho || !room.players.han) {
      this.send(ws, makeErrorMsg("상대가 아직 입장하지 않았습니다"));
      return;
    }

    const side = conn.role as "cho" | "han";

    if (room.game === "omok") {
      this.omokMove(room, side, moveStr, ws);
      return;
    }

    if (room.game === "chess") {
      this.chessMove(room, side, moveStr, ws);
      return;
    }

    if (!room.formationStarted) {
      this.send(ws, makeErrorMsg("포진 선택이 끝나지 않았습니다"));
      return;
    }

    if (room.gameState.turn !== side) {
      this.send(ws, makeErrorMsg("상대 턴입니다"));
      return;
    }

    let move;
    try {
      move = decodeMove(moveStr);
    } catch {
      this.send(ws, makeErrorMsg("유효하지 않은 수 형식입니다"));
      return;
    }

    const next = makeMove(room.gameState, move);
    if (!next) {
      this.send(ws, makeErrorMsg("유효하지 않은 수입니다"));
      return;
    }

    room.gameState = next;
    room.lastActivity = Date.now();

    if (next.outcome) {
      room.ended = true;
      room.endedAt = Date.now();
      this.broadcastRoom(room);
      this.broadcastRoom(room, undefined, makeGameoverMsg(
        next.outcome.kind === "stalemate" ? "draw" : next.outcome.winner,
        next.outcome.kind === "checkmate" ? "외통수" :
        next.outcome.kind === "stalemate" ? "장군 멍" : "기권",
      ));
      return;
    }

    this.broadcastRoom(room);
  }

  resign(ws: any): void {
    const conn = this.connections.get(ws);
    if (!conn || conn.role === "spectator") return;

    const room = this.rooms.get(conn.code);
    if (!room || room.ended) return;

    const side = conn.role as Side;

    if (room.game === "omok") {
      room.ended = true;
      room.endedAt = Date.now();
      room.lastActivity = Date.now();
      const winner = side === "cho" ? "white" : "black";
      this.broadcastRoom(room);
      this.broadcastRoom(room, undefined, makeGameoverMsg(winner as "black" | "white", "기권"));
      return;
    }

    if (room.game === "chess") {
      room.ended = true;
      room.endedAt = Date.now();
      room.lastActivity = Date.now();
      const loserColor = room.colorChoice[side as "cho" | "han"];
      const winnerSide: "w" | "b" = loserColor === "w" ? "b" : "w";
      room.chessState = { ...room.chessState!, outcome: { winner: winnerSide, reason: "resign" } };
      this.broadcastRoom(room);
      this.broadcastRoom(room, undefined, makeGameoverMsg(winnerSide === "w" ? "white" : "black", "기권"));
      return;
    }

    room.gameState = resignGame(room.gameState, side);
    room.ended = true;
    room.endedAt = Date.now();
    room.lastActivity = Date.now();

    this.broadcastRoom(room);
    this.broadcastRoom(room, undefined, makeGameoverMsg(
      opposite(side),
      "기권",
    ));
  }

  chat(ws: any, text: string): void {
    const conn = this.connections.get(ws);
    if (!conn) return;

    const room = this.rooms.get(conn.code);
    if (!room) return;

    room.lastActivity = Date.now();
    this.broadcastRoom(room, undefined, makeChatMsg(conn.name, text));
  }

  setAway(ws: any): void {
    const conn = this.connections.get(ws);
    if (!conn || conn.role === "spectator") return;

    const room = this.rooms.get(conn.code);
    if (!room || room.ended) return;

    const side = conn.role as Side;
    const player = room.players[side];
    if (!player) return;

    player.away = true;
    this.broadcastRoom(room);

    const timer = setTimeout(() => {
      if (player.away && !room.ended) {
        if (room.game === "chess") {
          const loserColor = room.colorChoice[side as "cho" | "han"];
          const winnerSide: "w" | "b" = loserColor === "w" ? "b" : "w";
          room.chessState = { ...room.chessState!, outcome: { winner: winnerSide, reason: "resign" } };
          room.ended = true;
          room.endedAt = Date.now();
          this.broadcastRoom(room);
          this.broadcastRoom(room, undefined, makeGameoverMsg(winnerSide === "w" ? "white" : "black", "자리비움"));
        } else {
          room.gameState = resignGame(room.gameState, side);
          room.ended = true;
          room.endedAt = Date.now();
          this.broadcastRoom(room);
          this.broadcastRoom(room, undefined, makeGameoverMsg(
            opposite(side),
            "자리비움",
          ));
        }
      }
      room.awayTimers.delete(side);
    }, AWAY_TIMEOUT_MS);

    room.awayTimers.set(side, timer);
  }

  handlePing(ws: any): void {
    const conn = this.connections.get(ws);
    if (!conn) return;

    const room = this.rooms.get(conn.code);
    if (!room) return;

    room.lastActivity = Date.now();
    this.send(ws, { type: "pong" } as ServerMessage);

    if (conn.role !== "spectator") {
      const side = conn.role as Side;
      const player = room.players[side];
      if (player && player.away) {
        player.away = false;
        this.clearAwayTimer(room, side);
        this.broadcastRoom(room);
      }
    }
  }

  disconnect(ws: any): void {
    const conn = this.connections.get(ws);
    if (!conn) return;

    const room = this.rooms.get(conn.code);
    if (!room) {
      this.connections.delete(ws);
      return;
    }

    if (conn.role === "spectator") {
      room.spectators = room.spectators.filter((s) => s.ws !== ws);
      this.connections.delete(ws);
      this.broadcastRoom(room);
      return;
    }

    const side = conn.role as Side;
    const player = room.players[side];
    if (player) {
      player.ws = null as any;

      if (room.ended) {
        this.connections.delete(ws);
        return;
      }

      this.broadcastRoom(room);

      const timer = setTimeout(() => {
        const p = room.players[side];
        if (p && !p.ws && !room.ended) {
          if (room.game === "chess") {
            const loserColor = room.colorChoice[side as "cho" | "han"];
            const winnerSide: "w" | "b" = loserColor === "w" ? "b" : "w";
            room.chessState = { ...room.chessState!, outcome: { winner: winnerSide, reason: "resign" } };
            room.ended = true;
            room.endedAt = Date.now();
            this.broadcastRoom(room);
            this.broadcastRoom(room, undefined, makeGameoverMsg(winnerSide === "w" ? "white" : "black", "연결 끊김"));
          } else {
            room.gameState = resignGame(room.gameState, side);
            room.ended = true;
            room.endedAt = Date.now();
            this.broadcastRoom(room);
            this.broadcastRoom(room, undefined, makeGameoverMsg(
              opposite(side),
              "연결 끊김",
            ));
          }
        }
        room.disconnectTimers.delete(side);
      }, DISCONNECT_TIMEOUT_MS);

      room.disconnectTimers.set(side, timer);
    }

    this.connections.delete(ws);
  }

  getRoomState(code: string): RoomState | null {
    const room = this.rooms.get(code);
    return room ? serializeRoom(room) : null;
  }

  private gc(): void {
    const now = Date.now();
    for (const [code, room] of this.rooms) {
      const ttl = room.ended && room.endedAt
        ? GAMEOVER_LINGER_MS
        : IDLE_TTL_MS;
      if (now - room.lastActivity > ttl) {
        this.cleanupRoom(room);
        this.rooms.delete(code);
      }
    }
  }

  private cleanupRoom(room: ServerRoom): void {
    for (const timer of room.awayTimers.values()) clearTimeout(timer);
    for (const timer of room.disconnectTimers.values()) clearTimeout(timer);

    const allWs = [
      room.players.cho?.ws,
      room.players.han?.ws,
      ...room.spectators.map((s) => s.ws),
    ].filter(Boolean);

    for (const ws of allWs) {
      this.send(ws, makeErrorMsg("방이 만료되었습니다"));
      this.connections.delete(ws);
    }
  }

  private clearAwayTimer(room: ServerRoom, side: Side): void {
    const timer = room.awayTimers.get(side);
    if (timer) {
      clearTimeout(timer);
      room.awayTimers.delete(side);
    }
  }

  private clearDisconnectTimer(room: ServerRoom, side: Side): void {
    const timer = room.disconnectTimers.get(side);
    if (timer) {
      clearTimeout(timer);
      room.disconnectTimers.delete(side);
    }
  }

  private omokMove(room: ServerRoom, side: "cho" | "han", moveStr: string, ws: any): void {
    const currentStone: 1 | 2 = side === "cho" ? 1 : 2;
    const gs = room.omokState!;

    if (gs.outcome !== null) {
      this.send(ws, makeErrorMsg("이미 종료된 게임입니다"));
      return;
    }
    if (gs.turn !== currentStone) {
      this.send(ws, makeErrorMsg("상대 턴입니다"));
      return;
    }

    let pos;
    try {
      pos = decodeOmokMove(moveStr);
    } catch {
      this.send(ws, makeErrorMsg("유효하지 않은 수 형식입니다"));
      return;
    }

    const next = omokPlaceStone(gs, pos);
    if (!next) {
      this.send(ws, makeErrorMsg("유효하지 않은 수입니다"));
      return;
    }

    room.omokState = next;
    room.lastActivity = Date.now();

    if (next.outcome) {
      room.ended = true;
      room.endedAt = Date.now();
      this.broadcastRoom(room);
      const winner = next.outcome.winner === 1 ? "black" as const : "white" as const;
      this.broadcastRoom(room, undefined, makeGameoverMsg(winner, "5목 승리"));
      return;
    }

    if (next.moveCount === 225) {
      room.ended = true;
      room.endedAt = Date.now();
      this.broadcastRoom(room);
      this.broadcastRoom(room, undefined, makeGameoverMsg("draw", "보드 꽉 참"));
      return;
    }

    this.broadcastRoom(room);
  }

  private chessMove(room: ServerRoom, side: "cho" | "han", moveStr: string, ws: any): void {
    const gs = room.chessState!;

    if (room.colorChoice.cho === null || room.colorChoice.han === null) {
      this.send(ws, makeErrorMsg("색상 선택이 완료되지 않았습니다"));
      return;
    }
    const currentSide = room.colorChoice[side]!;

    if (gs.outcome !== null) {
      this.send(ws, makeErrorMsg("이미 종료된 게임입니다"));
      return;
    }
    if (gs.turn !== currentSide) {
      this.send(ws, makeErrorMsg("상대 턴입니다"));
      return;
    }

    let move: ChessMove;
    try {
      move = decodeChessMove(moveStr);
    } catch {
      this.send(ws, makeErrorMsg("유효하지 않은 수 형식입니다"));
      return;
    }

    const next = chessMakeMove(gs, move);
    if (!next) {
      this.send(ws, makeErrorMsg("유효하지 않은 수입니다"));
      return;
    }

    room.chessState = next;
    room.lastActivity = Date.now();

    if (next.outcome) {
      room.ended = true;
      room.endedAt = Date.now();
      this.broadcastRoom(room);
      const winner = next.outcome.winner === "w" ? "white" as const
                   : next.outcome.winner === "b" ? "black" as const
                   : "draw" as const;
      this.broadcastRoom(room, undefined, makeGameoverMsg(winner, next.outcome.reason));
      return;
    }

    this.broadcastRoom(room);
  }

  private send(ws: any, msg: ServerMessage): void {
    if (ws && ws.readyState === 1) {
      ws.send(serialize(msg));
    }
  }

  private broadcastRoom(room: ServerRoom, exclude?: any, extra?: ServerMessage): void {
    const stateMsg = makeStateMsg(serializeRoom(room));
    const allConnections = [
      room.players.cho?.ws,
      room.players.han?.ws,
      ...room.spectators.map((s) => s.ws),
    ].filter(Boolean);

    for (const ws of allConnections) {
      if (ws !== exclude) {
        this.send(ws, stateMsg);
      }
    }

    if (extra) {
      for (const ws of allConnections) {
        this.send(ws, extra);
      }
    }
  }
}
