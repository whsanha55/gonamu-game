import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { PieceView } from "./PieceView";
import type { Piece } from "@/lib/janggi/types";

const HAN_CHARIOT: Piece = { type: "chariot", side: "han" };
const CHO_SOLDIER: Piece = { type: "soldier", side: "cho" };
const CHO_CANNON: Piece = { type: "cannon", side: "cho" };

describe("PieceView", () => {
  it("한 측 기물에 진영 글리프를 렌더한다 (차=車)", () => {
    const { getByText } = render(
      <svg>
        <PieceView piece={HAN_CHARIOT} />
      </svg>,
    );
    expect(getByText("車")).toBeDefined();
  });

  it("초 측 병은 '兵'", () => {
    const { getByText } = render(
      <svg>
        <PieceView piece={CHO_SOLDIER} />
      </svg>,
    );
    expect(getByText("兵")).toBeDefined();
  });

  it("초 측 포는 '砲' (한 측 '包' 와 구분)", () => {
    const { getByText } = render(
      <svg>
        <PieceView piece={CHO_CANNON} />
      </svg>,
    );
    expect(getByText("砲")).toBeDefined();
  });

  it("variant='captured'는 배경 원을 그리지 않는다", () => {
    const { container } = render(
      <svg>
        <PieceView piece={HAN_CHARIOT} variant="captured" />
      </svg>,
    );
    const circles = container.querySelectorAll("circle");
    expect(circles.length).toBe(0);
  });

  it("variant='board'는 배경 원과 테두리를 그린다", () => {
    const { container } = render(
      <svg>
        <PieceView piece={HAN_CHARIOT} variant="board" />
      </svg>,
    );
    const circles = container.querySelectorAll("circle");
    expect(circles.length).toBeGreaterThanOrEqual(1);
  });
});
