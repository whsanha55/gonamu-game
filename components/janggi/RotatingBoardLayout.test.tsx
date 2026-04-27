import { describe, it, expect, vi, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { RotatingBoardLayout } from "./RotatingBoardLayout";
import { newGame, makeMove } from "@/lib/janggi/game";

vi.mock("@/hooks/useBoardMode", () => ({
  useBoardMode: vi.fn(),
}));
import { useBoardMode } from "@/hooks/useBoardMode";

const mocked = useBoardMode as unknown as ReturnType<typeof vi.fn>;

describe("RotatingBoardLayout", () => {
  beforeEach(() => mocked.mockReset());

  it("항상 하나의 보드를 렌더한다", () => {
    mocked.mockReturnValue({ rotationOn: true });
    const s = newGame();
    const { container } = render(
      <RotatingBoardLayout
        state={s}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
        onResign={() => {}}
        onRestart={() => {}}
      />,
    );
    expect(container.querySelectorAll('[role="grid"]').length).toBe(1);
  });

  it("rotationOn=false 면 애니메이션 없음", () => {
    mocked.mockReturnValue({ rotationOn: false });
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
      />,
    );
    expect(container.querySelectorAll('[role="grid"]').length).toBe(1);
    // board-anim 클래스는 없어야 함 (animate=false)
    expect(container.querySelector(".board-anim")).toBeNull();
  });

  it("rotationOn=true 면 board-anim 클래스 적용", () => {
    mocked.mockReturnValue({ rotationOn: true });
    const { container } = render(
      <RotatingBoardLayout
        state={newGame()}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
        onResign={() => {}}
        onRestart={() => {}}
      />,
    );
    expect(container.querySelector(".board-anim")).not.toBeNull();
  });
});
