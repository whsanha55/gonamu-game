import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { RotatingBoardLayout } from "./RotatingBoardLayout";
import { newGame, makeMove } from "@/lib/janggi/game";

describe("RotatingBoardLayout", () => {
  it("rotateOnTurn=true 면 하나의 보드를 렌더한다", () => {
    const s = newGame();
    const { container } = render(
      <RotatingBoardLayout
        state={s}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
        onResign={() => {}}
        onRestart={() => {}}
        rotateOnTurn
      />,
    );
    expect(container.querySelectorAll('[role="grid"]').length).toBe(1);
  });

  it("rotateOnTurn=false 면 han 고정 + 애니메이션 없음", () => {
    let s = newGame();
    s = makeMove(s, { from: { file: 0, rank: 3 }, to: { file: 0, rank: 4 } })!;
    const { container } = render(
      <RotatingBoardLayout
        state={s}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
        onResign={() => {}}
        onRestart={() => {}}
        rotateOnTurn={false}
      />,
    );
    expect(container.querySelectorAll('[role="grid"]').length).toBe(1);
    // janggi-anim 클래스는 없어야 함 (animateViewpointChange=false)
    expect(container.querySelector(".janggi-anim")).toBeNull();
  });

  it("rotateOnTurn=true 면 janggi-anim 클래스 적용", () => {
    const { container } = render(
      <RotatingBoardLayout
        state={newGame()}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
        onResign={() => {}}
        onRestart={() => {}}
        rotateOnTurn
      />,
    );
    expect(container.querySelector(".janggi-anim")).not.toBeNull();
  });
});
