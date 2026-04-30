// hooks/useChessGame.ts

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createInitialState, legalMovesFrom, makeMove, pieceAt, posToSquare, squareToPos } from "@/lib/chess/engine";
import type { GameState, Side } from "@/lib/chess/types";
import type { ChessRoomState } from "@/lib/ws/protocol";

export type ChessPhase = "playing" | "ended";

export interface ChessMultiplayerCallbacks {
  onMove: (from: string, to: string) => void;
  onResign: () => void;
}

export interface ChessMultiplayer {
  roomState: ChessRoomState | null;
  callbacks: ChessMultiplayerCallbacks;
  myRole: "cho" | "han" | "spectator" | null;
  mySide?: Side;
}

export interface UseChessGameReturn {
  state: GameState;
  phase: ChessPhase;
  selectedSquare: string | null;
  legalMoves: readonly string[];
  handleCellClick: (row: number, col: number) => void;
  reset: () => void;
}

export function useChessGame(multiplayer?: ChessMultiplayer): UseChessGameReturn {
  const [localState, setLocalState] = useState<GameState>(createInitialState);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);

  const state = multiplayer?.roomState ? roomToState(multiplayer.roomState) : localState;

  useEffect(() => {
    if (multiplayer?.roomState) {
      setLocalState(roomToState(multiplayer.roomState));
    }
  }, [multiplayer?.roomState]);

  const mySide: Side | null = useMemo(() => {
    if (multiplayer?.mySide) return multiplayer.mySide;
    if (!multiplayer?.myRole || multiplayer.myRole === "spectator") return null;
    return multiplayer.myRole === "cho" ? "w" : "b";
  }, [multiplayer?.mySide, multiplayer?.myRole]);

  const legalMoves: readonly string[] = useMemo(() => {
    if (!selectedSquare) return [];
    return legalMovesFrom(state, selectedSquare);
  }, [state, selectedSquare]);

  const handleCellClick = useCallback(
    (row: number, col: number) => {
      const clickedSquare = posToSquare({ row, col });

      if (state.outcome !== null) return;

      if (multiplayer) {
        if (!mySide) return;
        if (state.turn !== mySide) return;

        const clickedPiece = pieceAt(state, clickedSquare);

        if (selectedSquare === null) {
          if (clickedPiece && clickedPiece.side === mySide) {
            setSelectedSquare(clickedSquare);
          }
          return;
        }

        if (legalMoves.includes(clickedSquare)) {
          multiplayer.callbacks.onMove(selectedSquare, clickedSquare);
          setSelectedSquare(null);
          return;
        }

        if (clickedPiece && clickedPiece.side === mySide) {
          setSelectedSquare(clickedSquare);
          return;
        }

        setSelectedSquare(null);
        return;
      }

      if (selectedSquare === null) {
        const clickedPiece = pieceAt(state, clickedSquare);
        if (clickedPiece && clickedPiece.side === state.turn) {
          setSelectedSquare(clickedSquare);
        }
        return;
      }

      if (legalMoves.includes(clickedSquare)) {
        const result = makeMove(state, { from: selectedSquare, to: clickedSquare });
        if (result) {
          setLocalState(result);
        }
        setSelectedSquare(null);
        return;
      }

      const clickedPiece = pieceAt(state, clickedSquare);
      if (clickedPiece && clickedPiece.side === state.turn) {
        setSelectedSquare(clickedSquare);
        return;
      }

      setSelectedSquare(null);
    },
    [multiplayer, mySide, state, selectedSquare, legalMoves],
  );

  const reset = useCallback(() => {
    if (multiplayer) return;
    setLocalState(createInitialState());
    setSelectedSquare(null);
  }, [multiplayer]);

  const phase: ChessPhase = state.outcome !== null ? "ended" : "playing";

  return useMemo(
    () => ({ state, phase, selectedSquare, legalMoves, handleCellClick, reset }),
    [state, phase, selectedSquare, legalMoves, handleCellClick, reset],
  );
}

function roomToState(room: ChessRoomState): GameState {
  return {
    fen: room.fen,
    board: room.board,
    turn: room.turn,
    lastMove: room.lastMove,
    inCheck: room.inCheck,
    history: room.history,
    outcome: room.outcome,
  };
}
