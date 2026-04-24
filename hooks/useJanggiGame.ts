"use client";

import { useCallback, useMemo, useState } from "react";
import { pieceAt, sameSquare } from "@/lib/janggi/board";
import {
  legalMovesFrom,
  makeMove,
  newGame,
  resign,
} from "@/lib/janggi/game";
import type {
  Chim,
  GameState,
  Move,
  Square,
} from "@/lib/janggi/types";

export type JanggiPhase =
  | "formation-first"
  | "formation-second"
  | "playing"
  | "ended";

export interface UseJanggiGameReturn {
  state: GameState | null;
  phase: JanggiPhase;
  selectedSquare: Square | null;
  legalMoves: Move[];
  pendingFirstChim: Chim | null;

  selectFormation: (chim: Chim) => void;
  selectSquare: (sq: Square) => void;
  resignCurrent: () => void;
  restart: () => void;
}

const INITIAL_PHASE: JanggiPhase = "formation-first";

export function useJanggiGame(): UseJanggiGameReturn {
  const [state, setState] = useState<GameState | null>(null);
  const [phase, setPhase] = useState<JanggiPhase>(INITIAL_PHASE);
  const [pendingFirstChim, setPendingFirstChim] = useState<Chim | null>(null);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<Move[]>([]);

  const selectFormation = useCallback(
    (chim: Chim) => {
      if (phase === "formation-first") {
        setPendingFirstChim(chim);
        setPhase("formation-second");
        return;
      }
      if (phase === "formation-second" && pendingFirstChim) {
        // 한국 장기 관습: 한(漢)이 포진(차림)을 먼저 고르는 대신
        // 실제 대국의 첫 수(선수)는 초(楚)가 둔다.
        const fresh = newGame({
          han: pendingFirstChim,
          cho: chim,
          firstMove: "cho",
        });
        setState(fresh);
        setPendingFirstChim(null);
        setSelectedSquare(null);
        setLegalMoves([]);
        setPhase("playing");
      }
    },
    [phase, pendingFirstChim],
  );

  const clearSelection = useCallback(() => {
    setSelectedSquare(null);
    setLegalMoves([]);
  }, []);

  const selectSquare = useCallback(
    (sq: Square) => {
      if (!state || state.outcome) return;
      const target = pieceAt(state.board, sq);

      if (selectedSquare === null) {
        if (target && target.side === state.turn) {
          setSelectedSquare(sq);
          setLegalMoves(legalMovesFrom(state, sq));
        }
        return;
      }

      if (sameSquare(sq, selectedSquare)) {
        clearSelection();
        return;
      }

      const picked = legalMoves.find((m) => sameSquare(m.to, sq));
      if (picked) {
        const next = makeMove(state, picked);
        if (next) {
          setState(next);
          clearSelection();
          if (next.outcome) setPhase("ended");
        }
        return;
      }

      if (target && target.side === state.turn) {
        setSelectedSquare(sq);
        setLegalMoves(legalMovesFrom(state, sq));
        return;
      }

      clearSelection();
    },
    [state, selectedSquare, legalMoves, clearSelection],
  );

  const resignCurrent = useCallback(() => {
    if (!state || state.outcome) return;
    const ended = resign(state, state.turn);
    setState(ended);
    clearSelection();
    setPhase("ended");
  }, [state, clearSelection]);

  const restart = useCallback(() => {
    setState(null);
    setPhase(INITIAL_PHASE);
    setPendingFirstChim(null);
    clearSelection();
  }, [clearSelection]);

  return useMemo(
    () => ({
      state,
      phase,
      selectedSquare,
      legalMoves,
      pendingFirstChim,
      selectFormation,
      selectSquare,
      resignCurrent,
      restart,
    }),
    [
      state,
      phase,
      selectedSquare,
      legalMoves,
      pendingFirstChim,
      selectFormation,
      selectSquare,
      resignCurrent,
      restart,
    ],
  );
}
