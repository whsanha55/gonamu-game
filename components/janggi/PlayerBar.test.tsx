import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { PlayerBar } from "./PlayerBar";
import { newGame } from "@/lib/janggi/game";
import type { GameState } from "@/lib/janggi/types";

describe("PlayerBar", () => {
  const game = newGame();

  it("현재 턴 측에 'turn' 속성이 표시된다", () => {
    const { container } = render(<PlayerBar state={game} side="han" />);
    expect(container.querySelector('[data-turn="true"]')).not.toBeNull();
  });

  it("반대 측은 turn=false", () => {
    const { container } = render(<PlayerBar state={game} side="cho" />);
    expect(container.querySelector('[data-turn="true"]')).toBeNull();
  });

  it("outcome 이 있으면 승자 측에 '승' 배지", () => {
    const ended: GameState = {
      ...game,
      outcome: { kind: "resign", winner: "han" },
    };
    const { getByText } = render(<PlayerBar state={ended} side="han" />);
    expect(getByText("승")).toBeDefined();
  });

  it("잡은 기물을 종류별로 집계해서 표시한다 (상대 진영 글리프)", () => {
    const fake: GameState = {
      ...game,
      history: [
        {
          piece: { type: "chariot", side: "han" },
          move: { from: { file: 0, rank: 0 }, to: { file: 0, rank: 6 } },
          captured: { type: "soldier", side: "cho" },
        },
        {
          piece: { type: "chariot", side: "han" },
          move: { from: { file: 0, rank: 6 }, to: { file: 2, rank: 6 } },
          captured: { type: "soldier", side: "cho" },
        },
      ],
    };
    const { getByText } = render(<PlayerBar state={fake} side="han" />);
    expect(getByText(/×2/)).toBeDefined();
  });
});
