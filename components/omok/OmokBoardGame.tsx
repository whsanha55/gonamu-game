// components/omok/OmokBoardGame.tsx

"use client";

import { OmokBoardSvg } from "./OmokBoardSvg";
import { useOmokGame } from "@/hooks/useOmokGame";

export function OmokBoardGame() {
  const { state, phase, handleClick, reset } = useOmokGame();

  const turnLabel = state.turn === 1 ? "흑" : "백";

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      {/* 턴 / 결과 표시 */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div
          style={{
            width: 16,
            height: 16,
            borderRadius: "50%",
            background: state.turn === 1 ? "#1a1a2e" : "#f0f0f0",
            border: state.turn === 2 ? "1px solid #888" : undefined,
          }}
        />
        <span style={{ fontSize: 14, fontWeight: 600 }}>
          {phase === "ended"
            ? state.outcome
              ? `${state.outcome.winner === 1 ? "흑" : "백"} 승리!`
              : "무승부"
            : `${turnLabel}의 차례`}
        </span>
        <span style={{ fontSize: 12, color: "#888" }}>
          {state.moveCount}수
        </span>
      </div>

      {/* 보드 */}
      <div style={{ width: "100%", maxWidth: 600, aspectRatio: "1 / 1" }}>
        <OmokBoardSvg
          board={state.board}
          lastMove={state.lastMove}
          outcome={state.outcome}
          disabled={phase === "ended"}
          onCellClick={handleClick}
        />
      </div>

      {/* 리셋 버튼 */}
      {phase === "ended" && (
        <button
          onClick={reset}
          style={{
            padding: "8px 24px",
            borderRadius: 6,
            border: "1px solid #ccc",
            background: "var(--color-surface, #fff)",
            cursor: "pointer",
            fontSize: 14,
          }}
        >
          다시 하기
        </button>
      )}
    </div>
  );
}
