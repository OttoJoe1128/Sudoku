import { AnalyticsService as metrics } from '../services/analyticsService';
import { pools } from '../engine/tiers';
import { DIFFICULTY_MULTIPLIERS } from '../engine/core/seedProtocol';
import { signInAnonymously } from 'firebase/auth';
import { doc, getDoc, setDoc, addDoc, collection, query, where, getDocs, limit, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../api/firebase';
import { SudokuVariant } from '../engine/sudoku';
import { formatDisplayName, sanitizeUsername } from '../utils/sanitize';
import {
  AbilityId,
  AbilityProgress,
  ECONOMY_CONFIG,
  getAbilityCooldownMs,
  getUpgradeCost,
  computeLevelCrystalDelta
} from '../engine/abilities';
import { getMapGateDef, getMapGateKey } from '../engine/mapGates';
import { RelicId } from '../engine/relics';
import {
  isTestRuntime,
  GameCategory,
  CompletedByCategory,
  GameCompletionDetails,
  UserData,
  ProfileStats,
  VARIANT_MULTIPLIERS,
  computeNextJourneyLevel,
  calculatePlayerTitle,
  formatTime
} from './userTypes';
import { userStorage } from './userStorage';

export type { GameCategory, CompletedByCategory, GameCompletionDetails, UserData, ProfileStats };
export { VARIANT_MULTIPLIERS, computeNextJourneyLevel };

export const UserManager = {
  calculatePlayerTitle(
    level: number = 1,
    duelWins: number = 0,
    duelMmr: number = 1000,
    totalCompleted: number = 0
  ): string {
    return calculatePlayerTitle(level, duelWins, duelMmr, totalCompleted);
  },

  async checkUsernameAvailability(username: string): Promise<{ available: boolean; suggestion?: string }> {
    if (isTestRuntime() || (typeof navigator !== 'undefined' && navigator.onLine === false)) return { available: true };
    try {
      const clean = username.trim();
      const lower = clean.toLowerCase();
      const myUid = auth.currentUser?.uid || '';

      const colRef = collection(db, 'leaderboard');
      const qLower = query(colRef, where('usernameLower', '==', lower), limit(5));
      const qClean = query(colRef, where('username', '==', clean), limit(5));

      const [snapLower, snapClean] = await Promise.all([
        getDocs(qLower),
        getDocs(qClean)
      ]);

      let taken = false;
      const checkDocs = (docs: Array<any>) => {
        for (const docSnap of docs) {
          const data = docSnap.data();
          if (docSnap.id !== myUid && data.uid !== myUid) {
            taken = true;
            break;
          }
        }
      };

      checkDocs(snapLower.docs);
      if (!taken) {
        checkDocs(snapClean.docs);
      }

      if (taken) {
        const base = clean.slice(0, 9);
        const suggestion = `${base}${Math.floor(10 + Math.random() * 89)}`;
        return { available: false, suggestion };
      }

      return { available: true };
    } catch {
      return { available: true };
    }
  },

  async setPresence(status: 'available' | 'in_game' | 'in_duel' | 'offline'): Promise<void> {
    if (isTestRuntime()) return;
    try {
      if (auth.currentUser) {
        const uid = auth.currentUser.uid;
        await setDoc(doc(db, 'leaderboard', uid), {
          onlineStatus: status,
          lastSeenMs: Date.now(),
          updatedAt: serverTimestamp()
        }, { merge: true });
      }
    } catch {
      // ignore
    }
  },

  getVariantLevel(variant: SudokuVariant = 'classic'): number {
    return userStorage.getVariantLevel(variant);
  },

  async updateVariantLevel(variant: SudokuVariant, newLevel: number, addedGold: number = 0): Promise<void> {
    const currentVariantLevel = this.getVariantLevel(variant);
    const updatedLevel = Math.min(1000, Math.max(currentVariantLevel, newLevel));
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(`sudoku_level_${variant}`, updatedLevel.toString());
    }

    let currentGold = this.getGold();
    if (addedGold > 0) {
      currentGold += addedGold;
      userStorage.setGold(currentGold);
    }

    if (variant === 'classic') {
      const currentClassicLevel = this.getCurrentLevel();
      const updatedClassic = Math.min(1000, Math.max(currentClassicLevel, updatedLevel));
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('sudoku_level', updatedClassic.toString());
      }
    }

    if (isTestRuntime()) return;

    try {
      if (auth.currentUser) {
        const uid = auth.currentUser.uid;
        const updates: Record<string, any> = {
          [`level_${variant}`]: updatedLevel,
          gold: currentGold,
          goldUpdatedAtMs: userStorage.getGoldUpdatedAt(),
          updatedAt: serverTimestamp()
        };
        if (variant === 'classic') {
          updates.level = Math.max(this.getCurrentLevel(), updatedLevel);
        }
        await setDoc(doc(db, 'leaderboard', uid), updates, { merge: true });
      }
    } catch {
      // ignore
    }
  },

  getVariantScore(variant: SudokuVariant = 'classic'): number {
    return userStorage.getVariantScore(variant);
  },

  async updateVariantProgress(variant: SudokuVariant, level: number, pointsGained: number) {
    const currentVariantLevel = this.getVariantLevel(variant);
    const safeLevel = Math.max(currentVariantLevel, level);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(`sudoku_level_${variant}`, safeLevel.toString());
    }

    const mult = VARIANT_MULTIPLIERS[variant] || 1.0;
    const currentScore = this.getVariantScore(variant);
    const newScore = currentScore + Math.round(pointsGained * mult);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(`sudoku_score_${variant}`, newScore.toString());
    }

    if (variant === 'classic') {
      const currentClassic = this.getCurrentLevel();
      const safeClassic = Math.max(currentClassic, safeLevel);
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('sudoku_level', safeClassic.toString());
      }
    }

    if (isTestRuntime()) return;

    try {
      if (auth.currentUser) {
        const uid = auth.currentUser.uid;
        const updates: Record<string, any> = {
          [`level_${variant}`]: safeLevel,
          [`score_${variant}`]: newScore,
          updatedAt: serverTimestamp()
        };
        if (variant === 'classic') {
          updates.level = Math.max(this.getCurrentLevel(), safeLevel);
        }
        await setDoc(doc(db, 'leaderboard', uid), updates, { merge: true });
      }
    } catch {
      // ignore
    }
  },

  validateAndRepairLocalState(): void {
    userStorage.validateAndRepairLocalState();
  },

  getOfflineFallbackUser(): UserData | null {
    return userStorage.getOfflineFallbackUser();
  },

  async syncFullEconomyToCloud(): Promise<void> {
    if (isTestRuntime()) return;
    try {
      if (auth.currentUser) {
        const uid = auth.currentUser.uid;
        const now = new Date();
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

        const tempInfo = this.getTemporaryAbilityInfo();
        const localName = (this.getUsername() || '').trim();

        const fullData: Record<string, any> = {
          uid,
          gold: this.getGold(),
          goldUpdatedAtMs: userStorage.getGoldUpdatedAt(),
          crystals: this.getCrystals(),
          level: this.getCurrentLevel(),
          level_classic: this.getVariantLevel('classic'),
          level_irregular: this.getVariantLevel('irregular'),
          level_killer: this.getVariantLevel('killer'),
          level_wordoku: this.getVariantLevel('wordoku'),
          level_samurai: this.getVariantLevel('samurai'),
          score_classic: this.getVariantScore('classic'),
          score_irregular: this.getVariantScore('irregular'),
          score_killer: this.getVariantScore('killer'),
          score_wordoku: this.getVariantScore('wordoku'),
          score_samurai: this.getVariantScore('samurai'),
          total_completed: this.getTotalCompleted(),
          completed_by_category: this.getCompletedByCategory(),
          streak_count: this.getDailyStreak(),
          last_streak_date: todayStr,
          temp_ability_id: tempInfo.id,
          temp_ability_ends_at: tempInfo.endsAtMs,
          abilities: this.getAbilitiesState(),
          level_crystals: this.getLevelCollectedCrystalsMap(),
          claimed_gates: this.getClaimedMapGates(),
          avatar: this.getAvatar(),
          title: this.getTitle(),
          lastSeenMs: Date.now(),
          updatedAt: serverTimestamp()
        };

        if (localName && localName !== 'Guest' && localName !== 'Misafir') {
          fullData.username = localName;
          fullData.usernameLower = localName.trim().toLowerCase();
        }

        await setDoc(doc(db, 'leaderboard', uid), fullData, { merge: true });
      }
    } catch (e) {
      console.warn("Bulut tam ekonomi senkronizasyonu hatası:", e);
    }
  },

  async initUser(): Promise<UserData | null> {
    if (isTestRuntime() || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      return this.getOfflineFallbackUser();
    }

    const fetchPromise = (async () => {
      if (!auth.currentUser && typeof (auth as any).authStateReady === 'function') {
        try {
          await (auth as any).authStateReady();
        } catch {
          // ignore
        }
      }

      const cred = auth.currentUser ? { user: auth.currentUser } : await signInAnonymously(auth);
      const uid = cred.user.uid;

      const userDocRef = doc(db, 'leaderboard', uid);
      const userDocSnap = await getDoc(userDocRef);

      if (userDocSnap.exists()) {
        const data = userDocSnap.data();

        const rawRemoteName = typeof data.username === 'string' ? data.username.trim() : '';
        const isRemotePlaceholder = !rawRemoteName || rawRemoteName === 'Guest' || rawRemoteName === 'Misafir' || rawRemoteName === 'Oyuncu';
        const localExistingName = (this.getUsername() || '').trim();
        const isLocalValid = Boolean(localExistingName && localExistingName !== 'Guest' && localExistingName !== 'Misafir');

        let username = rawRemoteName;
        if (isRemotePlaceholder) {
          if (isLocalValid) {
            username = localExistingName;
          } else if (auth.currentUser?.email) {
            username = sanitizeUsername(auth.currentUser.email.split('@')[0]) || 'Oyuncu';
          } else {
            username = 'Oyuncu';
          }
        }

        const level = typeof data.level === 'number' ? data.level : 1;
        const avatar = data.avatar || '🎮';
        const duelWins = typeof data.duel_wins === 'number' ? data.duel_wins : 0;
        const duelMmr = typeof data.duel_mmr === 'number' ? data.duel_mmr : 1000;
        const totalCompleted = typeof data.total_completed === 'number' ? data.total_completed : 0;

        // Gold Timestamp Protection
        const localGoldRaw = typeof localStorage !== 'undefined' ? localStorage.getItem('sudoku_gold') : null;
        const localGoldTs = userStorage.getGoldUpdatedAt();
        const remoteGold = typeof data.gold === 'number' ? data.gold : 100;
        const remoteGoldTs = typeof data.goldUpdatedAtMs === 'number' ? data.goldUpdatedAtMs : 0;

        let finalGold = remoteGold;
        let finalGoldTs = remoteGoldTs || Date.now();

        if (localGoldRaw !== null && localGoldTs > remoteGoldTs) {
          const parsedLocal = parseInt(localGoldRaw, 10);
          if (!isNaN(parsedLocal) && parsedLocal >= 0) {
            finalGold = parsedLocal;
            finalGoldTs = localGoldTs;
          }
        }

        userStorage.setGold(finalGold, finalGoldTs);

        const localTotal = this.getTotalCompleted();
        const safeTotal = Math.max(localTotal, totalCompleted);
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('sudoku_total_completed', safeTotal.toString());
        }

        if (typeof data.crystals === 'number') {
          const safeCrystals = Math.max(this.getCrystals(), data.crystals);
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('sudoku_crystals', safeCrystals.toString());
          }
        }

        if (data.abilities && typeof data.abilities === 'object') {
          const localAbilities = this.getAbilitiesState();
          const mergedAbilities = { ...localAbilities };
          Object.keys(data.abilities).forEach(k => {
            const id = k as AbilityId;
            const remoteProg = data.abilities[id];
            if (remoteProg && typeof remoteProg === 'object') {
              const localProg = mergedAbilities[id] || { level: 0, cooldownEndsAtMs: 0 };
              mergedAbilities[id] = {
                level: Math.max(localProg.level || 0, remoteProg.level || 0),
                cooldownEndsAtMs: Math.max(localProg.cooldownEndsAtMs || 0, remoteProg.cooldownEndsAtMs || 0)
              };
            }
          });
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('sudoku_abilities', JSON.stringify(mergedAbilities));
          }
        }

        if (data.level_crystals && typeof data.level_crystals === 'object') {
          const localLevelCrystals = this.getLevelCollectedCrystalsMap();
          const mergedLevelCrystals = { ...localLevelCrystals };
          Object.keys(data.level_crystals).forEach(k => {
            const remoteVal = typeof data.level_crystals[k] === 'number' ? data.level_crystals[k] : 0;
            const localVal = typeof mergedLevelCrystals[k] === 'number' ? mergedLevelCrystals[k] : 0;
            mergedLevelCrystals[k] = Math.max(localVal, remoteVal);
          });
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('sudoku_level_crystals', JSON.stringify(mergedLevelCrystals));
          }
        }

        if (Array.isArray(data.claimed_gates)) {
          const localGates = this.getClaimedMapGates();
          const mergedGates = Array.from(new Set([...localGates, ...data.claimed_gates]));
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('sudoku_claimed_gates', JSON.stringify(mergedGates));
          }
        }

        (['classic', 'irregular', 'killer', 'wordoku', 'samurai'] as SudokuVariant[]).forEach(v => {
          const localLvl = this.getVariantLevel(v);
          const fireLvl = typeof data[`level_${v}`] === 'number' ? data[`level_${v}`] : (v === 'classic' ? level : 1);
          const safeLvl = Math.max(localLvl, fireLvl);
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem(`sudoku_level_${v}`, safeLvl.toString());
          }

          const localScore = this.getVariantScore(v);
          const fireScore = typeof data[`score_${v}`] === 'number' ? data[`score_${v}`] : 0;
          const safeScore = Math.max(localScore, fireScore);
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem(`sudoku_score_${v}`, safeScore.toString());
          }
        });

        const classicLvl = this.getVariantLevel('classic');
        const safeClassic = Math.max(this.getCurrentLevel(), level, classicLvl);
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('sudoku_level', safeClassic.toString());
          localStorage.setItem('sudoku_username', username);
          localStorage.setItem('sudoku_avatar', avatar);
        }

        this.validateAndRepairLocalState();

        // 2-Way Sync: write back to Firestore if local levels/scores are higher
        const dirtyUpdates: Record<string, any> = {};
        if (username && username !== rawRemoteName) {
          dirtyUpdates.username = username;
          dirtyUpdates.usernameLower = username.trim().toLowerCase();
        }
        if (finalGold !== remoteGold) {
          dirtyUpdates.gold = finalGold;
          dirtyUpdates.goldUpdatedAtMs = finalGoldTs;
        }
        (['classic', 'irregular', 'killer', 'wordoku', 'samurai'] as SudokuVariant[]).forEach(v => {
          const localLvl = this.getVariantLevel(v);
          const fireLvl = typeof data[`level_${v}`] === 'number' ? data[`level_${v}`] : (v === 'classic' ? level : 1);
          if (localLvl > fireLvl) {
            dirtyUpdates[`level_${v}`] = localLvl;
            if (v === 'classic') dirtyUpdates.level = localLvl;
          }

          const localScore = this.getVariantScore(v);
          const fireScore = typeof data[`score_${v}`] === 'number' ? data[`score_${v}`] : 0;
          if (localScore > fireScore) {
            dirtyUpdates[`score_${v}`] = localScore;
          }
        });

        if (safeTotal > totalCompleted) {
          dirtyUpdates.total_completed = safeTotal;
        }

        if (Object.keys(dirtyUpdates).length > 0) {
          dirtyUpdates.updatedAt = serverTimestamp();
          await setDoc(userDocRef, dirtyUpdates, { merge: true });
        }

        const title = this.calculatePlayerTitle(safeClassic, duelWins, duelMmr, safeTotal);
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('sudoku_title', title);
        }

        await this.setPresence('available');

        return { uid, username, gold: finalGold, level: safeClassic, avatar, title, duel_wins: duelWins, duel_mmr: duelMmr };
      }

      const localUsername = this.getUsername();
      if (localUsername) {
        const found = await this.findUserByName(localUsername);
        if (found) {
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('sudoku_gold', found.gold.toString());

            (['classic', 'irregular', 'killer', 'wordoku', 'samurai'] as SudokuVariant[]).forEach(v => {
              if (found.variantLevels && typeof found.variantLevels[v] === 'number') {
                const safeLvl = Math.max(this.getVariantLevel(v), found.variantLevels[v]);
                localStorage.setItem(`sudoku_level_${v}`, safeLvl.toString());
              }
              if (found.variantScores && typeof found.variantScores[v] === 'number') {
                const safeScore = Math.max(this.getVariantScore(v), found.variantScores[v]);
                localStorage.setItem(`sudoku_score_${v}`, safeScore.toString());
              }
            });

            const safeClassic = Math.max(this.getCurrentLevel(), found.level, this.getVariantLevel('classic'));
            localStorage.setItem('sudoku_level', safeClassic.toString());

            const localTotal = this.getTotalCompleted();
            const safeTotal = Math.max(localTotal, found.total_completed || 0);
            localStorage.setItem('sudoku_total_completed', safeTotal.toString());

            const calcTitle = this.calculatePlayerTitle(safeClassic, found.duel_wins || 0, found.duel_mmr || 1000, safeTotal);
            localStorage.setItem('sudoku_title', calcTitle);
          }

          const safeClassic = Math.max(this.getCurrentLevel(), found.level, this.getVariantLevel('classic'));
          const calcTitle = this.calculatePlayerTitle(safeClassic, found.duel_wins || 0, found.duel_mmr || 1000, this.getTotalCompleted());

          await setDoc(userDocRef, {
            uid,
            username: found.username,
            gold: found.gold,
            level: safeClassic,
            avatar: found.avatar || '🎮',
            title: calcTitle,
            duel_mmr: found.duel_mmr || 1000,
            bot_mmr: found.bot_mmr || 1000,
            onlineStatus: 'available',
            lastSeenMs: Date.now(),
            updatedAt: serverTimestamp()
          }, { merge: true });

          return { ...found, level: safeClassic, title: calcTitle };
        }
      }
      return null;
    })().catch(() => null);

    let timeoutId: ReturnType<typeof setTimeout>;
    const timeoutPromise = new Promise<UserData | null>((resolve) => {
      timeoutId = setTimeout(() => {
        console.warn("initUser zaman aşımına uğradı (3.5s), yerel veri kullanılıyor.");
        resolve(this.getOfflineFallbackUser());
      }, 3500);
    });

    try {
      const res = await Promise.race([fetchPromise, timeoutPromise]);
      return res || this.getOfflineFallbackUser();
    } catch (e) {
      console.warn("initUser Firebase hatası, yerel veri kullanılıyor:", e);
      return this.getOfflineFallbackUser();
    } finally {
      clearTimeout(timeoutId!);
    }
  },

  async findUserByName(username: string): Promise<UserData | null> {
    if (isTestRuntime()) return null;
    try {
      const directDocRef = doc(db, 'leaderboard', username);
      const directSnap = await getDoc(directDocRef);
      if (directSnap.exists()) {
        const d = directSnap.data();
        const level = typeof d.level === 'number' ? d.level : 1;
        const wins = typeof d.duel_wins === 'number' ? d.duel_wins : 0;
        const mmr = typeof d.duel_mmr === 'number' ? d.duel_mmr : 1000;
        const completed = typeof d.total_completed === 'number' ? d.total_completed : 0;

        const variantLevels: Record<SudokuVariant, number> = {
          classic: typeof d.level_classic === 'number' ? d.level_classic : level,
          irregular: typeof d.level_irregular === 'number' ? d.level_irregular : 1,
          killer: typeof d.level_killer === 'number' ? d.level_killer : 1,
          wordoku: typeof d.level_wordoku === 'number' ? d.level_wordoku : 1,
          samurai: typeof d.level_samurai === 'number' ? d.level_samurai : 1
        };

        const variantScores: Record<SudokuVariant, number> = {
          classic: typeof d.score_classic === 'number' ? d.score_classic : 0,
          irregular: typeof d.score_irregular === 'number' ? d.score_irregular : 0,
          killer: typeof d.score_killer === 'number' ? d.score_killer : 0,
          wordoku: typeof d.score_wordoku === 'number' ? d.score_wordoku : 0,
          samurai: typeof d.score_samurai === 'number' ? d.score_samurai : 0
        };

        return {
          uid: d.uid || username,
          username: d.username || username,
          gold: typeof d.gold === 'number' ? d.gold : 100,
          level,
          avatar: d.avatar || '🎮',
          title: this.calculatePlayerTitle(level, wins, mmr, completed),
          duel_mmr: mmr,
          bot_mmr: typeof d.bot_mmr === 'number' ? d.bot_mmr : 1000,
          total_completed: completed,
          duel_wins: wins,
          duel_losses: d.duel_losses,
          onlineStatus: d.onlineStatus || 'available',
          lastSeenMs: d.lastSeenMs,
          variantLevels,
          variantScores
        };
      }

      const q = query(collection(db, 'leaderboard'), where('username', '==', username));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const d = snap.docs[0].data();
        const level = typeof d.level === 'number' ? d.level : 1;
        const wins = typeof d.duel_wins === 'number' ? d.duel_wins : 0;
        const mmr = typeof d.duel_mmr === 'number' ? d.duel_mmr : 1000;
        const completed = typeof d.total_completed === 'number' ? d.total_completed : 0;

        const variantLevels: Record<SudokuVariant, number> = {
          classic: typeof d.level_classic === 'number' ? d.level_classic : level,
          irregular: typeof d.level_irregular === 'number' ? d.level_irregular : 1,
          killer: typeof d.level_killer === 'number' ? d.level_killer : 1,
          wordoku: typeof d.level_wordoku === 'number' ? d.level_wordoku : 1,
          samurai: typeof d.level_samurai === 'number' ? d.level_samurai : 1
        };

        const variantScores: Record<SudokuVariant, number> = {
          classic: typeof d.score_classic === 'number' ? d.score_classic : 0,
          irregular: typeof d.score_irregular === 'number' ? d.score_irregular : 0,
          killer: typeof d.score_killer === 'number' ? d.score_killer : 0,
          wordoku: typeof d.score_wordoku === 'number' ? d.score_wordoku : 0,
          samurai: typeof d.score_samurai === 'number' ? d.score_samurai : 0
        };

        return {
          uid: d.uid || snap.docs[0].id,
          username: d.username,
          gold: typeof d.gold === 'number' ? d.gold : 100,
          level,
          avatar: d.avatar || '🎮',
          title: this.calculatePlayerTitle(level, wins, mmr, completed),
          duel_mmr: mmr,
          bot_mmr: typeof d.bot_mmr === 'number' ? d.bot_mmr : 1000,
          total_completed: completed,
          duel_wins: wins,
          duel_losses: d.duel_losses,
          onlineStatus: d.onlineStatus || 'available',
          lastSeenMs: d.lastSeenMs,
          variantLevels,
          variantScores
        };
      }
    } catch {
      // ignore
    }
    return null;
  },

  getUsername(): string | null { return userStorage.getUsername(); },
  getGold(): number { return userStorage.getGold(); },
  getCurrentLevel(): number { return userStorage.getCurrentLevel(); },
  getDailyStreak(): number { return userStorage.getDailyStreak(); },
  getDailyStreakDates(): string[] { return userStorage.getDailyStreakDates(); },
  updateDailyStreak(): number { return userStorage.updateDailyStreak(); },
  isStreakBroken(): boolean { return userStorage.isStreakBroken(); },

  repairDailyStreak(): number {
    if (typeof localStorage === 'undefined') return this.getDailyStreak();
    if (!this.isStreakBroken()) {
      return this.getDailyStreak();
    }
    const newStreak = Math.max(1, this.getDailyStreak());
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    localStorage.setItem('sudoku_daily_streak', newStreak.toString());
    localStorage.setItem('sudoku_last_streak_date', todayStr);
    this.getDailyStreakDates();

    if (auth && auth.currentUser) {
      setDoc(doc(db, 'leaderboard', auth.currentUser.uid), {
        streak_count: newStreak,
        last_streak_date: todayStr,
        updatedAt: serverTimestamp()
      }, { merge: true }).catch(() => {});
    }

    return newStreak;
  },

  getTemporaryAbilityInfo(): { id: AbilityId | null; endsAtMs: number } {
    return userStorage.getTemporaryAbilityInfo();
  },

  grantTemporaryAbilityReward(): { id: AbilityId; endsAtMs: number } {
    const abilities: AbilityId[] = ['oracle_eye', 'crystal_shield', 'rhythm_bender', 'seal_breaker', 'rune_magnet'];
    const randomAbility = abilities[Math.floor(Math.random() * abilities.length)];
    const endsAtMs = Date.now() + 24 * 3600_000;

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('sudoku_temp_ability_id', randomAbility);
      localStorage.setItem('sudoku_temp_ability_ends_at', endsAtMs.toString());
    }

    if (auth && auth.currentUser) {
      setDoc(doc(db, 'leaderboard', auth.currentUser.uid), {
        temp_ability_id: randomAbility,
        temp_ability_ends_at: endsAtMs,
        updatedAt: serverTimestamp()
      }, { merge: true }).catch(() => {});
    }

    return { id: randomAbility, endsAtMs };
  },

  getCompletedByCategory(): CompletedByCategory {
    return userStorage.getCompletedByCategory();
  },

  incrementCompletedCategory(category: GameCategory = 'map'): number {
    return userStorage.incrementCompletedCategory(category);
  },

  getTotalCompleted(): number {
    return userStorage.getTotalCompleted();
  },

  getAvatar(): string { return userStorage.getAvatar(); },
  getTitle(): string { return userStorage.getTitle(); },
  getNotificationsEnabled(): boolean { return userStorage.getNotificationsEnabled(); },
  saveNotificationsEnabled(enabled: boolean) { userStorage.saveNotificationsEnabled(enabled); },

  async saveUser(username: string): Promise<UserData> {
    const currentGold = this.getGold();
    const currentLevel = this.getCurrentLevel();
    const avatar = this.getAvatar();
    const title = this.getTitle();

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('sudoku_username', username);
    }

    if (isTestRuntime()) {
      return { username, gold: currentGold, level: currentLevel, avatar, title };
    }

    try {
      const cred = auth.currentUser ? { user: auth.currentUser } : await signInAnonymously(auth);
      const uid = cred.user.uid;
      const userDocRef = doc(db, 'leaderboard', uid);
      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

      await setDoc(userDocRef, {
        uid,
        username,
        usernameLower: username.trim().toLowerCase(),
        gold: currentGold,
        crystals: this.getCrystals(),
        level: currentLevel,
        level_classic: this.getVariantLevel('classic'),
        level_irregular: this.getVariantLevel('irregular'),
        level_killer: this.getVariantLevel('killer'),
        level_wordoku: this.getVariantLevel('wordoku'),
        level_samurai: this.getVariantLevel('samurai'),
        score_classic: this.getVariantScore('classic'),
        score_irregular: this.getVariantScore('irregular'),
        score_killer: this.getVariantScore('killer'),
        score_wordoku: this.getVariantScore('wordoku'),
        score_samurai: this.getVariantScore('samurai'),
        total_completed: this.getTotalCompleted(),
        completed_by_category: this.getCompletedByCategory(),
        streak_count: this.getDailyStreak(),
        last_streak_date: todayStr,
        temp_ability_id: this.getTemporaryAbilityInfo().id,
        temp_ability_ends_at: this.getTemporaryAbilityInfo().endsAtMs,
        abilities: this.getAbilitiesState(),
        level_crystals: this.getLevelCollectedCrystalsMap(),
        claimed_gates: this.getClaimedMapGates(),
        avatar,
        title,
        onlineStatus: 'available',
        lastSeenMs: Date.now(),
        updatedAt: serverTimestamp()
      }, { merge: true });
      return { uid, username, gold: currentGold, level: currentLevel, avatar, title };
    } catch (e) {
      console.warn("Kullanıcı Firebase'e kaydedilemedi:", e);
      return { username, gold: currentGold, level: currentLevel, avatar, title };
    }
  },

  async updateProgress(level: number, gold: number): Promise<void> {
    const safeLevel = Math.max(this.getCurrentLevel(), this.getVariantLevel('classic'), level);
    userStorage.setGold(gold);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('sudoku_level', safeLevel.toString());
      localStorage.setItem('sudoku_level_classic', safeLevel.toString());
    }

    if (isTestRuntime()) return;

    const currentTitle = this.getTitle();

    try {
      if (auth.currentUser) {
        const uid = auth.currentUser.uid;
        const userDocRef = doc(db, 'leaderboard', uid);
        const now = new Date();
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

        await setDoc(userDocRef, {
          level: safeLevel,
          level_classic: safeLevel,
          gold,
          goldUpdatedAtMs: userStorage.getGoldUpdatedAt(),
          crystals: this.getCrystals(),
          title: currentTitle,
          streak_count: this.getDailyStreak(),
          last_streak_date: todayStr,
          total_completed: this.getTotalCompleted(),
          completed_by_category: this.getCompletedByCategory(),
          abilities: this.getAbilitiesState(),
          level_crystals: this.getLevelCollectedCrystalsMap(),
          claimed_gates: this.getClaimedMapGates(),
          lastSeenMs: Date.now(),
          updatedAt: serverTimestamp()
        }, { merge: true });
      }
    } catch (e) {
      console.warn("Firestore ilerlemesi güncellenemedi:", e);
    }
  },

  async updateProfileCustomization(avatar: string, title: string) {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('sudoku_avatar', avatar);
      localStorage.setItem('sudoku_title', title);
    }

    if (isTestRuntime()) return;

    try {
      if (auth.currentUser) {
        const uid = auth.currentUser.uid;
        await setDoc(doc(db, 'leaderboard', uid), {
          avatar,
          title,
          updatedAt: serverTimestamp()
        }, { merge: true });
      }
    } catch (e) {
      console.warn("Profil özelleştirmeleri kaydedilemedi:", e);
    }
  },

  async recordDuelResult(isWin: boolean, isBot: boolean = false, mmrChange: number = 0, rewardGold: number = 0) {
    try {
      if (isWin) {
        this.incrementCompletedCategory(isBot ? 'ai' : 'pvp');
      }

      const currentGold = this.getGold();
      const newGold = Math.max(0, currentGold + rewardGold);
      userStorage.setGold(newGold);

      if (isTestRuntime()) return;

      if (auth.currentUser) {
        const uid = auth.currentUser.uid;
        const userDocRef = doc(db, 'leaderboard', uid);
        const snap = await getDoc(userDocRef);
        const currentData = snap.exists() ? snap.data() : {};

        const level = typeof currentData.level === 'number' ? currentData.level : this.getCurrentLevel();
        const wins = (typeof currentData.duel_wins === 'number' ? currentData.duel_wins : 0) + (isWin ? 1 : 0);
        const losses = (typeof currentData.duel_losses === 'number' ? currentData.duel_losses : 0) + (isWin ? 0 : 1);
        const localTotal = this.getTotalCompleted();
        const remoteTotal = typeof currentData.total_completed === 'number' ? currentData.total_completed : 0;
        const finalTotal = Math.max(localTotal, remoteTotal);

        const currentPvpMmr = typeof currentData.duel_mmr === 'number' ? currentData.duel_mmr : 1000;
        const currentBotMmr = typeof currentData.bot_mmr === 'number' ? currentData.bot_mmr : 1000;

        const effectiveMmrChange = mmrChange !== 0 ? mmrChange : (isWin ? 25 : -20);
        const updatedMmr = isBot ? currentPvpMmr : Math.max(100, currentPvpMmr + effectiveMmrChange);
        const newTitle = this.calculatePlayerTitle(level, wins, updatedMmr, finalTotal);

        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('sudoku_title', newTitle);
        }

        const cats = this.getCompletedByCategory();
        const updates: any = {
          gold: newGold,
          goldUpdatedAtMs: userStorage.getGoldUpdatedAt(),
          duel_wins: wins,
          duel_losses: losses,
          title: newTitle,
          total_completed: finalTotal,
          completed_map: Math.max(cats.map, typeof currentData.completed_map === 'number' ? currentData.completed_map : 0),
          completed_custom: Math.max(cats.custom, typeof currentData.completed_custom === 'number' ? currentData.completed_custom : 0),
          completed_pvp: Math.max(cats.pvp, typeof currentData.completed_pvp === 'number' ? currentData.completed_pvp : 0),
          completed_ai: Math.max(cats.ai, typeof currentData.completed_ai === 'number' ? currentData.completed_ai : 0),
          lastSeenMs: Date.now(),
          updatedAt: serverTimestamp()
        };

        if (isBot) {
          updates.bot_mmr = Math.max(100, currentBotMmr + effectiveMmrChange);
        } else {
          updates.duel_mmr = updatedMmr;
        }

        await setDoc(userDocRef, updates, { merge: true });
      }
    } catch (e) {
      console.warn("Düello sonucu kaydedilemedi:", e);
    }
  },

  async recordGameCompletion(details: GameCompletionDetails): Promise<void> {
    try {
      const category = details.category || 'map';
      const safeTotal = this.incrementCompletedCategory(category);
      const cats = this.getCompletedByCategory();

      if (isTestRuntime()) return;

      const cred = auth.currentUser ? { user: auth.currentUser } : await signInAnonymously(auth);
      const uid = cred.user.uid;
      const username = this.getUsername() || 'Oyuncu';

      const now = new Date();
      const monthYear = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

      await addDoc(collection(db, 'game_records'), {
        uid,
        username,
        level: details.level,
        difficulty: details.difficulty,
        variant: details.variant || 'classic',
        category,
        timeElapsed: details.timeElapsed,
        timeFormatted: details.timeFormatted,
        errors: details.errors,
        hintsUsed: details.hintsUsed,
        monthYear,
        completedAt: serverTimestamp()
      });

      const userDocRef = doc(db, 'leaderboard', uid);
      const snap = await getDoc(userDocRef);
      const currentData = snap.exists() ? snap.data() : {};

      const level = typeof currentData.level === 'number' ? currentData.level : details.level;
      const wins = typeof currentData.duel_wins === 'number' ? currentData.duel_wins : 0;
      const mmr = typeof currentData.duel_mmr === 'number' ? currentData.duel_mmr : 1000;

      const remoteTotal = typeof currentData.total_completed === 'number' ? currentData.total_completed : 0;
      const finalTotal = Math.max(safeTotal, remoteTotal);

      const calcTitle = this.calculatePlayerTitle(level, wins, mmr, finalTotal);
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('sudoku_title', calcTitle);
      }

      const updates: Record<string, any> = {
        uid,
        username,
        title: calcTitle,
        lastSeenMs: Date.now(),
        updatedAt: serverTimestamp(),
        total_completed: finalTotal,
        completed_map: Math.max(cats.map, typeof currentData.completed_map === 'number' ? currentData.completed_map : 0),
        completed_custom: Math.max(cats.custom, typeof currentData.completed_custom === 'number' ? currentData.completed_custom : 0),
        completed_pvp: Math.max(cats.pvp, typeof currentData.completed_pvp === 'number' ? currentData.completed_pvp : 0),
        completed_ai: Math.max(cats.ai, typeof currentData.completed_ai === 'number' ? currentData.completed_ai : 0)
      };

      const diffKey = `best_${details.difficulty}`;
      const prevBest = typeof currentData[diffKey] === 'number' ? currentData[diffKey] : null;

      if (prevBest === null || details.timeElapsed < prevBest) {
        updates[diffKey] = details.timeElapsed;
      }

      await setDoc(userDocRef, updates, { merge: true });

      // Disiplin puanı kazanımı
      const basePoints = details.category === 'custom' ? 100 * DIFFICULTY_MULTIPLIERS[pools[details.difficulty]] : details.difficulty === 'basit' ? 50 : details.difficulty === 'orta' ? 100 : 200;
      await this.updateVariantProgress(details.variant || 'classic', this.getVariantLevel(details.variant || 'classic'), basePoints);
    } catch (e) {
      console.warn("Oyun süresi ve kaydı Firebase'e yazılamadı:", e);
    }
  },

  async getUserProfileStats(targetUid?: string, localOnly = false): Promise<ProfileStats> {
    const isSelf = !targetUid || (auth.currentUser && targetUid === auth.currentUser.uid);

    if (isSelf) {
      const level = this.getCurrentLevel();
      const gold = this.getGold();
      const avatar = this.getAvatar();
      const username = this.getUsername() || 'Oyuncu';
      const notificationsEnabled = this.getNotificationsEnabled();

      let totalCompleted = this.getTotalCompleted();
      let duelWins = 0;
      let duelLosses = 0;
      let duelMmr = 1000;
      let botMmr = 1000;
      let bestBasit: number | undefined;
      let bestOrta: number | undefined;
      let bestZor: number | undefined;

      const variantScores: Record<SudokuVariant, number> = {
        classic: this.getVariantScore('classic'),
        irregular: this.getVariantScore('irregular'),
        killer: this.getVariantScore('killer'),
        wordoku: this.getVariantScore('wordoku'),
        samurai: this.getVariantScore('samurai')
      };

      const variantLevels: Record<SudokuVariant, number> = {
        classic: this.getVariantLevel('classic'),
        irregular: this.getVariantLevel('irregular'),
        killer: this.getVariantLevel('killer'),
        wordoku: this.getVariantLevel('wordoku'),
        samurai: this.getVariantLevel('samurai')
      };

      const uid = auth.currentUser ? auth.currentUser.uid : undefined;
      if (!localOnly && uid && !isTestRuntime()) {
        try {
          const snap = await getDoc(doc(db, 'leaderboard', uid));
          if (snap.exists()) {
            const d = snap.data();
            totalCompleted = Math.max(totalCompleted, typeof d.total_completed === 'number' ? d.total_completed : 0);
            duelWins = typeof d.duel_wins === 'number' ? d.duel_wins : 0;
            duelLosses = typeof d.duel_losses === 'number' ? d.duel_losses : 0;
            duelMmr = typeof d.duel_mmr === 'number' ? d.duel_mmr : 1000;
            botMmr = typeof d.bot_mmr === 'number' ? d.bot_mmr : 1000;
            bestBasit = d.best_basit;
            bestOrta = d.best_orta;
            bestZor = d.best_zor;

            (['classic', 'irregular', 'killer', 'wordoku', 'samurai'] as SudokuVariant[]).forEach(v => {
              if (typeof d[`score_${v}`] === 'number') variantScores[v] = Math.max(variantScores[v], d[`score_${v}`]);
              if (typeof d[`level_${v}`] === 'number') variantLevels[v] = Math.max(variantLevels[v], d[`level_${v}`]);
            });
          }
        } catch {
          // ignore
        }
      }

      const title = this.calculatePlayerTitle(level, duelWins, duelMmr, totalCompleted);
      let maxScore = -1;
      let dominantVariant: SudokuVariant = 'classic';
      (Object.keys(variantScores) as SudokuVariant[]).forEach(v => {
        if (variantScores[v] > maxScore) {
          maxScore = variantScores[v];
          dominantVariant = v;
        }
      });

      return {
        uid,
        username,
        level,
        gold,
        avatar,
        title,
        notificationsEnabled,
        totalCompleted,
        duelWins,
        duelLosses,
        duelMmr,
        botMmr,
        bestBasitFormatted: formatTime(bestBasit),
        bestOrtaFormatted: formatTime(bestOrta),
        bestZorFormatted: formatTime(bestZor),
        variantScores,
        variantLevels,
        dominantVariant
      };
    }

    // HEDEF OYUNCU (BAŞKA OYUNCU PROFILI) - YEREL VERI SIZDIRILMAZ
    let username = 'Oyuncu';
    let level = 1;
    let gold = 0;
    let avatar = 'av_prism';
    let totalCompleted = 0;
    let duelWins = 0;
    let duelLosses = 0;
    let duelMmr = 1000;
    let botMmr = 1000;
    let bestBasit: number | undefined;
    let bestOrta: number | undefined;
    let bestZor: number | undefined;
    let hasRemoteDoc = false;

    const variantScores: Record<SudokuVariant, number> = { classic: 0, irregular: 0, killer: 0, wordoku: 0, samurai: 0 };
    const variantLevels: Record<SudokuVariant, number> = { classic: 1, irregular: 1, killer: 1, wordoku: 1, samurai: 1 };

    if (targetUid && !isTestRuntime()) {
      try {
        const snap = await getDoc(doc(db, 'leaderboard', targetUid));
        if (snap.exists()) {
          hasRemoteDoc = true;
          const d = snap.data();
          username = formatDisplayName(d.username || targetUid, targetUid);
          level = typeof d.level === 'number' ? d.level : parseInt(d.level) || 1;
          gold = typeof d.gold === 'number' ? d.gold : parseInt(d.gold) || 0;
          avatar = d.avatar || 'av_prism';
          totalCompleted = typeof d.total_completed === 'number' ? d.total_completed : 0;
          duelWins = typeof d.duel_wins === 'number' ? d.duel_wins : 0;
          duelLosses = typeof d.duel_losses === 'number' ? d.duel_losses : 0;
          duelMmr = typeof d.duel_mmr === 'number' ? d.duel_mmr : 1000;
          botMmr = typeof d.bot_mmr === 'number' ? d.bot_mmr : 1000;
          bestBasit = d.best_basit;
          bestOrta = d.best_orta;
          bestZor = d.best_zor;

          (['classic', 'irregular', 'killer', 'wordoku', 'samurai'] as SudokuVariant[]).forEach(v => {
            if (typeof d[`score_${v}`] === 'number') variantScores[v] = d[`score_${v}`];
            if (typeof d[`level_${v}`] === 'number') variantLevels[v] = d[`level_${v}`];
          });
        }
      } catch (e) {
        console.warn("Hedef oyuncu istatistikleri çekilemedi:", e);
      }
    }

    const title = this.calculatePlayerTitle(level, duelWins, duelMmr, totalCompleted);
    let maxScore = -1;
    let dominantVariant: SudokuVariant = 'classic';
    (Object.keys(variantScores) as SudokuVariant[]).forEach(v => {
      if (variantScores[v] > maxScore) {
        maxScore = variantScores[v];
        dominantVariant = v;
      }
    });

    return {
      uid: targetUid,
      username,
      level,
      gold,
      avatar,
      title,
      hasRemoteDoc,
      notificationsEnabled: false,
      totalCompleted,
      duelWins,
      duelLosses,
      duelMmr,
      botMmr,
      bestBasitFormatted: formatTime(bestBasit),
      bestOrtaFormatted: formatTime(bestOrta),
      bestZorFormatted: formatTime(bestZor),
      variantScores,
      variantLevels,
      dominantVariant
    };
  },

  formatTime(seconds?: number): string {
    return formatTime(seconds);
  },

  getCrystals(): number { return userStorage.getCrystals(); },

  async addCrystals(amount: number): Promise<number> {
    if (amount <= 0) return this.getCrystals();
    const newTotal = this.getCrystals() + amount;
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('sudoku_crystals', newTotal.toString());
      metrics.trackEvent('currency_change',{currency:'crystal',delta:amount});
    }
    if (isTestRuntime()) return newTotal;
    try {
      if (auth.currentUser) {
        await setDoc(doc(db, 'leaderboard', auth.currentUser.uid), {
          crystals: newTotal,
          updatedAt: serverTimestamp()
        }, { merge: true });
      }
    } catch (e) {
      console.warn("Firestore kristal güncellenemedi:", e);
    }
    return newTotal;
  },

  async spendCrystals(amount: number): Promise<boolean> {
    if (amount <= 0) return true;
    const current = this.getCrystals();
    if (current < amount) return false;
    const newTotal = current - amount;
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('sudoku_crystals', newTotal.toString());
      metrics.trackEvent('currency_change',{currency:'crystal',delta:-amount});
    }
    if (isTestRuntime()) return true;

    try {
      if (auth.currentUser) {
        await setDoc(doc(db, 'leaderboard', auth.currentUser.uid), {
          crystals: newTotal,
          updatedAt: serverTimestamp()
        }, { merge: true });
      }
    } catch (e) {
      console.warn("Firestore kristal güncellenemedi:", e);
    }
    return true;
  },

  getLevelCollectedCrystalsMap(): Record<string, number> { return userStorage.getLevelCollectedCrystalsMap(); },
  getLevelCollectedCrystals(variant: SudokuVariant, level: number): number { return userStorage.getLevelCollectedCrystals(variant, level); },

  async recordLevelCrystals(
    variant: SudokuVariant,
    level: number,
    earnedInRun: number,
    maxLevelCrystals: number
  ): Promise<{ delta: number; bestCollected: number; totalCrystals: number }> {
    const userLvl = this.getVariantLevel(variant);
    const map = this.getLevelCollectedCrystalsMap();
    const { key, delta, bestCollected } = computeLevelCrystalDelta(variant, level, earnedInRun, maxLevelCrystals, map);

    // Anti-farm kuralı: Geçmiş bir seviyede (level < userLvl) 0 yeni kristal verilir!
    if (level < userLvl) {
      return { delta: 0, bestCollected, totalCrystals: this.getCrystals() };
    }

    if (delta > 0) {
      map[key] = bestCollected;
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('sudoku_level_crystals', JSON.stringify(map));
      }
      await this.addCrystals(delta);
    }
    return { delta, bestCollected, totalCrystals: this.getCrystals() };
  },

  getUnlockedRelics(): RelicId[] { return userStorage.getUnlockedRelics(); },
  getEquippedRelic(): RelicId | null { return userStorage.getEquippedRelic(); },
  equipRelic(id: RelicId | null): void { userStorage.equipRelic(id); },
  getLevelBranchChoice(level: number): 'risk' | 'speed' { return userStorage.getLevelBranchChoice(level); },
  setLevelBranchChoice(level: number, choice: 'risk' | 'speed'): void { userStorage.setLevelBranchChoice(level, choice); },

  getAbilitiesState(): Record<AbilityId, AbilityProgress> { return userStorage.getAbilitiesState(); },
  getAbilityProgress(id: AbilityId): AbilityProgress { return userStorage.getAbilityProgress(id); },

  async saveAbilitiesState(state: Record<AbilityId, AbilityProgress>): Promise<void> {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('sudoku_abilities', JSON.stringify(state));
    }
    if (isTestRuntime()) return;
    try {
      if (auth.currentUser) {
        await setDoc(doc(db, 'leaderboard', auth.currentUser.uid), {
          abilities: state,
          updatedAt: serverTimestamp()
        }, { merge: true });
      }
    } catch (e) {
      console.warn("Firestore yetenekler güncellenemedi:", e);
    }
  },

  triggerAbilityCooldown(id: AbilityId, nowMs: number = Date.now()): AbilityProgress {
    const state = this.getAbilitiesState();
    const prog = state[id];
    if (prog && prog.level >= 1) {
      const cdMs = getAbilityCooldownMs(id, prog.level);
      prog.cooldownEndsAtMs = nowMs + cdMs;
      this.saveAbilitiesState(state);
    }
    return prog || { level: 0, cooldownEndsAtMs: 0 };
  },

  async upgradeAbility(id: AbilityId): Promise<{ ok: boolean; reason?: 'max_level' | 'insufficient_crystals' | 'insufficient_gold'; newLevel?: number }> {
    const state = this.getAbilitiesState();
    const prog = state[id] || { level: 0, cooldownEndsAtMs: 0 };
    if (prog.level >= 5) return { ok: false, reason: 'max_level' };
    const cost = getUpgradeCost(prog.level);
    if (!cost) return { ok: false, reason: 'max_level' };

    const currentCrystals = this.getCrystals();
    const currentGold = this.getGold();

    if (currentCrystals < cost.crystals) return { ok: false, reason: 'insufficient_crystals' };
    if (currentGold < cost.gold) return { ok: false, reason: 'insufficient_gold' };

    await this.spendCrystals(cost.crystals);
    const newGold = currentGold - cost.gold;
    await this.updateProgress(this.getCurrentLevel(), newGold);

    prog.level += 1;
    state[id] = prog;
    await this.saveAbilitiesState(state);
    return { ok: true, newLevel: prog.level };
  },

  async rechargeAbilityWithGold(id: AbilityId, nowMs: number = Date.now()): Promise<{ ok: boolean; reason?: 'locked' | 'not_on_cooldown' | 'insufficient_gold' }> {
    const state = this.getAbilitiesState();
    const prog = state[id];
    if (!prog || prog.level < 1) return { ok: false, reason: 'locked' };
    if (prog.cooldownEndsAtMs <= nowMs) return { ok: false, reason: 'not_on_cooldown' };

    const cost = ECONOMY_CONFIG.abilityRechargeGoldCost;
    const currentGold = this.getGold();
    if (currentGold < cost) return { ok: false, reason: 'insufficient_gold' };

    const newGold = currentGold - cost;
    await this.updateProgress(this.getCurrentLevel(), newGold);
    prog.cooldownEndsAtMs = 0;
    state[id] = prog;
    await this.saveAbilitiesState(state);
    return { ok: true };
  },

  async rechargeAbilityWithAd(id: AbilityId, nowMs: number = Date.now()): Promise<{ ok: boolean; reason?: 'locked' | 'not_on_cooldown' }> {
    const state = this.getAbilitiesState();
    const prog = state[id];
    if (!prog || prog.level < 1) return { ok: false, reason: 'locked' };
    if (prog.cooldownEndsAtMs <= nowMs) return { ok: false, reason: 'not_on_cooldown' };

    prog.cooldownEndsAtMs = 0;
    state[id] = prog;
    await this.saveAbilitiesState(state);
    return { ok: true };
  },

  getClaimedMapGates(): string[] { return userStorage.getClaimedMapGates(); },
  isMapGateClaimed(variant: SudokuVariant, gateLevel: number): boolean { return userStorage.isMapGateClaimed(variant, gateLevel); },
  getBlockCollectedCrystals(variant: SudokuVariant, startLevel: number, endLevel: number): number { return userStorage.getBlockCollectedCrystals(variant, startLevel, endLevel); },

  async claimMapGate(
    variant: SudokuVariant,
    gateLevel: number
  ): Promise<{ ok: boolean; reason?: 'invalid_gate' | 'already_claimed' | 'insufficient_crystals'; rewardGold?: number; rewardCrystals?: number }> {
    const gate = getMapGateDef(gateLevel, variant);
    if (!gate) return { ok: false, reason: 'invalid_gate' };
    if (this.isMapGateClaimed(variant, gateLevel)) return { ok: false, reason: 'already_claimed' };

    const collected = this.getBlockCollectedCrystals(variant, gate.startLevel, gate.endLevel);
    if (collected < gate.requiredCrystals) return { ok: false, reason: 'insufficient_crystals' };

    const claimed = this.getClaimedMapGates();
    claimed.push(getMapGateKey(variant, gateLevel));
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('sudoku_claimed_gates', JSON.stringify(claimed));
    }

    await this.addCrystals(gate.rewardCrystals);
    const currentGold = this.getGold();
    await this.updateProgress(this.getCurrentLevel(), currentGold + gate.rewardGold);

    if (isTestRuntime()) return { ok: true, rewardGold: gate.rewardGold, rewardCrystals: gate.rewardCrystals };

    try {
      if (auth.currentUser) {
        await setDoc(doc(db, 'leaderboard', auth.currentUser.uid), {
          claimed_gates: claimed,
          updatedAt: serverTimestamp()
        }, { merge: true });
      }
    } catch (e) {
      console.warn("Firestore kapı güncellenemedi:", e);
    }

    return { ok: true, rewardGold: gate.rewardGold, rewardCrystals: gate.rewardCrystals };
  }
};
