import { describe, it, expect, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { JanggiBoardGame } from "./JanggiBoardGame";

vi.mock("@/hooks/useBoardMode", () => ({
  useBoardMode: () => ({ mode: "dual", effective: "dual", setMode: vi.fn() }),
}));

describe("JanggiBoardGame — 통합", () => {
  it("초기에 포진 선택 다이얼로그 표시 (한 먼저)", () => {
    const { queryByRole, getByText } = render(<JanggiBoardGame />);
    expect(queryByRole("dialog")).not.toBeNull();
    expect(getByText(/한.*포진/)).toBeDefined();
  });

  it("포진 2번 선택하면 보드 2개(dual) 표시", () => {
    const { getAllByRole, container } = render(<JanggiBoardGame />);
    // 한 포진
    const hanCards = getAllByRole("button", { name: /원앙마/ });
    expect(hanCards.length).toBeGreaterThan(0);
    fireEvent.click(hanCards[0]!);
    // 초 포진 — rerender 후 다시 탐색
    const choCards = getAllByRole("button", { name: /양귀마/ });
    fireEvent.click(choCards[0]!);
    expect(container.querySelectorAll('[role="grid"]').length).toBe(2);
  });
});
