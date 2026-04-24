import { describe, it, expect } from "vitest";
import { toViewCoord, fromViewCoord } from "./view-coord.js";

describe("toViewCoord", () => {
  it("cho 시점: 원본 좌표 그대로 (아래가 cho)", () => {
    expect(toViewCoord({ file: 0, rank: 0 }, "cho")).toEqual({ viewFile: 0, viewRank: 0 });
    expect(toViewCoord({ file: 8, rank: 9 }, "cho")).toEqual({ viewFile: 8, viewRank: 9 });
    expect(toViewCoord({ file: 4, rank: 1 }, "cho")).toEqual({ viewFile: 4, viewRank: 1 });
  });

  it("han 시점: file/rank 모두 반전 (180° 대칭)", () => {
    expect(toViewCoord({ file: 0, rank: 0 }, "han")).toEqual({ viewFile: 8, viewRank: 9 });
    expect(toViewCoord({ file: 8, rank: 9 }, "han")).toEqual({ viewFile: 0, viewRank: 0 });
    expect(toViewCoord({ file: 4, rank: 1 }, "han")).toEqual({ viewFile: 4, viewRank: 8 });
  });

  it("네 코너의 han/cho 매핑이 서로 180° 대칭", () => {
    const corners = [
      { file: 0, rank: 0 },
      { file: 8, rank: 0 },
      { file: 0, rank: 9 },
      { file: 8, rank: 9 },
    ];
    for (const c of corners) {
      const a = toViewCoord(c, "cho");
      const b = toViewCoord(c, "han");
      expect(a.viewFile + b.viewFile).toBe(8);
      expect(a.viewRank + b.viewRank).toBe(9);
    }
  });
});

describe("fromViewCoord (역함수)", () => {
  it.each(["cho", "han"] as const)("왕복 동치 (viewpoint=%s)", (vp) => {
    for (let f = 0; f < 9; f++) {
      for (let r = 0; r < 10; r++) {
        const sq = { file: f, rank: r };
        const v = toViewCoord(sq, vp);
        expect(fromViewCoord(v, vp)).toEqual(sq);
      }
    }
  });
});
