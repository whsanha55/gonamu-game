import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { DualBoardLayout } from "./DualBoardLayout";
import { newGame } from "@/lib/janggi/game";

describe("DualBoardLayout", () => {
  it("두 개의 보드를 렌더한다", () => {
    const { container } = render(
      <DualBoardLayout
        state={newGame()}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
        onResign={() => {}}
      />,
    );
    expect(container.querySelectorAll('[role="grid"]').length).toBe(2);
  });

  it("현재 턴이 아닌 쪽 보드는 opacity 가 낮다", () => {
    const { container } = render(
      <DualBoardLayout
        state={newGame()}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
        onResign={() => {}}
      />,
    );
    // 한 차례 (newGame 기본). 초 보드(2번째)는 비활성.
    const boards = container.querySelectorAll('[role="grid"]');
    expect(boards[1]?.getAttribute("style")).toMatch(/opacity:\s*0\.6/);
  });
});
