import { FieldValue } from "firebase-admin/firestore";
import { getFirestore, isFirebaseReady } from "./firebase.js";

export interface MatchSettlementRecord {
  matchId: string;
  difficulty: string;
  isUntimed: boolean;
  winnerUid: string;
  finishReason: string;
  durationMs: number;
  elapsedMs: number;
  players: Array<{
    uid: string;
    displayName: string;
    score: number;
    mistakes: number;
    progressPercent: number;
    correctCount: number;
  }>;
}

export async function saveMatchResultToFirestore(record: MatchSettlementRecord): Promise<void> {
  if (!isFirebaseReady()) return;

  try {
    const db = getFirestore();
    const batch = db.batch();

    const matchRef = db.collection("duel_matches").doc(record.matchId);
    batch.set(matchRef, {
      ...record,
      settledAt: FieldValue.serverTimestamp(),
      engineVersion: "colyseus-v1",
    });

    if (record.winnerUid && record.winnerUid !== "DRAW") {
      for (const p of record.players) {
        const userRef = db.collection("users").doc(p.uid);
        const isWinner = p.uid === record.winnerUid;
        batch.set(
          userRef,
          {
            duelWins: FieldValue.increment(isWinner ? 1 : 0),
            duelLosses: FieldValue.increment(isWinner ? 0 : 1),
            lastDuelAt: FieldValue.serverTimestamp(),
          },
          { merge: true }
        );
      }
    }

    await batch.commit();
    console.log(`[Firestore] Maç sonucu kaydedildi: ${record.matchId} -> ${record.winnerUid} (${record.finishReason})`);
  } catch (err) {
    console.error("[Firestore] Maç sonucu kayıt hatası:", err);
  }
}
