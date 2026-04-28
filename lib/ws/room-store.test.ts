import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
import { RoomStore } from "./room-store";

function mockWs() {
  return { send: vi.fn(), close: vi.fn(), readyState: 1 } as any;
}

/** 양쪽 모두 입장한 방의 포진 선택을 끝내 phase=playing 상태로 만든다.
 *  관습상 한이 먼저 차림을 정한 뒤 초가 정한다. */
function startGame(store: RoomStore, ws1: any, ws2: any): void {
  store.setFormation(ws2, "마상상마"); // han 먼저
  store.setFormation(ws1, "마상상마"); // 그 다음 cho
}

describe("RoomStore", () => {
  let store: RoomStore;

  beforeEach(() => {
    store = new RoomStore();
  });

  afterEach(() => {
    store.destroy();
  });

  describe("createRoom + joinRoom", () => {
    it("code='NEW'로 join하면 방이 생성된다", () => {
      const ws = mockWs();
      const result = store.joinRoom("NEW", "호스트", ws);

      expect(result.error).toBeUndefined();
      expect(result.role).toBe("cho");
      expect(result.roomCode).toMatch(/^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{6}$/);
    });

    it("첫 번째 플레이어는 cho가 된다", () => {
      const ws = mockWs();
      const result = store.joinRoom("NEW", "A", ws);
      expect(result.role).toBe("cho");
    });

    it("두 번째 플레이어는 han이 된다", () => {
      const ws1 = mockWs();
      const ws2 = mockWs();
      const r1 = store.joinRoom("NEW", "A", ws1);

      const result = store.joinRoom(r1.roomCode, "B", ws2);
      expect(result.role).toBe("han");
    });

    it("세 번째 플레이어는 spectator가 된다", () => {
      const ws1 = mockWs();
      const ws2 = mockWs();
      const ws3 = mockWs();
      const r1 = store.joinRoom("NEW", "A", ws1);
      store.joinRoom(r1.roomCode, "B", ws2);

      const result = store.joinRoom(r1.roomCode, "C", ws3);
      expect(result.role).toBe("spectator");
    });

    it("존재하지 않는 코드로 join하면 에러를 반환한다", () => {
      const ws = mockWs();
      const result = store.joinRoom("NOTEXIST", "A", ws);
      expect(result.error).toBe("존재하지 않는 방입니다");
    });
  });

  describe("getRoomState", () => {
    it("두 명이 모였지만 포진 미선택이면 phase=formation이다", () => {
      const ws1 = mockWs();
      const ws2 = mockWs();
      const r1 = store.joinRoom("NEW", "A", ws1);
      store.joinRoom(r1.roomCode, "B", ws2);

      const state = store.getRoomState(r1.roomCode);
      expect(state).not.toBeNull();
      expect(state!.phase).toBe("formation");
    });

    it("양쪽 포진까지 끝나면 phase=playing이다", () => {
      const ws1 = mockWs();
      const ws2 = mockWs();
      const r1 = store.joinRoom("NEW", "A", ws1);
      store.joinRoom(r1.roomCode, "B", ws2);
      startGame(store, ws1, ws2);

      const state = store.getRoomState(r1.roomCode);
      expect(state!.phase).toBe("playing");
      // 한국 장기 관습: 초가 선수
      expect(state!.turn).toBe("cho");
    });

    it("한 선택 전에 초가 포진을 보내면 거부되고 에러 메시지를 받는다", () => {
      const ws1 = mockWs();
      const ws2 = mockWs();
      const r1 = store.joinRoom("NEW", "A", ws1); // ws1 = cho
      store.joinRoom(r1.roomCode, "B", ws2); // ws2 = han

      store.setFormation(ws1, "마상상마");

      const state = store.getRoomState(r1.roomCode);
      expect(state).not.toBeNull();
      if (state && state.game === "janggi") {
        expect(state.formations.cho).toBeNull();
      }
      expect(ws1.send).toHaveBeenCalledWith(
        expect.stringContaining("한의 포진을 먼저"),
      );
    });

    it("한이 먼저 선택하면 초가 그 뒤에 선택할 수 있다", () => {
      const ws1 = mockWs();
      const ws2 = mockWs();
      const r1 = store.joinRoom("NEW", "A", ws1);
      store.joinRoom(r1.roomCode, "B", ws2);

      store.setFormation(ws2, "상마마상");
      let state = store.getRoomState(r1.roomCode);
      expect(state).not.toBeNull();
      if (state && state.game === "janggi") {
        expect(state.formations.han).toBe("상마마상");
        expect(state.formations.cho).toBeNull();
      }

      store.setFormation(ws1, "마상상마");
      state = store.getRoomState(r1.roomCode);
      expect(state).not.toBeNull();
      if (state && state.game === "janggi") {
        expect(state.formations.cho).toBe("마상상마");
      }
    });

    it("한 명만 있으면 phase=waiting이다", () => {
      const ws = mockWs();
      const r1 = store.joinRoom("NEW", "A", ws);

      const state = store.getRoomState(r1.roomCode);
      expect(state!.phase).toBe("waiting");
    });
  });

  describe("초대 코드 생성", () => {
    it("혼동 문자(0,O,1,I,L)가 포함되지 않는다", () => {
      for (let i = 0; i < 100; i++) {
        const ws = mockWs();
        const result = store.joinRoom("NEW", `p${i}`, ws);
        expect(result.roomCode).not.toMatch(/[0O1IL]/);
      }
    });
  });
});

describe("RoomStore — move", () => {
  let store: RoomStore;

  beforeEach(() => {
    store = new RoomStore();
  });

  afterEach(() => {
    store.destroy();
  });

  it("유효한 수를 실행한다", () => {
    const ws1 = mockWs();
    const ws2 = mockWs();
    const r1 = store.joinRoom("NEW", "A", ws1);
    store.joinRoom(r1.roomCode, "B", ws2);
    startGame(store, ws1, ws2);

    // 초 선수: ws1(cho)이 먼저
    store.move(ws1, "b9c7");

    const state = store.getRoomState(r1.roomCode);
    expect(state!.turn).toBe("han");
  });

  it("내 턴이 아닌데 수를 두면 에러 메시지를 보낸다", () => {
    const ws1 = mockWs();
    const ws2 = mockWs();
    const r1 = store.joinRoom("NEW", "A", ws1);
    store.joinRoom(r1.roomCode, "B", ws2);
    startGame(store, ws1, ws2);

    // cho 선수이므로 ws2(han)가 먼저 두면 거부
    store.move(ws2, "b0c2");
    expect(ws2.send).toHaveBeenCalledWith(
      expect.stringContaining("상대 턴입니다"),
    );
  });

  it("관전자가 수를 두면 에러 메시지를 보낸다", () => {
    const ws1 = mockWs();
    const ws2 = mockWs();
    const ws3 = mockWs();
    const r1 = store.joinRoom("NEW", "A", ws1);
    store.joinRoom(r1.roomCode, "B", ws2);
    store.joinRoom(r1.roomCode, "C", ws3);
    startGame(store, ws1, ws2);

    store.move(ws3, "a3a4");
    expect(ws3.send).toHaveBeenCalledWith(
      expect.stringContaining("관전자"),
    );
  });

  it("상대가 없을 때 수를 두면 에러 메시지를 보낸다", () => {
    const ws1 = mockWs();
    const r1 = store.joinRoom("NEW", "A", ws1);

    store.move(ws1, "a3a4");
    expect(ws1.send).toHaveBeenCalledWith(
      expect.stringContaining("상대가 아직 입장하지 않았습니다"),
    );
  });

  it("포진 선택 전에 수를 두면 에러 메시지를 보낸다", () => {
    const ws1 = mockWs();
    const ws2 = mockWs();
    const r1 = store.joinRoom("NEW", "A", ws1);
    store.joinRoom(r1.roomCode, "B", ws2);
    // 포진 선택을 건너뛰고 바로 move
    store.move(ws1, "a6a5");
    expect(ws1.send).toHaveBeenCalledWith(
      expect.stringContaining("포진 선택"),
    );
  });
});

describe("RoomStore — resign", () => {
  let store: RoomStore;

  beforeEach(() => {
    store = new RoomStore();
  });

  afterEach(() => {
    store.destroy();
  });

  it("기권하면 상대가 승리한다", () => {
    const ws1 = mockWs();
    const ws2 = mockWs();
    const r1 = store.joinRoom("NEW", "A", ws1);
    store.joinRoom(r1.roomCode, "B", ws2);

    store.resign(ws1);

    const state = store.getRoomState(r1.roomCode);
    expect(state!.phase).toBe("ended");
    expect(state!.outcome).toEqual({ kind: "resign", winner: "han" });
  });
});

describe("RoomStore — away", () => {
  let store: RoomStore;

  beforeEach(() => {
    vi.useFakeTimers();
    store = new RoomStore();
  });

  afterEach(() => {
    store.destroy();
    vi.useRealTimers();
  });

  it("setAway 시 플레이어가 away 상태가 된다", () => {
    const ws1 = mockWs();
    const ws2 = mockWs();
    const r1 = store.joinRoom("NEW", "A", ws1);
    store.joinRoom(r1.roomCode, "B", ws2);

    store.setAway(ws1);

    const state = store.getRoomState(r1.roomCode);
    expect(state!.players.cho!.away).toBe(true);
  });

  it("ping 수신 시 away 상태가 해제된다", () => {
    const ws1 = mockWs();
    const ws2 = mockWs();
    const r1 = store.joinRoom("NEW", "A", ws1);
    store.joinRoom(r1.roomCode, "B", ws2);

    store.setAway(ws1);
    store.handlePing(ws1);

    const state = store.getRoomState(r1.roomCode);
    expect(state!.players.cho!.away).toBe(false);
  });
});

describe("RoomStore — disconnect & reconnect", () => {
  let store: RoomStore;

  beforeEach(() => {
    vi.useFakeTimers();
    store = new RoomStore();
  });

  afterEach(() => {
    store.destroy();
    vi.useRealTimers();
  });

  it("disconnect 후 30초 내 재접속하면 게임이 계속된다", () => {
    const ws1 = mockWs();
    const ws2 = mockWs();
    const r1 = store.joinRoom("NEW", "A", ws1);
    store.joinRoom(r1.roomCode, "B", ws2);
    startGame(store, ws1, ws2);

    store.disconnect(ws1);

    const ws1New = mockWs();
    const result = store.joinRoom(r1.roomCode, "A", ws1New);
    expect(result.role).toBe("cho");
    expect(result.error).toBeUndefined();

    const state = store.getRoomState(r1.roomCode);
    expect(state!.phase).toBe("playing");
  });

  it("disconnect 후 30초 초과 시 상대가 승리한다", () => {
    const ws1 = mockWs();
    const ws2 = mockWs();
    const r1 = store.joinRoom("NEW", "A", ws1);
    store.joinRoom(r1.roomCode, "B", ws2);

    store.disconnect(ws1);
    vi.advanceTimersByTime(31_000);

    const state = store.getRoomState(r1.roomCode);
    expect(state!.phase).toBe("ended");
    expect(state!.outcome!.winner).toBe("han");
  });
});

describe("RoomStore — omok", () => {
  let store: RoomStore;

  beforeEach(() => {
    store = new RoomStore();
  });

  afterEach(() => {
    store.destroy();
  });

  it("game='omok'으로 방을 생성한다", () => {
    const ws = mockWs();
    const result = store.joinRoom("NEW", "A", ws, "omok");
    expect(result.error).toBeUndefined();
    expect(result.role).toBe("cho");

    const state = store.getRoomState(result.roomCode);
    expect(state!.game).toBe("omok");
  });

  it("오목은 두 명 모이면 바로 phase=playing", () => {
    const ws1 = mockWs();
    const ws2 = mockWs();
    const r1 = store.joinRoom("NEW", "A", ws1, "omok");
    store.joinRoom(r1.roomCode, "B", ws2);

    const state = store.getRoomState(r1.roomCode);
    expect(state!.phase).toBe("playing");
    expect(state!.game).toBe("omok");
  });

  it("오목 착수를 실행한다", () => {
    const ws1 = mockWs();
    const ws2 = mockWs();
    const r1 = store.joinRoom("NEW", "A", ws1, "omok");
    store.joinRoom(r1.roomCode, "B", ws2);

    // cho(흑) 선수
    store.move(ws1, "7,7");

    const state = store.getRoomState(r1.roomCode);
    expect(state).not.toBeNull();
    if (state && state.game === "omok") {
      expect(state.turn).toBe(2); // 백으로 턴 전환
      expect(state.moveCount).toBe(1);
      expect(state.board[7]![7]).toBe(1); // 흑 돌
    }
  });

  it("오목 상대 턴에 착수하면 에러", () => {
    const ws1 = mockWs();
    const ws2 = mockWs();
    const r1 = store.joinRoom("NEW", "A", ws1, "omok");
    store.joinRoom(r1.roomCode, "B", ws2);

    // ws2(han=백)가 먼저 두면 에러
    store.move(ws2, "0,0");
    expect(ws2.send).toHaveBeenCalledWith(
      expect.stringContaining("상대 턴"),
    );
  });

  it("오목 기권하면 상대가 승리한다", () => {
    const ws1 = mockWs();
    const ws2 = mockWs();
    const r1 = store.joinRoom("NEW", "A", ws1, "omok");
    store.joinRoom(r1.roomCode, "B", ws2);

    store.resign(ws1);

    const state = store.getRoomState(r1.roomCode);
    expect(state!.phase).toBe("ended");
  });

  it("오목 관전자는 수를 둘 수 없다", () => {
    const ws1 = mockWs();
    const ws2 = mockWs();
    const ws3 = mockWs();
    const r1 = store.joinRoom("NEW", "A", ws1, "omok");
    store.joinRoom(r1.roomCode, "B", ws2);
    store.joinRoom(r1.roomCode, "C", ws3);

    store.move(ws3, "7,7");
    expect(ws3.send).toHaveBeenCalledWith(
      expect.stringContaining("관전자"),
    );
  });
});
