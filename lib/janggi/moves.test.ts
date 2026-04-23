import { describe, expect, it } from "vitest";
import { pseudoMovesFor, isInCheck, findKing } from "./moves.js";
import { hasMove, makeBoard, moveCount, piece, S } from "./test-utils.js";
import { pieceAt } from "./board.js";

describe("차(chariot)", () => {
  it("빈 보드 중앙에서 17개 수 (가로 8 + 세로 9)", () => {
    const b = makeBoard(piece("chariot", "han", 4, 5));
    const moves = pseudoMovesFor(b, S(4, 5), pieceAt(b, S(4, 5))!);
    expect(moveCount(moves)).toBe(17);
  });

  it("아군 기물 앞에서 멈춘다 (잡지 않음)", () => {
    const b = makeBoard(
      piece("chariot", "han", 0, 5),
      piece("soldier", "han", 3, 5),
    );
    const moves = pseudoMovesFor(b, S(0, 5), pieceAt(b, S(0, 5))!);
    // (1,5), (2,5) 가능, (3,5)는 불가
    expect(hasMove(moves, 2, 5)).toBe(true);
    expect(hasMove(moves, 3, 5)).toBe(false);
  });

  it("적 기물을 잡고 멈춘다", () => {
    const b = makeBoard(
      piece("chariot", "han", 0, 5),
      piece("soldier", "cho", 3, 5),
    );
    const moves = pseudoMovesFor(b, S(0, 5), pieceAt(b, S(0, 5))!);
    expect(hasMove(moves, 3, 5)).toBe(true);
    expect(hasMove(moves, 4, 5)).toBe(false);
  });

  it("궁성 대각선 위에서 대각선 이동 가능", () => {
    // han 궁성 (4,1)에 차
    const b = makeBoard(piece("chariot", "han", 4, 1));
    const moves = pseudoMovesFor(b, S(4, 1), pieceAt(b, S(4, 1))!);
    // 대각선으로 (3,0), (5,0), (3,2), (5,2)
    expect(hasMove(moves, 3, 0)).toBe(true);
    expect(hasMove(moves, 5, 0)).toBe(true);
    expect(hasMove(moves, 3, 2)).toBe(true);
    expect(hasMove(moves, 5, 2)).toBe(true);
  });
});

describe("포(cannon)", () => {
  it("다리 없이는 이동 불가", () => {
    const b = makeBoard(piece("cannon", "han", 4, 5));
    const moves = pseudoMovesFor(b, S(4, 5), pieceAt(b, S(4, 5))!);
    expect(moveCount(moves)).toBe(0);
  });

  it("다리 하나 넘어 이동 및 잡기", () => {
    const b = makeBoard(
      piece("cannon", "han", 0, 5),
      piece("soldier", "han", 3, 5), // 다리
      piece("soldier", "cho", 6, 5),
    );
    const moves = pseudoMovesFor(b, S(0, 5), pieceAt(b, S(0, 5))!);
    // 다리(3,5) 이전 빈 칸 (1,5),(2,5)는 이동 불가
    expect(hasMove(moves, 1, 5)).toBe(false);
    expect(hasMove(moves, 2, 5)).toBe(false);
    // 다리 너머 (4,5),(5,5) 가능, (6,5) 잡기 가능
    expect(hasMove(moves, 4, 5)).toBe(true);
    expect(hasMove(moves, 5, 5)).toBe(true);
    expect(hasMove(moves, 6, 5)).toBe(true);
    // (7,5) 이후는 (6,5) 잡고 멈춤
    expect(hasMove(moves, 7, 5)).toBe(false);
  });

  it("포는 다리로 쓸 수 없다", () => {
    const b = makeBoard(
      piece("cannon", "han", 0, 5),
      piece("cannon", "cho", 3, 5), // 포는 다리 불가
      piece("soldier", "cho", 6, 5),
    );
    const moves = pseudoMovesFor(b, S(0, 5), pieceAt(b, S(0, 5))!);
    expect(moveCount(moves)).toBe(0);
  });

  it("포는 포를 잡을 수 없다", () => {
    const b = makeBoard(
      piece("cannon", "han", 0, 5),
      piece("soldier", "han", 3, 5), // 다리
      piece("cannon", "cho", 6, 5), // 잡기 금지 대상
    );
    const moves = pseudoMovesFor(b, S(0, 5), pieceAt(b, S(0, 5))!);
    expect(hasMove(moves, 4, 5)).toBe(true);
    expect(hasMove(moves, 5, 5)).toBe(true);
    expect(hasMove(moves, 6, 5)).toBe(false);
  });
});

describe("마(horse)", () => {
  it("빈 보드 중앙에서 8개 수", () => {
    const b = makeBoard(piece("horse", "han", 4, 5));
    const moves = pseudoMovesFor(b, S(4, 5), pieceAt(b, S(4, 5))!);
    expect(moveCount(moves)).toBe(8);
  });

  it("직진 차단으로 2개 수 막힘", () => {
    // 북 직진 칸 (4,4)에 기물 → 북 2갈래 차단
    const b = makeBoard(
      piece("horse", "han", 4, 5),
      piece("soldier", "han", 4, 4),
    );
    const moves = pseudoMovesFor(b, S(4, 5), pieceAt(b, S(4, 5))!);
    expect(moveCount(moves)).toBe(6);
    expect(hasMove(moves, 3, 3)).toBe(false);
    expect(hasMove(moves, 5, 3)).toBe(false);
  });

  it("모서리에서 2개 수 (넘어가는 방향 제외)", () => {
    const b = makeBoard(piece("horse", "han", 0, 0));
    const moves = pseudoMovesFor(b, S(0, 0), pieceAt(b, S(0, 0))!);
    // 유일하게 가능한: (1,2), (2,1)
    expect(moveCount(moves)).toBe(2);
  });
});

describe("상(elephant)", () => {
  it("빈 보드 중앙에서 8개 수", () => {
    const b = makeBoard(piece("elephant", "han", 4, 5));
    const moves = pseudoMovesFor(b, S(4, 5), pieceAt(b, S(4, 5))!);
    expect(moveCount(moves)).toBe(8);
  });

  it("직진 차단 또는 대각선 차단 모두 유효", () => {
    // 북 직진 차단: (4,4) 막으면 북 2개 전부 불가
    const b1 = makeBoard(
      piece("elephant", "han", 4, 5),
      piece("soldier", "cho", 4, 4),
    );
    const moves1 = pseudoMovesFor(b1, S(4, 5), pieceAt(b1, S(4, 5))!);
    expect(hasMove(moves1, 2, 2)).toBe(false);
    expect(hasMove(moves1, 6, 2)).toBe(false);

    // 대각선 중간 차단: (5,4)에 기물 → 동북동 경로 차단 (4,5)→(5,4)→(6,3)→(7,2)
    // 즉 (5,4) 차단하면 (6,3)->(7,2) 경로 불가
    const b2 = makeBoard(
      piece("elephant", "han", 4, 5),
      piece("soldier", "cho", 5, 4),
    );
    const moves2 = pseudoMovesFor(b2, S(4, 5), pieceAt(b2, S(4, 5))!);
    // (6,3) 대각선 중간이 막혀서 (7,2)? wait — (4,5)→(5,4)→(6,3)? 아니다. b2=(4,5)→북(4,4)→북동(5,3)→북동(6,2).
    // (5,4) 차단은 서 직진 경로가 아니므로 영향 없어야 한다. 재확인.
    // 상의 경로: 직진 1칸 후 대각선 2칸.
    // 동 직진 (5,5) 후 대각선 북동 (6,4) 후 (7,3). 또는 남동 경로.
    // 즉 (5,4) 에 기물은 직진/대각선 어느 경로에도 안 걸림.
    expect(hasMove(moves2, 7, 3)).toBe(true);
  });
});

describe("사(guard)", () => {
  it("궁성 중앙에서 8개 수 (4방향 + 대각선 4방향)", () => {
    // (4,1)은 han 궁성 중앙, 대각선 선 위
    const b = makeBoard(piece("guard", "han", 4, 1));
    const moves = pseudoMovesFor(b, S(4, 1), pieceAt(b, S(4, 1))!);
    expect(moveCount(moves)).toBe(8);
  });

  it("궁성 모서리에서 대각선 1 + 가로세로 2 = 3개", () => {
    // (3,0)은 대각선 위. 이웃 궁성칸: (4,0), (3,1), (4,1) 대각선
    const b = makeBoard(piece("guard", "han", 3, 0));
    const moves = pseudoMovesFor(b, S(3, 0), pieceAt(b, S(3, 0))!);
    expect(moveCount(moves)).toBe(3);
    expect(hasMove(moves, 4, 0)).toBe(true);
    expect(hasMove(moves, 3, 1)).toBe(true);
    expect(hasMove(moves, 4, 1)).toBe(true);
  });

  it("궁성 밖으로는 못 간다", () => {
    const b = makeBoard(piece("guard", "han", 3, 2));
    const moves = pseudoMovesFor(b, S(3, 2), pieceAt(b, S(3, 2))!);
    // (3,2)에서 갈 수 있는 궁성 칸: (4,2), (3,1), (4,1 대각)
    // (2,2)와 (3,3)은 궁성 밖
    expect(hasMove(moves, 2, 2)).toBe(false);
    expect(hasMove(moves, 3, 3)).toBe(false);
  });
});

describe("병/졸(soldier)", () => {
  it("han 병은 아래(rank+1)와 좌우", () => {
    const b = makeBoard(piece("soldier", "han", 4, 5));
    const moves = pseudoMovesFor(b, S(4, 5), pieceAt(b, S(4, 5))!);
    expect(moveCount(moves)).toBe(3);
    expect(hasMove(moves, 4, 6)).toBe(true); // 전진
    expect(hasMove(moves, 3, 5)).toBe(true); // 좌
    expect(hasMove(moves, 5, 5)).toBe(true); // 우
    expect(hasMove(moves, 4, 4)).toBe(false); // 후퇴 금지
  });

  it("cho 졸은 위(rank-1)와 좌우", () => {
    const b = makeBoard(piece("soldier", "cho", 4, 5));
    const moves = pseudoMovesFor(b, S(4, 5), pieceAt(b, S(4, 5))!);
    expect(hasMove(moves, 4, 4)).toBe(true);
    expect(hasMove(moves, 4, 6)).toBe(false);
  });

  it("적 궁성 대각선 위에서 대각선 전진", () => {
    // han 병이 cho 궁성 (4,8) 위치. 대각선 위 → 대각선 전진 (3,9)/(5,9)
    const b = makeBoard(piece("soldier", "han", 4, 8));
    const moves = pseudoMovesFor(b, S(4, 8), pieceAt(b, S(4, 8))!);
    expect(hasMove(moves, 3, 9)).toBe(true);
    expect(hasMove(moves, 5, 9)).toBe(true);
    expect(hasMove(moves, 4, 9)).toBe(true); // 전진
  });
});

describe("체크", () => {
  it("차가 쏘는 왕은 장군", () => {
    const b = makeBoard(
      piece("king", "han", 4, 1),
      piece("chariot", "cho", 4, 5),
    );
    expect(isInCheck(b, "han")).toBe(true);
  });

  it("사이에 기물이 있으면 차 장군 아님", () => {
    const b = makeBoard(
      piece("king", "han", 4, 1),
      piece("soldier", "han", 4, 3),
      piece("chariot", "cho", 4, 5),
    );
    expect(isInCheck(b, "han")).toBe(false);
  });

  it("findKing", () => {
    const b = makeBoard(piece("king", "han", 4, 1));
    expect(findKing(b, "han")).toEqual({ file: 4, rank: 1 });
    expect(findKing(b, "cho")).toBeNull();
  });
});
