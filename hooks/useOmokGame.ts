// hooks/useOmokGame.ts

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createInitialState, isDraw, placeStone } from "@/lib/omok/engine";
import type { GameState, Position } from "@/lib/omok/types";
import type { OmokRoomState } from "@/lib/ws/protocol";

export type OmokPhase = "playing" | "ended";

export interface OmokMultiplayerCallbacks {
  onMove: (row: number, col: number) => void;
  onResign: () => void;
}

export interface OmokMultiplayer {
  roomState: OmokRoomState | null;
  callbacks: OmokMultiplayerCallbacks;
  myRole: "cho" | "han" | "spectator" | null;
}

export interface UseOmokGameReturn {
  state: GameState;
  phase: OmokPhase;
  handleClick: (pos: Position) => void;
  reset: () => void;
}

export function useOmokGame(multiplayer?: OmokMultiplayer): UseOmokGameReturn {
  const [localState, setLocalState] = useState<GameState>(createInitialState);

  // 멀티플레이어: 외부 상태 동기화
  const state = multiplayer?.roomState ? roomToState(multiplayer.roomState) : localState;

  useEffect(() => {
    if (multiplayer?.roomState) {
      setLocalState(roomToState(multiplayer.roomState));
    }
  }, [multiplayer?.roomState]);

  const handleClick = useCallback(
    (pos: Position) => {
      if (multiplayer) {
        const isPlayer = multiplayer.myRole === "cho" || multiplayer.myRole === "han";
        if (!isPlayer) return;
        const myStone = multiplayer.myRole === "cho" ? 1 : 2;
        if (state.turn !== myStone) return;
        if (state.outcome !== null) return;
        multiplayer.callbacks.onMove(pos.row, pos.col);
        return;
      }
      // 로컬
      setLocalState((prev) => {
        const next = placeStone(prev, pos);
        if (!next) return prev;
        return next;
      });
    },
    [multiplayer, state.turn, state.outcome],
  );

  const reset = useCallback(() => {
    if (multiplayer) return;
    setLocalState(createInitialState());
  }, [multiplayer]);

  const phase: OmokPhase =
    state.outcome !== null || isDraw(state) ? "ended" : "playing";

  return useMemo(
    () => ({ state, phase, handleClick, reset }),
    [state, phase, handleClick, reset],
  );
}

function roomToState(room: OmokRoomState): GameState {
  return {
    board: room.board,
    turn: room.turn,
    lastMove: room.lastMove,
    moveCount: room.moveCount,
    outcome: room.outcome,
    history: [],
  };
}
