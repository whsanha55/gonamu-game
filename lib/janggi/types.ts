export type Side = "cho" | "han";

export type PieceType =
  | "king"
  | "guard"
  | "elephant"
  | "horse"
  | "chariot"
  | "cannon"
  | "soldier";

export type Piece = Readonly<{ type: PieceType; side: Side }>;

export type Square = Readonly<{ file: number; rank: number }>;

// 내부적으로 flat 1차원 배열(길이 90). 접근은 pieceAt/setPiece 헬퍼로.
export type Board = ReadonlyArray<Piece | null>;

export type Move = Readonly<{ from: Square; to: Square }>;

export type HistoryEntry = Readonly<{
  piece: Piece;
  move: Move;
  captured: Piece | null;
}>;

export type Outcome =
  | Readonly<{ kind: "checkmate"; winner: Side }>
  | Readonly<{ kind: "stalemate"; winner: Side }>
  | Readonly<{ kind: "resign"; winner: Side }>;

/**
 * 한국 장기 포진(차림). 네 가지 조합.
 * 네 글자 = file 1, 2, 6, 7 의 기물 (상=象, 마=馬).
 *
 * 왕이 있는 file 4 기준으로 file 2·6이 '귀'(궁성 옆), file 1·7이 바깥.
 *
 * - "마상상마": 원앙마. 바깥쪽(1,7)에 마 둘, 안쪽(2,6)에 상 둘. 가장 기본.
 * - "상마마상": 양귀마. 양쪽 귀(2,6)에 마가 붙는 공격형.
 * - "마상마상": 귀마(우귀). 오른쪽만 귀에 마.
 * - "상마상마": 귀마(좌귀). 왼쪽만 귀에 마.
 */
export type Chim = "마상상마" | "상마마상" | "마상마상" | "상마상마";

export const CHIM_OPTIONS: ReadonlyArray<Chim> = [
  "마상상마",
  "상마마상",
  "마상마상",
  "상마상마",
];

// UI 표시용 통칭 이름. 4글자 코드 ↔ 전통적 포진명.
export const CHIM_NAMES: Record<Chim, string> = {
  마상상마: "원앙마",
  상마마상: "양귀마",
  마상마상: "우귀마",
  상마상마: "좌귀마",
};

export type Setup = Readonly<{
  han: Chim;
  cho: Chim;
  firstMove: Side;
}>;

export const DEFAULT_SETUP: Setup = {
  han: "마상상마",
  cho: "마상상마",
  firstMove: "han",
};

export type GameState = Readonly<{
  setup: Setup;
  board: Board;
  turn: Side;
  history: ReadonlyArray<HistoryEntry>;
  outcome: Outcome | null;
}>;
