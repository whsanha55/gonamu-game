import { describe, expect, it } from "vitest";
import { computeRotation } from "./useBoardRotation";

describe("computeRotation", () => {
  it("shouldRotate=false면 회전 없음", () => {
    const r = computeRotation(false, 560, 624);
    expect(r.boardRotate).toBe(0);
    expect(r.pieceRotate).toBe(0);
    expect(r.boardTransform).toBe("");
  });

  it("shouldRotate=true면 보드 +180°, 기물 -180°(역방향) 회전", () => {
    const r = computeRotation(true, 560, 624);
    expect(r.boardRotate).toBe(180);
    // 기물 카운터 회전은 보드와 반대 방향이어야 transition 보간 도중에도 정방향 유지
    expect(r.pieceRotate).toBe(-180);
    expect(r.boardTransform).toBe("rotate(180, 280, 312)");
  });

  it("보드 크기에 맞게 중심점 계산", () => {
    const r = computeRotation(true, 400, 400);
    expect(r.boardTransform).toBe("rotate(180, 200, 200)");
  });
});
