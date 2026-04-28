// hooks/useOmokGame.ts

"use client";

import { useCallback, useMemo, useState } from "react";
import { createInitialState, isDraw, placeStone } from "@/lib/omok/engine";
import type { GameState, Position } from "@/lib/omok/types";

export type OmokPhase = "playing" | "ended";

export interface UseOmokGameReturn {
  state: GameState;
  phase: OmokPhase;
  handleClick: (pos: Position) => void;
  reset: () => void;
}

export function useOmokGame(): UseOmokGameReturn {
  const [state, setState] = useState<GameState>(createInitialState);

  const handleClick = useCallback(
    (pos: Position) => {
      setState((prev) => {
        const next = placeStone(prev, pos);
        if (!next) return prev;
        return next;
      });
    },
    [],
  );

  const reset = useCallback(() => {
    setState(createInitialState());
  }, []);

  const phase: OmokPhase =
    state.outcome !== null || isDraw(state) ? "ended" : "playing";

  return useMemo(
    () => ({ state, phase, handleClick, reset }),
    [state, phase, handleClick, reset],
  );
}
