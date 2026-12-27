import "dotenv/config";
import { clanCommand } from "./services/clanCommands.js";
import { receiveReward } from "./services/rewardAudit.js";
import http from "http";
import express from "express";
import cors from "cors";
import { Server } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { initFirebase, isFirebaseReady } from "./services/firebase.js";
import { LobbyRoom } from "./rooms/LobbyRoom.js";
import { DuelRoom } from "./rooms/DuelRoom.js";

const PORT = Number(process.env.PORT || 2567);

initFirebase();

const app = express();
app.use(cors());
app.use(express.json());
if (process.env.CLAN_COMMANDS === "1") app.post("/clan/command", clanCommand);
if (process.env.ADMOB_REWARDED_UNIT) app.get("/admob/ssv", receiveReward);

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "sudokumap-duel-server",
    firebaseReady: isFirebaseReady(),
    rooms: ["lobby", "duel"],
    uptimeSec: Math.floor(process.uptime()),
    serverTimeMs: Date.now(),
  });
});

const httpServer = http.createServer(app);

const gameServer = new Server({
  transport: new WebSocketTransport({
    server: httpServer,
    pingInterval: 10000,
    pingMaxRetries: 3,
  }),
});

gameServer.define("lobby", LobbyRoom);
gameServer.define("duel", DuelRoom);

gameServer.listen(PORT, "0.0.0.0").then(() => {
  console.log(`[SudokuMap DuelServer] :${PORT} portunda hazır (lobby + duel).`);
}).catch((err) => {
  console.error("[SudokuMap DuelServer] Başlatma hatası:", err);
  process.exit(1);
});

export { gameServer };
