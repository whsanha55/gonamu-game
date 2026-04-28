// Regression: ISSUE-001 — 오목 방의 초대 링크가 /play/janggi/... 로 하드코딩되어 있던 문제
// Found by /qa on 2026-04-28
// Report: .gstack/qa-reports/qa-report-localhost-2026-04-28.md
import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { InviteSection } from "./InviteSection";

describe("InviteSection — 게임별 초대 URL 생성", () => {
  it("game='omok' 일 때 초대 URL은 /play/omok/room/{code} 이다", () => {
    const { container } = render(<InviteSection game="omok" code="ABC123" />);
    const input = container.querySelector("input") as HTMLInputElement;
    expect(input.value).toBe(
      `${window.location.origin}/play/omok/room/ABC123`,
    );
  });

  it("game='janggi' 일 때 초대 URL은 /play/janggi/room/{code} 이다", () => {
    const { container } = render(<InviteSection game="janggi" code="XYZ789" />);
    const input = container.querySelector("input") as HTMLInputElement;
    expect(input.value).toBe(
      `${window.location.origin}/play/janggi/room/XYZ789`,
    );
  });

  it("game prop 과 다른 게임 경로가 URL 에 들어가지 않는다", () => {
    const { container } = render(<InviteSection game="omok" code="HGV69P" />);
    const input = container.querySelector("input") as HTMLInputElement;
    expect(input.value).not.toContain("/play/janggi/");
  });
});
