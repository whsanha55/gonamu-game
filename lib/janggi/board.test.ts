import { describe, expect, it } from "vitest";
import {
  areAdjacentOnPalaceDiagonal,
  boardToAscii,
  BOARD_SIZE,
  fromAscii,
  initialBoard,
  isInPalace,
  isOnPalaceDiagonal,
  pieceAt,
  sq,
} from "./board.js";
import { CHIM_OPTIONS, type Chim } from "./types.js";

function countPieces(b: ReturnType<typeof initialBoard>): number {
  let n = 0;
  for (let i = 0; i < BOARD_SIZE; i++) if (b[i]) n++;
  return n;
}

describe("initialBoard", () => {
  it("32개 기물을 배치한다", () => {
    expect(countPieces(initialBoard())).toBe(32);
  });

  it("han 왕은 (4,1), cho 왕은 (4,8)", () => {
    const b = initialBoard();
    expect(pieceAt(b, sq(4, 1))).toEqual({ type: "king", side: "han" });
    expect(pieceAt(b, sq(4, 8))).toEqual({ type: "king", side: "cho" });
  });

  it("포는 rank 2와 7의 file 1,7에", () => {
    const b = initialBoard();
    expect(pieceAt(b, sq(1, 2))).toEqual({ type: "cannon", side: "han" });
    expect(pieceAt(b, sq(7, 2))).toEqual({ type: "cannon", side: "han" });
    expect(pieceAt(b, sq(1, 7))).toEqual({ type: "cannon", side: "cho" });
    expect(pieceAt(b, sq(7, 7))).toEqual({ type: "cannon", side: "cho" });
  });

  it("병/졸 5개씩", () => {
    const b = initialBoard();
    for (const f of [0, 2, 4, 6, 8]) {
      expect(pieceAt(b, sq(f, 3))).toEqual({ type: "soldier", side: "han" });
      expect(pieceAt(b, sq(f, 6))).toEqual({ type: "soldier", side: "cho" });
    }
    for (const f of [1, 3, 5, 7]) {
      expect(pieceAt(b, sq(f, 3))).toBeNull();
      expect(pieceAt(b, sq(f, 6))).toBeNull();
    }
  });
});

describe("포진 4종", () => {
  // chim 네 글자 = file 1, 2, 6, 7
  const expected: Record<Chim, Array<"horse" | "elephant">> = {
    마상상마: ["horse", "elephant", "elephant", "horse"],
    마상마상: ["horse", "elephant", "horse", "elephant"],
    상마마상: ["elephant", "horse", "horse", "elephant"],
    상마상마: ["elephant", "horse", "elephant", "horse"],
  };

  for (const chim of CHIM_OPTIONS) {
    it(`${chim}: file 1/2/6/7 배치 검증 (han, cho 동일)`, () => {
      const b = initialBoard({ han: chim, cho: chim, firstMove: "han" });
      const [f1, f2, f6, f7] = expected[chim]!;
      expect(pieceAt(b, sq(1, 0))).toEqual({ type: f1, side: "han" });
      expect(pieceAt(b, sq(2, 0))).toEqual({ type: f2, side: "han" });
      expect(pieceAt(b, sq(6, 0))).toEqual({ type: f6, side: "han" });
      expect(pieceAt(b, sq(7, 0))).toEqual({ type: f7, side: "han" });
      // cho 대칭
      expect(pieceAt(b, sq(1, 9))).toEqual({ type: f1, side: "cho" });
      expect(pieceAt(b, sq(2, 9))).toEqual({ type: f2, side: "cho" });
      expect(pieceAt(b, sq(6, 9))).toEqual({ type: f6, side: "cho" });
      expect(pieceAt(b, sq(7, 9))).toEqual({ type: f7, side: "cho" });
      expect(countPieces(b)).toBe(32);
    });
  }

  it("각 측이 독립적으로 포진을 선택할 수 있다", () => {
    const b = initialBoard({
      han: "마상마상",
      cho: "상마마상",
      firstMove: "han",
    });
    // han file 6 = horse
    expect(pieceAt(b, sq(6, 0))!.type).toBe("horse");
    // cho file 6 = horse (상마마상의 f6)
    expect(pieceAt(b, sq(6, 9))!.type).toBe("horse");
    // han file 7 = elephant (마상마상)
    expect(pieceAt(b, sq(7, 0))!.type).toBe("elephant");
    // cho file 7 = elephant (상마마상)
    expect(pieceAt(b, sq(7, 9))!.type).toBe("elephant");
  });
});

describe("궁성", () => {
  it("isInPalace 범위", () => {
    expect(isInPalace(sq(3, 0), "han")).toBe(true);
    expect(isInPalace(sq(5, 2), "han")).toBe(true);
    expect(isInPalace(sq(2, 1), "han")).toBe(false);
    expect(isInPalace(sq(4, 8), "cho")).toBe(true);
    expect(isInPalace(sq(4, 1), "cho")).toBe(false);
  });

  it("isOnPalaceDiagonal: 5 + 5 = 10개 칸", () => {
    const pts: Array<[number, number]> = [
      [3, 0], [5, 0], [4, 1], [3, 2], [5, 2],
      [3, 7], [5, 7], [4, 8], [3, 9], [5, 9],
    ];
    for (const [f, r] of pts) {
      expect(isOnPalaceDiagonal(sq(f, r))).toBe(true);
    }
    expect(isOnPalaceDiagonal(sq(4, 0))).toBe(false);
    expect(isOnPalaceDiagonal(sq(3, 1))).toBe(false);
  });

  it("인접 궁성 대각선 한 쌍", () => {
    expect(areAdjacentOnPalaceDiagonal(sq(3, 0), sq(4, 1))).toBe(true);
    expect(areAdjacentOnPalaceDiagonal(sq(4, 1), sq(5, 2))).toBe(true);
    expect(areAdjacentOnPalaceDiagonal(sq(3, 0), sq(5, 2))).toBe(false);
    expect(areAdjacentOnPalaceDiagonal(sq(4, 1), sq(3, 0))).toBe(true);
  });
});

describe("fromAscii / boardToAscii 왕복", () => {
  it("초기 보드를 ascii로 직렬화했다가 파싱하면 동일", () => {
    const b = initialBoard();
    const ascii = boardToAscii(b);
    const parsed = fromAscii(ascii);
    expect(parsed).toEqual(b);
  });

  it("사용자가 쓴 ascii 문자열 파싱", () => {
    const b = fromAscii(`
      . . . . K . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . . . . . .
      . . . . k . . . .
      . . . . . . . . .
    `);
    expect(pieceAt(b, sq(4, 0))).toEqual({ type: "king", side: "han" });
    expect(pieceAt(b, sq(4, 8))).toEqual({ type: "king", side: "cho" });
    expect(countPieces(b)).toBe(2);
  });

  it("행 개수 틀리면 던진다", () => {
    expect(() => fromAscii(". . . . . . . . .")).toThrow();
  });

  it("알 수 없는 글리프는 던진다", () => {
    expect(() =>
      fromAscii(
        Array(10)
          .fill(". . . . . . . . .")
          .join("\n")
          .replace(/^\./, "Z"),
      ),
    ).toThrow();
  });
});
