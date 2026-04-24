import { describe, it, expect, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { TurnBar } from "./TurnBar";
import { newGame } from "@/lib/janggi/game";
import type { GameState } from "@/lib/janggi/types";

describe("TurnBar", () => {
  it("진행 중일 때 현재 턴 레이블을 표시한다", () => {
    const { getByText } = render(
      <TurnBar state={newGame()} onResign={() => {}} onRestart={() => {}} />,
    );
    expect(getByText(/한.*차례/)).toBeDefined();
  });

  it("outcome 이 있으면 승자 배너", () => {
    const s: GameState = {
      ...newGame(),
      outcome: { kind: "checkmate", winner: "cho" },
    };
    const { getByText } = render(
      <TurnBar state={s} onResign={() => {}} onRestart={() => {}} />,
    );
    expect(getByText(/초.*승/)).toBeDefined();
  });

  it("진행 중 기권 버튼 클릭 시 onResign 호출", () => {
    const onResign = vi.fn();
    const { getByRole } = render(
      <TurnBar state={newGame()} onResign={onResign} onRestart={() => {}} />,
    );
    fireEvent.click(getByRole("button", { name: "기권" }));
    expect(onResign).toHaveBeenCalledOnce();
  });

  it("종료 상태에서 '다시 시작' 버튼이 onRestart 호출", () => {
    const s: GameState = {
      ...newGame(),
      outcome: { kind: "resign", winner: "han" },
    };
    const onRestart = vi.fn();
    const { getByRole } = render(
      <TurnBar state={s} onResign={() => {}} onRestart={onRestart} />,
    );
    fireEvent.click(getByRole("button", { name: /다시 시작/ }));
    expect(onRestart).toHaveBeenCalledOnce();
  });
});
