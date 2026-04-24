import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { MoveList } from "./MoveList";
import { newGame, makeMove } from "@/lib/janggi/game";
import type { GameState } from "@/lib/janggi/types";

describe("MoveList", () => {
  it("history 가 비어있으면 빈 상태 메시지", () => {
    const { getByText } = render(<MoveList state={newGame()} />);
    expect(getByText(/아직.*수/)).toBeDefined();
  });

  it("수가 진행되면 각 수를 한 줄씩 렌더", () => {
    let s = newGame();
    s = makeMove(s, { from: { file: 0, rank: 3 }, to: { file: 0, rank: 4 } })!;
    const { container, getByText } = render(<MoveList state={s} />);
    expect(container.querySelectorAll("[data-move-row]").length).toBe(1);
    expect(getByText(/卒 a3→a4/)).toBeDefined();
  });

  it("ended 시 '종국' 레이블", () => {
    const s: GameState = {
      ...newGame(),
      outcome: { kind: "resign", winner: "han" },
    };
    const { getByText } = render(<MoveList state={s} />);
    expect(getByText(/종국/)).toBeDefined();
  });
});
