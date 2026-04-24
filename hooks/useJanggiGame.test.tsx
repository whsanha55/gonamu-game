import { describe, it, expect } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useJanggiGame } from "./useJanggiGame";
import { pieceAt } from "@/lib/janggi/board";

describe("useJanggiGame — 포진 플로우", () => {
  it("초기 phase는 formation-first", () => {
    const { result } = renderHook(() => useJanggiGame());
    expect(result.current.phase).toBe("formation-first");
    expect(result.current.state).toBeNull();
    expect(result.current.pendingFirstChim).toBeNull();
  });

  it("첫 포진 선택 → formation-second", () => {
    const { result } = renderHook(() => useJanggiGame());
    act(() => result.current.selectFormation("마상상마"));
    expect(result.current.phase).toBe("formation-second");
    expect(result.current.pendingFirstChim).toBe("마상상마");
    expect(result.current.state).toBeNull();
  });

  it("두 번째 포진 선택 → playing 시작, 한 선", () => {
    const { result } = renderHook(() => useJanggiGame());
    act(() => result.current.selectFormation("마상상마"));
    act(() => result.current.selectFormation("상마마상"));
    expect(result.current.phase).toBe("playing");
    expect(result.current.state?.turn).toBe("han");
    expect(result.current.state?.setup).toEqual({
      han: "마상상마",
      cho: "상마마상",
      firstMove: "han",
    });
  });
});

describe("useJanggiGame — 선택/이동 UX", () => {
  function toPlaying() {
    const h = renderHook(() => useJanggiGame());
    act(() => h.result.current.selectFormation("마상상마"));
    act(() => h.result.current.selectFormation("마상상마"));
    return h;
  }

  it("내 턴의 기물 클릭 시 legalMoves가 채워진다", () => {
    const { result } = toPlaying();
    act(() => result.current.selectSquare({ file: 0, rank: 3 }));
    expect(result.current.selectedSquare).toEqual({ file: 0, rank: 3 });
    expect(result.current.legalMoves.length).toBeGreaterThan(0);
  });

  it("상대 기물 클릭 시 무시", () => {
    const { result } = toPlaying();
    act(() => result.current.selectSquare({ file: 0, rank: 6 }));
    expect(result.current.selectedSquare).toBeNull();
    expect(result.current.legalMoves).toHaveLength(0);
  });

  it("같은 칸 재클릭 시 선택 해제", () => {
    const { result } = toPlaying();
    act(() => result.current.selectSquare({ file: 0, rank: 3 }));
    act(() => result.current.selectSquare({ file: 0, rank: 3 }));
    expect(result.current.selectedSquare).toBeNull();
    expect(result.current.legalMoves).toHaveLength(0);
  });

  it("내 턴의 다른 기물 클릭 시 재선택", () => {
    const { result } = toPlaying();
    act(() => result.current.selectSquare({ file: 0, rank: 3 }));
    act(() => result.current.selectSquare({ file: 2, rank: 3 }));
    expect(result.current.selectedSquare).toEqual({ file: 2, rank: 3 });
  });

  it("합법 수 목적지 클릭 시 이동 실행 → 턴 전환 + 선택 해제", () => {
    const { result } = toPlaying();
    act(() => result.current.selectSquare({ file: 0, rank: 3 }));
    act(() => result.current.selectSquare({ file: 0, rank: 4 }));
    expect(result.current.state?.turn).toBe("cho");
    expect(result.current.selectedSquare).toBeNull();
    expect(pieceAt(result.current.state!.board, { file: 0, rank: 4 })).toEqual({
      type: "soldier",
      side: "han",
    });
  });

  it("선택된 상태에서 빈 칸(비합법) 클릭 시 선택 해제", () => {
    const { result } = toPlaying();
    act(() => result.current.selectSquare({ file: 0, rank: 3 }));
    act(() => result.current.selectSquare({ file: 4, rank: 5 }));
    expect(result.current.selectedSquare).toBeNull();
  });
});

describe("useJanggiGame — 종료 + 재시작", () => {
  it("resignCurrent: 현재 턴 측 패, 상대 승, phase ended", () => {
    const { result } = renderHook(() => useJanggiGame());
    act(() => result.current.selectFormation("마상상마"));
    act(() => result.current.selectFormation("마상상마"));
    act(() => result.current.resignCurrent());
    expect(result.current.phase).toBe("ended");
    expect(result.current.state?.outcome).toEqual({ kind: "resign", winner: "cho" });
  });

  it("restart: formation-first 로 돌아감", () => {
    const { result } = renderHook(() => useJanggiGame());
    act(() => result.current.selectFormation("마상상마"));
    act(() => result.current.selectFormation("마상상마"));
    act(() => result.current.resignCurrent());
    act(() => result.current.restart());
    expect(result.current.phase).toBe("formation-first");
    expect(result.current.state).toBeNull();
    expect(result.current.pendingFirstChim).toBeNull();
    expect(result.current.selectedSquare).toBeNull();
  });
});
