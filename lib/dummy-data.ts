// lib/dummy-data.ts
import type { GameId } from "./games";

// TODO: #6 친구 모드 이슈에서 실제 방 목록으로 교체
export const DUMMY_OPEN_ROOMS: ReadonlyArray<{
  game: GameId;
  host: string;
  code: string;
  players: number;
}> = [
  { game: "janggi", host: "김장기", code: "ABCD-1234", players: 1 },
  { game: "omok", host: "이오목", code: "EFGH-5678", players: 2 },
  { game: "chess", host: "박체스", code: "IJKL-9012", players: 1 },
  { game: "janggi", host: "최한수", code: "MNOP-3456", players: 2 },
];

// TODO: #7 채팅 시스템 이슈에서 실제 관전 데이터로 교체
export const DUMMY_LIVE_SPECTATORS: ReadonlyArray<{
  game: string;
  player1: string;
  player2: string;
  viewers: number;
}> = [
  { game: "janggi", player1: "한초", player2: "끝수", viewers: 23 },
  { game: "omok", player1: "흑돌", player2: "백돌", viewers: 8 },
  { game: "chess", player1: "킹", player2: "퀸", viewers: 15 },
];

// TODO: #2 장기 보드 이슈에서 실제 기보 데이터로 교체
export const DUMMY_MOVES: ReadonlyArray<{
  turn: number;
  piece: string;
  from: string;
  to: string;
}> = [
  { turn: 1, piece: "車", from: "a1", to: "a2" },
  { turn: 2, piece: "包", from: "b1", to: "b3" },
  { turn: 3, piece: "馬", from: "c1", to: "d3" },
  { turn: 4, piece: "象", from: "e1", to: "f4" },
  { turn: 5, piece: "士", from: "d1", to: "e2" },
];