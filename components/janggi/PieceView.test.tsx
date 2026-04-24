import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { PieceView, type PieceVariant } from "./PieceView";
import { DEFAULT_PIECE_SET } from "@/lib/janggi/piece-sets";
import type { Piece } from "@/lib/janggi/types";

const HAN_CHARIOT: Piece = { type: "chariot", side: "han" };
const CHO_SOLDIER: Piece = { type: "soldier", side: "cho" };
const CHO_CANNON: Piece = { type: "cannon", side: "cho" };

describe("PieceView", () => {
  it("스프라이트 <image>를 DEFAULT_PIECE_SET.spriteUrl에서 렌더", () => {
    const { container } = render(
      <svg>
        <PieceView piece={HAN_CHARIOT} />
      </svg>,
    );
    const images = container.querySelectorAll("image");
    expect(images.length).toBe(1);
    expect(images[0]!.getAttribute("href")).toBe(DEFAULT_PIECE_SET.spriteUrl);
  });

  it("variant='captured'는 배경 <circle>을 그리지 않는다", () => {
    const { container } = render(
      <svg>
        <PieceView piece={HAN_CHARIOT} variant="captured" />
      </svg>,
    );
    const bg = container.querySelectorAll("svg > g > circle");
    expect(bg.length).toBe(0);
  });

  it("variant='board'는 배경 <circle> 2개", () => {
    const { container } = render(
      <svg>
        <PieceView piece={HAN_CHARIOT} variant="board" />
      </svg>,
    );
    const bg = container.querySelectorAll("svg > g > circle");
    expect(bg.length).toBe(2);
  });

  it("<title>으로 한 측 chariot = '車'", () => {
    const { container } = render(
      <svg>
        <PieceView piece={HAN_CHARIOT} />
      </svg>,
    );
    expect(container.querySelector("title")?.textContent).toBe("車");
  });

  it("<title>으로 초 측 soldier = '兵'", () => {
    const { container } = render(
      <svg>
        <PieceView piece={CHO_SOLDIER} />
      </svg>,
    );
    expect(container.querySelector("title")?.textContent).toBe("兵");
  });

  it("<title>으로 초 측 cannon = '砲' (한 측 '包'와 구분)", () => {
    const { container } = render(
      <svg>
        <PieceView piece={CHO_CANNON} />
      </svg>,
    );
    expect(container.querySelector("title")?.textContent).toBe("砲");
  });

  it("size 미지정 시 variant별 기본값", () => {
    const cases: [PieceVariant, number][] = [
      ["board", 40],
      ["captured", 24],
      ["preview", 32],
    ];
    for (const [variant, expected] of cases) {
      const { container } = render(
        <svg>
          <PieceView piece={HAN_CHARIOT} variant={variant} />
        </svg>,
      );
      const clipCircle = container.querySelector("clipPath circle");
      expect(Number(clipCircle?.getAttribute("r"))).toBeCloseTo(expected / 2);
    }
  });
});
