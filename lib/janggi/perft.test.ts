import { describe, expect, it } from "vitest";
import { allLegalMoves, makeMove, newGame } from "./game.js";
import type { GameState } from "./types.js";

function perft(state: GameState, depth: number): number {
  if (depth === 0) return 1;
  const moves = allLegalMoves(state);
  if (depth === 1) return moves.length;
  let count = 0;
  for (const m of moves) {
    const next = makeMove(state, m);
    if (!next) continue;
    count += perft(next, depth - 1);
  }
  return count;
}

describe("Perft (이동 수 카운트 회귀 검증)", () => {
  it("초기 포지션 depth 1 = 31", () => {
    // 병 13 + 차 4 + 포 0 (다리 기물 배치상 이동 불가) + 마 4 + 상 0 + 사 4 + 왕 6 = 31
    expect(perft(newGame(), 1)).toBe(31);
  });

  it("초기 포지션 depth 2 = 961", () => {
    // 대칭이므로 31 * 31 = 961. 실측도 동일.
    expect(perft(newGame(), 2)).toBe(961);
  });

  it("포진이 바뀌면 수의 분포도 달라질 수 있다", () => {
    const g1 = newGame({ han: "마상상마", cho: "마상상마", firstMove: "han" });
    const g2 = newGame({ han: "상마마상", cho: "상마마상", firstMove: "han" });
    // 초기 포지션에서 상은 아군 병/기물 때문에 어차피 못 움직이는 경우가 많다.
    // 포진이 달라도 depth 1 총합은 같을 수도 있지만, 마/상 조합은 개별 후보가 다르다.
    expect(perft(g1, 1)).toBeGreaterThan(0);
    expect(perft(g2, 1)).toBeGreaterThan(0);
  });
});
