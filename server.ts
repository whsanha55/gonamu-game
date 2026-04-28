import { createServer } from "http";
import { parse } from "url";
import next from "next";
import { WebSocketServer, type WebSocket } from "ws";
import { RoomStore } from "@/lib/ws/room-store";
import { ConnectionManager } from "@/lib/ws/connection-manager";

const dev = process.env.NODE_ENV !== "production";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  const roomStore = new RoomStore();
  const connectionManager = new ConnectionManager(roomStore);

  const wss = new WebSocketServer({ noServer: true });
  const nextUpgrade = app.getUpgradeHandler();

  server.on("upgrade", (req, socket, head) => {
    const { pathname } = parse(req.url!, true);
    if (pathname === "/api/ws") {
      wss.handleUpgrade(req, socket, head, (ws: WebSocket) => {
        wss.emit("connection", ws, req);
      });
    } else {
      nextUpgrade(req, socket, head);
    }
  });

  wss.on("connection", (ws: WebSocket) => {
    connectionManager.handleConnection(ws);
  });

  server.listen(port, () => {
    console.log(`> 서버가 http://localhost:${port} 에서 실행 중`);
    console.log(`> WebSocket: ws://localhost:${port}/api/ws`);
  });

  process.on("SIGTERM", () => {
    roomStore.destroy();
    server.close();
    wss.close();
  });
});
