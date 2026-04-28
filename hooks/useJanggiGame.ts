"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { pieceAt, sameSquare } from "@/lib/janggi/board";
import {
  legalMovesFrom,
  makeMove,
  newGame,
  resign,
  encodeMove,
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

export interface MultiplayerCallbacks {
  onMove: (move: string) => void;
  onResign: () => void;
}

export type MyRole = "cho" | "han" | "spectator" | null;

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

export function useJanggiGame(multiplayer?: {
  externalState: GameState | null;
  callbacks: MultiplayerCallbacks;
  myRole: MyRole;
}): UseJanggiGameReturn {
  // 멀티플레이어에서 내가 둘 차례인지. 싱글플레이는 항상 true.
  const isPlayer = !multiplayer || multiplayer.myRole === "cho" || multiplayer.myRole === "han";
  const [state, setState] = useState<GameState | null>(null);
  const [phase, setPhase] = useState<JanggiPhase>(INITIAL_PHASE);
  const [pendingFirstChim, setPendingFirstChim] = useState<Chim | null>(null);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<Move[]>([]);

  // 멀티플레이어: externalState 동기화
  useEffect(() => {
    if (multiplayer?.externalState) {
      setState(multiplayer.externalState);
      if (multiplayer.externalState.outcome) {
        setPhase("ended");
      } else {
        setPhase("playing");
      }
      setSelectedSquare(null);
      setLegalMoves([]);
    }
  }, [multiplayer?.externalState]);

  const selectFormation = useCallback(
    (chim: Chim) => {
      if (multiplayer) return;
      if (phase === "formation-first") {
        setPendingFirstChim(chim);
        setPhase("formation-second");
        return;
      }
      if (phase === "formation-second" && pendingFirstChim) {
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
    [phase, pendingFirstChim, multiplayer],
  );

  const clearSelection = useCallback(() => {
    setSelectedSquare(null);
    setLegalMoves([]);
  }, []);

  const selectSquare = useCallback(
    (sq: Square) => {
      if (!state || state.outcome) return;
      // 멀티플레이어: 내 차례가 아니거나 관전자면 선택/이동 모두 무시
      if (multiplayer && (!isPlayer || multiplayer.myRole !== state.turn)) return;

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
        if (multiplayer) {
          multiplayer.callbacks.onMove(encodeMove(picked));
        } else {
          const next = makeMove(state, picked);
          if (next) {
            setState(next);
            if (next.outcome) setPhase("ended");
          }
        }
        clearSelection();
        return;
      }

      if (target && target.side === state.turn) {
        setSelectedSquare(sq);
        setLegalMoves(legalMovesFrom(state, sq));
        return;
      }

      clearSelection();
    },
    [state, selectedSquare, legalMoves, clearSelection, multiplayer, isPlayer],
  );

  const resignCurrent = useCallback(() => {
    if (!state || state.outcome) return;
    if (multiplayer) {
      if (!isPlayer) return;
      multiplayer.callbacks.onResign();
      return;
    }
    const ended = resign(state, state.turn);
    setState(ended);
    clearSelection();
    setPhase("ended");
  }, [state, clearSelection, multiplayer, isPlayer]);

  const restart = useCallback(() => {
    if (multiplayer) return;
    setState(null);
    setPhase(INITIAL_PHASE);
    setPendingFirstChim(null);
    clearSelection();
  }, [clearSelection, multiplayer]);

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
