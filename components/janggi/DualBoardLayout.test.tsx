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

  it("선택/합법 수 하이라이트는 현재 턴 보드에만 표시", () => {
    // 한 차례, 한 병 (0,3) → (0,4) 합법 수를 선택한 상태.
    const state = newGame();
    const { container } = render(
      <DualBoardLayout
        state={state}
        selectedSquare={{ file: 0, rank: 3 }}
        legalMoves={[{ from: { file: 0, rank: 3 }, to: { file: 0, rank: 4 } }]}
        onSquareClick={() => {}}
        onResign={() => {}}
      />,
    );
    // boards[0] = 초 (비활성). boards[1] = 한 (활성).
    const boards = container.querySelectorAll('[role="grid"]');
    // 활성 보드에는 move dot 하이라이트가 있어야 함
    expect(
      boards[1]?.querySelector('[data-highlight="move"]'),
    ).not.toBeNull();
    expect(
      boards[1]?.querySelector('[data-highlight="select"]'),
    ).not.toBeNull();
    // 비활성 보드에는 하이라이트가 없어야 함
    expect(
      boards[0]?.querySelector('[data-highlight="move"]'),
    ).toBeNull();
    expect(
      boards[0]?.querySelector('[data-highlight="select"]'),
    ).toBeNull();
  });
});
