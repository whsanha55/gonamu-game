import type { ComponentType } from "react";
import { MiniJanggiPreview } from "@/components/landing/previews/MiniJanggiPreview";
import { MiniOmokPreview } from "@/components/landing/previews/MiniOmokPreview";
import { MiniChessPreview } from "@/components/landing/previews/MiniChessPreview";

export type GameId = "janggi" | "omok" | "chess";

export interface PreviewProps {
  className?: string;
}

export interface GameConfig {
  id: GameId;
  name: string;
  nameEn: string;
  description: string;
  preview: ComponentType<PreviewProps>;
  boardCols: number;
  boardRows: number;
}

export const GAMES: Record<GameId, GameConfig> = {
  janggi: {
    id: "janggi",
    name: "장기",
    nameEn: "Janggi",
    description: "한국 전통 전략",
    preview: MiniJanggiPreview,
    boardCols: 9,
    boardRows: 10,
  },
  omok: {
    id: "omok",
    name: "오목",
    nameEn: "Omok",
    description: "가장 빠르게 배우는 수읽기",
    preview: MiniOmokPreview,
    boardCols: 15,
    boardRows: 15,
  },
  chess: {
    id: "chess",
    name: "체스",
    nameEn: "Chess",
    description: "64칸 위의 고전",
    preview: MiniChessPreview,
    boardCols: 8,
    boardRows: 8,
  },
};

export const GAME_IDS = Object.keys(GAMES) as GameId[];

export function isValidGame(id: string): id is GameId {
  return id in GAMES;
}