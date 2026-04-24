import {
  initialBoard,
  movePiece,
  opposite,
  pieceAt,
  sameSquare,
} from "./board.js";
import {
  allPseudoMoves,
  isInCheck,
  pseudoMovesFor,
} from "./moves.js";
import type {
  Board,
  GameState,
  Move,
  Piece,
  Setup,
  Side,
  Square,
} from "./types.js";
import { DEFAULT_SETUP } from "./types.js";

export function newGame(setup: Setup = DEFAULT_SETUP): GameState {
  return {
    setup,
    board: initialBoard(setup),
    turn: setup.firstMove,
    history: [],
    outcome: null,
  };
}

function leavesKingInCheck(board: Board, move: Move, side: Side): boolean {
  const next = movePiece(board, move.from, move.to);
  return isInCheck(next, side);
}

export function legalMovesFrom(state: GameState, from: Square): Move[] {
  if (state.outcome) return [];
  const piece = pieceAt(state.board, from);
  if (!piece || piece.side !== state.turn) return [];
  const pseudo = pseudoMovesFor(state.board, from, piece);
  return pseudo.filter((m) => !leavesKingInCheck(state.board, m, piece.side));
}

export function allLegalMoves(state: GameState): Move[] {
  if (state.outcome) return [];
  const pseudo = allPseudoMoves(state.board, state.turn);
  return pseudo.filter(
    (m) => !leavesKingInCheck(state.board, m, state.turn),
  );
}

export function isLegalMove(state: GameState, move: Move): boolean {
  return legalMovesFrom(state, move.from).some((m) =>
    sameSquare(m.to, move.to),
  );
}

export function makeMove(state: GameState, move: Move): GameState | null {
  if (state.outcome) return null;
  if (!isLegalMove(state, move)) return null;

  const piece = pieceAt(state.board, move.from)!;
  const captured = pieceAt(state.board, move.to);
  const nextBoard = movePiece(state.board, move.from, move.to);
  const nextTurn = opposite(state.turn);

  const nextState: GameState = {
    setup: state.setup,
    board: nextBoard,
    turn: nextTurn,
    history: [...state.history, { piece, move, captured }],
    outcome: null,
  };

  return {
    ...nextState,
    outcome: computeOutcome(nextState),
  };
}

function computeOutcome(state: GameState): GameState["outcome"] {
  const opponentMoves = allLegalMoves(state);
  if (opponentMoves.length > 0) return null;
  if (isInCheck(state.board, state.turn)) {
    return { kind: "checkmate", winner: opposite(state.turn) };
  }
  return { kind: "stalemate", winner: opposite(state.turn) };
}

export function resign(state: GameState, side: Side): GameState {
  if (state.outcome) return state;
  return { ...state, outcome: { kind: "resign", winner: opposite(side) } };
}

// ---------- Move 인코딩 ----------
// 형식: "a3a4" = (file=0, rank=3) → (file=0, rank=4)
// file: a..i = 0..8, rank: 0..9 한 자리.

export const FILE_CHARS = "abcdefghi";

export function fileToChar(f: number): string {
  if (f < 0 || f >= FILE_CHARS.length) throw new Error(`file 범위 밖: ${f}`);
  return FILE_CHARS[f]!;
}

function charToFile(c: string): number {
  const f = FILE_CHARS.indexOf(c);
  if (f < 0) throw new Error(`file 문자 아님: '${c}'`);
  return f;
}

export function encodeMove(m: Move): string {
  return `${fileToChar(m.from.file)}${m.from.rank}${fileToChar(m.to.file)}${m.to.rank}`;
}

export function decodeMove(s: string): Move {
  if (s.length !== 4) throw new Error(`encode된 move는 4글자여야 함: '${s}'`);
  const fromFile = charToFile(s[0]!);
  const fromRank = Number.parseInt(s[1]!, 10);
  const toFile = charToFile(s[2]!);
  const toRank = Number.parseInt(s[3]!, 10);
  if (Number.isNaN(fromRank) || Number.isNaN(toRank)) {
    throw new Error(`rank 파싱 실패: '${s}'`);
  }
  return {
    from: { file: fromFile, rank: fromRank },
    to: { file: toFile, rank: toRank },
  };
}

// ---------- 대국 내보내기 / 불러오기 ----------

export type GameRecord = Readonly<{
  setup: Setup;
  moves: ReadonlyArray<string>;
  outcome: GameState["outcome"];
}>;

export function exportGame(state: GameState): GameRecord {
  return {
    setup: state.setup,
    moves: state.history.map((h) => encodeMove(h.move)),
    outcome: state.outcome,
  };
}

export function importGame(record: GameRecord): GameState {
  let state = newGame(record.setup);
  for (const ms of record.moves) {
    const m = decodeMove(ms);
    const next = makeMove(state, m);
    if (!next) {
      throw new Error(`기보의 수가 불법: '${ms}' (${state.history.length}번째)`);
    }
    state = next;
  }
  return state;
}

// re-exports for convenience
export {
  initialBoard,
  movePiece,
  opposite,
  pieceAt,
  sameSquare,
  setPiece,
  boardToAscii,
  fromAscii,
} from "./board.js";
export { isInCheck, findKing, squareAttackedBy } from "./moves.js";
export type { Board, GameState, Move, Piece, Setup, Side, Square };
