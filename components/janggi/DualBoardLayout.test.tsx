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
    // 배치: 좌=초, 우=한. newGame() 기본 firstMove="han" 이므로 한 차례.
    // 비활성 측은 초(좌, boards[0]).
    const boards = container.querySelectorAll('[role="grid"]');
    expect(boards[0]?.getAttribute("style")).toMatch(/opacity:\s*0\.6/);
    expect(boards[1]?.getAttribute("style")).not.toMatch(/opacity:\s*0\.6/);
  });
});
