import type { Board, Chim, Piece, Setup, Side, Square } from "./types.js";
import { DEFAULT_SETUP } from "./types.js";

export const FILES = 9;
export const RANKS = 10;
export const BOARD_SIZE = FILES * RANKS;

export function sq(file: number, rank: number): Square {
  return { file, rank };
}

export function inBounds(s: Square): boolean {
  return s.file >= 0 && s.file < FILES && s.rank >= 0 && s.rank < RANKS;
}

export function sameSquare(a: Square, b: Square): boolean {
  return a.file === b.file && a.rank === b.rank;
}

export function indexOf(s: Square): number {
  return s.rank * FILES + s.file;
}

export function fromIndex(i: number): Square {
  return { file: i % FILES, rank: Math.floor(i / FILES) };
}

export function pieceAt(board: Board, s: Square): Piece | null {
  if (!inBounds(s)) return null;
  return board[indexOf(s)] ?? null;
}

// 얕은 배열 복사 한 번 + 한 칸 수정. O(90) allocation.
export function setPiece(board: Board, s: Square, piece: Piece | null): Board {
  const next = board.slice() as (Piece | null)[];
  next[indexOf(s)] = piece;
  return next;
}

// 두 칸을 한 번에 수정 (이동 전용, 할당 한 번)
export function movePiece(board: Board, from: Square, to: Square): Board {
  const next = board.slice() as (Piece | null)[];
  const p = next[indexOf(from)] ?? null;
  next[indexOf(from)] = null;
  next[indexOf(to)] = p;
  return next;
}

export function emptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () => null);
}

// 궁성: han = rank 0..2, cho = rank 7..9, file 3..5
export function isInPalace(s: Square, side: Side): boolean {
  if (s.file < 3 || s.file > 5) return false;
  if (side === "han") return s.rank >= 0 && s.rank <= 2;
  return s.rank >= 7 && s.rank <= 9;
}

// 궁성 대각선 선이 지나는 칸. 두 궁성 각각 5개씩.
const PALACE_DIAG_POINTS: ReadonlyArray<Square> = [
  // han
  { file: 3, rank: 0 },
  { file: 5, rank: 0 },
  { file: 4, rank: 1 },
  { file: 3, rank: 2 },
  { file: 5, rank: 2 },
  // cho
  { file: 3, rank: 7 },
  { file: 5, rank: 7 },
  { file: 4, rank: 8 },
  { file: 3, rank: 9 },
  { file: 5, rank: 9 },
];

export function isOnPalaceDiagonal(s: Square): boolean {
  return PALACE_DIAG_POINTS.some((p) => sameSquare(p, s));
}

const ADJACENT_DIAG_PAIRS: ReadonlyArray<readonly [Square, Square]> = [
  [sq(3, 0), sq(4, 1)],
  [sq(5, 0), sq(4, 1)],
  [sq(3, 2), sq(4, 1)],
  [sq(5, 2), sq(4, 1)],
  [sq(3, 7), sq(4, 8)],
  [sq(5, 7), sq(4, 8)],
  [sq(3, 9), sq(4, 8)],
  [sq(5, 9), sq(4, 8)],
];

export function areAdjacentOnPalaceDiagonal(a: Square, b: Square): boolean {
  return ADJACENT_DIAG_PAIRS.some(
    ([x, y]) =>
      (sameSquare(a, x) && sameSquare(b, y)) ||
      (sameSquare(a, y) && sameSquare(b, x)),
  );
}

export function palaceDiagonalPath(a: Square, b: Square): Square[] | null {
  if (sameSquare(a, b)) return null;
  if (!isOnPalaceDiagonal(a) || !isOnPalaceDiagonal(b)) return null;
  const df = b.file - a.file;
  const dr = b.rank - a.rank;
  if (Math.abs(df) !== Math.abs(dr)) return null;
  const stepF = Math.sign(df);
  const stepR = Math.sign(dr);
  const path: Square[] = [];
  for (let i = 1; i < Math.abs(df); i++) {
    const mid = sq(a.file + stepF * i, a.rank + stepR * i);
    if (!isOnPalaceDiagonal(mid)) return null;
    path.push(mid);
  }
  return path;
}

// ---------- 포진 → 맨 뒷줄 배치 ----------

function chimToBackRank(chim: Chim): ReadonlyArray<Piece["type"] | null> {
  // chim 네 글자 = file 1, 2, 6, 7
  const ch: Record<string, Piece["type"]> = { 상: "elephant", 마: "horse" };
  const f1 = ch[chim[0]!]!;
  const f2 = ch[chim[1]!]!;
  const f6 = ch[chim[2]!]!;
  const f7 = ch[chim[3]!]!;
  return [
    "chariot", // 0
    f1,
    f2,
    "guard", // 3
    null, // 4 (왕은 한 칸 앞)
    "guard", // 5
    f6,
    f7,
    "chariot", // 8
  ];
}

export function initialBoard(setup: Setup = DEFAULT_SETUP): Board {
  const b: (Piece | null)[] = Array.from({ length: BOARD_SIZE }, () => null);
  const put = (f: number, r: number, p: Piece) => {
    b[r * FILES + f] = p;
  };

  // han (위쪽)
  const hanBack = chimToBackRank(setup.han);
  for (let f = 0; f < FILES; f++) {
    const t = hanBack[f];
    if (t) put(f, 0, { type: t, side: "han" });
  }
  put(4, 1, { type: "king", side: "han" });
  put(1, 2, { type: "cannon", side: "han" });
  put(7, 2, { type: "cannon", side: "han" });
  for (const f of [0, 2, 4, 6, 8]) {
    put(f, 3, { type: "soldier", side: "han" });
  }

  // cho (아래쪽)
  const choBack = chimToBackRank(setup.cho);
  for (let f = 0; f < FILES; f++) {
    const t = choBack[f];
    if (t) put(f, 9, { type: t, side: "cho" });
  }
  put(4, 8, { type: "king", side: "cho" });
  put(1, 7, { type: "cannon", side: "cho" });
  put(7, 7, { type: "cannon", side: "cho" });
  for (const f of [0, 2, 4, 6, 8]) {
    put(f, 6, { type: "soldier", side: "cho" });
  }

  return b;
}

export function forwardRank(side: Side): number {
  return side === "han" ? +1 : -1;
}

export function opposite(side: Side): Side {
  return side === "han" ? "cho" : "han";
}

// ---------- ASCII 직렬화·역직렬화 ----------

const PIECE_TO_GLYPH: Record<Piece["type"], string> = {
  king: "K",
  guard: "G",
  elephant: "E",
  horse: "H",
  chariot: "R",
  cannon: "C",
  soldier: "S",
};

const GLYPH_TO_TYPE: Record<string, Piece["type"]> = {
  K: "king",
  G: "guard",
  E: "elephant",
  H: "horse",
  R: "chariot",
  C: "cannon",
  S: "soldier",
};

function pieceGlyph(p: Piece | null): string {
  if (!p) return ".";
  const g = PIECE_TO_GLYPH[p.type];
  return p.side === "han" ? g : g.toLowerCase();
}

export function boardToAscii(board: Board): string {
  const rows: string[] = [];
  for (let r = 0; r < RANKS; r++) {
    const row: string[] = [];
    for (let f = 0; f < FILES; f++) {
      row.push(pieceGlyph(board[r * FILES + f] ?? null));
    }
    rows.push(row.join(" "));
  }
  return rows.join("\n");
}

/**
 * ASCII 보드 파서.
 * 대문자=han, 소문자=cho, "."=빈칸. 토큰 사이 공백, 줄 사이 개행.
 * 10행 × 9열. 공백·탭 무시, 앞뒤 공백 허용.
 *
 * 예:
 *   R H E G . G E H R
 *   . . . . K . . . .
 *   . C . . . . . C .
 *   S . S . S . S . S
 *   . . . . . . . . .
 *   . . . . . . . . .
 *   s . s . s . s . s
 *   . c . . . . . c .
 *   . . . . k . . . .
 *   r h e g . g e h r
 */
export function fromAscii(input: string): Board {
  const lines = input
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length !== RANKS) {
    throw new Error(`fromAscii: ${RANKS}개 행이 필요합니다 (받음: ${lines.length})`);
  }
  const board: (Piece | null)[] = Array.from({ length: BOARD_SIZE }, () => null);
  for (let r = 0; r < RANKS; r++) {
    const tokens = lines[r]!.split(/\s+/);
    if (tokens.length !== FILES) {
      throw new Error(
        `fromAscii: 행 ${r}에 ${FILES}개 토큰 필요 (받음: ${tokens.length})`,
      );
    }
    for (let f = 0; f < FILES; f++) {
      const g = tokens[f]!;
      if (g === ".") continue;
      const upper = g.toUpperCase();
      const type = GLYPH_TO_TYPE[upper];
      if (!type) {
        throw new Error(`fromAscii: 알 수 없는 글리프 '${g}' (rank=${r} file=${f})`);
      }
      const side: Side = g === upper ? "han" : "cho";
      board[r * FILES + f] = { type, side };
    }
  }
  return board;
}
