"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type BoardMode = "auto" | "dual" | "single-rotate" | "single-fixed";
export type EffectiveBoardMode = "dual" | "single-rotate" | "single-fixed";

interface BoardModeState {
  mode: BoardMode;
  setMode: (m: BoardMode) => void;
  rotationOn: boolean;
  toggleRotation: () => void;
}

const DESKTOP_QUERY = "(min-width: 1024px)";

const useBoardModeStore = create<BoardModeState>()(
  persist(
    (set) => ({
      mode: "auto",
      setMode: (mode) => set({ mode }),
      rotationOn: true,
      toggleRotation: () => set((s) => ({ rotationOn: !s.rotationOn })),
    }),
    {
      name: "boardMode",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

/** 테스트 전용 — 스토어 상태를 기본값으로 되돌린다. */
export function __resetBoardMode(): void {
  useBoardModeStore.setState({ mode: "auto", rotationOn: true });
}

function subscribeDesktop(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia(DESKTOP_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

function getDesktopSnapshot(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia(DESKTOP_QUERY).matches;
}

function getDesktopServerSnapshot(): boolean {
  return true;
}

export interface UseBoardModeReturn {
  mode: BoardMode;
  effective: EffectiveBoardMode;
  setMode: (m: BoardMode) => void;
  rotationOn: boolean;
  toggleRotation: () => void;
}

export function useBoardMode(): UseBoardModeReturn {
  const mode = useBoardModeStore((s) => s.mode);
  const setMode = useBoardModeStore((s) => s.setMode);
  const rotationOn = useBoardModeStore((s) => s.rotationOn);
  const toggleRotation = useBoardModeStore((s) => s.toggleRotation);
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot,
  );

  const effective: EffectiveBoardMode =
    mode === "auto" ? (isDesktop ? "dual" : "single-rotate") : mode;

  return { mode, effective, setMode, rotationOn, toggleRotation };
}
