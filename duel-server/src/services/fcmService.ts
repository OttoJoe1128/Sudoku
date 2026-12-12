import { getFirestore, getMessaging, isFirebaseReady } from "./firebase.js";

export interface DuelInvitePushPayload {
  inviteId: string;
  fromUid: string;
  fromName: string;
  difficulty: string;
  expiresAtMs: number;
}

export async function sendDuelInvitePush(
  targetUid: string,
  payload: DuelInvitePushPayload
): Promise<boolean> {
  if (!isFirebaseReady()) return false;

  try {
    const db = getFirestore();
    const userDoc = await db.collection("users").doc(targetUid).get();
    if (!userDoc.exists) return false;

    const data = userDoc.data() || {};
    const tokens: string[] = [];
    if (typeof data.fcmToken === "string" && data.fcmToken.trim()) {
      tokens.push(data.fcmToken.trim());
    }
    if (Array.isArray(data.fcmTokens)) {
      for (const t of data.fcmTokens) {
        if (typeof t === "string" && t.trim() && !tokens.includes(t.trim())) {
          tokens.push(t.trim());
        }
      }
    }

    if (tokens.length === 0) {
      console.log(`[FCM] ${targetUid} için kayıtlı fcmToken yok.`);
      return false;
    }

    const messaging = getMessaging();
    const response = await messaging.sendEachForMulticast({
      tokens,
      notification: {
        title: "SudokuMap 1v1 Düello Daveti!",
        body: `${payload.fromName} seni ${payload.difficulty.toUpperCase()} düelloya davet etti.`,
      },
      data: {
        type: "DUEL_INVITE",
        inviteId: payload.inviteId,
        fromUid: payload.fromUid,
        fromName: payload.fromName,
        difficulty: payload.difficulty,
        expiresAtMs: String(payload.expiresAtMs),
      },
      android: {
        priority: "high",
        ttl: 45_000,
        notification: {
          channelId: "duel_invites",
          priority: "max",
          defaultSound: true,
          clickAction: "FCM_PLUGIN_ACTIVITY",
        },
      },
    });

    console.log(
      `[FCM] ${targetUid} -> başarılı: ${response.successCount}, hatalı: ${response.failureCount}`
    );
    return response.successCount > 0;
  } catch (err) {
    console.error("[FCM] Push gönderme hatası:", err);
    return false;
  }
}
