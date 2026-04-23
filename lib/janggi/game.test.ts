import { describe, expect, it } from "vitest";
import {
  allLegalMoves,
  decodeMove,
  encodeMove,
  exportGame,
  importGame,
  isLegalMove,
  legalMovesFrom,
  makeMove,
  newGame,
  resign,
} from "./game.js";
import { fromAscii, pieceAt, sq } from "./board.js";
import { stateOf } from "./test-utils.js";

describe("newGame", () => {
  it("han이 선수", () => {
    expect(newGame().turn).toBe("han");
  });

  it("첫 턴 합법 수는 존재", () => {
    expect(allLegalMoves(newGame()).length).toBeGreaterThan(0);
  });

  it("state.setup 이 기본값으로 저장됨", () => {
    const g = newGame();
    expect(g.setup.han).toBe("마상상마");
    expect(g.setup.cho).toBe("마상상마");
  });
});

describe("makeMove", () => {
  it("합법 수: 병 전진", () => {
    const g = newGame();
    const next = makeMove(g, { from: sq(0, 3), to: sq(0, 4) });
    expect(next).not.toBeNull();
    expect(next!.turn).toBe("cho");
    expect(pieceAt(next!.board, sq(0, 3))).toBeNull();
    expect(pieceAt(next!.board, sq(0, 4))).toEqual({
      type: "soldier",
      side: "han",
    });
    expect(next!.history.length).toBe(1);
  });

  it("상대 턴에 내 수는 불법", () => {
    const g = newGame();
    const next = makeMove(g, { from: sq(0, 6), to: sq(0, 5) });
    expect(next).toBeNull();
  });

  it("핀: 사가 차를 막고 있음. 사를 움직이면 왕 노출 → 불법", () => {
    const board = fromAscii(`
      . . . . . . . . .
      . . . . K . . . .
      . . . . G . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . k . . . . .
      . . . . r . . . .
    `);
    const state = stateOf(board, "han");
    expect(isLegalMove(state, { from: sq(4, 2), to: sq(3, 2) })).toBe(false);
    expect(isLegalMove(state, { from: sq(4, 2), to: sq(5, 2) })).toBe(false);
    // 사를 차와 왕 사이에서 유지하는 수(앞뒤)는 합법
    // (4,2)→(4,1)은 왕 자리라 불가. 그런데 (4,2)→(4,0)·(4,3)도 궁성 밖. → 유효 수 거의 없음.
    // 대신 왕 스스로 이동해서 차 라인에서 벗어나는 건 합법
    expect(isLegalMove(state, { from: sq(4, 1), to: sq(3, 1) })).toBe(true);
  });

  it("잡힌 기물은 history.captured에 기록", () => {
    const board = fromAscii(`
      R . . . . . . . .
      . . . . K . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . . . . . .
      s . . . . . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . k . . . .
      . . . . . . . . .
    `);
    const state = stateOf(board, "han");
    const next = makeMove(state, { from: sq(0, 0), to: sq(0, 5) });
    expect(next).not.toBeNull();
    expect(next!.history[0]!.captured).toEqual({
      type: "soldier",
      side: "cho",
    });
  });
});

describe("게임 종료", () => {
  it("외통: 수가 없고 장군 → checkmate, 상대 승", () => {
    // han 왕 (4,0). cho 차 (4,9) 장군. (3,0)·(5,0)·(4,1) 도주로 모두 차단.
    const board = fromAscii(`
      . . . . K . . . .
      . . . . . s . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . . k . . .
      . . . r r . . . .
    `);
    const state = stateOf(board, "han");
    expect(allLegalMoves(state).length).toBe(0);
    // 이 state.turn 상태에서는 outcome 이 아직 null (computeOutcome은 makeMove 이후에만)
    // 외통 셋업을 상대가 만든 시나리오로 테스트
    const attackerBoard = fromAscii(`
      . . . . K . . . .
      . . . . . s . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . r . . . . .
      . . . . . k . . .
      . . . . r . . . .
    `);
    // cho 턴: 차 (3,7) → (3,9) 로 이동하여 외통 완성
    const pre = stateOf(attackerBoard, "cho");
    const post = makeMove(pre, { from: sq(3, 7), to: sq(3, 9) });
    expect(post).not.toBeNull();
    expect(post!.outcome).toEqual({ kind: "checkmate", winner: "cho" });
  });

  it("항복 → resign outcome", () => {
    const done = resign(newGame(), "han");
    expect(done.outcome).toEqual({ kind: "resign", winner: "cho" });
  });
});

describe("legalMovesFrom", () => {
  it("상대 기물 from은 빈 배열", () => {
    expect(legalMovesFrom(newGame(), sq(0, 6))).toEqual([]);
  });

  it("빈 칸 from은 빈 배열", () => {
    expect(legalMovesFrom(newGame(), sq(4, 4))).toEqual([]);
  });

  it("초기 병의 합법 수: 전진 + 우 (file 0 좌 불가)", () => {
    const g = newGame();
    const moves = legalMovesFrom(g, sq(0, 3));
    expect(moves.length).toBe(2);
  });
});

describe("Move 인코딩", () => {
  it("encode/decode 왕복", () => {
    const m = { from: sq(0, 3), to: sq(0, 4) };
    expect(encodeMove(m)).toBe("a3a4");
    expect(decodeMove("a3a4")).toEqual(m);
  });

  it("모든 file 글자", () => {
    expect(encodeMove({ from: sq(8, 9), to: sq(0, 0) })).toBe("i9a0");
    expect(decodeMove("i9a0")).toEqual({ from: sq(8, 9), to: sq(0, 0) });
  });

  it("잘못된 문자열은 던진다", () => {
    expect(() => decodeMove("a3")).toThrow();
    expect(() => decodeMove("z3a4")).toThrow();
    expect(() => decodeMove("axa4")).toThrow();
  });
});

describe("exportGame / importGame", () => {
  it("수 몇 개 두고 내보냈다가 불러오면 동일 상태", () => {
    let g = newGame();
    g = makeMove(g, { from: sq(0, 3), to: sq(0, 4) })!; // han 병 전진
    g = makeMove(g, { from: sq(0, 6), to: sq(0, 5) })!; // cho 졸 전진
    const record = exportGame(g);
    expect(record.moves).toEqual(["a3a4", "a6a5"]);
    const restored = importGame(record);
    expect(restored.turn).toBe(g.turn);
    expect(restored.history.length).toBe(g.history.length);
    expect(restored.board).toEqual(g.board);
  });

  it("포진이 다른 setup도 왕복", () => {
    const setup = {
      han: "마상마상",
      cho: "상마상마",
      firstMove: "han",
    } as const;
    const g = newGame(setup);
    const record = exportGame(g);
    const restored = importGame(record);
    expect(restored.setup).toEqual(setup);
    expect(restored.board).toEqual(g.board);
  });

  it("불법 수가 들어있으면 던진다", () => {
    expect(() =>
      importGame({
        setup: { han: "마상상마", cho: "마상상마", firstMove: "han" },
        moves: ["a0a5"], // 불법
        outcome: null,
      }),
    ).toThrow();
  });
});
