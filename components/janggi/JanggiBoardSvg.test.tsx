import { describe, it, expect, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { JanggiBoardSvg } from "./JanggiBoardSvg";
import { initialBoard } from "@/lib/janggi/board";

describe("JanggiBoardSvg", () => {
  it("9*10 = 90개의 클릭 타겟을 렌더한다", () => {
    const { container } = render(
      <JanggiBoardSvg
        board={initialBoard()}
        shouldRotate={false}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
      />,
    );
    expect(container.querySelectorAll('[data-square]').length).toBeGreaterThanOrEqual(90);
  });

  it("빈 칸 클릭 시 원본 Square 좌표를 전달 (shouldRotate=true 여도 원본 좌표)", () => {
    const onClick = vi.fn();
    const { container } = render(
      <JanggiBoardSvg
        board={initialBoard()}
        shouldRotate={true}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={onClick}
      />,
    );
    const cell = container.querySelector('rect[data-square="4-5"]');
    expect(cell).not.toBeNull();
    fireEvent.click(cell!);
    expect(onClick).toHaveBeenCalledWith({ file: 4, rank: 5 });
  });

  it("disabled=true 면 클릭 무시", () => {
    const onClick = vi.fn();
    const { container } = render(
      <JanggiBoardSvg
        board={initialBoard()}
        shouldRotate={false}
        disabled
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={onClick}
      />,
    );
    const cell = container.querySelector('rect[data-square="0-3"]');
    fireEvent.click(cell!);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("기물이 있는 칸을 클릭해도 onSquareClick 이 호출된다 (기물이 히트박스를 가리지 않음)", () => {
    const onClick = vi.fn();
    const { container } = render(
      <JanggiBoardSvg
        board={initialBoard()}
        shouldRotate={false}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={onClick}
      />,
    );
    // 초 측 차: (0, 9) — 기물이 놓인 칸
    const cell = container.querySelector('rect[data-square="0-9"]');
    expect(cell).not.toBeNull();
    fireEvent.click(cell!);
    expect(onClick).toHaveBeenCalledWith({ file: 0, rank: 9 });
  });

  it("PieceView 렌더 트리는 pointer-events: none 이 걸려 있다", () => {
    const { container } = render(
      <JanggiBoardSvg
        board={initialBoard()}
        shouldRotate={false}
        selectedSquare={null}
        legalMoves={[]}
        onSquareClick={() => {}}
      />,
    );
    // 기물을 담고 있는 내부 <g pointer-events="none"> 이 최소 1개 존재
    const pieceGroups = container.querySelectorAll('g[pointer-events="none"]');
    expect(pieceGroups.length).toBeGreaterThan(0);
  });

  it("legalMoves 에 포함된 빈 칸에는 'move dot' 하이라이트가 달린다", () => {
    const { container } = render(
      <JanggiBoardSvg
        board={initialBoard()}
        shouldRotate={false}
        selectedSquare={{ file: 0, rank: 3 }}
        legalMoves={[{ from: { file: 0, rank: 3 }, to: { file: 0, rank: 4 } }]}
        onSquareClick={() => {}}
      />,
    );
    expect(
      container.querySelector('[data-highlight="move"][data-square="0-4"]'),
    ).not.toBeNull();
  });
});
