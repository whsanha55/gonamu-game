"use client";

export interface UseBoardRotationParams {
  shouldRotate: boolean;
  boardWidth: number;
  boardHeight: number;
}

export interface BoardRotation {
  boardRotate: number;
  pieceRotate: number;
  boardTransform: string;
}

export function computeRotation(
  shouldRotate: boolean,
  boardWidth: number,
  boardHeight: number,
): BoardRotation {
  const deg = shouldRotate ? 180 : 0;
  return {
    boardRotate: deg,
    pieceRotate: deg,
    boardTransform: shouldRotate
      ? `rotate(180, ${boardWidth / 2}, ${boardHeight / 2})`
      : "",
  };
}

export function useBoardRotation(
  params: UseBoardRotationParams,
): BoardRotation {
  return computeRotation(
    params.shouldRotate,
    params.boardWidth,
    params.boardHeight,
  );
}
