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

export async function settle(db: ReturnType<typeof getFirestore>, record: MatchSettlementRecord) {
  const batch = db.batch();
  const matchRef = db.collection("duel_matches").doc(record.matchId);
  // Atomic create precondition protects every counter, including concurrent retries.
  batch.create(matchRef, {
    ...record, settledAt: FieldValue.serverTimestamp(), engineVersion: "colyseus-v1"
  });
  const draw = !record.winnerUid || record.winnerUid === "DRAW";
  if (!draw) {
    for (const p of record.players) {
      const won = p.uid === record.winnerUid;
      batch.set(db.collection("users").doc(p.uid), {
        duelWins: FieldValue.increment(won ? 1 : 0),
        duelLosses: FieldValue.increment(won ? 0 : 1),
        lastDuelAt: FieldValue.serverTimestamp()
      }, {merge:true});
    }
  }
  const day = new Date().toISOString().slice(0,10);
  const bucket = day + "_" + record.difficulty.replace(/[^a-z0-9]/gi, "_");
  batch.set(db.collection("duel_daily").doc(bucket), {
    day, difficulty:record.difficulty, matches:FieldValue.increment(1),
    draws:FieldValue.increment(draw ? 1 : 0),
    elapsedMs:FieldValue.increment(record.elapsedMs),
    mistakes:FieldValue.increment(record.players.reduce((sum,p) => sum + p.mistakes,0)),
    reasons:{[record.finishReason]: FieldValue.increment(1)}
  }, {merge:true});
  try {
    await batch.commit();
    return true;
  } catch (error) {
    if ((error as {code?:number}).code === 6) return false;
    throw error;
  }
}

export async function saveMatchResultToFirestore(record: MatchSettlementRecord): Promise<void> {
  if (!isFirebaseReady()) return;
  for (const delay of [0, 500, 2000]) {
    if (delay) await new Promise(resolve => setTimeout(resolve,delay));
    try {
      await settle(getFirestore(), record);
      return;
    } catch (error) {
      console.error("[settlement] write failed", (error as {code?:number}).code);
    }
  }
}
