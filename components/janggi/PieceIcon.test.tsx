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
    it(`variant="${v}" — <image href>가 해당 (side, type)의 url`, () => {
      const { container } = render(
        <svg>
          <PieceIcon piece={HAN_KING} variant={v} />
        </svg>,
      );
      const images = container.querySelectorAll("image");
      expect(images.length).toBe(1);
      expect(images[0]!.getAttribute("href")).toBe(
        DEFAULT_PIECE_SET.pieces.han.king.url,
      );
    });
  }

  it("초 측 soldier <image href>는 cho-soldier.png", () => {
    const { container } = render(
      <svg>
        <PieceIcon piece={CHO_SOLDIER} />
      </svg>,
    );
    const img = container.querySelector("image");
    expect(img?.getAttribute("href")).toBe(
      DEFAULT_PIECE_SET.pieces.cho.soldier.url,
    );
  });

  it("<image>에 preserveAspectRatio='xMidYMid meet' (contain 시맨틱)", () => {
    const { container } = render(
      <svg>
        <PieceIcon piece={HAN_KING} />
      </svg>,
    );
    const img = container.querySelector("image");
    expect(img?.getAttribute("preserveAspectRatio")).toBe("xMidYMid meet");
  });

  it("어떤 variant도 배경 <circle>을 그리지 않는다 (드롭 섀도로 분리)", () => {
    for (const v of VARIANTS) {
      const { container } = render(
        <svg>
          <PieceIcon piece={HAN_KING} variant={v} />
        </svg>,
      );
      const bg = container.querySelectorAll("svg > g > circle");
      expect(bg.length).toBe(0);
    }
  });

  it("SVG 1.1 섀도 필터 체인이 정의되어 <image>에 연결된다", () => {
    const { container } = render(
      <svg>
        <PieceIcon piece={HAN_KING} variant="board" />
      </svg>,
    );
    const blur = container.querySelector("filter feGaussianBlur");
    expect(blur).not.toBeNull();
    const offset = container.querySelector("filter feOffset");
    expect(offset).not.toBeNull();
    const filterEl = container.querySelector("filter");
    const filterId = filterEl?.getAttribute("id") ?? "";
    expect(filterId).not.toBe("");
    const img = container.querySelector("image");
    expect(img?.getAttribute("filter")).toBe(`url(#${filterId})`);
  });

  it("섀도 stdDeviation/dy가 size에 비례한다", () => {
    const { container } = render(
      <svg>
        <PieceIcon piece={HAN_KING} variant="board" size={40} />
      </svg>,
    );
    const blur = container.querySelector("feGaussianBlur");
    expect(Number(blur?.getAttribute("stdDeviation"))).toBeCloseTo(40 * 0.045);
    const offset = container.querySelector("feOffset");
    expect(Number(offset?.getAttribute("dy"))).toBeCloseTo(40 * 0.03);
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

  it("같은 트리에 두 인스턴스 → filter id가 서로 다름 (useId 유일성)", () => {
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
    const filters = container.querySelectorAll("filter");
    expect(filters.length).toBe(2);
    expect(filters[0]!.getAttribute("id")).not.toBe(
      filters[1]!.getAttribute("id"),
    );
  });

  it("variant별 기본 size: <image> max(width, height) = 기대치", () => {
    const cases: [PieceIconVariant, number][] = [
      ["board", 40],
      ["captured", 24],
      ["preview", 32],
      ["mini", 14],
    ];
    // han-king은 94×95 — max=95. scale = expected / 95.
    const img = DEFAULT_PIECE_SET.pieces.han.king;
    const longest = Math.max(img.w, img.h);
    for (const [variant, expected] of cases) {
      const { container } = render(
        <svg>
          <PieceIcon piece={HAN_KING} variant={variant} />
        </svg>,
      );
      const el = container.querySelector("image");
      const w = Number(el?.getAttribute("width"));
      const h = Number(el?.getAttribute("height"));
      const scale = expected / longest;
      expect(w).toBeCloseTo(img.w * scale);
      expect(h).toBeCloseTo(img.h * scale);
    }
  });

  it("명시 size prop이 variant 기본값을 덮어쓴다", () => {
    const { container } = render(
      <svg>
        <PieceIcon piece={HAN_KING} variant="board" size={56} />
      </svg>,
    );
    const img = DEFAULT_PIECE_SET.pieces.han.king;
    const longest = Math.max(img.w, img.h);
    const scale = 56 / longest;
    const el = container.querySelector("image");
    expect(Number(el?.getAttribute("width"))).toBeCloseTo(img.w * scale);
    expect(Number(el?.getAttribute("height"))).toBeCloseTo(img.h * scale);
  });
});
