import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { MiniJanggiPreview } from "./MiniJanggiPreview";
import { DEFAULT_PIECE_SET } from "@/lib/janggi/piece-sets";

describe("MiniJanggiPreview", () => {
  it("32개 기물을 개별 PNG <image>로 렌더한다 (14 url 중 하나씩)", () => {
    const { container } = render(<MiniJanggiPreview />);
    const imgs = container.querySelectorAll("image");
    expect(imgs.length).toBe(32);
    const validUrls = new Set<string>();
    for (const side of ["han", "cho"] as const) {
      for (const t of [
        "king",
        "guard",
        "elephant",
        "horse",
        "chariot",
        "cannon",
        "soldier",
      ] as const) {
        validUrls.add(DEFAULT_PIECE_SET.pieces[side][t].url);
      }
    }
    for (const img of Array.from(imgs)) {
      const href = img.getAttribute("href");
      expect(href).not.toBeNull();
      expect(validUrls.has(href!)).toBe(true);
    }
  });

  it("한/초 고유 글리프 개수: 한 = 漢(1)+包(2)+卒(5) = 8, 초 = 楚(1)+砲(2)+兵(5) = 8", () => {
    const { container } = render(<MiniJanggiPreview />);
    const titles = Array.from(container.querySelectorAll("title")).map(
      (t) => t.textContent,
    );
    expect(titles.length).toBe(32);
    let hanUnique = 0;
    let choUnique = 0;
    for (const t of titles) {
      if (t === "漢" || t === "包" || t === "卒") hanUnique += 1;
      else if (t === "楚" || t === "砲" || t === "兵") choUnique += 1;
    }
    expect(hanUnique).toBe(8);
    expect(choUnique).toBe(8);
  });

  it("기물 wrapper <g>의 transform 좌표가 고정 위치와 일치 (회귀 방지)", () => {
    const { container } = render(<MiniJanggiPreview />);
    // CELL=16, PAD=10. wrapper group들만 svg 직계 자식이면서 transform을 가짐.
    const wrappers = Array.from(
      container.querySelectorAll("svg > g[transform]"),
    );
    const coords = wrappers
      .map((g) => {
        const m = g.getAttribute("transform")?.match(/translate\((\d+),\s*(\d+)\)/);
        return m ? ([Number(m[1]), Number(m[2])] as [number, number]) : null;
      })
      .filter((v): v is [number, number] => v !== null);
    // 한 king (r=1, c=4): (PAD+4*CELL, PAD+1*CELL) = (74, 26)
    expect(coords).toContainEqual([74, 26]);
    // 초 king (r=8, c=4): (74, 138)
    expect(coords).toContainEqual([74, 138]);
    // 좌상 한 chariot (r=0, c=0): (10, 10)
    expect(coords).toContainEqual([10, 10]);
    // 우하 초 chariot (r=9, c=8): (138, 154)
    expect(coords).toContainEqual([138, 154]);
  });

  it("보드 라인 구조 유지 (h=10, v=18, palace=4)", () => {
    const { container } = render(<MiniJanggiPreview />);
    // 선 그룹은 stroke 속성을 가진 svg 직계 <g> 하나.
    const lineGroup = container.querySelector("svg > g[stroke]");
    const lines = lineGroup?.querySelectorAll("line") ?? [];
    expect(lines.length).toBe(10 + 18 + 4);
  });
});
