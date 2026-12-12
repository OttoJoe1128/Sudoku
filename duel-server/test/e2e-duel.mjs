import http from "http";
import express from "express";
import cors from "cors";
import WebSocket from "ws";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client } from "colyseus.js";
import { LobbyRoom } from "../dist/rooms/LobbyRoom.js";
import { DuelRoom } from "../dist/rooms/DuelRoom.js";
import { DuelState } from "../dist/schema/DuelState.js";

globalThis.WebSocket = WebSocket;

process.env.NODE_ENV = "test";
process.env.ALLOW_TEST_AUTH = "1";

// Patch colyseus 0.18 controller response format for colyseus.js 0.16 client compatibility
const originalInvoke = matchMaker.controller.invokeMethod.bind(matchMaker.controller);
matchMaker.controller.invokeMethod = async function (...args) {
  const res = await originalInvoke(...args);
  if (res && res.roomId && res.name && !res.room) {
    res.room = { name: res.name, roomId: res.roomId, processId: res.processId };
  }
  return res;
};

function getSudokuCellAnalysis(initialPuzzle, r, c) {
  const used = new Set();
  for (let i = 0; i < 9; i++) {
    if (initialPuzzle[r][i] !== 0) used.add(initialPuzzle[r][i]);
    if (initialPuzzle[i][c] !== 0) used.add(initialPuzzle[i][c]);
  }
  const boxR = Math.floor(r / 3) * 3;
  const boxC = Math.floor(c / 3) * 3;
  for (let dr = 0; dr < 3; dr++) {
    for (let dc = 0; dc < 3; dc++) {
      const val = initialPuzzle[boxR + dr][boxC + dc];
      if (val !== 0) used.add(val);
    }
  }
  const candidates = [];
  for (let val = 1; val <= 9; val++) {
    if (!used.has(val)) candidates.push(val);
  }
  return { candidates, usedArray: Array.from(used) };
}

class RoomWrapper {
  constructor(room) {
    this.room = room;
    this.messages = [];
    this.listeners = new Map();

    const types = [
      "PRESENCE_SNAPSHOT",
      "INVITE_SENT",
      "INVITE_RECEIVED",
      "INVITE_CANCELLED",
      "INVITE_ACCEPTED",
      "BOARD_SYNC",
      "CELL_RESULT",
      "DUEL_STARTED",
      "DUEL_FINISHED",
    ];

    for (const type of types) {
      room.onMessage(type, (data) => {
        const item = { type, data, consumed: false };
        this.messages.push(item);

        const list = this.listeners.get(type) || [];
        for (let i = 0; i < list.length; i++) {
          const cb = list[i];
          if (cb(data)) {
            item.consumed = true;
            list.splice(i, 1);
            break;
          }
        }
      });
    }
  }

  waitForMessage(type, timeoutMs = 10000) {
    return this.waitForMessageMatching(type, () => true, timeoutMs);
  }

  waitForMessageMatching(type, predicate, timeoutMs = 10000) {
    const existingIdx = this.messages.findIndex((m) => m.type === type && !m.consumed && predicate(m.data));
    if (existingIdx !== -1) {
      this.messages[existingIdx].consumed = true;
      return Promise.resolve(this.messages[existingIdx].data);
    }

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error(`Timeout (${timeoutMs}ms) waiting for matching message '${type}' in room ${this.room.roomId}`));
      }, timeoutMs);

      const list = this.listeners.get(type) || [];
      const cb = (data) => {
        if (predicate(data)) {
          clearTimeout(timer);
          resolve(data);
          return true;
        }
        return false;
      };
      list.push(cb);
      this.listeners.set(type, list);
    });
  }

  send(type, message) {
    this.room.send(type, message);
  }

  get state() {
    return this.room.state;
  }

  get roomId() {
    return this.room.roomId;
  }

  get reconnectionToken() {
    return this.room.reconnectionToken;
  }

  leave() {
    return this.room.leave();
  }
}

function waitForStateChange(roomWrapper, predicate, timeoutMs = 10000) {
  const room = roomWrapper.room || roomWrapper;
  return new Promise((resolve, reject) => {
    if (room.state && predicate(room.state)) {
      resolve();
      return;
    }
    const timer = setTimeout(() => {
      reject(new Error(`Timeout (${timeoutMs}ms) waiting for state predicate in room ${room.roomId}`));
    }, timeoutMs);

    const cb = (state) => {
      if (predicate(state)) {
        clearTimeout(timer);
        resolve();
      }
    };
    room.onStateChange(cb);
  });
}

async function runE2ETests() {
  console.log("\n===========================================================");
  console.log("🚀 Colyseus Gerçek 2 Oyunculu E2E Entegrasyon Testi Başlatılıyor...");
  console.log("===========================================================\n");

  const app = express();
  app.use(cors());
  app.use(express.json());

  const httpServer = http.createServer(app);
  const gameServer = new Server({
    transport: new WebSocketTransport({
      server: httpServer,
    }),
  });

  gameServer.define("lobby", LobbyRoom);
  gameServer.define("duel", DuelRoom);

  await gameServer.listen(0, "127.0.0.1");

  const port = httpServer.address().port;
  const serverUrl = `ws://127.0.0.1:${port}`;
  console.log(`[Sunucu] Colyseus test sunucusu :${port} portunda dinliyor.`);

  const clientA = new Client(serverUrl);
  const clientB = new Client(serverUrl);

  try {
    // -------------------------------------------------------------
    // SENARYO 1: Anlık Presence
    // -------------------------------------------------------------
    console.log("\n▶ SENARYO 1: Anlık Presence");
    const rawLobbyA = await clientA.joinOrCreate("lobby", { token: "test_uid:playerA:Oyuncu A" });
    const lobbyA = new RoomWrapper(rawLobbyA);

    const rawLobbyB = await clientB.joinOrCreate("lobby", { token: "test_uid:playerB:Oyuncu B" });
    const lobbyB = new RoomWrapper(rawLobbyB);

    const isBothOnline = (list) =>
      Array.isArray(list) &&
      list.some((u) => u.uid === "playerA" && u.status === "online") &&
      list.some((u) => u.uid === "playerB" && u.status === "online");

    const snapAPromise = lobbyA.waitForMessageMatching("PRESENCE_SNAPSHOT", isBothOnline);
    const snapBPromise = lobbyB.waitForMessageMatching("PRESENCE_SNAPSHOT", isBothOnline);

    lobbyA.send("GET_ONLINE_USERS");
    lobbyB.send("GET_ONLINE_USERS");

    const snapA = await snapAPromise;
    const snapB = await snapBPromise;

    const findAInA = snapA.find((u) => u.uid === "playerA" && u.status === "online");
    const findBInA = snapA.find((u) => u.uid === "playerB" && u.status === "online");
    const findAInB = snapB.find((u) => u.uid === "playerA" && u.status === "online");
    const findBInB = snapB.find((u) => u.uid === "playerB" && u.status === "online");

    if (!findAInA || !findBInA || !findAInB || !findBInB) {
      throw new Error(`Presence doğrulaması başarısız! SnapshotA: ${JSON.stringify(snapA)}`);
    }
    console.log("  ✔ [GEÇTİ] Oyuncu A ve Oyuncu B `lobby` odasına girdi, ikisi de birbirini `online` gördü.");

    // -------------------------------------------------------------
    // SENARYO 2: Davet Gönderme & Gerçek İptal (INVITE_SENT -> CANCEL_INVITE)
    // -------------------------------------------------------------
    console.log("\n▶ SENARYO 2: Davet Gönderme & Gerçek İptal (INVITE_SENT -> CANCEL_INVITE)");
    lobbyA.send("SEND_INVITE", { targetUid: "playerB", difficulty: "orta", timeLimitSec: 180 });

    const sent1 = await lobbyA.waitForMessage("INVITE_SENT");
    const recv1 = await lobbyB.waitForMessage("INVITE_RECEIVED");

    if (!sent1.inviteId || sent1.inviteId !== recv1.inviteId) {
      throw new Error(`inviteId eşleşmedi. Sent: ${sent1.inviteId}, Recv: ${recv1.inviteId}`);
    }

    lobbyA.send("CANCEL_INVITE", { inviteId: sent1.inviteId });

    const cancel1 = await lobbyB.waitForMessage("INVITE_CANCELLED");
    if (cancel1.inviteId !== sent1.inviteId) {
      throw new Error(`İptal edilen inviteId eşleşmedi: ${cancel1.inviteId}`);
    }
    console.log(`  ✔ [GEÇTİ] Oyuncu A davet attı (inviteId: ${sent1.inviteId}), B aldı, A CANCEL_INVITE gönderdi ve B INVITE_CANCELLED aldı.`);

    // -------------------------------------------------------------
    // SENARYO 3: Kabul & Eşleşme
    // -------------------------------------------------------------
    console.log("\n▶ SENARYO 3: Kabul & Eşleşme");
    lobbyA.send("SEND_INVITE", { targetUid: "playerB", difficulty: "orta", timeLimitSec: 180 });

    const sent2 = await lobbyA.waitForMessage("INVITE_SENT");
    await lobbyB.waitForMessage("INVITE_RECEIVED");

    lobbyB.send("RESPOND_INVITE", { inviteId: sent2.inviteId, accept: true });

    const acceptedA = await lobbyA.waitForMessage("INVITE_ACCEPTED");
    const acceptedB = await lobbyB.waitForMessage("INVITE_ACCEPTED");

    if (!acceptedA.roomId || acceptedA.roomId !== acceptedB.roomId || acceptedA.matchId !== acceptedB.matchId) {
      throw new Error(`Matchmaking eşleşmedi. A: ${acceptedA.roomId}, B: ${acceptedB.roomId}`);
    }

    const isBothInDuel = (list) =>
      Array.isArray(list) &&
      list.some((u) => u.uid === "playerA" && u.status === "in_duel") &&
      list.some((u) => u.uid === "playerB" && u.status === "in_duel");

    const snapInDuelPromise = lobbyA.waitForMessageMatching("PRESENCE_SNAPSHOT", isBothInDuel);
    lobbyA.send("GET_ONLINE_USERS");
    const snapInDuel = await snapInDuelPromise;

    const playerAInDuel = snapInDuel.find((u) => u.uid === "playerA" && u.status === "in_duel");
    const playerBInDuel = snapInDuel.find((u) => u.uid === "playerB" && u.status === "in_duel");

    if (!playerAInDuel || !playerBInDuel) {
      throw new Error(`Lobi durumları 'in_duel' olmadı: ${JSON.stringify(snapInDuel)}`);
    }
    console.log(`  ✔ [GEÇTİ] Davet kabul edildi, ikisi de aynı roomId (${acceptedA.roomId}) ve matchId (${acceptedA.matchId}) aldı. Lobi durumları 'in_duel' oldu.`);

    // -------------------------------------------------------------
    // SENARYO 4: BOARD_SYNC + Ready-Check + 3-2-1 Geri Sayım + Eşzamanlı Kronometre
    // -------------------------------------------------------------
    console.log("\n▶ SENARYO 4: BOARD_SYNC + Ready-Check + 3-2-1 Geri Sayım + Kronometre");
    const roomId1 = acceptedA.roomId;

    const rawDuelA1 = await clientA.joinById(roomId1, { token: "test_uid:playerA:Oyuncu A" }, DuelState);
    const duelA1 = new RoomWrapper(rawDuelA1);

    const rawDuelB1 = await clientB.joinById(roomId1, { token: "test_uid:playerB:Oyuncu B" }, DuelState);
    const duelB1 = new RoomWrapper(rawDuelB1);

    const syncA = await duelA1.waitForMessage("BOARD_SYNC");
    const syncB = await duelB1.waitForMessage("BOARD_SYNC");

    if (!syncA.initialPuzzle || syncA.initialPuzzle.length !== 9) {
      throw new Error("9x9 initialPuzzle alınamadı.");
    }
    if (JSON.stringify(syncA.initialPuzzle) !== JSON.stringify(syncB.initialPuzzle)) {
      throw new Error("A ve B için initialPuzzle birebir aynı değil!");
    }

    if (duelA1.state.phase !== "WAITING_READY") {
      throw new Error(`Başlangıç fazı WAITING_READY değil: ${duelA1.state.phase}`);
    }

    duelA1.send("CLIENT_READY");
    duelB1.send("CLIENT_READY");

    await waitForStateChange(duelA1, (s) => s.phase === "COUNTDOWN");
    console.log("  -> Odada 3-2-1 COUNTDOWN başladı.");

    await duelA1.waitForMessage("DUEL_STARTED");
    await duelB1.waitForMessage("DUEL_STARTED");
    await waitForStateChange(duelA1, (s) => s.phase === "PLAYING");

    await new Promise((r) => setTimeout(r, 600));

    if (duelA1.state.elapsedMs <= 0 || duelA1.state.remainingMs >= duelA1.state.durationMs) {
      throw new Error(`Kronometre akmıyor. elapsedMs: ${duelA1.state.elapsedMs}, remainingMs: ${duelA1.state.remainingMs}`);
    }
    console.log(`  ✔ [GEÇTİ] BOARD_SYNC alındı, CLIENT_READY sonrası COUNTDOWN -> PLAYING geçişi yapıldı. Kronometre akar vaziyette (elapsedMs: ${duelA1.state.elapsedMs}ms).`);

    // -------------------------------------------------------------
    // SENARYO 5: Doğru Hamle + 3 Hak Kuralı ve 4. Hatada Bitiş
    // -------------------------------------------------------------
    console.log("\n▶ SENARYO 5: Doğru Hamle + 3 Hak Kuralı ve 4. Hatada Bitiş");
    const initialPuzzle = syncA.initialPuzzle;

    // Find empty cells sorted by candidates count
    const emptyCells = [];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (initialPuzzle[r][c] === 0) {
          const analysis = getSudokuCellAnalysis(initialPuzzle, r, c);
          emptyCells.push({ r, c, ...analysis });
        }
      }
    }

    emptyCells.sort((a, b) => a.candidates.length - b.candidates.length);

    const cell1 = emptyCells[0];
    const cell2 = emptyCells[1];

    // Try candidate values for cell1 with Player A until correct
    let correctValCell1 = 0;
    for (const val of cell1.candidates) {
      duelA1.send("SUBMIT_CELL", { row: cell1.r, col: cell1.c, value: val });
      const res = await duelA1.waitForMessage("CELL_RESULT");
      if (res.correct) {
        correctValCell1 = val;
        if (res.progressPercent <= 0) {
          throw new Error(`Doğru hamle sonrası progressPercent > 0 olmalıydı: ${res.progressPercent}`);
        }
        console.log(`  -> Oyuncu A doğru hücreyi girdi (row:${cell1.r}, col:${cell1.c}, val:${val}) -> progressPercent: ${res.progressPercent}%`);
        break;
      }
    }

    if (correctValCell1 === 0) {
      throw new Error("Senaryo 5 Başarısız: Cell1 için doğru sayı bulunamadı.");
    }

    // Use a guaranteed wrong value for cell2 using cell2.usedArray
    const wrongValCell2 = cell2.usedArray[0];

    // 1st mistake by B
    duelB1.send("SUBMIT_CELL", { row: cell2.r, col: cell2.c, value: wrongValCell2 });
    const res1 = await duelB1.waitForMessage("CELL_RESULT");
    console.log(`  -> Oyuncu B 1. hatayı yaptı (${wrongValCell2}). remainingLives: ${res1.remainingLives}, mistakes: ${res1.mistakes}`);
    if (res1.remainingLives !== 2 || res1.mistakes !== 1) {
      throw new Error(`1. hatada remainingLives=2, mistakes=1 olmalı. Aldık: lives=${res1.remainingLives}, mistakes=${res1.mistakes}`);
    }
    if (duelB1.state.phase !== "PLAYING") {
      throw new Error("1. hatada oyun bitti!");
    }

    // 2nd mistake by B
    duelB1.send("SUBMIT_CELL", { row: cell2.r, col: cell2.c, value: wrongValCell2 });
    const res2 = await duelB1.waitForMessage("CELL_RESULT");
    console.log(`  -> Oyuncu B 2. hatayı yaptı. remainingLives: ${res2.remainingLives}, mistakes: ${res2.mistakes}`);
    if (res2.remainingLives !== 1 || res2.mistakes !== 2) {
      throw new Error("2. hatada remainingLives=1, mistakes=2 olmalı.");
    }
    if (duelB1.state.phase !== "PLAYING") {
      throw new Error("2. hatada oyun bitti!");
    }

    // 3rd mistake by B
    duelB1.send("SUBMIT_CELL", { row: cell2.r, col: cell2.c, value: wrongValCell2 });
    const res3 = await duelB1.waitForMessage("CELL_RESULT");
    console.log(`  -> Oyuncu B 3. hatayı yaptı. remainingLives: ${res3.remainingLives}, mistakes: ${res3.mistakes}`);
    if (res3.remainingLives !== 0 || res3.mistakes !== 3) {
      throw new Error("3. hatada remainingLives=0, mistakes=3 olmalı.");
    }
    if (duelB1.state.phase !== "PLAYING") {
      throw new Error(`3. hatada oyun bitmemeliydi! Faz: ${duelB1.state.phase}`);
    }

    // 4th mistake by B -> DUEL_FINISHED (winnerUid === "playerA", finishReason === "MISTAKES")
    duelB1.send("SUBMIT_CELL", { row: cell2.r, col: cell2.c, value: wrongValCell2 });

    const finishA1 = await duelA1.waitForMessage("DUEL_FINISHED");
    const finishB1 = await duelB1.waitForMessage("DUEL_FINISHED");

    if (finishA1.winnerUid !== "playerA" || finishA1.finishReason !== "MISTAKES") {
      throw new Error(`4. hatada winnerUid=playerA, finishReason=MISTAKES bekleniyordu. Aldık: winner=${finishA1.winnerUid}, reason=${finishA1.finishReason}`);
    }
    if (finishB1.winnerUid !== "playerA" || finishB1.finishReason !== "MISTAKES") {
      throw new Error("Player B için DUEL_FINISHED uyuşmuyor.");
    }
    console.log("  ✔ [GEÇTİ] A doğru hamlede progress aldı: % > 0. B 3 hatada remainingLives=0 ile oynamaya devam etti, 4. hatada MISTAKES ile Oyuncu A kazandı.");

    // -------------------------------------------------------------
    // SENARYO 6: Kopma & 30 sn Geri Bağlanma + Pes (FORFEIT)
    // -------------------------------------------------------------
    console.log("\n▶ SENARYO 6: Kopma & 30 sn Geri Bağlanma + Pes (FORFEIT)");
    lobbyA.send("SET_STATUS", { status: "online" });
    lobbyB.send("SET_STATUS", { status: "online" });
    await new Promise((r) => setTimeout(r, 100));

    lobbyA.send("SEND_INVITE", { targetUid: "playerB", difficulty: "orta", timeLimitSec: 180 });
    const sent3 = await lobbyA.waitForMessage("INVITE_SENT");
    await lobbyB.waitForMessage("INVITE_RECEIVED");

    lobbyB.send("RESPOND_INVITE", { inviteId: sent3.inviteId, accept: true });

    const accepted2A = await lobbyA.waitForMessage("INVITE_ACCEPTED");
    await lobbyB.waitForMessage("INVITE_ACCEPTED");

    const match2RoomId = accepted2A.roomId;

    const rawDuelA2 = await clientA.joinById(match2RoomId, { token: "test_uid:playerA:Oyuncu A" }, DuelState);
    const duelA2 = new RoomWrapper(rawDuelA2);

    const rawDuelB2 = await clientB.joinById(match2RoomId, { token: "test_uid:playerB:Oyuncu B" }, DuelState);
    const duelB2 = new RoomWrapper(rawDuelB2);

    await duelA2.waitForMessage("BOARD_SYNC");
    await duelB2.waitForMessage("BOARD_SYNC");

    duelA2.send("CLIENT_READY");
    duelB2.send("CLIENT_READY");

    await duelA2.waitForMessage("DUEL_STARTED");
    await waitForStateChange(duelA2, (s) => s.phase === "PLAYING");

    const bReconnectionToken = duelB2.reconnectionToken;
    console.log("  -> Maç 2 PLAYING aşamasında. Oyuncu B beklenmedik şekilde ws.close() ile kopuyor...");

    duelB2.room.connection.close();

    await waitForStateChange(duelA2, (s) => {
      const pB = s.players.get("playerB");
      return pB && pB.connected === false;
    });
    console.log("  -> Sunucu state'inde Oyuncu B connected === false oldu.");

    console.log("  -> Oyuncu B reconnectionToken ile geri bağlanıyor...");
    const rawDuelB2_reconnected = await clientB.reconnect(bReconnectionToken, DuelState);
    const duelB2_reconnected = new RoomWrapper(rawDuelB2_reconnected);

    duelB2_reconnected.send("REQUEST_SYNC");
    const reconnectedSync = await duelB2_reconnected.waitForMessage("BOARD_SYNC");
    if (!reconnectedSync.board) {
      throw new Error("Geri bağlanma sonrası BOARD_SYNC gelmedi.");
    }

    await waitForStateChange(duelA2, (s) => {
      const pB = s.players.get("playerB");
      return pB && pB.connected === true;
    });
    console.log("  -> Geri bağlanma tamamlandı! Oyuncu B connected === true oldu.");

    console.log("  -> Oyuncu B FORFEIT (Pes) gönderiyor...");
    duelB2_reconnected.send("FORFEIT");

    const forfeitA = await duelA2.waitForMessage("DUEL_FINISHED");
    const forfeitB = await duelB2_reconnected.waitForMessage("DUEL_FINISHED");

    if (forfeitA.winnerUid !== "playerA" || forfeitA.finishReason !== "FORFEIT") {
      throw new Error(`FORFEIT sonrası winnerUid=playerA, finishReason=FORFEIT bekleniyordu. Aldık: winner=${forfeitA.winnerUid}, reason=${forfeitA.finishReason}`);
    }
    if (forfeitB.winnerUid !== "playerA" || forfeitB.finishReason !== "FORFEIT") {
      throw new Error("Oyuncu B için FORFEIT sonucu uyuşmuyor.");
    }
    console.log("  ✔ [GEÇTİ] Kopan Oyuncu B 30s içinde reconnectionToken ile bağlandı, BOARD_SYNC aldı ve FORFEIT ile Oyuncu A kazandı.");

    // -------------------------------------------------------------
    // TEMİZLİK & KAPANIŞ
    // -------------------------------------------------------------
    lobbyA.leave();
    lobbyB.leave();
    duelA2.leave();
    duelB2_reconnected.leave();

    await gameServer.gracefullyShutdown();
    httpServer.close();

    console.log("\n===========================================================");
    console.log("🎉 TÜM 6/6 COLYSEUS E2E DÜELLO SENARYOSU BAŞARIYLA GEÇTİ 🎉");
    console.log("===========================================================\n");
    process.exit(0);
  } catch (err) {
    console.error("\n❌ E2E TEST HATASI:", err);
    try {
      await gameServer.gracefullyShutdown();
      httpServer.close();
    } catch {}
    process.exit(1);
  }
}

runE2ETests();
