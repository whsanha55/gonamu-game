import { describe, it, expect, beforeEach, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useBoardMode, __resetBoardMode } from "./useBoardMode";

function mockMatchMedia(matches: boolean) {
  const listeners = new Set<(e: MediaQueryListEvent) => void>();
  const mql = {
    matches,
    media: "(min-width: 1024px)",
    onchange: null,
    addEventListener: (_t: string, l: (e: MediaQueryListEvent) => void) =>
      listeners.add(l),
    removeEventListener: (_t: string, l: (e: MediaQueryListEvent) => void) =>
      listeners.delete(l),
    addListener: (l: (e: MediaQueryListEvent) => void) => listeners.add(l),
    removeListener: (l: (e: MediaQueryListEvent) => void) => listeners.delete(l),
    dispatchEvent: () => true,
    fire(next: boolean) {
      (mql as unknown as { matches: boolean }).matches = next;
      listeners.forEach((l) =>
        l({ matches: next } as unknown as MediaQueryListEvent),
      );
    },
  };
  window.matchMedia = vi.fn().mockReturnValue(mql);
  return mql;
}

beforeEach(() => {
  localStorage.clear();
  __resetBoardMode();
});

describe("useBoardMode", () => {
  it("기본 설정은 'auto'", () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useBoardMode());
    expect(result.current.mode).toBe("auto");
  });

  it("auto + 데스크톱 → effective: dual", () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useBoardMode());
    expect(result.current.effective).toBe("dual");
  });

  it("auto + 모바일 → effective: single-rotate", () => {
    mockMatchMedia(false);
    const { result } = renderHook(() => useBoardMode());
    expect(result.current.effective).toBe("single-rotate");
  });

  it("mode 변경 시 effective 도 즉시 따라온다", () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useBoardMode());
    act(() => result.current.setMode("single-fixed"));
    expect(result.current.mode).toBe("single-fixed");
    expect(result.current.effective).toBe("single-fixed");
  });

  it("auto 모드에서 matchMedia 변화에 반응", () => {
    const mql = mockMatchMedia(true);
    const { result } = renderHook(() => useBoardMode());
    expect(result.current.effective).toBe("dual");
    act(() => mql.fire(false));
    expect(result.current.effective).toBe("single-rotate");
  });

  it("dual 고정 모드는 뷰포트와 무관", () => {
    const mql = mockMatchMedia(false);
    const { result } = renderHook(() => useBoardMode());
    act(() => result.current.setMode("dual"));
    expect(result.current.effective).toBe("dual");
    act(() => mql.fire(true));
    expect(result.current.effective).toBe("dual");
  });

  it("localStorage에 'boardMode'로 저장된다", () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useBoardMode());
    act(() => result.current.setMode("single-fixed"));
    expect(localStorage.getItem("boardMode")).toContain("single-fixed");
  });
});
