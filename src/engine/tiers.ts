import type { PuzzleDifficulty } from './core/types';

export const tiers = ['basit', 'orta', 'zor', 'uzman', 'usta'] as const;
export type Tier = typeof tiers[number];
export const pools: Record<Tier, PuzzleDifficulty> = {
  basit: 'Kolay', orta: 'Orta', zor: 'Zor', uzman: 'Uzman', usta: 'Usta'
};
export const starts = { basit: 1, orta: 151, zor: 351, uzman: 601, usta: 851 };
export function tierFor(level: number): Tier {
  return level >= starts.usta ? 'usta' : level >= starts.uzman ? 'uzman' :
    level >= starts.zor ? 'zor' : level >= starts.orta ? 'orta' : 'basit';
}
export function timedBest(owner: string, variant: string, tier: Tier, limit: number, seconds?: number) {
  if (!limit || tier === 'usta') return;
  const key = ['timed-v1', owner, variant, tier, limit].join(':');
  try {
    const old = Number(localStorage.getItem(key));
    if (seconds && seconds > 0 && seconds <= limit && (!old || seconds < old)) {
      localStorage.setItem(key, String(seconds));
      return seconds;
    }
    if (old > 0) return old;
  } catch { /* Storage may be disabled. */ }
}

const freeGold: Record<Tier, number> = { basit: 10, orta: 20, zor: 35, uzman: 50, usta: 65 };
export function freeReward(tier: Tier, seconds = 0): number {
  return Math.round(freeGold[tier] * (seconds === 180 ? 1.5 : 1));
}
