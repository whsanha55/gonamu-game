import type { WebSocket } from "ws";
import { parseClientMessage } from "./protocol";
import { RoomStore } from "./room-store";

export class ConnectionManager {
  private store: RoomStore;

  constructor(store: RoomStore) {
    this.store = store;
  }

  handleConnection(ws: WebSocket): void {
    ws.on("message", (raw) => {
      const msg = parseClientMessage(raw.toString());
      if (!msg) return;

      switch (msg.type) {
        case "join":
          this.handleJoin(ws, msg.code, msg.name, msg.game);
          break;
        case "move":
          this.store.move(ws, msg.move);
          break;
        case "formation":
          this.store.setFormation(ws, msg.chim);
          break;
        case "choose-color":
          this.store.chooseColor(ws, msg.color);
          break;
        case "chat":
          this.store.chat(ws, msg.text);
          break;
        case "resign":
          this.store.resign(ws);
          break;
        case "away":
          this.store.setAway(ws);
          break;
        case "ping":
          this.store.handlePing(ws);
          break;
      }
    });

    ws.on("close", () => {
      this.store.disconnect(ws);
    });

    ws.on("error", () => {
      this.store.disconnect(ws);
    });
  }

  private handleJoin(ws: WebSocket, code: string, name: string, game?: "janggi" | "omok" | "chess"): void {
    const result = this.store.joinRoom(code, name, ws, game);
    if (result.error) {
      ws.send(JSON.stringify({ type: "error", message: result.error }));
      ws.close();
    }
  }
}
