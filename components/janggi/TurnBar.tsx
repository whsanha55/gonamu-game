"use client";

import type { GameState, Outcome, Side } from "@/lib/janggi/types";
import { CAPTURE_ORDER, capturedBy } from "@/lib/janggi/captures";
import { PieceView } from "./PieceView";
import { useBoardMode } from "@/hooks/useBoardMode";

export interface TurnBarProps {
  state: GameState;
  onResign: () => void;
  onRestart: () => void;
}

function outcomeText(o: Outcome): string {
  const w = o.winner === "han" ? "한" : "초";
  const k =
    o.kind === "checkmate" ? "외통수" : o.kind === "stalemate" ? "빅장" : "기권";
  return `${w} 승 — ${k}`;
}

function sideLabel(side: Side): string {
  return side === "han" ? "한" : "초";
}

interface CapturesProps {
  state: GameState;
  capturer: Side;
}

function Captures({ state, capturer }: CapturesProps) {
  const captured = capturedBy(state, capturer);
  const opponent: Side = capturer === "han" ? "cho" : "han";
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
        className="small mono"
        style={{
          color:
            capturer === "han" ? "var(--color-han)" : "var(--color-cho)",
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
            <svg width={18} height={18} viewBox="-10 -10 20 20">
              <PieceView piece={{ type, side: opponent }} variant="captured" />
            </svg>
            <span className="small mono">×{captured[type]}</span>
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
        <Captures state={state} capturer="han" />
        <Captures state={state} capturer="cho" />
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          type="button"
          onClick={toggleRotation}
          aria-pressed={rotationOn ? "true" : "false"}
          aria-label={
            rotationOn
              ? "보드 회전 끄기 (현재: 차례마다 자동 회전)"
              : "보드 회전 켜기 (한 시점 고정)"
          }
          title={
            rotationOn
              ? "차례마다 보드를 자기 시점으로 자동 회전합니다. 클릭하면 끕니다."
              : "보드 회전이 꺼져 있습니다. 클릭하면 차례마다 자동 회전합니다."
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
            title={`${sideLabel(state.turn)} 측이 대국을 포기합니다 (상대편 승리)`}
          >
            기권
          </button>
        )}
      </div>
    </div>
  );
}
