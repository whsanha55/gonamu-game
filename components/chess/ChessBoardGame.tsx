// components/chess/ChessBoardGame.tsx

"use client";

import { ChessBoardSvg } from "./ChessBoardSvg";
import { useChessGame, type ChessMultiplayer } from "@/hooks/useChessGame";

interface ChessBoardGameProps {
  multiplayer?: ChessMultiplayer;
  chatSlot?: React.ReactNode;
}

function reasonText(reason: string): string {
  switch (reason) {
    case "checkmate": return "체크메이트";
    case "stalemate": return "스테일메이트";
    case "insufficient": return "기물 부족";
    case "threefold": return "3회 반복";
    case "fifty-move": return "50수 규칙";
    case "resign": return "기권";
    default: return reason;
  }
}

export function ChessBoardGame({ multiplayer, chatSlot }: ChessBoardGameProps) {
  const { state, phase, selectedSquare, legalMoves, handleCellClick, reset } = useChessGame(multiplayer);

  const turnLabel = state.turn === "w" ? "백" : "흑";
  const isMultiplayer = !!multiplayer;
  const isBlack = multiplayer?.myRole === "han";

  // 결과 텍스트 생성
  const outcomeText = state.outcome
    ? state.outcome.winner === "draw"
      ? `무승부 (${reasonText(state.outcome.reason)})`
      : `${state.outcome.winner === "w" ? "백" : "흑"} 승리! (${reasonText(state.outcome.reason)})`
    : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: "100%" }}>
      {/* 턴 / 결과 표시 */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
        {/* 턴 표시: 백은 라이트 디스크 + 테두리, 흑은 다크 디스크 */}
        <div
          style={{
            width: 16,
            height: 16,
            borderRadius: "50%",
            background: state.turn === "w" ? "#f0f0f0" : "#1a1a2e",
            border: state.turn === "w" ? "1px solid #888" : undefined,
          }}
        />
        <span style={{ fontSize: 14, fontWeight: 600 }}>
          {phase === "ended"
            ? outcomeText ?? "게임 종료"
            : `${turnLabel}의 차례`}
        </span>

        {/* 체크 표시 */}
        {phase === "playing" && state.inCheck && (
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--color-accent, #e74c3c)" }}>
            체크!
          </span>
        )}

        {/* 수 표시 */}
        <span style={{ fontSize: 12, color: "#888" }}>
          {state.history.length}수
        </span>

        {/* 멀티플레이어 역할 표시 */}
        {isMultiplayer && multiplayer.myRole && multiplayer.myRole !== "spectator" && (
          <span style={{ fontSize: 12, color: "var(--accent)" }}>
            ({multiplayer.myRole === "cho" ? "백" : "흑"})
          </span>
        )}
      </div>

      {/* 보드 */}
      <div
        style={{
          width: "100%",
          maxWidth: 600,
          aspectRatio: "1 / 1",
          transform: isBlack && phase === "playing" ? "rotate(180deg)" : undefined,
          transition: "transform 0.3s",
        }}
      >
        <ChessBoardSvg
          board={state.board}
          turn={state.turn}
          lastMove={state.lastMove}
          inCheck={state.inCheck}
          selectedSquare={selectedSquare}
          legalMoves={legalMoves}
          disabled={phase === "ended"}
          onCellClick={handleCellClick}
        />
      </div>

      {/* 컨트롤 버튼 */}
      {phase === "ended" && !isMultiplayer && (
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

      {isMultiplayer && phase === "playing" && (
        <button
          onClick={() => multiplayer.callbacks.onResign()}
          style={{
            padding: "8px 24px",
            borderRadius: 6,
            border: "1px solid #ccc",
            background: "var(--color-surface, #fff)",
            cursor: "pointer",
            fontSize: 14,
          }}
        >
          항복
        </button>
      )}

      {chatSlot}
    </div>
  );
}
