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
  // 기물 카운터 회전은 보드 회전과 반대 방향(-180°). transition 보간 시
  // (보드 +deg) ∘ (기물 -deg) 로 합성되어 모든 시점에서 글로벌 0° 가 유지된다.
  // 같은 +180° 로 두면 t=중간에 기물이 거꾸로 보였다가 정방향으로 돌아온다.
  return {
    boardRotate: deg,
    pieceRotate: shouldRotate ? -180 : 0,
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
