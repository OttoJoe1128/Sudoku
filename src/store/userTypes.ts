import type { Tier } from '../engine/tiers';
import { SudokuVariant } from '../engine/sudoku';

export const isTestRuntime = (): boolean =>
  typeof globalThis !== 'undefined' && Boolean((globalThis as any).process?.env?.VITEST);

export type GameCategory = 'map' | 'custom' | 'pvp' | 'ai';

export interface CompletedByCategory {
  map: number;
  custom: number;
  pvp: number;
  ai: number;
}

export interface GameCompletionDetails {
  level: number;
  difficulty: Tier;
  variant?: SudokuVariant;
  timeElapsed: number;
  timeFormatted: string;
  errors: number;
  hintsUsed: number;
  category?: GameCategory;
}

export interface UserData {
  uid?: string;
  username: string;
  gold: number;
  level: number;
  avatar?: string;
  title?: string;
  duel_wins?: number;
  duel_losses?: number;
  duel_mmr?: number;
  bot_mmr?: number;
  notifications_enabled?: boolean;
  onlineStatus?: 'available' | 'in_game' | 'in_duel' | 'offline';
  lastSeenMs?: number;
  best_basit?: number;
  best_orta?: number;
  best_zor?: number;
  total_completed?: number;
  variantScores?: Record<SudokuVariant, number>;
  variantLevels?: Record<SudokuVariant, number>;
}

export interface ProfileStats {
  uid?: string;
  username: string;
  level: number;
  gold: number;
  avatar: string;
  title: string;
  notificationsEnabled: boolean;
  totalCompleted: number;
  duelWins: number;
  duelLosses: number;
  duelMmr: number;
  botMmr: number;
  bestBasit?: number;
  bestOrta?: number;
  bestZor?: number;
  bestBasitFormatted: string;
  bestOrtaFormatted: string;
  bestZorFormatted: string;
  variantScores: Record<SudokuVariant, number>;
  variantLevels: Record<SudokuVariant, number>;
  dominantVariant: SudokuVariant;
  hasRemoteDoc?: boolean;
}

export const VARIANT_MULTIPLIERS: Record<SudokuVariant, number> = {
  classic: 1.0,
  wordoku: 1.2,
  irregular: 1.5,
  killer: 1.8,
  samurai: 2.5
};

export function computeNextJourneyLevel(completedLevel: number, currentVariantLevel: number): number {
  const next = completedLevel >= currentVariantLevel ? completedLevel + 1 : currentVariantLevel;
  return Math.min(1000, next);
}

export function calculatePlayerTitle(
  level: number = 1,
  duelWins: number = 0,
  duelMmr: number = 1000,
  totalCompleted: number = 0
): string {
  const tierProgress = level >= 701 ? (level - 701) : (level >= 301 ? (level - 301) : (level - 1));
  const effectiveCompleted = Math.max(totalCompleted, Math.max(0, tierProgress));
  const mmrBonus = Math.max(0, duelMmr - 1000) * 2;
  const tierBonus = level >= 701 ? 120 : (level >= 301 ? 50 : 0);

  const rankScore = (effectiveCompleted * 15) + (duelWins * 45) + mmrBonus + tierBonus;

  if (rankScore >= 1500) return '🔥 Büyükusta';
  if (rankScore >= 700) return '💎 Üstat';
  if (rankScore >= 300) return '🥇 Zihin Ustası';
  if (rankScore >= 100) return '🥈 Kaşif';
  return '🥉 Çırak';
}

export function formatTime(seconds?: number): string {
  if (typeof seconds !== 'number' || seconds <= 0) return '--:--';
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}
