import { describe, expect, it } from "vitest";
import { GAME_IDS, GAMES, isValidGame } from "./games.js";

describe("isValidGame", () => {
  it("janggi/omok/chess는 true", () => {
    expect(isValidGame("janggi")).toBe(true);
    expect(isValidGame("omok")).toBe(true);
    expect(isValidGame("chess")).toBe(true);
  });

  it("잘못된 값은 false", () => {
    expect(isValidGame("baduk")).toBe(false);
    expect(isValidGame("")).toBe(false);
  });

  it("true 반환 시 GameId로 타입 좁힘", () => {
    const id: string = "janggi";
    if (isValidGame(id)) {
      const config = GAMES[id];
      expect(config.name).toBe("장기");
    }
  });
});

describe("GAME_IDS", () => {
  it("3개 게임 ID 포함", () => {
    expect(GAME_IDS).toEqual(["janggi", "omok", "chess"]);
  });
});

describe("GAMES config", () => {
  it("각 설정에 필수 필드 존재", () => {
    for (const id of GAME_IDS) {
      const g = GAMES[id];
      expect(g.id).toBe(id);
      expect(g.name.length).toBeGreaterThan(0);
      expect(g.nameEn.length).toBeGreaterThan(0);
      expect(g.description.length).toBeGreaterThan(0);
      expect(g.preview).toBeDefined();
      expect(g.boardCols).toBeGreaterThan(0);
      expect(g.boardRows).toBeGreaterThan(0);
    }
  });
});