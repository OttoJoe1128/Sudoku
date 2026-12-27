import { AnalyticsService as metrics } from '../services/analyticsService';
import { SudokuVariant } from '../engine/sudoku';
import { AbilityId, AbilityProgress, createDefaultAbilitiesState } from '../engine/abilities';
import { RelicId, RELICS, isRelicUnlocked } from '../engine/relics';
import { getMapGateDef, getMapGateKey } from '../engine/mapGates';
import { UserData, CompletedByCategory, GameCategory, calculatePlayerTitle } from './userTypes';

export const userStorage = {
  getUsername(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem('sudoku_username');
  },

  getGold(): number {
    if (typeof localStorage === 'undefined') return 100;
    return parseInt(localStorage.getItem('sudoku_gold') || '100');
  },

  getGoldUpdatedAt(): number {
    if (typeof localStorage === 'undefined') return 0;
    return parseInt(localStorage.getItem('sudoku_gold_updated_at') || '0', 10) || 0;
  },

  setGold(gold: number, timestampMs: number = Date.now()): void {
    if (typeof localStorage === 'undefined') return;
    const delta = gold - this.getGold();
    if (delta && arguments.length === 1) metrics.trackEvent('currency_change',{currency:'gold',delta});
    localStorage.setItem('sudoku_gold', gold.toString());
    localStorage.setItem('sudoku_gold_updated_at', timestampMs.toString());
  },

  getCurrentLevel(): number {
    if (typeof localStorage === 'undefined') return 1;
    return parseInt(localStorage.getItem('sudoku_level') || '1');
  },

  getVariantLevel(variant: SudokuVariant = 'classic'): number {
    if (typeof localStorage === 'undefined') return 1;
    const raw = localStorage.getItem(`sudoku_level_${variant}`);
    return raw ? parseInt(raw) : (variant === 'classic' ? this.getCurrentLevel() : 1);
  },

  getVariantScore(variant: SudokuVariant = 'classic'): number {
    if (typeof localStorage === 'undefined') return 0;
    const raw = localStorage.getItem(`sudoku_score_${variant}`);
    return raw ? parseInt(raw) : 0;
  },

  validateAndRepairLocalState(): void {
    if (typeof localStorage === 'undefined') return;

    (['classic', 'irregular', 'killer', 'wordoku', 'samurai'] as SudokuVariant[]).forEach(v => {
      const raw = localStorage.getItem(`sudoku_level_${v}`);
      let lvl = raw ? parseInt(raw) : (v === 'classic' ? this.getCurrentLevel() : 1);
      if (isNaN(lvl) || lvl < 1) lvl = 1;
      if (lvl > 1000) lvl = 1000;
      localStorage.setItem(`sudoku_level_${v}`, lvl.toString());
    });

    const classicLvl = this.getVariantLevel('classic');
    const currentLvl = this.getCurrentLevel();
    const safeClassic = Math.max(1, Math.min(1000, Math.max(classicLvl, currentLvl)));
    localStorage.setItem('sudoku_level', safeClassic.toString());
    localStorage.setItem('sudoku_level_classic', safeClassic.toString());

    let gold = parseInt(localStorage.getItem('sudoku_gold') || '100');
    if (isNaN(gold) || gold < 0) gold = 0;
    localStorage.setItem('sudoku_gold', gold.toString());

    let totalComp = parseInt(localStorage.getItem('sudoku_total_completed') || '0');
    if (isNaN(totalComp) || totalComp < 0) totalComp = 0;
    localStorage.setItem('sudoku_total_completed', totalComp.toString());
  },

  getOfflineFallbackUser(): UserData | null {
    this.validateAndRepairLocalState();
    const localUsername = this.getUsername();
    if (!localUsername) return null;
    const level = this.getCurrentLevel();
    return {
      username: localUsername,
      gold: this.getGold(),
      level,
      avatar: this.getAvatar(),
      title: this.getTitle()
    };
  },

  getDailyStreak(): number {
    if (typeof localStorage === 'undefined') return 1;
    const raw = localStorage.getItem('sudoku_daily_streak');
    const val = raw ? parseInt(raw) : 1;
    return isNaN(val) || val < 1 ? 1 : val;
  },

  getDailyStreakDates(): string[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = localStorage.getItem('sudoku_streak_dates');
      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      if (!raw) {
        localStorage.setItem('sudoku_streak_dates', JSON.stringify([todayStr]));
        return [todayStr];
      }
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr) || !arr.includes(todayStr)) {
        const safeArr = Array.isArray(arr) ? arr : [];
        if (!safeArr.includes(todayStr)) safeArr.push(todayStr);
        localStorage.setItem('sudoku_streak_dates', JSON.stringify(safeArr));
        return safeArr;
      }
      return arr;
    } catch {
      return [];
    }
  },

  updateDailyStreak(): number {
    if (typeof localStorage === 'undefined') return 1;
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const lastDate = localStorage.getItem('sudoku_last_streak_date');
    this.getDailyStreakDates();

    if (!lastDate) {
      localStorage.setItem('sudoku_daily_streak', '1');
      localStorage.setItem('sudoku_last_streak_date', todayStr);
      return 1;
    }

    if (lastDate === todayStr) {
      return this.getDailyStreak();
    }

    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

    let newStreak = 1;
    if (lastDate === yesterdayStr) {
      newStreak = this.getDailyStreak() + 1;
    }

    localStorage.setItem('sudoku_daily_streak', newStreak.toString());
    localStorage.setItem('sudoku_last_streak_date', todayStr);
    return newStreak;
  },

  isStreakBroken(): boolean {
    if (typeof localStorage === 'undefined') return false;
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const lastDate = localStorage.getItem('sudoku_last_streak_date');
    if (!lastDate) return false;

    if (lastDate === todayStr) return false;

    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

    if (lastDate === yesterdayStr) return false;

    return true;
  },

  getTemporaryAbilityInfo(): { id: AbilityId | null; endsAtMs: number } {
    if (typeof localStorage === 'undefined') return { id: null, endsAtMs: 0 };
    const id = localStorage.getItem('sudoku_temp_ability_id') as AbilityId | null;
    const endsAt = parseInt(localStorage.getItem('sudoku_temp_ability_ends_at') || '0');
    if (!id || isNaN(endsAt) || endsAt <= Date.now()) {
      return { id: null, endsAtMs: 0 };
    }
    return { id, endsAtMs: endsAt };
  },

  getCompletedByCategory(): CompletedByCategory {
    const fallback: CompletedByCategory = { map: 0, custom: 0, pvp: 0, ai: 0 };
    if (typeof localStorage === 'undefined') return fallback;

    let catData: CompletedByCategory = fallback;
    const rawCat = localStorage.getItem('sudoku_completed_by_category');
    if (rawCat) {
      try {
        const parsed = JSON.parse(rawCat);
        if (parsed && typeof parsed === 'object') {
          catData = {
            map: typeof parsed.map === 'number' ? parsed.map : 0,
            custom: typeof parsed.custom === 'number' ? parsed.custom : 0,
            pvp: typeof parsed.pvp === 'number' ? parsed.pvp : 0,
            ai: typeof parsed.ai === 'number' ? parsed.ai : 0
          };
        }
      } catch {
        // ignore
      }
    }

    const legacyTotal = parseInt(localStorage.getItem('sudoku_total_completed') || '0');
    const catSum = catData.map + catData.custom + catData.pvp + catData.ai;

    if (legacyTotal > catSum) {
      catData.map += (legacyTotal - catSum);
      try {
        localStorage.setItem('sudoku_completed_by_category', JSON.stringify(catData));
      } catch {
        // ignore
      }
    }

    return catData;
  },

  incrementCompletedCategory(category: GameCategory = 'map'): number {
    const cats = this.getCompletedByCategory();
    cats[category] = (cats[category] || 0) + 1;
    const newTotal = cats.map + cats.custom + cats.pvp + cats.ai;

    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem('sudoku_completed_by_category', JSON.stringify(cats));
        const legacyTotal = parseInt(localStorage.getItem('sudoku_total_completed') || '0');
        const safeTotal = Math.max(legacyTotal, newTotal);
        localStorage.setItem('sudoku_total_completed', safeTotal.toString());
      } catch {
        // ignore
      }
    }

    return newTotal;
  },

  getTotalCompleted(): number {
    const cats = this.getCompletedByCategory();
    const sum = cats.map + cats.custom + cats.pvp + cats.ai;
    if (typeof localStorage === 'undefined') return sum;
    const legacyTotal = parseInt(localStorage.getItem('sudoku_total_completed') || '0');
    return Math.max(legacyTotal, sum);
  },

  getAvatar(): string {
    if (typeof localStorage === 'undefined') return '🎮';
    return localStorage.getItem('sudoku_avatar') || '🎮';
  },

  getTitle(): string {
    const level = this.getCurrentLevel();
    const totalCompleted = this.getTotalCompleted();
    if (typeof localStorage === 'undefined') return calculatePlayerTitle(level, 0, 1000, totalCompleted);
    return localStorage.getItem('sudoku_title') || calculatePlayerTitle(level, 0, 1000, totalCompleted);
  },

  getNotificationsEnabled(): boolean {
    if (typeof localStorage === 'undefined') return false;
    return localStorage.getItem('sudoku_notifications_enabled') === 'true';
  },

  saveNotificationsEnabled(enabled: boolean): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('sudoku_notifications_enabled', enabled ? 'true' : 'false');
    }
  },

  getCrystals(): number {
    if (typeof localStorage === 'undefined') return 0;
    const raw = localStorage.getItem('sudoku_crystals');
    const parsed = raw ? parseInt(raw) : 0;
    return isNaN(parsed) || parsed < 0 ? 0 : parsed;
  },

  getLevelCollectedCrystalsMap(): Record<string, number> {
    try {
      if (typeof localStorage === 'undefined') return {};
      const raw = localStorage.getItem('sudoku_level_crystals');
      if (!raw) return {};
      const obj = JSON.parse(raw);
      return typeof obj === 'object' && obj !== null ? obj : {};
    } catch {
      return {};
    }
  },

  getLevelCollectedCrystals(variant: SudokuVariant, level: number): number {
    const map = this.getLevelCollectedCrystalsMap();
    return Math.max(0, Math.floor(map[`${variant}_${level}`] || 0));
  },

  getUnlockedRelics(): RelicId[] {
    const playerLevel = this.getCurrentLevel();
    return RELICS.filter(r => isRelicUnlocked(r.id, playerLevel)).map(r => r.id);
  },

  getEquippedRelic(): RelicId | null {
    if (typeof localStorage === 'undefined') return 'golden_compass';
    const raw = localStorage.getItem('sudoku_equipped_relic');
    if (!raw) return 'golden_compass';
    const unlocked = this.getUnlockedRelics();
    return unlocked.includes(raw as RelicId) ? (raw as RelicId) : 'golden_compass';
  },

  equipRelic(id: RelicId | null): void {
    if (typeof localStorage === 'undefined') return;
    if (id) {
      localStorage.setItem('sudoku_equipped_relic', id);
    } else {
      localStorage.removeItem('sudoku_equipped_relic');
    }
  },

  getLevelBranchChoice(level: number): 'risk' | 'speed' {
    if (typeof localStorage === 'undefined') return 'speed';
    const choice = localStorage.getItem('sudoku_branch_' + level);
    return choice === 'risk' ? 'risk' : 'speed';
  },

  setLevelBranchChoice(level: number, choice: 'risk' | 'speed'): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem('sudoku_branch_' + level, choice);
  },

  getAbilitiesState(): Record<AbilityId, AbilityProgress> {
    try {
      if (typeof localStorage === 'undefined') return createDefaultAbilitiesState();
      const raw = localStorage.getItem('sudoku_abilities');
      const defaults = createDefaultAbilitiesState();
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      if (typeof parsed !== 'object' || parsed === null) return defaults;
      Object.keys(defaults).forEach(k => {
        const id = k as AbilityId;
        if (!parsed[id] || typeof parsed[id].level !== 'number') {
          parsed[id] = defaults[id];
        } else {
          parsed[id].cooldownEndsAtMs = typeof parsed[id].cooldownEndsAtMs === 'number' ? parsed[id].cooldownEndsAtMs : 0;
        }
      });
      return parsed;
    } catch {
      return createDefaultAbilitiesState();
    }
  },

  getAbilityProgress(id: AbilityId): AbilityProgress {
    const state = this.getAbilitiesState();
    const current = state[id] || { level: 0, cooldownEndsAtMs: 0 };

    const temp = this.getTemporaryAbilityInfo();
    if (temp.id === id && temp.endsAtMs > Date.now()) {
      return {
        level: Math.max(1, current.level),
        cooldownEndsAtMs: current.cooldownEndsAtMs
      };
    }

    return current;
  },

  getClaimedMapGates(): string[] {
    try {
      if (typeof localStorage === 'undefined') return [];
      const raw = localStorage.getItem('sudoku_claimed_gates');
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  },

  isMapGateClaimed(variant: SudokuVariant, gateLevel: number): boolean {
    const key = getMapGateKey(variant, gateLevel);
    return this.getClaimedMapGates().includes(key);
  },

  getBlockCollectedCrystals(variant: SudokuVariant, startLevel: number, endLevel: number): number {
    let total = 0;
    for (let lvl = startLevel; lvl <= endLevel; lvl++) {
      total += this.getLevelCollectedCrystals(variant, lvl);
    }
    return total;
  }
};
