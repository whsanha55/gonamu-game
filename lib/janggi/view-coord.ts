import { FILES, RANKS } from "./board.js";
import type { Side, Square } from "./types.js";

export interface ViewCoord {
  viewFile: number;
  viewRank: number;
}

export function toViewCoord(sq: Square, viewpoint: Side): ViewCoord {
  if (viewpoint === "cho") return { viewFile: sq.file, viewRank: sq.rank };
  return { viewFile: FILES - 1 - sq.file, viewRank: RANKS - 1 - sq.rank };
}

export function fromViewCoord(v: ViewCoord, viewpoint: Side): Square {
  if (viewpoint === "cho") return { file: v.viewFile, rank: v.viewRank };
  return { file: FILES - 1 - v.viewFile, rank: RANKS - 1 - v.viewRank };
}
