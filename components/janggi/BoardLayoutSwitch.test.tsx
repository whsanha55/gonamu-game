import { describe, it, expect, vi, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { BoardLayoutSwitch } from "./BoardLayoutSwitch";
import { newGame } from "@/lib/janggi/game";

vi.mock("@/hooks/useBoardMode", () => ({
  useBoardMode: vi.fn(),
}));
import { useBoardMode } from "@/hooks/useBoardMode";

const mocked = useBoardMode as unknown as ReturnType<typeof vi.fn>;

describe("BoardLayoutSwitch", () => {
  beforeEach(() => mocked.mockReset());

  it("effective=dual → 두 보드", () => {
    mocked.mockReturnValue({ mode: "auto", effective: "dual", setMode: vi.fn() });
    const { container } = render(
      <BoardLayoutSwitch
        state={newGame()}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
        onResign={() => {}}
        onRestart={() => {}}
      />,
    );
    expect(container.querySelectorAll('[role="grid"]').length).toBe(2);
  });

  it("effective=single-rotate → 보드 1개 + 애니메이션", () => {
    mocked.mockReturnValue({
      mode: "auto",
      effective: "single-rotate",
      rotationOn: true,
      setMode: vi.fn(),
    });
    const { container } = render(
      <BoardLayoutSwitch
        state={newGame()}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
        onResign={() => {}}
        onRestart={() => {}}
      />,
    );
    expect(container.querySelectorAll('[role="grid"]').length).toBe(1);
    expect(container.querySelector(".board-anim")).not.toBeNull();
  });

  it("effective=single-fixed → 보드 1개 + 애니메이션 없음", () => {
    mocked.mockReturnValue({
      mode: "single-fixed",
      effective: "single-fixed",
      rotationOn: false,
      setMode: vi.fn(),
    });
    const { container } = render(
      <BoardLayoutSwitch
        state={newGame()}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
        onResign={() => {}}
        onRestart={() => {}}
      />,
    );
    expect(container.querySelectorAll('[role="grid"]').length).toBe(1);
    expect(container.querySelector(".board-anim")).toBeNull();
  });
});
