import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { PieceIcon, type PieceIconVariant } from "./PieceIcon";
import { DEFAULT_PIECE_SET } from "@/lib/janggi/piece-sets";
import type { Piece } from "@/lib/janggi/types";

const HAN_KING: Piece = { type: "king", side: "han" };
const CHO_SOLDIER: Piece = { type: "soldier", side: "cho" };

const VARIANTS: PieceIconVariant[] = ["board", "captured", "preview", "mini"];

describe("PieceIcon", () => {
  for (const v of VARIANTS) {
    it(`variant="${v}" — <image href>가 DEFAULT_PIECE_SET.spriteUrl`, () => {
      const { container } = render(
        <svg>
          <PieceIcon piece={HAN_KING} variant={v} />
        </svg>,
      );
      const images = container.querySelectorAll("image");
      expect(images.length).toBe(1);
      expect(images[0]!.getAttribute("href")).toBe(DEFAULT_PIECE_SET.spriteUrl);
    });
  }

  it("<image>에 preserveAspectRatio='none' (Safari 호환)", () => {
    const { container } = render(
      <svg>
        <PieceIcon piece={HAN_KING} />
      </svg>,
    );
    const img = container.querySelector("image");
    expect(img?.getAttribute("preserveAspectRatio")).toBe("none");
  });

  it("<clipPath>에 clipPathUnits='userSpaceOnUse' (Safari 호환)", () => {
    const { container } = render(
      <svg>
        <PieceIcon piece={HAN_KING} />
      </svg>,
    );
    const clip = container.querySelector("clipPath");
    expect(clip?.getAttribute("clipPathUnits")).toBe("userSpaceOnUse");
  });

  it("variant='captured'는 배경 <circle>이 없다", () => {
    const { container } = render(
      <svg>
        <PieceIcon piece={HAN_KING} variant="captured" />
      </svg>,
    );
    // 루트 <g>의 직계 자식 <circle>만 집계 (clipPath 내부 circle 제외)
    const bg = container.querySelectorAll("svg > g > circle");
    expect(bg.length).toBe(0);
  });

  it("variant='board'는 배경 <circle> 2개 (채움 + 테두리)", () => {
    const { container } = render(
      <svg>
        <PieceIcon piece={HAN_KING} variant="board" />
      </svg>,
    );
    const bg = container.querySelectorAll("svg > g > circle");
    expect(bg.length).toBe(2);
  });

  it("<title>은 한 측 king = '漢'", () => {
    const { container } = render(
      <svg>
        <PieceIcon piece={HAN_KING} />
      </svg>,
    );
    expect(container.querySelector("title")?.textContent).toBe("漢");
  });

  it("<title>은 초 측 soldier = '兵'", () => {
    const { container } = render(
      <svg>
        <PieceIcon piece={CHO_SOLDIER} />
      </svg>,
    );
    expect(container.querySelector("title")?.textContent).toBe("兵");
  });

  it("같은 트리에 두 인스턴스 → clipPath id가 서로 다름 (useId 유일성)", () => {
    const { container } = render(
      <svg>
        <g transform="translate(0,0)">
          <PieceIcon piece={HAN_KING} />
        </g>
        <g transform="translate(40,0)">
          <PieceIcon piece={CHO_SOLDIER} />
        </g>
      </svg>,
    );
    const clips = container.querySelectorAll("clipPath");
    expect(clips.length).toBe(2);
    expect(clips[0]!.getAttribute("id")).not.toBe(clips[1]!.getAttribute("id"));
  });

  it("variant별 기본 size (board=40, captured=24, preview=32, mini=14)", () => {
    const cases: [PieceIconVariant, number][] = [
      ["board", 40],
      ["captured", 24],
      ["preview", 32],
      ["mini", 14],
    ];
    for (const [variant, expected] of cases) {
      const { container } = render(
        <svg>
          <PieceIcon piece={HAN_KING} variant={variant} />
        </svg>,
      );
      const clipCircle = container.querySelector("clipPath circle");
      expect(Number(clipCircle?.getAttribute("r"))).toBeCloseTo(expected / 2);
    }
  });

  it("명시 size prop이 variant 기본값을 덮어쓴다", () => {
    const { container } = render(
      <svg>
        <PieceIcon piece={HAN_KING} variant="board" size={56} />
      </svg>,
    );
    const clipCircle = container.querySelector("clipPath circle");
    expect(Number(clipCircle?.getAttribute("r"))).toBeCloseTo(28);
  });
});
