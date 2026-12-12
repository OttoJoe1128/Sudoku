import http from "http";
import express from "express";
import cors from "cors";
import WebSocket from "ws";
import { Server } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, Room } from "colyseus.js";
import { LobbyRoom } from "../src/rooms/LobbyRoom.js";
import { DuelRoom } from "../src/rooms/DuelRoom.js";

// Make WebSocket available for colyseus.js in Node.js
(globalThis as any).WebSocket = WebSocket;

process.env.NODE_ENV = "test";
process.env.ALLOW_TEST_AUTH = "1";

function waitForMessage<T = any>(room: Room, type: string, timeoutMs = 10000): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Timeout (${timeoutMs}ms) waiting for message '${type}'`));
    }, timeoutMs);
    const unsub = room.onMessage(type, (data) => {
      clearTimeout(timer);
      resolve(data);
    });
  });
}

function waitForStateChange(room: Room, predicate: (state: any) => boolean, timeoutMs = 10000): Promise<void> {
  return new Promise((resolve, reject) => {
    if (predicate(room.state)) {
      resolve();
      return;
    }
    const timer = setTimeout(() => {
      reject(new Error(`Timeout (${timeoutMs}ms) waiting for state predicate`));
    }, timeoutMs);
    const unsub = room.onStateChange((state) => {
      if (predicate(state)) {
        clearTimeout(timer);
        unsub();
        resolve();
      }
    });
  });
}

async function runE2ETests() {
  console.log("=== SudokuMap Colyseus 2-Player E2E Entegrasyon Testi Başlatılıyor ===");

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

  await new Promise<void>((resolve) => {
    httpServer.listen(0, "127.0.0.1", () => resolve());
  });

  const address = httpServer.address() as { port: number };
  const port = address.port;
  const serverUrl = `ws://127.0.0.1:${port}`;
  console.log(`[Test Server] Yerel Colyseus test sunucusu çalışıyor: ${serverUrl}`);

  const clientA = new Client(serverUrl);
  const clientB = new Client(serverUrl);

  try {
    // -------------------------------------------------------------
    // SENARYO 1: Anlık Presence
    // -------------------------------------------------------------
    console.log("\n[Senaryo 1] Anlık Presence testi...");
    const lobbyA = await clientA.joinOrCreate("lobby", { token: "test_uid:playerA:Oyuncu A" });
    const lobbyB = await clientB.joinOrCreate("lobby", { token: "test_uid:playerB:Oyuncu B" });

    await waitForStateChange(lobbyA, () => {
      const snapshot = (lobbyA as any)._lastPresenceSnapshot;
      return false; // We'll check presence via messages
    }, 50).catch(() => {});

    // Request presence update
    const snapPromiseA = waitForMessage(lobbyA, "PRESENCE_SNAPSHOT");
    const snapPromiseB = waitForMessage(lobbyB, "PRESENCE_SNAPSHOT");
    lobbyA.send("GET_ONLINE_USERS");
    lobbyB.send("GET_ONLINE_USERS");

    const snapA = await snapPromiseA;
    const snapB = await snapPromiseB;

    const findAInA = snapA.find((u: any) => u.uid === "playerA" && u.status === "online");
    const findBInA = snapA.find((u: any) => u.uid === "playerB" && u.status === "online");
    const findAInB = snapB.find((u: any) => u.uid === "playerA" && u.status === "online");
    const findBInB = snapB.find((u: any) => u.uid === "playerB" && u.status === "online");

    if (!findAInA || !findBInA || !findAInB || !findBInB) {
      throw new Error(`Senaryo 1 Başarısız: Presence listelerinde oyuncular eksik veya online değil. A: ${JSON.stringify(snapA)}`);
    }
    console.log("  [✓] Senaryo 1 BAŞARILI: Oyuncu A ve B birbirini online görüyor.");

    // -------------------------------------------------------------
    // SENARYO 2: Davet Gönderme & Gerçek İptal (INVITE_SENT -> CANCEL_INVITE)
    // -------------------------------------------------------------
    console.log("\n[Senaryo 2] Davet Gönderme & Gerçek İptal (CANCEL_INVITE) testi...");
    const inviteSentPromise = waitForMessage(lobbyA, "INVITE_SENT");
    const inviteRecvPromise = waitForMessage(lobbyB, "INVITE_RECEIVED");

    lobbyA.send("SEND_INVITE", { targetUid: "playerB", difficulty: "orta", timeLimitSec: 180 });

    const sentInviteData = await inviteSentPromise;
    const recvInviteData = await inviteRecvPromise;

    if (sentInviteData.inviteId !== recvInviteData.inviteId) {
      throw new Error(`Senaryo 2 Başarısız: inviteId eşleşmedi. Sent: ${sentInviteData.inviteId}, Recv: ${recvInviteData.inviteId}`);
    }

    const cancelPromise = waitForMessage(lobbyB, "INVITE_CANCELLED");
    lobbyA.send("CANCEL_INVITE", { inviteId: sentInviteData.inviteId });

    const cancelData = await cancelPromise;
    if (cancelData.inviteId !== sentInviteData.inviteId) {
      throw new Error(`Senaryo 2 Başarısız: İptal edilen inviteId eşleşmedi: ${cancelData.inviteId}`);
    }
    console.log("  [✓] Senaryo 2 BAŞARILI: Davet atıldı ve CANCEL_INVITE ile iptal edildi.");

    // -------------------------------------------------------------
    // SENARYO 3: Kabul & Eşleşme
    // -------------------------------------------------------------
    console.log("\n[Senaryo 3] Kabul & Eşleşme (RESPOND_INVITE) testi...");
    const sent2Promise = waitForMessage(lobbyA, "INVITE_SENT");
    const recv2Promise = waitForMessage(lobbyB, "INVITE_RECEIVED");

    lobbyA.send("SEND_INVITE", { targetUid: "playerB", difficulty: "orta", timeLimitSec: 180 });
    const sent2Data = await sent2Promise;
    await recv2Promise;

    const acceptedAPromise = waitForMessage(lobbyA, "INVITE_ACCEPTED");
    const acceptedBPromise = waitForMessage(lobbyB, "INVITE_ACCEPTED");

    lobbyB.send("RESPOND_INVITE", { inviteId: sent2Data.inviteId, accept: true });

    const acceptedA = await acceptedAPromise;
    const acceptedB = await acceptedBPromise;

    if (!acceptedA.roomId || acceptedA.roomId !== acceptedB.roomId || acceptedA.matchId !== acceptedB.matchId) {
      throw new Error(`Senaryo 3 Başarısız: roomId veya matchId eşleşmedi. A: ${acceptedA.roomId}, B: ${acceptedB.roomId}`);
    }

    // Check liveness in_duel
    const snapInDuelPromise = waitForMessage(lobbyA, "PRESENCE_SNAPSHOT");
    lobbyA.send("GET_ONLINE_USERS");
    const snapInDuel = await snapInDuelPromise;
    const playerAInDuel = snapInDuel.find((u: any) => u.uid === "playerA" && u.status === "in_duel");
    const playerBInDuel = snapInDuel.find((u: any) => u.uid === "playerB" && u.status === "in_duel");

    if (!playerAInDuel || !playerBInDuel) {
      throw new Error(`Senaryo 3 Başarısız: Lobi durumları 'in_duel' olmadı: ${JSON.stringify(snapInDuel)}`);
    }
    console.log("  [✓] Senaryo 3 BAŞARILI: Davet kabul edildi, roomId:", acceptedA.roomId, "Lobi durumları in_duel.");

    // -------------------------------------------------------------
    // SENARYO 4: BOARD_SYNC + Ready-Check + 3-2-1 Countdown + Kronometre
    // -------------------------------------------------------------
    console.log("\n[Senaryo 4] BOARD_SYNC + Ready-Check + 3-2-1 Geri Sayım + Kronometre testi...");
    const roomId = acceptedA.roomId;

    const syncAPromise = waitForMessage<any>(lobbyA, "BOARD_SYNC", 1000).catch(() => null); // sync is on duel room!
    const duelA = await clientA.joinById(roomId, { token: "test_uid:playerA:Oyuncu A" });
    const duelB = await clientB.joinById(roomId, { token: "test_uid:playerB:Oyuncu B" });

    const syncAInDuel = await waitForMessage(duelA, "BOARD_SYNC");
    const syncBInDuel = await waitForMessage(duelB, "BOARD_SYNC");

    if (!syncAInDuel.initialPuzzle || syncAInDuel.initialPuzzle.length !== 9) {
      throw new Error("Senaryo 4 Başarısız: 9x9 initialPuzzle gelmedi.");
    }

    const puzzleStrA = JSON.stringify(syncAInDuel.initialPuzzle);
    const puzzleStrB = JSON.stringify(syncBInDuel.initialPuzzle);
    if (puzzleStrA !== puzzleStrB) {
      throw new Error("Senaryo 4 Başarısız: A ve B'ye gelen initialPuzzle birebir aynı değil.");
    }

    if (duelA.state.phase !== "WAITING_READY") {
      throw new Error(`Senaryo 4 Başarısız: Başlangıç fazı WAITING_READY değil, ${duelA.state.phase}`);
    }

    const startedAPromise = waitForMessage(duelA, "DUEL_STARTED", 15000);
    const startedBPromise = waitForMessage(duelB, "DUEL_STARTED", 15000);

    duelA.send("CLIENT_READY");
    duelB.send("CLIENT_READY");

    await waitForStateChange(duelA, (s: any) => s.phase === "COUNTDOWN", 5000);
    console.log("  -> State phase COUNTDOWN moduna geçti (3-2-1).");

    await startedAPromise;
    await startedBPromise;

    if (duelA.state.phase !== "PLAYING" || duelB.state.phase !== "PLAYING") {
      throw new Error(`Senaryo 4 Başarısız: Faz PLAYING olmadı. A: ${duelA.state.phase}, B: ${duelB.state.phase}`);
    }

    // Wait a bit for clock ticks
    await new Promise((r) => setTimeout(r, 600));

    if (duelA.state.elapsedMs <= 0 || duelA.state.remainingMs >= duelA.state.durationMs) {
      throw new Error(`Senaryo 4 Başarısız: Kronometre akmıyor. elapsedMs: ${duelA.state.elapsedMs}, remainingMs: ${duelA.state.remainingMs}`);
    }
    console.log(`  [✓] Senaryo 4 BAŞARILI: BOARD_SYNC alındı, 3-2-1 geri sayım tamamlandı, PLAYING başladı (elapsedMs: ${duelA.state.elapsedMs}ms).`);

    // -------------------------------------------------------------
    // SENARYO 5: Doğru Hamle + 3 Hak Kuralı ve 4. Hatada Bitiş
    // -------------------------------------------------------------
    console.log("\n[Senaryo 5] Doğru Hamle + 3 Hak Kuralı ve 4. Hatada Bitiş (MISTAKES) testi...");
    const puzzleFlat = duelA.state.puzzleFlat as string;

    // Find empty cells
    const emptyCells: Array<{ r: number; c: number }> = [];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (puzzleFlat[r * 9 + c] === "0") {
          emptyCells.push({ r, c });
        }
      }
    }

    if (emptyCells.length < 2) {
      throw new Error("Senaryo 5 Başarısız: Yeterli boş hücre bulunamadı.");
    }

    const cell1 = emptyCells[0];
    const cell2 = emptyCells[1];

    // Find correct number for cell1 by trying values with Player A
    let correctValForCell1 = 0;
    let wrongValForCell2 = 0;

    for (let val = 1; val <= 9; val++) {
      const resPromise = waitForMessage(duelA, "CELL_RESULT");
      duelA.send("SUBMIT_CELL", { row: cell1.r, col: cell1.c, value: val });
      const res = await resPromise;
      if (res.correct) {
        correctValForCell1 = val;
        if (typeof res.progressPercent !== "number" || res.progressPercent <= 0) {
          throw new Error(`Senaryo 5 Başarısız: Doğru hamle sonrası progressPercent <= 0: ${res.progressPercent}`);
        }
        console.log(`  -> Player A (row:${cell1.r}, col:${cell1.c}) hücresine doğru sayı (${val}) girdi -> CELL_RESULT correct: true, progressPercent: ${res.progressPercent}%`);
        break;
      }
    }

    if (correctValForCell1 === 0) {
      throw new Error("Senaryo 5 Başarısız: Cell1 için doğru sayı bulunamadı.");
    }

    // Find a wrong number for cell2 using Player B (or probe with A first if needed)
    for (let val = 1; val <= 9; val++) {
      const resPromise = waitForMessage(duelB, "CELL_RESULT");
      duelB.send("SUBMIT_CELL", { row: cell2.r, col: cell2.c, value: val });
      const res = await resPromise;
      if (!res.correct) {
        wrongValForCell2 = val;
        console.log(`  -> Player B 1. Yanlış hamleyi yaptı (${val}). remainingLives: ${res.remainingLives}, mistakes: ${res.mistakes}`);
        if (res.remainingLives !== 2 || res.mistakes !== 1) {
          throw new Error(`Senaryo 5 Başarısız: 1. hatada remainingLives=2, mistakes=1 bekleniyordu. Aldık: lives=${res.remainingLives}, mistakes=${res.mistakes}`);
        }
        if (duelB.state.phase !== "PLAYING") {
          throw new Error("Senaryo 5 Başarısız: 1. hatada oyun bitti.");
        }
        break;
      }
    }

    if (wrongValForCell2 === 0) {
      throw new Error("Senaryo 5 Başarısız: Cell2 için yanlış sayı bulunamadı.");
    }

    // Player B does 2nd mistake on cell2
    const res2Promise = waitForMessage(duelB, "CELL_RESULT");
    duelB.send("SUBMIT_CELL", { row: cell2.r, col: cell2.c, value: wrongValForCell2 });
    const res2 = await res2Promise;
    console.log(`  -> Player B 2. Yanlış hamleyi yaptı. remainingLives: ${res2.remainingLives}, mistakes: ${res2.mistakes}`);
    if (res2.remainingLives !== 1 || res2.mistakes !== 2) {
      throw new Error(`Senaryo 5 Başarısız: 2. hatada remainingLives=1, mistakes=2 bekleniyordu.`);
    }
    if (duelB.state.phase !== "PLAYING") {
      throw new Error("Senaryo 5 Başarısız: 2. hatada oyun bitti.");
    }

    // Player B does 3rd mistake on cell2
    const res3Promise = waitForMessage(duelB, "CELL_RESULT");
    duelB.send("SUBMIT_CELL", { row: cell2.r, col: cell2.c, value: wrongValForCell2 });
    const res3 = await res3Promise;
    console.log(`  -> Player B 3. Yanlış hamleyi yaptı. remainingLives: ${res3.remainingLives}, mistakes: ${res3.mistakes}`);
    if (res3.remainingLives !== 0 || res3.mistakes !== 3) {
      throw new Error(`Senaryo 5 Başarısız: 3. hatada remainingLives=0, mistakes=3 bekleniyordu.`);
    }
    if (duelB.state.phase !== "PLAYING") {
      throw new Error(`Senaryo 5 Başarısız: 3. hatada oyun BİTMEMELİYDİ, fakat faz: ${duelB.state.phase}`);
    }

    // Player B does 4th mistake -> DUEL_FINISHED (winnerUid === "playerA", finishReason === "MISTAKES")
    const finishAPromise = waitForMessage(duelA, "DUEL_FINISHED");
    const finishBPromise = waitForMessage(duelB, "DUEL_FINISHED");

    duelB.send("SUBMIT_CELL", { row: cell2.r, col: cell2.c, value: wrongValForCell2 });

    const finishA = await finishAPromise;
    const finishB = await finishBPromise;

    if (finishA.winnerUid !== "playerA" || finishA.finishReason !== "MISTAKES") {
      throw new Error(`Senaryo 5 Başarısız: 4. hatada winnerUid=playerA, finishReason=MISTAKES bekleniyordu. Aldık: winner=${finishA.winnerUid}, reason=${finishA.finishReason}`);
    }
    if (finishB.winnerUid !== "playerA" || finishB.finishReason !== "MISTAKES") {
      throw new Error(`Senaryo 5 Başarısız: Player B için de DUEL_FINISHED uyuşmuyor.`);
    }

    console.log("  [✓] Senaryo 5 BAŞARILI: Correct move progress artırdı; 3 hatada oyun devam etti (remainingLives: 0); 4. hatada MISTAKES sebebiyle Oyuncu A kazandı.");

    // -------------------------------------------------------------
    // SENARYO 6: Kopma & 30 sn Geri Bağlanma + Pes (FORFEIT)
    // -------------------------------------------------------------
    console.log("\n[Senaryo 6] Kopma & 30 sn Geri Bağlanma + Pes (FORFEIT) testi...");

    // Create new match for Scenario 6
    const sent3Promise = waitForMessage(lobbyA, "INVITE_SENT");
    const recv3Promise = waitForMessage(lobbyB, "INVITE_RECEIVED");

    lobbyA.send("SEND_INVITE", { targetUid: "playerB", difficulty: "orta", timeLimitSec: 180 });
    const sent3Data = await sent3Promise;
    await recv3Promise;

    const accepted2APromise = waitForMessage(lobbyA, "INVITE_ACCEPTED");
    const accepted2BPromise = waitForMessage(lobbyB, "INVITE_ACCEPTED");

    lobbyB.send("RESPOND_INVITE", { inviteId: sent3Data.inviteId, accept: true });

    const accepted2A = await accepted2APromise;
    await accepted2BPromise;

    const match2RoomId = accepted2A.roomId;

    const duelA2 = await clientA.joinById(match2RoomId, { token: "test_uid:playerA:Oyuncu A" });
    const duelB2 = await clientB.joinById(match2RoomId, { token: "test_uid:playerB:Oyuncu B" });

    await waitForMessage(duelA2, "BOARD_SYNC");
    await waitForMessage(duelB2, "BOARD_SYNC");

    const started2Promise = waitForMessage(duelA2, "DUEL_STARTED", 15000);
    duelA2.send("CLIENT_READY");
    duelB2.send("CLIENT_READY");
    await started2Promise;

    const bReconnectionToken = duelB2.reconnectionToken;
    console.log("  -> Maç 2 PLAYING durumunda. Player B bağlantısı koparılıyor (ws.close())...");

    // Simulate unexpected drop by B
    duelB2.connection.close();

    // Check state on duelA2: playerB connected should be false
    await waitForStateChange(duelA2, (s: any) => {
      const pB = s.players.get("playerB");
      return pB && pB.connected === false;
    }, 5000);

    console.log("  -> Sunucu state'inde Oyuncu B connected === false oldu.");

    // B reconnects using reconnection token
    console.log("  -> Oyuncu B reconnectionToken ile geri bağlanıyor...");
    const duelB2_reconnected = await clientB.reconnect(bReconnectionToken);

    const reconnectedSync = await waitForMessage(duelB2_reconnected, "BOARD_SYNC");
    if (!reconnectedSync.board) {
      throw new Error("Senaryo 6 Başarısız: Reconnect sonrası BOARD_SYNC gelmedi.");
    }

    await waitForStateChange(duelA2, (s: any) => {
      const pB = s.players.get("playerB");
      return pB && pB.connected === true;
    }, 5000);
    console.log("  -> Geri bağlanma başarılı! State'te Oyuncu B connected === true oldu.");

    // Player B sends FORFEIT
    const forfeitAPromise = waitForMessage(duelA2, "DUEL_FINISHED");
    const forfeitBPromise = waitForMessage(duelB2_reconnected, "DUEL_FINISHED");

    console.log("  -> Oyuncu B FORFEIT (Pes) gönderiyor...");
    duelB2_reconnected.send("FORFEIT");

    const forfeitA = await forfeitAPromise;
    const forfeitB = await forfeitBPromise;

    if (forfeitA.winnerUid !== "playerA" || forfeitA.finishReason !== "FORFEIT") {
      throw new Error(`Senaryo 6 Başarısız: FORFEIT sonrası winnerUid=playerA, finishReason=FORFEIT bekleniyordu. Aldık: winner=${forfeitA.winnerUid}, reason=${forfeitA.finishReason}`);
    }
    if (forfeitB.winnerUid !== "playerA" || forfeitB.finishReason !== "FORFEIT") {
      throw new Error("Senaryo 6 Başarısız: B için FORFEIT sonucu uyuşmuyor.");
    }

    console.log("  [✓] Senaryo 6 BAŞARILI: Kopma sonrası 30s içinde geri bağlandı, BOARD_SYNC aldı ve FORFEIT ile Oyuncu A kazandı.");

    // -------------------------------------------------------------
    // TEARDOWN & KAPANIŞ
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
  } catch (err: any) {
    console.error("\n❌ E2E TEST HATASI:", err?.message || err);
    try {
      await gameServer.gracefullyShutdown();
      httpServer.close();
    } catch {}
    process.exit(1);
  }
}

runE2ETests();
