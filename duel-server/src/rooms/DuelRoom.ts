import { Room, Client, ServerError, Delayed, CloseCode } from "colyseus";
import { DuelState, DuelPlayerState } from "../schema/DuelState.js";
import { verifyClientAuth, VerifiedUser, AuthOptions } from "../services/auth.js";
import { saveMatchResultToFirestore } from "../services/matchResultService.js";
import { SudokuGen } from "../shared/sudoku.js";

export interface DuelRoomCreateOptions {
  matchId?: string;
  difficulty?: "basit" | "orta" | "zor";
  allowedUids?: string[];
  timeLimitSec?: number; // 180 (3dk), 420 (7dk), 0 (Süresiz)
}

const MAX_MISTAKES = 3; // 3 hata hakkı: 1->2, 2->1, 3->0 (devam), 4. hatada (mistakes > 3) BİTER
const READY_TIMEOUT_MS = 15_000;
const RECONNECT_GRACE_SEC = 30;

export class DuelRoom extends Room<{ state: DuelState }> {
  private allowedUids = new Set<string>();
  private solution: number[][] = [];
  private initialPuzzle: number[][] = [];
  private totalEmpty = 0;
  private playerBoards = new Map<string, number[][]>();
  private readyTimeout?: Delayed;
  private countdownInterval?: Delayed;
  private settled = false;

  onCreate(options: DuelRoomCreateOptions) {
    this.maxClients = 2;
    this.setState(new DuelState());

    const diff =
      options?.difficulty === "basit" || options?.difficulty === "zor"
        ? options.difficulty
        : "orta";

    // 0 -> Süresiz, 420 -> 7 dk, varsayılan -> 180 (3 dk)
    const rawSec = options?.timeLimitSec;
    const isUntimed = rawSec === 0;
    const durationMs = isUntimed
      ? 0
      : typeof rawSec === "number" && rawSec >= 30
        ? rawSec * 1000
        : 180_000;

    this.state.matchId = options?.matchId || this.roomId;
    this.state.difficulty = diff;
    this.state.maxMistakes = MAX_MISTAKES;
    this.state.isUntimed = isUntimed;
    this.state.durationMs = durationMs;
    this.state.remainingMs = durationMs;
    this.state.elapsedMs = 0;
    this.state.phase = "WAITING_READY";

    if (Array.isArray(options?.allowedUids)) {
      for (const uid of options.allowedUids) {
        if (uid) this.allowedUids.add(uid);
      }
    }

    const generated = SudokuGen.generate(diff) as unknown as {
      puzzle?: number[][];
      board?: number[][];
      grid?: number[][];
      solution: number[][];
    };
    this.initialPuzzle = generated.puzzle || generated.board || generated.grid || [];
    this.solution = generated.solution;

    let flat = "";
    let emptyCount = 0;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const val = this.initialPuzzle[r]?.[c] ?? 0;
        flat += String(val);
        if (val === 0) emptyCount++;
      }
    }
    this.totalEmpty = emptyCount;
    this.state.puzzleFlat = flat;

    this.readyTimeout = this.clock.setTimeout(() => {
      if (this.state.phase === "WAITING_READY") {
        this.finalizeMatch("", "READY_TIMEOUT");
      }
    }, READY_TIMEOUT_MS);

    this.onMessage("CLIENT_READY", (client) => {
      const user = client.auth as VerifiedUser | undefined;
      if (!user || this.state.phase !== "WAITING_READY") return;
      const p = this.state.players.get(user.uid);
      if (!p) return;
      p.ready = true;
      this.checkBothReady();
    });

    this.onMessage("REQUEST_SYNC", (client) => {
      const user = client.auth as VerifiedUser | undefined;
      if (!user) return;
      const board = this.playerBoards.get(user.uid);
      if (board) {
        client.send("BOARD_SYNC", {
          board,
          initialPuzzle: this.initialPuzzle,
          serverNowMs: Date.now(),
        });
      }
    });

    this.onMessage(
      "SUBMIT_CELL",
      (client, payload: { row?: number; col?: number; value?: number }) => {
        const user = client.auth as VerifiedUser | undefined;
        if (!user || this.state.phase !== "PLAYING") return;

        const player = this.state.players.get(user.uid);
        const board = this.playerBoards.get(user.uid);
        if (!player || !board || player.eliminated) return;

        const row = Number(payload?.row);
        const col = Number(payload?.col);
        const value = Number(payload?.value);
        if (
          !Number.isInteger(row) || row < 0 || row > 8 ||
          !Number.isInteger(col) || col < 0 || col > 8 ||
          !Number.isInteger(value) || value < 1 || value > 9
        ) {
          return;
        }

        if (this.initialPuzzle[row][col] !== 0 || board[row][col] === this.solution[row][col]) {
          return;
        }

        const isCorrect = this.solution[row][col] === value;
        if (isCorrect) {
          board[row][col] = value;
          player.correctCount += 1;
          player.progressPercent =
            this.totalEmpty > 0 ? Math.round((player.correctCount / this.totalEmpty) * 100) : 100;
          player.score += 100;

          client.send("CELL_RESULT", {
            row,
            col,
            value,
            correct: true,
            score: player.score,
            progressPercent: player.progressPercent,
          });

          if (player.correctCount >= this.totalEmpty) {
            this.finalizeMatch(user.uid, "SOLVED");
          }
        } else {
          player.mistakes += 1;
          player.remainingLives = Math.max(0, this.state.maxMistakes - player.mistakes);
          player.score = Math.max(0, player.score - 25);

          client.send("CELL_RESULT", {
            row,
            col,
            value,
            correct: false,
            mistakes: player.mistakes,
            remainingLives: player.remainingLives,
            score: player.score,
          });

          // 3 hak: 1->2 hak, 2->1 hak, 3->0 hak (devam), 4. hatada (mistakes > 3) BİTER
          if (player.mistakes > this.state.maxMistakes) {
            player.eliminated = true;
            const opponentUid = this.getOpponentUid(user.uid);
            this.finalizeMatch(opponentUid, "MISTAKES");
          }
        }
      }
    );

    this.onMessage("FORFEIT", (client) => {
      const user = client.auth as VerifiedUser | undefined;
      if (!user || this.state.phase === "FINISHED") return;
      const opponentUid = this.getOpponentUid(user.uid);
      this.finalizeMatch(opponentUid, "FORFEIT");
    });

    // Merkezi sunucu kronometresi (3dk / 7dk geri sayım, Süresiz ileri sayım)
    this.setSimulationInterval((deltaTime) => {
      if (this.state.phase !== "PLAYING") return;
      this.state.elapsedMs = Math.round(this.state.elapsedMs + deltaTime);

      if (!this.state.isUntimed) {
        this.state.remainingMs = Math.max(0, Math.round(this.state.durationMs - this.state.elapsedMs));
        if (this.state.remainingMs <= 0) {
          this.resolveTimeout();
        }
      }
    }, 250);

    console.log(
      `[DuelRoom] Oluşturuldu: ${this.roomId} (${diff}, ${isUntimed ? "Süresiz" : `${durationMs / 1000}s`})`
    );
  }

  async onAuth(_client: Client, options: AuthOptions): Promise<VerifiedUser> {
    const user = await verifyClientAuth(options);
    if (this.allowedUids.size > 0 && !this.allowedUids.has(user.uid)) {
      throw new ServerError(403, "Bu özel düello odasına giriş yetkiniz yok.");
    }
    return user;
  }

  onJoin(client: Client, _options: AuthOptions, auth: VerifiedUser) {
    let player = this.state.players.get(auth.uid);
    if (!player) {
      player = new DuelPlayerState();
      player.uid = auth.uid;
      player.displayName = auth.displayName;
      player.remainingLives = this.state.maxMistakes;
      player.totalEmpty = this.totalEmpty;
      player.connected = true;
      this.state.players.set(auth.uid, player);

      this.playerBoards.set(
        auth.uid,
        this.initialPuzzle.map((row) => [...row])
      );
    } else {
      player.connected = true;
    }

    const board = this.playerBoards.get(auth.uid);
    if (board) {
      client.send("BOARD_SYNC", {
        board,
        initialPuzzle: this.initialPuzzle,
        serverNowMs: Date.now(),
      });
    }
  }

  async onLeave(client: Client, code?: number) {
    const consented = code === CloseCode.CONSENTED;
    const auth = client.auth as VerifiedUser | undefined;
    if (!auth) return;
    const player = this.state.players.get(auth.uid);
    if (!player) return;

    player.connected = false;
    if (this.state.phase === "FINISHED") return;

    if (consented) {
      const opponentUid = this.getOpponentUid(auth.uid);
      this.finalizeMatch(opponentUid, "FORFEIT");
      return;
    }

    try {
      await this.allowReconnection(client, RECONNECT_GRACE_SEC);
      player.connected = true;
      const board = this.playerBoards.get(auth.uid);
      if (board) {
        client.send("BOARD_SYNC", {
          board,
          initialPuzzle: this.initialPuzzle,
          serverNowMs: Date.now(),
        });
      }
    } catch {
      if (this.state.phase !== "FINISHED") {
        const opponentUid = this.getOpponentUid(auth.uid);
        this.finalizeMatch(opponentUid, "DISCONNECT");
      }
    }
  }

  private checkBothReady() {
    if (this.state.players.size < 2) return;
    let allReady = true;
    this.state.players.forEach((p) => {
      if (!p.ready) allReady = false;
    });
    if (!allReady) return;

    this.readyTimeout?.clear();
    this.state.phase = "COUNTDOWN";
    this.state.countdownSec = 3;

    this.countdownInterval = this.clock.setInterval(() => {
      this.state.countdownSec -= 1;
      if (this.state.countdownSec <= 0) {
        this.countdownInterval?.clear();
        this.state.phase = "PLAYING";
        this.broadcast("DUEL_STARTED", { serverNowMs: Date.now() });
      }
    }, 1000);
  }

  private resolveTimeout() {
    const list = Array.from(this.state.players.values());
    if (list.length < 2) {
      this.finalizeMatch(list[0]?.uid || "DRAW", "TIMEOUT");
      return;
    }

    const [a, b] = list;
    let winnerUid = "DRAW";
    if (a.correctCount !== b.correctCount) {
      winnerUid = a.correctCount > b.correctCount ? a.uid : b.uid;
    } else if (a.mistakes !== b.mistakes) {
      winnerUid = a.mistakes < b.mistakes ? a.uid : b.uid;
    }
    this.finalizeMatch(winnerUid, "TIMEOUT");
  }

  private getOpponentUid(uid: string): string {
    for (const key of this.state.players.keys()) {
      if (key !== uid) return key;
    }
    return "";
  }

  private finalizeMatch(winnerUid: string, finishReason: string) {
    if (this.settled) return;
    this.settled = true;

    this.readyTimeout?.clear();
    this.countdownInterval?.clear();
    this.state.phase = "FINISHED";
    this.state.winnerUid = winnerUid;
    this.state.finishReason = finishReason;

    const playersSummary = Array.from(this.state.players.values()).map((p) => ({
      uid: p.uid,
      displayName: p.displayName,
      score: p.score,
      mistakes: p.mistakes,
      progressPercent: p.progressPercent,
      correctCount: p.correctCount,
    }));

    this.broadcast("DUEL_FINISHED", {
      matchId: this.state.matchId,
      winnerUid,
      finishReason,
      players: playersSummary,
    });

    if (finishReason !== "READY_TIMEOUT") {
      void saveMatchResultToFirestore({
        matchId: this.state.matchId,
        difficulty: this.state.difficulty,
        isUntimed: this.state.isUntimed,
        winnerUid: winnerUid || "DRAW",
        finishReason,
        durationMs: this.state.durationMs,
        elapsedMs: this.state.elapsedMs,
        players: playersSummary,
      });
    }

    this.clock.setTimeout(() => {
      void this.disconnect();
    }, 10_000);
  }
}
