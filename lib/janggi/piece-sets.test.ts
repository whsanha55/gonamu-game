// @vitest-environment node
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  CLASSIC_RED_BLUE,
  DEFAULT_PIECE_SET,
  type PieceSet,
} from "./piece-sets";
import type { PieceType, Side } from "./types";

const ALL_SIDES: Side[] = ["han", "cho"];
const ALL_TYPES: PieceType[] = [
  "king",
  "guard",
  "elephant",
  "horse",
  "chariot",
  "cannon",
  "soldier",
];

// 원본 TexturePacker JSON의 프레임 key ↔ 우리 (side, type) 매핑.
// Red_* = 한, Green_* = 초 (스펙 §3.1).
const FIXTURE_KEY: Record<Side, Record<PieceType, string>> = {
  han: {
    king: "Red_King.png",
    guard: "Red_Sa.png",
    elephant: "Red_Sang.png",
    horse: "Red_Ma.png",
    chariot: "Red_Cha.png",
    cannon: "Red_Po.png",
    soldier: "Red_Jol.png",
  },
  cho: {
    king: "Green_King.png",
    guard: "Green_Sa.png",
    elephant: "Green_Sang.png",
    horse: "Green_Ma.png",
    chariot: "Green_Cha.png",
    cannon: "Green_Po.png",
    soldier: "Green_Zol.png",
  },
};

type Fixture = {
  frames: Record<
    string,
    { frame: { x: number; y: number; w: number; h: number } }
  >;
  meta: { size: { w: number; h: number } };
};

function loadFixture(): Fixture {
  const url = new URL(
    "../../scripts/fixtures/janggi-pieces.json",
    import.meta.url,
  );
  return JSON.parse(readFileSync(url, "utf-8")) as Fixture;
}

describe("piece-sets", () => {
  it("DEFAULT_PIECE_SET은 CLASSIC_RED_BLUE 참조", () => {
    expect(DEFAULT_PIECE_SET).toBe(CLASSIC_RED_BLUE);
  });

  it("기본 메타: id / name / spriteUrl 비어있지 않음", () => {
    const s: PieceSet = CLASSIC_RED_BLUE;
    expect(s.id.length).toBeGreaterThan(0);
    expect(s.name.length).toBeGreaterThan(0);
    expect(s.spriteUrl).toMatch(/^\/janggi\/pieces\//);
  });

  it("14 프레임 전부 정의", () => {
    for (const side of ALL_SIDES) {
      for (const t of ALL_TYPES) {
        const f = CLASSIC_RED_BLUE.frames[side][t];
        expect(f).toBeDefined();
        expect(f.w).toBeGreaterThan(0);
        expect(f.h).toBeGreaterThan(0);
      }
    }
  });

  it("모든 프레임이 스프라이트 범위 안 [0, W] × [0, H]", () => {
    const W = CLASSIC_RED_BLUE.spriteWidth;
    const H = CLASSIC_RED_BLUE.spriteHeight;
    for (const side of ALL_SIDES) {
      for (const t of ALL_TYPES) {
        const f = CLASSIC_RED_BLUE.frames[side][t];
        expect(f.x).toBeGreaterThanOrEqual(0);
        expect(f.y).toBeGreaterThanOrEqual(0);
        expect(f.x + f.w).toBeLessThanOrEqual(W);
        expect(f.y + f.h).toBeLessThanOrEqual(H);
      }
    }
  });

  it("원본 JSON fixture의 좌표와 정확히 일치 (회귀 방지 스냅샷)", () => {
    const fx = loadFixture();
    expect(CLASSIC_RED_BLUE.spriteWidth).toBe(fx.meta.size.w);
    expect(CLASSIC_RED_BLUE.spriteHeight).toBe(fx.meta.size.h);
    for (const side of ALL_SIDES) {
      for (const t of ALL_TYPES) {
        const ours = CLASSIC_RED_BLUE.frames[side][t];
        const key = FIXTURE_KEY[side][t];
        const entry = fx.frames[key];
        if (!entry) {
          throw new Error(`fixture missing frame key: ${key}`);
        }
        const src = entry.frame;
        expect(ours).toEqual({ x: src.x, y: src.y, w: src.w, h: src.h });
      }
    }
  });
});
