import { z } from "zod";
import type { Board, Chim, HistoryEntry, Outcome, Side } from "@/lib/janggi/types";
import type { Board as OmokBoard, Outcome as OmokOutcome, Position as OmokPosition } from "@/lib/omok/types";
import type { GameState as ChessGameState, ChessMove, Outcome as ChessOutcome, Piece, Side as ChessSide } from "@/lib/chess/types";

const chimSchema = z.enum(["마상상마", "상마마상", "마상마상", "상마상마"]);

// ─── 클라이언트 → 서버 ───

const joinSchema = z.object({
  type: z.literal("join"),
  code: z.string().min(1),
  name: z.string().min(1).max(20),
  game: z.enum(["janggi", "omok", "chess"]).optional(),
});

const moveSchema = z.object({
  type: z.literal("move"),
  move: z.string().min(1),
});

const chatSchema = z.object({
  type: z.literal("chat"),
  text: z.string().min(1).max(200),
});

const formationSchema = z.object({
  type: z.literal("formation"),
  chim: chimSchema,
});

const chooseColorSchema = z.object({
  type: z.literal("choose-color"),
  color: z.enum(["w", "b"]),
});

const resignSchema = z.object({ type: z.literal("resign") });
const awaySchema = z.object({ type: z.literal("away") });
const pingSchema = z.object({ type: z.literal("ping") });

const clientMessageSchema = z.discriminatedUnion("type", [
  joinSchema,
  moveSchema,
  chatSchema,
  formationSchema,
  chooseColorSchema,
  resignSchema,
  awaySchema,
  pingSchema,
]);

export type ClientMessage = z.infer<typeof clientMessageSchema>;

export function parseClientMessage(raw: string): ClientMessage | null {
  try {
    const json = JSON.parse(raw);
    const result = clientMessageSchema.safeParse(json);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

// ─── 서버 → 클라이언트 ───

export interface PlayerInfo {
  name: string;
  away: boolean;
}

interface BaseRoomState {
  code: string;
  phase: "waiting" | "formation" | "color-select" | "playing" | "ended";
  players: {
    cho: PlayerInfo | null;
    han: PlayerInfo | null;
  };
  spectators: Array<{ name: string }>;
}

export interface JanggiRoomState extends BaseRoomState {
  game: "janggi";
  formations: { cho: Chim | null; han: Chim | null };
  board: Board;
  turn: Side;
  history: HistoryEntry[];
  outcome: Outcome | null;
}

export interface OmokRoomState extends BaseRoomState {
  game: "omok";
  board: OmokBoard;
  turn: 1 | 2;
  lastMove: OmokPosition | null;
  moveCount: number;
  outcome: OmokOutcome | null;
}

export interface ChessRoomState extends BaseRoomState {
  game: "chess";
  fen: string;
  board: ReadonlyArray<ReadonlyArray<Piece | null>>;
  turn: ChessSide;
  lastMove: ChessMove | null;
  inCheck: boolean;
  history: readonly ChessMove[];
  outcome: ChessOutcome | null;
  colorChoice: { cho: ChessSide | null; han: ChessSide | null };
}

export type RoomState = JanggiRoomState | OmokRoomState | ChessRoomState;

const stateMsgSchema = z.object({
  type: z.literal("state"),
  room: z.any(),
});

const chatMsgSchema = z.object({
  type: z.literal("chat"),
  from: z.string(),
  text: z.string(),
});

const gameoverMsgSchema = z.object({
  type: z.literal("gameover"),
  winner: z.enum(["cho", "han", "draw", "black", "white"]),
  reason: z.string(),
});

const spectatorJoinedSchema = z.object({
  type: z.literal("spectator-joined"),
  name: z.string(),
});

const errorMsgSchema = z.object({
  type: z.literal("error"),
  message: z.string(),
});

const pongMsgSchema = z.object({ type: z.literal("pong") });

export const serverMessageSchema = z.discriminatedUnion("type", [
  stateMsgSchema,
  chatMsgSchema,
  gameoverMsgSchema,
  spectatorJoinedSchema,
  errorMsgSchema,
  pongMsgSchema,
]);

export type ServerMessage = z.infer<typeof serverMessageSchema>;

// ─── 헬퍼 ───

export function makeStateMsg(room: RoomState): ServerMessage {
  return { type: "state", room };
}

export function makeChatMsg(from: string, text: string): ServerMessage {
  return { type: "chat", from, text };
}

export function makeGameoverMsg(
  winner: "cho" | "han" | "draw" | "black" | "white",
  reason: string,
): ServerMessage {
  return { type: "gameover", winner, reason };
}

export function makeSpectatorJoinedMsg(name: string): ServerMessage {
  return { type: "spectator-joined", name };
}

export function makeErrorMsg(message: string): ServerMessage {
  return { type: "error", message };
}

export function makePongMsg(): ServerMessage {
  return { type: "pong" };
}

export function serialize(msg: ServerMessage): string {
  return JSON.stringify(msg);
}
