import { rankedTier, DuelTier } from "../shared/ranked.js";
import { getFirestore, isFirebaseReady } from "../services/firebase.js";
import crypto from "crypto";
import { Room, Client, Delayed, matchMaker } from "colyseus";
import { verifyClientAuth, VerifiedUser, AuthOptions } from "../services/auth.js";
import { sendDuelInvitePush } from "../services/fcmService.js";

export type PresenceStatus = "online" | "in_duel" | "away";
export type DuelDifficulty = DuelTier;

interface OnlineEntry {
  uid: string;
  displayName: string;
  status: PresenceStatus;
  client: Client;
  connectedAtMs: number;
}

interface PendingInvite {
  inviteId: string;
  fromUid: string;
  fromName: string;
  targetUid: string;
  difficulty: DuelDifficulty;
  timeLimitSec: number; // 180 | 420 | 0 (Süresiz)
  createdAtMs: number;
  expiresAtMs: number;
  timer: Delayed;
}

interface MatchmakingEntry {
  uid: string;
  displayName: string;
  difficulty: DuelDifficulty;
  timeLimitSec: number;
  client: Client;
  joinedAtMs: number;
}

const INVITE_TTL_MS = 45_000;

export class LobbyRoom extends Room {
  private ranks = new Map<string, DuelTier>();
  private users = new Map<string, OnlineEntry>();
  private invites = new Map<string, PendingInvite>();
  private matchmakingQueue: MatchmakingEntry[] = [];

  onCreate() {
    this.autoDispose = false;
    this.maxClients = 5000;

    this.onMessage("SET_STATUS", (client, payload: { status?: PresenceStatus }) => {
      const user = client.auth as VerifiedUser | undefined;
      if (!user) return;
      const entry = this.users.get(user.uid);
      if (!entry) return;
      if (payload?.status === "online" || payload?.status === "in_duel" || payload?.status === "away") {
        entry.status = payload.status;
        this.broadcastPresence();
      }
    });

    this.onMessage("GET_ONLINE_USERS", (client) => {
      client.send("PRESENCE_SNAPSHOT", this.getPresenceList());
    });

    this.onMessage(
      "JOIN_MATCHMAKING",
      async (
        client,
        payload: { difficulty?: DuelDifficulty; timeLimitSec?: number }
      ) => {
        const user = client.auth as VerifiedUser | undefined;
        if (!user) return;

        const difficulty: DuelDifficulty = this.ranks.get(user.uid) ?? (
          payload?.difficulty === "uzman" || payload?.difficulty === "basit" || payload?.difficulty === "zor"
            ? payload.difficulty
            : "orta");
        const timeLimitSec =
          payload?.timeLimitSec === 0 || payload?.timeLimitSec === 420
            ? payload.timeLimitSec
            : 180;

        // Kuyruktan eski girişleri temizle
        this.matchmakingQueue = this.matchmakingQueue.filter((e) => e.uid !== user.uid);

        // Uygun rakip var mı kontrol et
        const oppIndex = this.matchmakingQueue.findIndex(
          (e) =>
            e.uid !== user.uid &&
            e.difficulty === difficulty &&
            e.timeLimitSec === timeLimitSec
        );

        if (oppIndex !== -1) {
          const opponent = this.matchmakingQueue.splice(oppIndex, 1)[0];
          const matchId = `duel_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`;

          try {
            const duelRoom = await matchMaker.createRoom("duel", {
              matchId,
              difficulty,
              timeLimitSec,
              allowedUids: [opponent.uid, user.uid],
            });

            const matchReadyPayload = {
              inviteId: `quick_${matchId}`,
              matchId,
              roomId: duelRoom.roomId,
              difficulty,
              timeLimitSec,
              players: [
                { uid: opponent.uid, displayName: opponent.displayName },
                { uid: user.uid, displayName: user.displayName },
              ],
            };

            const oppEntry = this.users.get(opponent.uid);
            if (oppEntry) oppEntry.status = "in_duel";
            const userEntry = this.users.get(user.uid);
            if (userEntry) userEntry.status = "in_duel";
            this.broadcastPresence();

            opponent.client.send("MATCHMAKING_MATCH_FOUND", matchReadyPayload);
            client.send("MATCHMAKING_MATCH_FOUND", matchReadyPayload);
            opponent.client.send("INVITE_ACCEPTED", matchReadyPayload);
            client.send("INVITE_ACCEPTED", matchReadyPayload);
          } catch (err) {
            console.error("[LobbyRoom] Hızlı eşleştirmede oda oluşturma hatası:", err);
            client.send("INVITE_ERROR", {
              code: "MATCHMAKING_ERROR",
              message: "Oda oluşturulamadı.",
            });
          }
        } else {
          this.matchmakingQueue.push({
            uid: user.uid,
            displayName: user.displayName,
            difficulty,
            timeLimitSec,
            client,
            joinedAtMs: Date.now(),
          });
          client.send("MATCHMAKING_QUEUED", { difficulty, timeLimitSec });
        }
      }
    );

    this.onMessage("LEAVE_MATCHMAKING", (client) => {
      const user = client.auth as VerifiedUser | undefined;
      if (!user) return;

      this.matchmakingQueue = this.matchmakingQueue.filter((e) => e.uid !== user.uid);
      client.send("MATCHMAKING_CANCELLED");
    });

    this.onMessage(
      "SEND_INVITE",
      async (
        client,
        payload: { targetUid?: string; difficulty?: DuelDifficulty; timeLimitSec?: number }
      ) => {
        const sender = client.auth as VerifiedUser | undefined;
        if (!sender) return;

        const targetUid = payload?.targetUid?.trim();
        const difficulty: DuelDifficulty = this.ranks.get(sender.uid) ?? (
          payload?.difficulty === "uzman" || payload?.difficulty === "basit" || payload?.difficulty === "zor"
            ? payload.difficulty
            : "orta");
        const timeLimitSec =
          payload?.timeLimitSec === 0 || payload?.timeLimitSec === 420
            ? payload.timeLimitSec
            : 180;

        if (!targetUid || targetUid === sender.uid) {
          client.send("INVITE_ERROR", { code: "INVALID_TARGET", message: "Geçersiz rakip." });
          return;
        }

        const targetEntry = this.users.get(targetUid);
        if (targetEntry && targetEntry.status === "in_duel") {
          client.send("INVITE_ERROR", {
            code: "TARGET_IN_DUEL",
            message: "Rakip şu an başka bir düelloda.",
          });
          return;
        }

        for (const [oldId, inv] of this.invites.entries()) {
          if (inv.fromUid === sender.uid && inv.targetUid === targetUid) {
            inv.timer.clear();
            this.invites.delete(oldId);
            targetEntry?.client.send("INVITE_CANCELLED", { inviteId: oldId });
          }
        }

        const inviteId = `inv_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
        const now = Date.now();
        const expiresAtMs = now + INVITE_TTL_MS;

        const timer = this.clock.setTimeout(() => {
          const current = this.invites.get(inviteId);
          if (!current) return;
          this.invites.delete(inviteId);
          this.users.get(current.fromUid)?.client.send("INVITE_EXPIRED", { inviteId });
          this.users.get(current.targetUid)?.client.send("INVITE_EXPIRED", { inviteId });
        }, INVITE_TTL_MS);

        const invite: PendingInvite = {
          inviteId,
          fromUid: sender.uid,
          fromName: sender.displayName,
          targetUid,
          difficulty,
          timeLimitSec,
          createdAtMs: now,
          expiresAtMs,
          timer,
        };
        this.invites.set(inviteId, invite);

        const wireInvite = this.serializeInvite(invite);
        client.send("INVITE_SENT", wireInvite);

        if (targetEntry && targetEntry.status === "online") {
          targetEntry.client.send("INVITE_RECEIVED", wireInvite);
        } else {
          await sendDuelInvitePush(targetUid, {
            inviteId,
            fromUid: sender.uid,
            fromName: sender.displayName,
            difficulty,
            expiresAtMs,
          });
        }
      }
    );

    this.onMessage("CANCEL_INVITE", (client, payload: { inviteId?: string }) => {
      const sender = client.auth as VerifiedUser | undefined;
      if (!sender || !payload?.inviteId) return;
      const invite = this.invites.get(payload.inviteId);
      if (!invite || invite.fromUid !== sender.uid) return;

      invite.timer.clear();
      this.invites.delete(invite.inviteId);
      this.users.get(invite.targetUid)?.client.send("INVITE_CANCELLED", {
        inviteId: invite.inviteId,
      });
      client.send("INVITE_CANCELLED", { inviteId: invite.inviteId });
    });

    this.onMessage(
      "RESPOND_INVITE",
      async (client, payload: { inviteId?: string; accept?: boolean }) => {
        const responder = client.auth as VerifiedUser | undefined;
        if (!responder || !payload?.inviteId) return;

        const invite = this.invites.get(payload.inviteId);
        if (!invite || invite.targetUid !== responder.uid) {
          client.send("INVITE_ERROR", {
            code: "INVITE_NOT_FOUND",
            message: "Davet bulunamadı veya süresi doldu.",
          });
          return;
        }

        invite.timer.clear();
        this.invites.delete(invite.inviteId);

        const senderEntry = this.users.get(invite.fromUid);
        if (!payload.accept) {
          senderEntry?.client.send("INVITE_DECLINED", {
            inviteId: invite.inviteId,
            byUid: responder.uid,
            byName: responder.displayName,
          });
          return;
        }

        const matchId = `duel_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`;
        const duelRoom = await matchMaker.createRoom("duel", {
          matchId,
          difficulty: invite.difficulty,
          timeLimitSec: invite.timeLimitSec,
          allowedUids: [invite.fromUid, responder.uid],
        });

        const matchReadyPayload = {
          inviteId: invite.inviteId,
          matchId,
          roomId: duelRoom.roomId,
          difficulty: invite.difficulty,
          timeLimitSec: invite.timeLimitSec,
          players: [
            { uid: invite.fromUid, displayName: invite.fromName },
            { uid: responder.uid, displayName: responder.displayName },
          ],
        };

        if (senderEntry) senderEntry.status = "in_duel";
        const responderEntry = this.users.get(responder.uid);
        if (responderEntry) responderEntry.status = "in_duel";
        this.broadcastPresence();

        senderEntry?.client.send("INVITE_ACCEPTED", matchReadyPayload);
        client.send("INVITE_ACCEPTED", matchReadyPayload);
      }
    );

    console.log("[LobbyRoom] Kalıcı lobi odası başlatıldı (hızlı eşleştirme aktif).");
  }

  async onAuth(_client: Client, options: AuthOptions): Promise<VerifiedUser> {
    const user = await verifyClientAuth(options);
    if (isFirebaseReady() && process.env.NODE_ENV !== "test") {
      // Keep the lobby available if the rank lookup is temporarily unavailable.
      let rating = 1000;
      try {
        const profile = await getFirestore().collection("leaderboard").doc(user.uid).get();
        const mmr = profile.data()?.duel_mmr;
        if (typeof mmr === "number" && Number.isFinite(mmr)) rating = mmr;
      } catch {
        console.warn("[LobbyRoom] Lig puanı okunamadı, başlangıç puanı kullanılacak.");
      }
      this.ranks.set(user.uid, rankedTier(rating));
    }
    return user;
  }

  onJoin(client: Client, _options: AuthOptions, auth: VerifiedUser) {
    const existing = this.users.get(auth.uid);
    if (existing && existing.client.sessionId !== client.sessionId) {
      existing.client.leave(4000, "Yeni cihazdan bağlantı açıldı");
    }

    this.users.set(auth.uid, {
      uid: auth.uid,
      displayName: auth.displayName,
      status: "online",
      client,
      connectedAtMs: Date.now(),
    });

    const pendingForUser = [];
    for (const inv of this.invites.values()) {
      if (inv.targetUid === auth.uid) {
        pendingForUser.push(this.serializeInvite(inv));
      }
    }
    if (pendingForUser.length > 0) {
      client.send("PENDING_INVITES", pendingForUser);
    }

    this.broadcastPresence();
  }

  onLeave(client: Client) {
    const auth = client.auth as VerifiedUser | undefined;
    if (!auth) return;
    this.matchmakingQueue = this.matchmakingQueue.filter((e) => e.uid !== auth.uid);
    const current = this.users.get(auth.uid);
    if (current && current.client.sessionId === client.sessionId) {
      this.users.delete(auth.uid);
      this.ranks.delete(auth.uid);
      this.broadcastPresence();
    }
  }

  private getPresenceList() {
    return Array.from(this.users.values()).map((u) => ({
      uid: u.uid,
      displayName: u.displayName,
      status: u.status,
    }));
  }

  private broadcastPresence() {
    this.broadcast("PRESENCE_SNAPSHOT", this.getPresenceList());
  }

  private serializeInvite(inv: PendingInvite) {
    return {
      inviteId: inv.inviteId,
      fromUid: inv.fromUid,
      fromName: inv.fromName,
      targetUid: inv.targetUid,
      difficulty: inv.difficulty,
      timeLimitSec: inv.timeLimitSec,
      createdAtMs: inv.createdAtMs,
      expiresAtMs: inv.expiresAtMs,
      serverNowMs: Date.now(),
    };
  }
}
