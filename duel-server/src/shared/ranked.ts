export type DuelTier = "basit" | "orta" | "zor" | "uzman";
export const pools = { basit: "Kolay", orta: "Orta", zor: "Zor", uzman: "Uzman" } as const;

export function rankedTier(mmr: number): DuelTier {
  return mmr >= 1800 ? "uzman" : mmr >= 1400 ? "zor" : mmr >= 1000 ? "orta" : "basit";
}

export function duelBoard(tier: DuelTier, matchId: string) {
  // Both dev and production load the exact same engine compiled by build:engine.
  const engine = require("../../dist/engine/seedProtocol.js");
  const seed = `v1:${pools[tier]}:${encodeURIComponent(matchId)}`;
  const core = engine.hydrateFromSeed(seed, pools[tier], true);
  return { seed, puzzle: engine.flatTo2D(core.puzzle), solution: engine.flatTo2D(core.solution) };
}
