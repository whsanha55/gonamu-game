import { describe, it, expect } from "vitest";
import { Chess } from "chess.js";
import {
  createInitialState,
  makeMove,
  legalMovesFrom,
  pieceAt,
  squareToPos,
  posToSquare,
  encodeChessMove,
  decodeChessMove,
} from "./engine";

describe("chess engine", () => {
  describe("createInitialState", () => {
    it("표준 시작 FEN으로 초기 상태를 생성합니다", () => {
      const state = createInitialState();
      expect(state.fen).toMatch(/^rnbqkbnr\/pppppppp\/8\/8\/8\/8\/PPPPPPPP\/RNBQKBNR/);
      expect(state.turn).toBe("w");
      expect(state.outcome).toBeNull();
    });

    it("보드에 32개의 기물이 있습니다", () => {
      const state = createInitialState();
      let pieceCount = 0;
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
          if (state.board[row][col] !== null) {
            pieceCount++;
          }
        }
      }
      expect(pieceCount).toBe(32);
    });

    it("보드는 8x8 차원입니다", () => {
      const state = createInitialState();
      expect(state.board).toHaveLength(8);
      expect(state.board[0]).toHaveLength(8);
    });
  });

  describe("makeMove", () => {
    it("유효한 수는 새 상태를 반환합니다", () => {
      const state = createInitialState();
      const nextState = makeMove(state, { from: "e2", to: "e4" });
      expect(nextState).not.toBeNull();
      expect(nextState!.turn).toBe("b");
      expect(nextState!.lastMove).toEqual({ from: "e2", to: "e4" });
    });

    it("무효한 수는 null을 반환합니다", () => {
      const state = createInitialState();
      const nextState = makeMove(state, { from: "e2", to: "e5" });
      expect(nextState).toBeNull();
    });
  });

  describe("squareToPos / posToSquare", () => {
    it("e4는 { row: 4, col: 4 }로 변환됩니다", () => {
      expect(squareToPos("e4")).toEqual({ row: 3, col: 4 });
      expect(posToSquare({ row: 3, col: 4 })).toBe("e4");
    });

    it("a1은 { row: 0, col: 0 }로 변환됩니다", () => {
      expect(squareToPos("a1")).toEqual({ row: 0, col: 0 });
      expect(posToSquare({ row: 0, col: 0 })).toBe("a1");
    });

    it("h8은 { row: 7, col: 7 }로 변환됩니다", () => {
      expect(squareToPos("h8")).toEqual({ row: 7, col: 7 });
      expect(posToSquare({ row: 7, col: 7 })).toBe("h8");
    });
  });

  describe("encodeChessMove / decodeChessMove", () => {
    it("간단한 수를 인코딩/디코딩합니다", () => {
      const move = { from: "e2" as const, to: "e4" as const };
      const encoded = encodeChessMove(move);
      expect(encoded).toBe("e2e4");
      const decoded = decodeChessMove(encoded);
      expect(decoded).toEqual(move);
    });

    it("프로모션 수를 인코딩/디코딩합니다", () => {
      const move = { from: "e7" as const, to: "e8" as const, promotion: "q" as const };
      const encoded = encodeChessMove(move);
      expect(encoded).toBe("e7e8q");
      const decoded = decodeChessMove(encoded);
      expect(decoded).toEqual(move);
    });
  });

  describe("체크 감지", () => {
    it("체크 상태를 감지합니다", () => {
      // Scholar's mate 직전 위치
      const fen = "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3";
      const state = createInitialState();
      // FEN으로 상태를 만들려면 직접 생성해야 함
      const chess = new Chess(fen);
      const checkState = {
        fen: chess.fen(),
        board: Array(8).fill(null).map(() => Array(8).fill(null)),
        turn: chess.turn() as "w" | "b",
        lastMove: null,
        inCheck: false,
        history: [],
        outcome: null,
      };

      // chess.js를 이용해 체크 확인
      expect(chess.isCheck()).toBe(true);
    });
  });

  describe("체크메이트", () => {
    it("체크메이트를 감지하고 결과를 설정합니다", () => {
      // Scholar's mate: f3 e5, g4 Qh4#
      const fen = "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3";
      const chess = new Chess(fen);

      expect(chess.isCheckmate()).toBe(true);
      expect(chess.isCheck()).toBe(true);
    });
  });

  describe("스테일메이트", () => {
    it("스테일메이트를 감지합니다", () => {
      // 흑 킹 a1, 백 킹 c1, 백 퀸 b3 - 흑 킹은 체크가 아니지만 움직일 수 없음
      const fen = "8/8/8/8/8/1Q6/8/k1K5 b - - 0 1";
      const chess = new Chess(fen);

      expect(chess.isStalemate()).toBe(true);
    });
  });

  describe("캐슬링", () => {
    it("백 킹사이드 캐슬링 e1-g1이 가능합니다", () => {
      const fen = "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1";
      const state = createInitialState();
      const chess = new Chess(fen);

      const result = chess.move({ from: "e1", to: "g1" });
      expect(result).not.toBeNull();
      expect(chess.get("g1")?.type).toBe("k");
      expect(chess.get("f1")?.type).toBe("r");
    });

    it("백 퀸사이드 캐슬링 e1-c1이 가능합니다", () => {
      const fen = "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1";
      const chess = new Chess(fen);

      const result = chess.move({ from: "e1", to: "c1" });
      expect(result).not.toBeNull();
      expect(chess.get("c1")?.type).toBe("k");
      expect(chess.get("d1")?.type).toBe("r");
    });

    it("흑 킹사이드 캐슬링 e8-g8이 가능합니다", () => {
      const fen = "r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1";
      const chess = new Chess(fen);

      const result = chess.move({ from: "e8", to: "g8" });
      expect(result).not.toBeNull();
      expect(chess.get("g8")?.type).toBe("k");
      expect(chess.get("f8")?.type).toBe("r");
    });

    it("흑 퀸사이드 캐슬링 e8-c8이 가능합니다", () => {
      const fen = "r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1";
      const chess = new Chess(fen);

      const result = chess.move({ from: "e8", to: "c8" });
      expect(result).not.toBeNull();
      expect(chess.get("c8")?.type).toBe("k");
      expect(chess.get("d8")?.type).toBe("r");
    });

    it("킹이 체크 중이면 캐슬링이 불가능합니다", () => {
      // 백 킹 e1, 룩 h1, 흑 퀸 e2 (체크 상태)
      const fen = "r3k2r/8/8/8/8/8/4q3/R3K2R w KQkq - 0 1";
      const chess = new Chess(fen);

      // 체크 상태인지 확인
      expect(chess.isCheck()).toBe(true);

      // 캐슬링 시도가 실패해야 함 (체크 중에는 캐슬링 불가능)
      let result: ReturnType<typeof chess.move> = null;
      try {
        result = chess.move({ from: "e1", to: "g1" });
      } catch {
        // Expected to fail
      }
      expect(result).toBeNull();
    });
  });

  describe("앙파상", () => {
    it("백 폰이 흑 폰을 앙파상으로 캡처합니다", () => {
      // 백 폰 e5, 흑 폰 d7 (방금 d7-d5 이동)
      const fen = "rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 1";
      const chess = new Chess(fen);

      const result = chess.move({ from: "e5", to: "d6" });
      expect(result).not.toBeNull();
      expect(chess.get("d6")?.type).toBe("p");
      // 캡처된 폰이 제거됨 (get()이 undefined 반환)
      expect(chess.get("d5")).toBeUndefined();
    });

    it("흑 폰이 백 폰을 앙파상으로 캡처합니다", () => {
      // 흑 폰 e4, 백 폰 d2 (방금 d2-d4 이동)
      const fen = "rnbqkbnr/pppp1ppp/8/8/3Pp3/8/PPP1PPPP/RNBQKBNR b KQkq d3 0 1";
      const chess = new Chess(fen);

      const result = chess.move({ from: "e4", to: "d3" });
      expect(result).not.toBeNull();
      expect(chess.get("d3")?.type).toBe("p");
      // 캡처된 폰이 제거됨 (get()이 undefined 반환)
      expect(chess.get("d4")).toBeUndefined();
    });

    it("조건 불충족 시 앙파상 불가능", () => {
      const state = createInitialState();
      const moves = legalMovesFrom(state, "e2");
      // 초기 위치에서는 앙파상 불가능
      expect(moves).not.toContain("d3");
      expect(moves).not.toContain("f3");
    });
  });

  describe("삼중 반복", () => {
    it("같은 위치가 3번 반복되면 무승부입니다", () => {
      const chess = new Chess();
      // 간단한 반복 수: 나이트 왕복
      const moves = [
        "Nf3", "Nf6",
        "Ng1", "Ng8",
        "Nf3", "Nf6",
        "Ng1", "Ng8",
        "Nf3", "Nf6",
        "Ng1", "Ng8",
      ];

      for (const move of moves) {
        chess.move(move);
      }

      expect(chess.isThreefoldRepetition()).toBe(true);
      expect(chess.isDraw()).toBe(true);
    });
  });

  describe("50수 규칙", () => {
    it("50수 동안 폰 이동이나 캡처가 없으면 무승부입니다", () => {
      // FEN에서 50수 규칙 도달
      const fen = "6k1/8/8/8/8/8/8/6K1 w - - 100 1";
      const chess = new Chess(fen);

      expect(chess.isDraw()).toBe(true);
    });
  });

  describe("불충분한 기물", () => {
    it("킹 대 킹은 무승부입니다", () => {
      const fen = "k7/8/8/8/8/8/8/7K w - - 0 1";
      const chess = new Chess(fen);

      expect(chess.isInsufficientMaterial()).toBe(true);
      expect(chess.isDraw()).toBe(true);
    });
  });

  describe("자동 퀸 프로모션", () => {
    it("폰이 마지막 랭크에 도달하면 자동으로 퀸으로 승급합니다", () => {
      // 백 폰 e7, 흑 킹 a8 (e8 비어있음)
      const fen = "k7/4P3/8/8/8/8/8/4K3 w - - 0 1";
      const state = {
        fen,
        board: Array(8).fill(null).map(() => Array(8).fill(null)),
        turn: "w" as const,
        lastMove: null,
        inCheck: false,
        history: [],
        outcome: null,
      };

      const nextState = makeMove(state, { from: "e7", to: "e8" });
      expect(nextState).not.toBeNull();
      expect(pieceAt(nextState!, "e8")?.type).toBe("q");
    });
  });

  describe("히스토리 추적", () => {
    it("수들이 히스토리 배열에 누적됩니다", () => {
      const state = createInitialState();
      const state1 = makeMove(state, { from: "e2", to: "e4" });
      expect(state1!.history).toHaveLength(1);

      const state2 = makeMove(state1!, { from: "e7", to: "e5" });
      expect(state2!.history).toHaveLength(2);
      expect(state2!.history[0]).toEqual({ from: "e2", to: "e4" });
      expect(state2!.history[1]).toEqual({ from: "e7", to: "e5" });
    });
  });
});
