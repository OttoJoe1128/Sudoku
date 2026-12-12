import { Schema, MapSchema, type } from "@colyseus/schema";

export class DuelPlayerState extends Schema {
  @type("string") uid: string = "";
  @type("string") displayName: string = "";
  @type("boolean") ready: boolean = false;
  @type("boolean") connected: boolean = true;
  @type("number") mistakes: number = 0;
  @type("number") remainingLives: number = 3; // 3 -> 2 -> 1 -> 0, 4. hatada biter
  @type("number") correctCount: number = 0;
  @type("number") totalEmpty: number = 0;
  @type("number") progressPercent: number = 0;
  @type("number") score: number = 0;
  @type("boolean") eliminated: boolean = false;
}

export class DuelState extends Schema {
  @type("string") matchId: string = "";
  @type("string") phase: string = "WAITING_READY"; // WAITING_READY | COUNTDOWN | PLAYING | FINISHED
  @type("string") difficulty: string = "orta";
  @type("number") maxMistakes: number = 3; // 3 hak -> 4. hatada (mistakes > 3) biter
  @type("boolean") isUntimed: boolean = false; // Süresiz mod ise true
  @type("number") durationMs: number = 180_000; // 180000 (3dk), 420000 (7dk), 0 (Süresiz)
  @type("number") remainingMs: number = 180_000; // Süreli modda geri sayar
  @type("number") elapsedMs: number = 0; // Tüm modlarda (özellikle Süresiz'de) ileri sayar
  @type("number") countdownSec: number = 3;
  @type("string") puzzleFlat: string = ""; // 81 haneli başlangıç tahtası (çözüm asla gönderilmez)
  @type("string") winnerUid: string = ""; // "" | "DRAW" | <uid>
  @type("string") finishReason: string = ""; // SOLVED | MISTAKES | TIMEOUT | FORFEIT | DISCONNECT | READY_TIMEOUT
  @type({ map: DuelPlayerState }) players = new MapSchema<DuelPlayerState>();
}
