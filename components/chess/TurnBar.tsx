"use client";

import type { GameState, Outcome, Side } from "@/lib/chess/types";
import { CAPTURE_ORDER, capturedBy } from "@/lib/chess/captures";
import { PIECE_UNICODE } from "./PieceView";
import { useBoardMode } from "@/hooks/useBoardMode";

export interface TurnBarProps {
  state: GameState;
  onResign: () => void;
  onRestart: () => void;
}

function reasonLabel(reason: string): string {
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

function outcomeText(o: Outcome): string {
  if (o.winner === "draw") return `무승부 — ${reasonLabel(o.reason)}`;
  return `${o.winner === "w" ? "백" : "흑"} 승 — ${reasonLabel(o.reason)}`;
}

function sideLabel(side: Side): string {
  return side === "w" ? "백" : "흑";
}

interface CapturesProps {
  state: GameState;
  capturer: Side;
}

function Captures({ state, capturer }: CapturesProps) {
  const captured = capturedBy(state.board, capturer);
  const opponent: Side = capturer === "w" ? "b" : "w";
  const anyCaptured = CAPTURE_ORDER.some((t) => captured[t] > 0);
  if (!anyCaptured) return null;

  return (
    <div
      data-captures-by={capturer}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        flexWrap: "wrap",
      }}
    >
      <span
        style={{
          fontSize: 12,
          fontFamily: "monospace",
          color: capturer === "w" ? "#888" : "#1a1a2e",
          fontWeight: 600,
        }}
      >
        {sideLabel(capturer)}
      </span>
      {CAPTURE_ORDER.map((type) =>
        captured[type] > 0 ? (
          <span
            key={type}
            style={{ display: "inline-flex", alignItems: "center", gap: 2 }}
          >
            <span style={{ fontSize: 14 }}>
              {PIECE_UNICODE[opponent][type]}
            </span>
            <span style={{ fontSize: 12, fontFamily: "monospace" }}>×{captured[type]}</span>
          </span>
        ) : null,
      )}
    </div>
  );
}

export function TurnBar({ state, onResign, onRestart }: TurnBarProps) {
  const { rotationOn, toggleRotation } = useBoardMode();
  const ended = state.outcome !== null;

  return (
    <div
      style={{
        position: "sticky",
        bottom: 0,
        left: 0,
        right: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "10px 16px",
        borderTop: "1px solid var(--line-2)",
        background: "#fff",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
        <div style={{ fontWeight: 600 }}>
          {state.outcome
            ? outcomeText(state.outcome)
            : `${sideLabel(state.turn)} 차례`}
        </div>
        {state.inCheck && !state.outcome && (
          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--color-accent, #e74c3c)" }}>
            체크!
          </span>
        )}
        <Captures state={state} capturer="w" />
        <Captures state={state} capturer="b" />
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          type="button"
          onClick={toggleRotation}
          aria-pressed={rotationOn ? "true" : "false"}
          aria-label={
            rotationOn
              ? "보드 회전 끄기"
              : "보드 회전 켜기"
          }
          title={
            rotationOn
              ? "차례마다 보드를 자기 시점으로 자동 회전합니다."
              : "보드 회전이 꺼져 있습니다."
          }
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            background: "none",
            border: "1px solid",
            borderColor: rotationOn ? "var(--ink)" : "var(--line)",
            borderRadius: 6,
            padding: "4px 8px",
            cursor: "pointer",
            fontSize: 13,
            lineHeight: 1,
            color: rotationOn ? "var(--ink)" : "var(--ink-3)",
            opacity: rotationOn ? 1 : 0.55,
          }}
        >
          <span aria-hidden style={{ fontSize: 14 }}>↻</span>
          <span>회전</span>
        </button>
        {ended ? (
          <button
            type="button"
            className="btn sm primary"
            onClick={onRestart}
            title="현재 대국을 끝내고 처음부터 다시 시작합니다"
          >
            다시 시작
          </button>
        ) : (
          <button
            type="button"
            className="btn sm ghost"
            onClick={onResign}
            title={`${sideLabel(state.turn)} 측이 대국을 포기합니다`}
          >
            기권
          </button>
        )}
      </div>
    </div>
  );
}
