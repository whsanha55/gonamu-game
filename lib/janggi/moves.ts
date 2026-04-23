import {
  areAdjacentOnPalaceDiagonal,
  FILES,
  RANKS,
  forwardRank,
  inBounds,
  isInPalace,
  isOnPalaceDiagonal,
  opposite,
  palaceDiagonalPath,
  pieceAt,
  sameSquare,
  sq,
} from "./board.js";
import type { Board, Move, Piece, Side, Square } from "./types.js";

type Dir = readonly [number, number];

const ORTHO: ReadonlyArray<Dir> = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

const DIAG: ReadonlyArray<Dir> = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

// 목적지가 이동 가능한가: 비어있거나 상대 기물
function canLand(board: Board, to: Square, side: Side): boolean {
  const t = pieceAt(board, to);
  return t === null || t.side !== side;
}

function moveTo(from: Square, file: number, rank: number): Move {
  return { from, to: { file, rank } };
}

// ---------- 차 ----------
function chariotMoves(board: Board, from: Square, side: Side): Move[] {
  const moves: Move[] = [];

  // 직선 4방향
  for (const [df, dr] of ORTHO) {
    let f = from.file + df;
    let r = from.rank + dr;
    while (inBounds(sq(f, r))) {
      const target = pieceAt(board, sq(f, r));
      if (target === null) {
        moves.push(moveTo(from, f, r));
      } else {
        if (target.side !== side) moves.push(moveTo(from, f, r));
        break;
      }
      f += df;
      r += dr;
    }
  }

  // 궁성 대각선 위에 있으면 대각선으로도 슬라이드 (궁성 안에서만)
  if (isOnPalaceDiagonal(from)) {
    for (const [df, dr] of DIAG) {
      let f = from.file + df;
      let r = from.rank + dr;
      while (true) {
        const to = sq(f, r);
        if (!inBounds(to)) break;
        if (!isOnPalaceDiagonal(to)) break;
        // 사이 경로도 궁성 대각선이어야 — palaceDiagonalPath 가 검증
        const path = palaceDiagonalPath(from, to);
        if (path === null) break;
        const blocked = path.some((p) => pieceAt(board, p) !== null);
        if (blocked) break;
        const target = pieceAt(board, to);
        if (target === null) {
          moves.push({ from, to });
        } else {
          if (target.side !== side) moves.push({ from, to });
          break;
        }
        f += df;
        r += dr;
      }
    }
  }

  return moves;
}

// ---------- 포 ----------
function cannonMoves(board: Board, from: Square, side: Side): Move[] {
  const moves: Move[] = [];

  const tryRay = (getPath: (step: number) => Square | null) => {
    let screenFound = false;
    for (let step = 1; ; step++) {
      const to = getPath(step);
      if (to === null) break;
      if (!inBounds(to)) break;
      const target = pieceAt(board, to);
      if (!screenFound) {
        if (target !== null) {
          // 다리로 포는 못 씀
          if (target.type === "cannon") break;
          screenFound = true;
        }
        continue;
      }
      // 다리를 넘은 후
      if (target === null) {
        moves.push({ from, to });
      } else {
        // 포는 포를 잡을 수 없음, 자기 기물도 못 잡음
        if (target.side !== side && target.type !== "cannon") {
          moves.push({ from, to });
        }
        break;
      }
    }
  };

  // 직선 4방향
  for (const [df, dr] of ORTHO) {
    tryRay((step) => sq(from.file + df * step, from.rank + dr * step));
  }

  // 궁성 대각선 위 — 같은 원리
  if (isOnPalaceDiagonal(from)) {
    for (const [df, dr] of DIAG) {
      tryRay((step) => {
        const to = sq(from.file + df * step, from.rank + dr * step);
        if (!inBounds(to)) return null;
        if (!isOnPalaceDiagonal(to)) return null;
        const path = palaceDiagonalPath(from, to);
        if (path === null) return null;
        return to;
      });
    }
  }

  return moves;
}

// ---------- 마 ----------
// 직진 1칸 후 대각선 1칸. 직진 칸 차단 검사.
const HORSE_STEPS: ReadonlyArray<{ block: Dir; to: Dir }> = [
  { block: [0, -1], to: [1, -2] },
  { block: [0, -1], to: [-1, -2] },
  { block: [0, 1], to: [1, 2] },
  { block: [0, 1], to: [-1, 2] },
  { block: [1, 0], to: [2, 1] },
  { block: [1, 0], to: [2, -1] },
  { block: [-1, 0], to: [-2, 1] },
  { block: [-1, 0], to: [-2, -1] },
];

function horseMoves(board: Board, from: Square, side: Side): Move[] {
  const moves: Move[] = [];
  for (const { block, to } of HORSE_STEPS) {
    const blockSq = sq(from.file + block[0], from.rank + block[1]);
    const toSq = sq(from.file + to[0], from.rank + to[1]);
    if (!inBounds(toSq)) continue;
    if (!inBounds(blockSq)) continue;
    if (pieceAt(board, blockSq) !== null) continue;
    if (!canLand(board, toSq, side)) continue;
    moves.push({ from, to: toSq });
  }
  return moves;
}

// ---------- 상 ----------
// 직진 1칸 + 대각선 2칸. 중간 두 칸 모두 비어야 함.
const ELEPHANT_STEPS: ReadonlyArray<{ b1: Dir; b2: Dir; to: Dir }> = [
  // 북 직진 후 북서/북동 2칸
  { b1: [0, -1], b2: [-1, -2], to: [-2, -3] },
  { b1: [0, -1], b2: [1, -2], to: [2, -3] },
  // 남 직진 후 남서/남동 2칸
  { b1: [0, 1], b2: [-1, 2], to: [-2, 3] },
  { b1: [0, 1], b2: [1, 2], to: [2, 3] },
  // 서 직진 후 북서/남서 2칸
  { b1: [-1, 0], b2: [-2, -1], to: [-3, -2] },
  { b1: [-1, 0], b2: [-2, 1], to: [-3, 2] },
  // 동 직진 후 북동/남동 2칸
  { b1: [1, 0], b2: [2, -1], to: [3, -2] },
  { b1: [1, 0], b2: [2, 1], to: [3, 2] },
];

function elephantMoves(board: Board, from: Square, side: Side): Move[] {
  const moves: Move[] = [];
  for (const { b1, b2, to } of ELEPHANT_STEPS) {
    const s1 = sq(from.file + b1[0], from.rank + b1[1]);
    const s2 = sq(from.file + b2[0], from.rank + b2[1]);
    const dest = sq(from.file + to[0], from.rank + to[1]);
    if (!inBounds(dest)) continue;
    if (!inBounds(s1) || !inBounds(s2)) continue;
    if (pieceAt(board, s1) !== null) continue;
    if (pieceAt(board, s2) !== null) continue;
    if (!canLand(board, dest, side)) continue;
    moves.push({ from, to: dest });
  }
  return moves;
}

// ---------- 사 ----------
function guardMoves(board: Board, from: Square, side: Side): Move[] {
  return palaceStepMoves(board, from, side);
}

// ---------- 왕 ----------
function kingMoves(board: Board, from: Square, side: Side): Move[] {
  return palaceStepMoves(board, from, side);
}

// 사·왕 공통: 궁성 안에서 한 칸. 궁성 대각선 위면 대각선 한 칸 추가.
function palaceStepMoves(board: Board, from: Square, side: Side): Move[] {
  const moves: Move[] = [];
  const steps: Dir[] = [...ORTHO];
  if (isOnPalaceDiagonal(from)) {
    // 대각선은 인접 궁성 대각선 연결일 때만
    steps.push(...DIAG);
  }
  for (const [df, dr] of steps) {
    const to = sq(from.file + df, from.rank + dr);
    if (!inBounds(to)) continue;
    if (!isInPalace(to, side)) continue;
    if (Math.abs(df) + Math.abs(dr) === 2) {
      // 대각선: 궁성 대각선 연결이 있어야
      if (!areAdjacentOnPalaceDiagonal(from, to)) continue;
    }
    if (!canLand(board, to, side)) continue;
    moves.push({ from, to });
  }
  return moves;
}

// ---------- 병/졸 ----------
function soldierMoves(board: Board, from: Square, side: Side): Move[] {
  const moves: Move[] = [];
  const fwd = forwardRank(side);

  // 전진, 좌우
  const candidates: Dir[] = [
    [0, fwd],
    [-1, 0],
    [1, 0],
  ];
  for (const [df, dr] of candidates) {
    const to = sq(from.file + df, from.rank + dr);
    if (!inBounds(to)) continue;
    if (!canLand(board, to, side)) continue;
    moves.push({ from, to });
  }

  // 적 궁성 안에서 대각선 전진
  const enemy = opposite(side);
  if (isInPalace(from, enemy) && isOnPalaceDiagonal(from)) {
    for (const [df, dr] of DIAG) {
      if (dr !== fwd) continue;
      const to = sq(from.file + df, from.rank + dr);
      if (!inBounds(to)) continue;
      if (!isInPalace(to, enemy)) continue;
      if (!areAdjacentOnPalaceDiagonal(from, to)) continue;
      if (!canLand(board, to, side)) continue;
      moves.push({ from, to });
    }
  }

  return moves;
}

// ---------- 디스패처 ----------
export function pseudoMovesFor(
  board: Board,
  from: Square,
  piece: Piece,
): Move[] {
  switch (piece.type) {
    case "chariot":
      return chariotMoves(board, from, piece.side);
    case "cannon":
      return cannonMoves(board, from, piece.side);
    case "horse":
      return horseMoves(board, from, piece.side);
    case "elephant":
      return elephantMoves(board, from, piece.side);
    case "guard":
      return guardMoves(board, from, piece.side);
    case "king":
      return kingMoves(board, from, piece.side);
    case "soldier":
      return soldierMoves(board, from, piece.side);
  }
}

// 특정 측의 모든 pseudo-legal 수
export function allPseudoMoves(board: Board, side: Side): Move[] {
  const all: Move[] = [];
  for (let r = 0; r < RANKS; r++) {
    for (let f = 0; f < FILES; f++) {
      const p = board[r * FILES + f];
      if (!p || p.side !== side) continue;
      all.push(...pseudoMovesFor(board, sq(f, r), p));
    }
  }
  return all;
}

// 특정 측이 주어진 칸을 공격하는가 (pseudo-level)
export function squareAttackedBy(
  board: Board,
  target: Square,
  attacker: Side,
): boolean {
  const moves = allPseudoMoves(board, attacker);
  return moves.some((m) => sameSquare(m.to, target));
}

// ---------- 왕 위치 ----------
export function findKing(board: Board, side: Side): Square | null {
  for (let r = 0; r < RANKS; r++) {
    for (let f = 0; f < FILES; f++) {
      const p = board[r * FILES + f];
      if (p && p.type === "king" && p.side === side) return sq(f, r);
    }
  }
  return null;
}

// ---------- 체크 ----------
export function isInCheck(board: Board, side: Side): boolean {
  const king = findKing(board, side);
  if (!king) return false;
  return squareAttackedBy(board, king, opposite(side));
}
