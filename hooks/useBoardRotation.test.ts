import { describe, expect, it } from "vitest";
import { computeRotation } from "./useBoardRotation";

describe("computeRotation", () => {
  it("shouldRotate=false면 회전 없음", () => {
    const r = computeRotation(false, 560, 624);
    expect(r.boardRotate).toBe(0);
    expect(r.pieceRotate).toBe(0);
    expect(r.boardTransform).toBe("");
  });

  it("shouldRotate=true면 180° 회전", () => {
    const r = computeRotation(true, 560, 624);
    expect(r.boardRotate).toBe(180);
    expect(r.pieceRotate).toBe(180);
    expect(r.boardTransform).toBe("rotate(180, 280, 312)");
  });

  it("보드 크기에 맞게 중심점 계산", () => {
    const r = computeRotation(true, 400, 400);
    expect(r.boardTransform).toBe("rotate(180, 200, 200)");
  });
});
