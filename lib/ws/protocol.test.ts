import { describe, it, expect } from "vitest";
import {
  parseClientMessage,
  serverMessageSchema,
  type ClientMessage,
  type ServerMessage,
} from "./protocol";

describe("parseClientMessage", () => {
  it("join 메시지를 파싱한다", () => {
    const raw = JSON.stringify({ type: "join", code: "NEW", name: "홍길동" });
    const msg = parseClientMessage(raw);
    expect(msg).toEqual({ type: "join", code: "NEW", name: "홍길동" });
  });

  it("move 메시지를 파싱한다", () => {
    const raw = JSON.stringify({ type: "move", move: "a3a4" });
    const msg = parseClientMessage(raw);
    expect(msg).toEqual({ type: "move", move: "a3a4" });
  });

  it("잘못된 JSON은 null을 반환한다", () => {
    expect(parseClientMessage("not json")).toBeNull();
  });

  it("알 수 없는 type은 null을 반환한다", () => {
    const raw = JSON.stringify({ type: "unknown" });
    expect(parseClientMessage(raw)).toBeNull();
  });

  it("join에서 name이 빈 문자열이면 null을 반환한다", () => {
    const raw = JSON.stringify({ type: "join", code: "NEW", name: "" });
    expect(parseClientMessage(raw)).toBeNull();
  });

  it("ping 메시지를 파싱한다", () => {
    const raw = JSON.stringify({ type: "ping" });
    const msg = parseClientMessage(raw);
    expect(msg).toEqual({ type: "ping" });
  });

  it("away 메시지를 파싱한다", () => {
    const raw = JSON.stringify({ type: "away" });
    const msg = parseClientMessage(raw);
    expect(msg).toEqual({ type: "away" });
  });

  it("resign 메시지를 파싱한다", () => {
    const raw = JSON.stringify({ type: "resign" });
    const msg = parseClientMessage(raw);
    expect(msg).toEqual({ type: "resign" });
  });

  it("chat 메시지를 파싱한다", () => {
    const raw = JSON.stringify({ type: "chat", text: "안녕!" });
    const msg = parseClientMessage(raw);
    expect(msg).toEqual({ type: "chat", text: "안녕!" });
  });
});

describe("serverMessageSchema", () => {
  it("state 메시지를 검증한다", () => {
    const msg = {
      type: "state",
      room: {
        code: "K3F9A2",
        game: "janggi",
        phase: "waiting",
        players: { cho: { name: "A", away: false }, han: null },
        spectators: [],
        board: new Array(90).fill(null),
        turn: "cho",
        history: [],
        outcome: null,
      },
    };
    expect(serverMessageSchema.safeParse({ type: "state", room: msg.room }).success).toBe(true);
  });

  it("error 메시지를 검증한다", () => {
    const result = serverMessageSchema.safeParse({
      type: "error",
      message: "방이 가득 찼습니다",
    });
    expect(result.success).toBe(true);
  });

  it("pong 메시지를 검증한다", () => {
    const result = serverMessageSchema.safeParse({ type: "pong" });
    expect(result.success).toBe(true);
  });
});
