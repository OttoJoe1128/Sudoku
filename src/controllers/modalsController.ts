import { getLeagueByRating } from '../engine/leagueSystem';
import { tiers, timedBest, starts } from '../engine/tiers';
import type { Tier } from '../engine/tiers';
import { SudokuVariant } from '../engine/sudoku';
import { UIManager } from '../ui';
import { UserManager } from '../store/userState';
import { ShopManager, ShopItems, ShopCrystalPacks } from '../engine/shop';
import { AchievementManager } from '../engine/achievements';
import { Leaderboard } from '../engine/leaderboard';
import { Rewards } from '../engine/rewards';
import { MatchEngine, ChallengeRequest } from '../engine/matchEngine';
import { renderAvatarSVG, renderRankBadgeSVG } from '../design/icons';
import { t, getLang } from '../i18n/translations';
import { auth } from '../api/firebase';
import { formatDisplayName } from '../utils/sanitize';
import { refreshAuthProfileUI } from './authController';
import { AdService } from '../services/adService';
import { updateCrystalDisplays } from './abilitiesController';
import { AnalyticsService } from '../services/analyticsService';
import { LocalNotificationService } from '../services/localNotifications';

let selectedCustomVariant: SudokuVariant = 'classic';
let selectedCustomTimeSec: number = 0;

let currentLeaderboardType: 'level' | 'gold' | 'pvp_mmr' | 'bot_mmr' | 'speed' | 'discipline' = 'level';
let currentLeaderboardVariant: SudokuVariant = 'classic';

let currentlyViewedTargetUsername: string = '';
let currentlyViewedTargetUid: string = '';

export function getSelectedCustomVariant(): SudokuVariant {
  return selectedCustomVariant;
}

export function getSelectedCustomTimeSec(): number {
  return selectedCustomTimeSec;
}

export async function openPlayerProfile(targetData?: any): Promise<void> {
  const nameEl = document.getElementById('profile-username');
  const levelEl = document.getElementById('profile-level-badge');
  const goldEl = document.getElementById('profile-gold-badge');
  const avatarEl = document.getElementById('profile-avatar-display');
  const titleEl = document.getElementById('profile-player-title');
  const completedEl = document.getElementById('profile-stat-completed');
  const duelEl = document.getElementById('profile-stat-duel');
  const pvpMmrEl = document.getElementById('profile-stat-pvp-mmr');
  const botMmrEl = document.getElementById('profile-stat-bot-mmr');
  const basitEl = document.getElementById('profile-best-basit');
  const ortaEl = document.getElementById('profile-best-orta');
  const zorEl = document.getElementById('profile-best-zor');

  if (nameEl) nameEl.innerText = '...';
  if (levelEl) levelEl.innerText = `${t('label_level')} 1`;
  if (goldEl) goldEl.innerText = `0 ${t('label_gold')}`;
  if (avatarEl) avatarEl.innerHTML = renderAvatarSVG('av_prism', 36);
  if (titleEl) titleEl.innerHTML = renderRankBadgeSVG('Çırak');
  if (completedEl) completedEl.innerText = '0';
  if (duelEl) duelEl.innerText = '0 G / 0 M';
  if (pvpMmrEl) pvpMmrEl.innerText = '1000 MMR';
  if (botMmrEl) botMmrEl.innerText = `1000 ${t('lb_tab_bot')}`;
  if (basitEl) basitEl.innerText = '--:--';
  if (ortaEl) ortaEl.innerText = '--:--';
  if (zorEl) zorEl.innerText = '--:--';

  UIManager.toggleModal('view-profile', true);
  const currentUsername = UserManager.getUsername();
  const currentUid = auth.currentUser ? auth.currentUser.uid : undefined;

  let isOwn = true;
  if (!targetData || (targetData.username && targetData.username === currentUsername) || (targetData.uid && currentUid && targetData.uid === currentUid)) {
    isOwn = true;
    currentlyViewedTargetUid = currentUid || '';
    currentlyViewedTargetUsername = currentUsername || 'Oyuncu';
  } else {
    isOwn = false;
    currentlyViewedTargetUid = targetData.uid || targetData.username || '';
    currentlyViewedTargetUsername = formatDisplayName(targetData.username, targetData.uid);
  }

  let stats: any;

  if (isOwn) {
    stats = await UserManager.getUserProfileStats();
  } else {
    const tLevel = typeof targetData.level === 'number' ? targetData.level : parseInt(targetData.level) || 1;
    const tGold = typeof targetData.gold === 'number' ? targetData.gold : parseInt(targetData.gold) || 0;
    const tWins = typeof targetData.duel_wins === 'number' ? targetData.duel_wins : 0;
    const tLosses = typeof targetData.duel_losses === 'number' ? targetData.duel_losses : 0;
    const tMmr = typeof targetData.duel_mmr === 'number' ? targetData.duel_mmr : 1000;
    const tBotMmr = typeof targetData.bot_mmr === 'number' ? targetData.bot_mmr : 1000;
    const tCompleted = typeof targetData.total_completed === 'number' ? targetData.total_completed : 0;
    const tTitle = UserManager.calculatePlayerTitle(tLevel, tWins, tMmr, tCompleted);

    const formatTime = (sec?: number) => {
      if (typeof sec !== 'number' || sec <= 0) return '--:--';
      const m = Math.floor(sec / 60).toString().padStart(2, '0');
      const s = (sec % 60).toString().padStart(2, '0');
      return `${m}:${s}`;
    };

    stats = {
      username: currentlyViewedTargetUsername,
      level: tLevel,
      gold: tGold,
      avatar: targetData.avatar || 'av_prism',
      title: tTitle,
      totalCompleted: tCompleted,
      duelWins: tWins,
      duelLosses: tLosses,
      duelMmr: tMmr,
      botMmr: tBotMmr,
      bestBasit: targetData.best_basit,
      bestOrta: targetData.best_orta,
      bestZor: targetData.best_zor,
      bestBasitFormatted: formatTime(targetData.best_basit),
      bestOrtaFormatted: formatTime(targetData.best_orta),
      bestZorFormatted: formatTime(targetData.best_zor),
      notificationsEnabled: false,
      dominantVariant: targetData.dominantVariant || 'classic',
      variantScores: targetData.variantScores || { classic: 0, irregular: 0, killer: 0, wordoku: 0, samurai: 0 },
      variantLevels: targetData.variantLevels || { classic: 1, irregular: 1, killer: 1, wordoku: 1, samurai: 1 }
    };

    if (targetData.uid) {
      try {
        const fetched = await UserManager.getUserProfileStats(targetData.uid);
        if (fetched && fetched.hasRemoteDoc) {
          stats.level = fetched.level || stats.level;
          stats.gold = fetched.gold || stats.gold;
          stats.avatar = fetched.avatar || stats.avatar;
          stats.totalCompleted = fetched.totalCompleted || stats.totalCompleted;
          stats.duelWins = fetched.duelWins || stats.duelWins;
          stats.duelLosses = fetched.duelLosses || stats.duelLosses;
          stats.duelMmr = fetched.duelMmr || stats.duelMmr;
          stats.botMmr = fetched.botMmr || stats.botMmr;
          stats.bestBasit = fetched.bestBasit ?? stats.bestBasit;
          stats.bestOrta = fetched.bestOrta ?? stats.bestOrta;
          stats.bestZor = fetched.bestZor ?? stats.bestZor;
          stats.bestBasitFormatted = fetched.bestBasitFormatted || stats.bestBasitFormatted;
          stats.bestOrtaFormatted = fetched.bestOrtaFormatted || stats.bestOrtaFormatted;
          stats.bestZorFormatted = fetched.bestZorFormatted || stats.bestZorFormatted;
          stats.title = UserManager.calculatePlayerTitle(stats.level, stats.duelWins, stats.duelMmr, stats.totalCompleted);
        }
      } catch {
        // ignore
      }
    }
  }

  const badges = isOwn ? AchievementManager.getAllBadgesWithStatus(stats.level, stats.gold, stats.totalCompleted) : [];
  UIManager.renderProfileModal(stats, badges, isOwn);

  const tabOverview = document.getElementById('profile-tab-overview');
  const tabSettings = document.getElementById('profile-tab-settings');
  const panelOverview = document.getElementById('profile-panel-overview');
  const panelSettings = document.getElementById('profile-panel-settings');

  if (tabOverview && tabSettings && panelOverview && panelSettings) {
    tabOverview.onclick = () => {
      tabOverview.className = "min-h-[38px] py-1.5 rounded-xl font-black text-xs transition-all bg-[var(--bg-card)] text-[var(--accent-gold-text)] shadow-sm cursor-pointer flex items-center justify-center";
      tabSettings.className = "min-h-[38px] py-1.5 rounded-xl font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer flex items-center justify-center";
      panelOverview.classList.remove('hidden');
      panelOverview.classList.add('flex');
      panelSettings.classList.add('hidden');
      panelSettings.classList.remove('flex');
    };

    tabSettings.onclick = () => {
      tabSettings.className = "min-h-[38px] py-1.5 rounded-xl font-black text-xs transition-all bg-[var(--bg-card)] text-[var(--accent-gold-text)] shadow-sm cursor-pointer flex items-center justify-center";
      tabOverview.className = "min-h-[38px] py-1.5 rounded-xl font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer flex items-center justify-center";
      panelSettings.classList.remove('hidden');
      panelSettings.classList.add('flex');
      panelOverview.classList.add('hidden');
      panelOverview.classList.remove('flex');
    };
  }

  if (isOwn) {
    refreshAuthProfileUI();
    document.querySelectorAll('.avatar-option-btn').forEach(btn => {
      (btn as HTMLElement).onclick = async (e: Event) => {
        const newAvatar = (e.currentTarget as HTMLElement).getAttribute('data-avatar');
        if (newAvatar) {
          await UserManager.updateProfileCustomization(newAvatar, UserManager.getTitle());
          const avatarBox = document.getElementById('menu-avatar-box');
          if (avatarBox) avatarBox.innerHTML = renderAvatarSVG(newAvatar, 28);
          UIManager.showToast(t('toast_avatar_updated'), "success");
          openPlayerProfile();
        }
      };
    });

    const openGalleryModal = () => {
      UIManager.toggleModal('avatar-gallery-modal', true);
      UIManager.renderAvatarGallery(UserManager.getAvatar(), async (newAvatar) => {
        await UserManager.updateProfileCustomization(newAvatar, UserManager.getTitle());
        const avatarBox = document.getElementById('menu-avatar-box');
        if (avatarBox) avatarBox.innerHTML = renderAvatarSVG(newAvatar, 28);
        UIManager.toggleModal('avatar-gallery-modal', false);
        UIManager.showToast(t('toast_avatar_updated'), "success");
        openPlayerProfile();
      });
    };

    const displayBox = document.getElementById('profile-avatar-display');
    if (displayBox) {
      displayBox.onclick = () => openGalleryModal();
    }

    const openGalleryBtn = document.getElementById('btn-open-avatar-gallery');
    if (openGalleryBtn) {
      openGalleryBtn.onclick = () => openGalleryModal();
    }
  } else {
    const displayBox = document.getElementById('profile-avatar-display');
    if (displayBox) {
      displayBox.onclick = null;
    }
  }
}

export function updateBadgeNotificationDot(unclaimedCount: number): void {
  const dot = document.getElementById('badge-notify-dot');
  if (dot) {
    if (unclaimedCount > 0) dot.classList.remove('hidden');
    else dot.classList.add('hidden');
  }
}

export const loadLeaderboardData = async () => {
  if (currentLeaderboardType === 'speed') {
    const records = await Leaderboard.fetchFastestRecords('all');
    UIManager.renderLeaderboard(records, 'speed', (p) => openPlayerProfile(p), currentLeaderboardVariant);
  } else if (currentLeaderboardType === 'discipline') {
    const players = await Leaderboard.fetchTopPlayers('level');
    players.sort((a, b) => {
      const scoreA = a.variantScores ? a.variantScores[currentLeaderboardVariant] || 0 : 0;
      const scoreB = b.variantScores ? b.variantScores[currentLeaderboardVariant] || 0 : 0;
      return scoreB - scoreA;
    });
    UIManager.renderLeaderboard(players, 'discipline', (p) => openPlayerProfile(p), currentLeaderboardVariant);
  } else {
    const players = await Leaderboard.fetchTopPlayers(currentLeaderboardType);
    UIManager.renderLeaderboard(players, currentLeaderboardType, (p) => openPlayerProfile(p), currentLeaderboardVariant);
  }
};

export function setupCustomTimeButtons(): void {
  const btnNoLimit = document.getElementById('btn-custom-time-no-limit');
  const btn7m = document.getElementById('btn-custom-time-7m');
  const btn3m = document.getElementById('btn-custom-time-3m');

  const updateBtns = (sec: number) => {
    selectedCustomTimeSec = sec;
    [btnNoLimit, btn7m, btn3m].forEach(b => {
      if (!b) return;
      const bSec = parseInt(b.getAttribute('data-time') || '0');
      if (bSec === sec) {
        b.className = "custom-time-btn flex-1 min-h-[44px] py-2 rounded-xl font-black text-xs bg-[var(--surface-pill-active)] text-[var(--text-on-pill-active)] border border-[var(--accent-gold)] shadow-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer";
      } else {
        b.className = "custom-time-btn flex-1 min-h-[44px] py-2 rounded-xl font-bold text-xs bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent flex items-center justify-center gap-1.5 transition-all cursor-pointer";
      }
    });

    refreshTiers();
  };

  btnNoLimit?.addEventListener('click', () => updateBtns(0));
  btn7m?.addEventListener('click', () => updateBtns(420));
  btn3m?.addEventListener('click', () => updateBtns(180));
}

export function initModalsController(callbacks: {
  onStartCustomGame: (level: number, diff: Tier, variant: SudokuVariant, timeLimitSec: number) => void;
  onStartLevelDirect: (level: number, diff: Tier) => void;
  onUpdateGoldDisplay: () => void;
  onUpdateSavedGamesUI: () => void;
  onTriggerExpertBotMatch: () => void;
  getSelectedArenaVariant: () => SudokuVariant;
  getSelectedMapVariant: () => SudokuVariant;
  getRuleDescription: (variant: SudokuVariant) => string;
  onHandleIncomingChallenge: (chal: ChallengeRequest) => void;
}): void {
  const {
    onStartCustomGame,
    onStartLevelDirect,
    onUpdateGoldDisplay,
    onUpdateSavedGamesUI,
    onTriggerExpertBotMatch,
    getSelectedArenaVariant,
    getSelectedMapVariant,
    getRuleDescription,
    onHandleIncomingChallenge
  } = callbacks;

  // 1. Serbest Mod
  document.getElementById('btn-new-game')?.addEventListener('click', () => {
    refreshTiers();
    UIManager.navigate('custom');
  });

  document.getElementById('btn-back-custom')?.addEventListener('click', () => {
    onUpdateSavedGamesUI();
    UIManager.navigate('menu');
  });

  (['classic', 'irregular', 'killer', 'wordoku', 'samurai'] as SudokuVariant[]).forEach(v => {
    document.getElementById(`btn-variant-${v}`)?.addEventListener('click', () => {
      selectedCustomVariant = v;
      refreshTiers();
      (['classic', 'irregular', 'killer', 'wordoku', 'samurai'] as SudokuVariant[]).forEach(other => {
        const btn = document.getElementById(`btn-variant-${other}`);
        if (btn) {
          if (other === v) {
            btn.className = "custom-variant-btn min-h-[52px] p-2 rounded-xl bg-[var(--surface-pill-active)] text-[var(--text-on-pill-active)] border border-[var(--accent-gold)] shadow-md flex flex-col items-center justify-center gap-1 transition-all cursor-pointer";
          } else {
            btn.className = "custom-variant-btn min-h-[52px] p-2 rounded-xl bg-[var(--surface-pill)] text-[var(--text-secondary)] border border-transparent hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer";
          }
        }
      });

      const badge = document.getElementById('custom-variant-multiplier-badge');
      const descEl = document.getElementById('custom-variant-rule-desc');
      const mults: Record<SudokuVariant, string> = { classic: '1.0x', wordoku: '1.2x', irregular: '1.5x', killer: '1.8x', samurai: '2.5x' };
      if (badge) badge.innerText = t('pts_multiplier', { mult: mults[v] || '1.0x' });
      if (descEl) descEl.innerText = getRuleDescription(v);
    });
  });

  setupCustomTimeButtons();

  tiers.forEach(tier => {
    document.getElementById(`btn-custom-${tier}`)?.addEventListener('click', () => {
      if (tier === 'usta' && selectedCustomTimeSec) return;
      const level = Math.max(starts[tier], UserManager.getVariantLevel(selectedCustomVariant));
      onStartCustomGame(level, tier, selectedCustomVariant, selectedCustomTimeSec);
    });
  });
  refreshTiers();

  document.getElementById('btn-custom-info')?.addEventListener('click', () => {
    UIManager.showRulesAndScoringModal('custom');
  });

  document.getElementById('btn-arena-info')?.addEventListener('click', () => {
    UIManager.showRulesAndScoringModal('arena');
  });

  // 2. Profil Modalı
  document.getElementById('btn-open-profile')?.addEventListener('click', async () => {
    openPlayerProfile();
  });

  document.getElementById('close-profile')?.addEventListener('click', () => {
    UIManager.toggleModal('view-profile', false);
  });

  document.getElementById('close-avatar-gallery')?.addEventListener('click', () => {
    UIManager.toggleModal('avatar-gallery-modal', false);
  });

  document.getElementById('btn-profile-edit-name')?.addEventListener('click', () => {
    UIManager.toggleModal('view-profile', false);
    const input = document.getElementById('username-input') as HTMLInputElement;
    const closeBtn = document.getElementById('close-username-modal');
    if (input) input.value = UserManager.getUsername() || '';
    if (closeBtn) closeBtn.classList.remove('hidden');
    UIManager.toggleModal('username-modal', true);
  });

  document.getElementById('btn-profile-open-achievements')?.addEventListener('click', () => {
    UIManager.toggleModal('view-profile', false);
    document.getElementById('btn-achievements')?.click();
  });

  document.getElementById('toggle-notifications')?.addEventListener('change', async (e) => {
    const checked = (e.target as HTMLInputElement).checked;
    if (checked) {
      if (typeof window !== 'undefined' && 'Notification' in window) {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          UserManager.saveNotificationsEnabled(true);
          LocalNotificationService.rescheduleDailyReminder();
          UIManager.showToast(t('toast_alerts_on'), 'success');
          MatchEngine.listenIncomingChallenges((chal) => onHandleIncomingChallenge(chal));
        } else {
          (e.target as HTMLInputElement).checked = false;
          UserManager.saveNotificationsEnabled(false);
          LocalNotificationService.cancelDailyReminder();
          UIManager.showToast(t('toast_no_alert_permission'), 'error');
        }
      } else {
        UserManager.saveNotificationsEnabled(true);
        LocalNotificationService.rescheduleDailyReminder();
        UIManager.showToast(t('toast_alerts_active'), 'success');
      }
    } else {
      UserManager.saveNotificationsEnabled(false);
      LocalNotificationService.cancelDailyReminder();
      UIManager.showToast(t('toast_alerts_off'), 'info');
    }
  });

  document.getElementById('btn-challenge-player')?.addEventListener('click', () => {
    const targetUsername = currentlyViewedTargetUsername || document.getElementById('profile-username')?.innerText || 'Oyuncu';
    const targetUid = currentlyViewedTargetUid || targetUsername;

    if (!targetUid || targetUsername === UserManager.getUsername()) {
      return UIManager.showToast(t('toast_self_invite_err'), "info");
    }

    UIManager.renderChallengeDurationSelectModal(targetUsername, async (durationSec) => {
      try {
        const arenaVariant = getSelectedArenaVariant();
        const league = getLeagueByRating((await UserManager.getUserProfileStats()).duelMmr).id;
        const tier = league === 'bronze' ? 'basit' : league === 'silver' ? 'orta' : league === 'gold' ? 'zor' : 'uzman';
        await MatchEngine.sendDirectChallenge(targetUid, targetUsername, tier, durationSec, arenaVariant);
        const isEn = getLang() === 'en';
        const modeText = durationSec > 0 ? (isEn ? `${Math.floor(durationSec / 60)} Min` : `${Math.floor(durationSec / 60)} Dk`) : t('time_unlimited');
        UIManager.showToast(t('toast_challenge_sent_inbox', { username: targetUsername, mode: modeText }), 'success');
        UIManager.toggleModal('view-profile', false);
      } catch (e: any) {
        console.warn("Düello davet gönderme yetki hatası:", e);
        UIManager.toggleModal('view-profile', false);

        UIManager.renderBotFallbackPromptModal(
          () => {
            onTriggerExpertBotMatch();
          },
          () => {
            UIManager.navigate('menu');
          }
        );
      }
    });
  });

  // 3. Liderlik Tablosu
  document.getElementById('btn-leaderboard')?.addEventListener('click', async () => {
    UIManager.toggleModal('view-leaderboard', true);
    loadLeaderboardData();
  });

  document.getElementById('close-leaderboard')?.addEventListener('click', () => {
    UIManager.toggleModal('view-leaderboard', false);
  });

  document.getElementById('refresh-leaderboard')?.addEventListener('click', () => {
    loadLeaderboardData();
  });

  document.getElementById('btn-tab-gold')?.addEventListener('click', () => {
    currentLeaderboardType = 'level';
    document.getElementById('general-sort-filters')?.classList.remove('hidden');
    document.getElementById('general-sort-filters')?.classList.add('grid');
    document.getElementById('speed-diff-filters')?.classList.add('hidden');
    document.getElementById('speed-diff-filters')?.classList.remove('flex');

    const tabGold = document.getElementById('btn-tab-gold');
    const tabSpeed = document.getElementById('btn-tab-speed');
    if (tabGold) tabGold.className = "flex-1 py-1.5 px-2 rounded-lg font-black text-xs transition-all bg-[var(--bg-card)] text-[var(--accent-gold)] border border-[var(--border-strong)] shadow-sm";
    if (tabSpeed) tabSpeed.className = "flex-1 py-1.5 px-2 rounded-lg font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent bg-transparent";
    loadLeaderboardData();
  });

  document.getElementById('btn-tab-speed')?.addEventListener('click', async () => {
    currentLeaderboardType = 'speed';
    document.getElementById('general-sort-filters')?.classList.add('hidden');
    document.getElementById('general-sort-filters')?.classList.remove('grid');
    document.getElementById('speed-diff-filters')?.classList.remove('hidden');
    document.getElementById('speed-diff-filters')?.classList.add('flex');

    const tabGold = document.getElementById('btn-tab-gold');
    const tabSpeed = document.getElementById('btn-tab-speed');
    if (tabSpeed) tabSpeed.className = "flex-1 py-1.5 px-2 rounded-lg font-black text-xs transition-all bg-[var(--bg-card)] text-[var(--accent-gold)] border border-[var(--border-strong)] shadow-sm";
    if (tabGold) tabGold.className = "flex-1 py-1.5 px-2 rounded-lg font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent bg-transparent";
    loadLeaderboardData();
  });

  const updateSortFilterBtns = (activeSort: 'level' | 'gold' | 'pvp_mmr' | 'bot_mmr') => {
    currentLeaderboardType = activeSort;
    const sortBtns = {
      level: document.getElementById('btn-sort-level'),
      gold: document.getElementById('btn-sort-gold'),
      pvp_mmr: document.getElementById('btn-sort-pvp-mmr'),
      bot_mmr: document.getElementById('btn-sort-bot-mmr')
    };

    Object.entries(sortBtns).forEach(([key, btn]) => {
      if (!btn) return;
      if (key === activeSort) {
        btn.className = "min-h-[36px] py-1 text-[10px] font-black rounded-xl bg-[var(--accent-gold)] text-[var(--text-on-gold)] shadow-sm flex items-center justify-center gap-1 cursor-pointer";
      } else {
        btn.className = "min-h-[36px] py-1 text-[10px] font-bold rounded-xl spatial-inner-panel text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center gap-1 cursor-pointer";
      }
    });

    loadLeaderboardData();
  };

  document.getElementById('btn-sort-level')?.addEventListener('click', () => updateSortFilterBtns('level'));
  document.getElementById('btn-sort-gold')?.addEventListener('click', () => updateSortFilterBtns('gold'));
  document.getElementById('btn-sort-pvp-mmr')?.addEventListener('click', () => updateSortFilterBtns('pvp_mmr'));
  document.getElementById('btn-sort-bot-mmr')?.addEventListener('click', () => updateSortFilterBtns('bot_mmr'));

  document.querySelectorAll('.speed-filter-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const target = e.currentTarget as HTMLElement;
      const diff = target.getAttribute('data-diff') as any;

      document.querySelectorAll('.speed-filter-btn').forEach(other => {
        if (other === target) {
          other.className = "speed-filter-btn flex-1 py-1 text-[11px] font-black rounded-lg bg-[var(--accent-gold)] text-[var(--text-on-gold)] shadow-sm";
        } else {
          other.className = "speed-filter-btn flex-1 py-1 text-[11px] font-bold rounded-lg bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]";
        }
      });

      const records = await Leaderboard.fetchFastestRecords(diff || 'all');
      UIManager.renderLeaderboard(records, 'speed', (p) => openPlayerProfile(p), currentLeaderboardVariant);
    });
  });

  // 4. Mağaza Modalı
  const openAndRenderShop = () => {
    UIManager.renderShop(
      async (itemId) => {
        const item = ShopItems.find(i => i.id === itemId);
        const result = await ShopManager.buyItem(itemId);
        if (result.success) {
          UIManager.showToast(result.msg, "success");
          onUpdateGoldDisplay();
          UIManager.updateHeaderGold(UserManager.getGold());
          UIManager.applyTheme(ShopManager.getActiveTheme());
          openAndRenderShop();
        } else {
          if (item && UserManager.getGold() < item.price) {
            UIManager.showGoldRewardAdModal(() => {
              onUpdateGoldDisplay();
              UIManager.updateHeaderGold(UserManager.getGold());
              openAndRenderShop();
            });
          } else {
            UIManager.showToast(result.msg, "error");
          }
        }
      },
      async (packId) => {
        const pack = ShopCrystalPacks.find(p => p.id === packId);
        const res = await ShopManager.buyCrystalPack(packId);
        if (res.success) {
          UIManager.showToast(res.msg, 'success');
          onUpdateGoldDisplay();
          UIManager.updateHeaderGold(UserManager.getGold());
          const crystalsStr = UserManager.getCrystals().toString();
          ['menu-crystal-count', 'abilities-crystal-balance', 'vault-crystal-balance', 'crystal-vault-balance'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.innerText = crystalsStr;
          });
          openAndRenderShop();
        } else {
          if (pack && UserManager.getGold() < pack.price) {
            UIManager.showGoldRewardAdModal(() => {
              onUpdateGoldDisplay();
              UIManager.updateHeaderGold(UserManager.getGold());
              openAndRenderShop();
            });
          } else {
            UIManager.showToast(res.msg, 'error');
          }
        }
      },
      () => {
        UIManager.showGoldRewardAdModal(() => {
          onUpdateGoldDisplay();
          UIManager.updateHeaderGold(UserManager.getGold());
          openAndRenderShop();
        });
      }
    );
  };

  document.getElementById('btn-shop')?.addEventListener('click', () => {
    UIManager.toggleModal('view-shop', true);
    openAndRenderShop();
  });
  document.getElementById('menu-gold-capsule')?.addEventListener('click', () => {
    document.getElementById('btn-shop')?.click();
  });


  document.getElementById('close-shop')?.addEventListener('click', () => {
    UIManager.toggleModal('view-shop', false);
  });

  // 5. Rozetler / Başarımlar Modalı
  const openAndRenderAchievements = () => {
    const badges = AchievementManager.getAllBadgesWithStatus(
      UserManager.getCurrentLevel(),
      UserManager.getGold(),
      UserManager.getTotalCompleted()
    );

    const unclaimedCount = badges.filter(b => b.isUnlocked && !b.isClaimed).length;
    updateBadgeNotificationDot(unclaimedCount);

    UIManager.renderAchievements(badges, async (badgeId) => {
      const claimResult = AchievementManager.claimBadgeReward(badgeId);
      UIManager.showToast(claimResult.message, claimResult.success ? "success" : "info");
      if (claimResult.success) {
        const newGold = UserManager.getGold() + claimResult.goldAdded;
        await UserManager.updateProgress(UserManager.getCurrentLevel(), newGold);
        onUpdateGoldDisplay();
        openAndRenderAchievements();
      }
    });
  };

  document.getElementById('btn-achievements')?.addEventListener('click', () => {
    UIManager.toggleModal('view-achievements', true);
    openAndRenderAchievements();
  });

  document.getElementById('close-achievements')?.addEventListener('click', () => {
    UIManager.toggleModal('view-achievements', false);
  });

  // 6. Günlük Hazine Sandığı
  const closeChestModal = () => UIManager.toggleModal('daily-chest-modal', false);
  document.getElementById('btn-close-daily-chest')?.addEventListener('click', closeChestModal);

  document.getElementById('btn-daily-reward')?.addEventListener('click', () => {
    UIManager.toggleModal('daily-chest-modal', true);
    renderDailyChestModal();
  });

  let isChestClaimLoading = false;
  document.getElementById('btn-daily-chest-claim')?.addEventListener('click', async () => {
    const state = Rewards.getDailyChestState();
    if (state.isAllClaimed || !state.nextStage || isChestClaimLoading) return;

    isChestClaimLoading = true;
    const claimBtnSpan = document.querySelector('#btn-daily-chest-claim span');
    const originalText = claimBtnSpan ? claimBtnSpan.textContent : '';
    if (claimBtnSpan) claimBtnSpan.textContent = '⏳ ...';

    try {
      if (state.nextStage === 1) {
        const result = await Rewards.claimReward();
        if (result.success) {
          AnalyticsService.trackEvent('daily_chest_claim', { stage: 1, gold: 50, crystals: 0 });
          onUpdateGoldDisplay();
          onUpdateSavedGamesUI();
          AchievementManager.checkAndUnlockBadges({
            level: UserManager.getCurrentLevel(),
            gold: UserManager.getGold(),
            dailyClaimed: true
          });
          UIManager.showToast(result.message, "success");
          renderDailyChestModal();
        } else {
          UIManager.showToast(result.message, "info");
        }
      } else {
        const currentNextStage = state.nextStage;
        const adRes = await AdService.showRewardedReviveAd();
        if (adRes.rewarded === true) {
          const res = await Rewards.claimAdStage(currentNextStage);
          if (res.success) {
            AnalyticsService.trackEvent('ad_rewarded_complete', { placement: `daily_chest_${currentNextStage}` });
            AnalyticsService.trackEvent('daily_chest_claim', { stage: currentNextStage, gold: res.gold, crystals: res.crystals });
            onUpdateGoldDisplay();
            updateCrystalDisplays();
            onUpdateSavedGamesUI();
            UIManager.showToast(res.message, "success");
            renderDailyChestModal();
          } else {
            UIManager.showToast(res.message, "error");
          }
        } else {
          if (adRes.reason === 'offline') {
            UIManager.showToast(t('sc_toast_ad_offline'), "error");
          } else if (adRes.reason === 'web_unsupported') {
            UIManager.showToast(t('crystal_vault_web_only'), "info");
          } else {
            UIManager.showToast(t('toast_ad_failed'), "error");
          }
        }
      }
    } finally {
      isChestClaimLoading = false;
      const freshState = Rewards.getDailyChestState();
      if (!freshState.isAllClaimed && claimBtnSpan && originalText) {
        renderDailyChestModal();
      }
    }
  });
}

export function renderDailyChestModal(): void {
  const container = document.getElementById('daily-chest-stages-container');
  const claimBtn = document.getElementById('btn-daily-chest-claim');
  const claimBtnSpan = document.querySelector('#btn-daily-chest-claim span');
  if (!container) return;

  const state = Rewards.getDailyChestState();
  container.innerHTML = '';

  state.stages.forEach(s => {
    const card = document.createElement('div');
    const isClaimed = s.stage <= state.claimedStage;
    const isActive = s.stage === state.nextStage;

    let bgClass = "bg-[var(--bg-card)]/40 border-[var(--border-subtle)] opacity-70";
    let statusText = t('daily_chest_status_locked');
    let statusBadgeClass = "bg-slate-800/50 text-slate-400 border-slate-700/50";

    if (isClaimed) {
      bgClass = "bg-emerald-950/20 border-emerald-500/40";
      statusText = t('daily_chest_status_claimed');
      statusBadgeClass = "bg-emerald-500/20 text-emerald-300 border-emerald-400/50";
    } else if (isActive) {
      bgClass = "bg-[var(--bg-card)] border-[var(--accent-gold)] ring-1 ring-[var(--accent-gold)]/50 shadow-md";
      statusText = t('daily_chest_status_active');
      statusBadgeClass = "bg-amber-400/20 text-amber-300 border-amber-400/50 animate-pulse";
    }

    const stageIcon = s.stage === 1 ? '🎁' : s.stage === 2 ? '🥉' : '👑';
    const rewardText = s.crystals > 0 ? `+${s.gold} 🪙 • +${s.crystals} 💎` : `+${s.gold} 🪙`;

    card.className = `w-full spatial-glass-card rounded-2xl p-2.5 flex items-center justify-between gap-2 border transition-all ${bgClass}`;
    card.innerHTML = `
      <div class="flex items-center gap-2.5 min-w-0 flex-1 text-left">
        <div class="w-9 h-9 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-lg shrink-0 shadow-inner">
          ${stageIcon}
        </div>
        <div class="min-w-0 flex-1">
          <h4 class="text-xs font-black text-[var(--text-primary)] truncate">${t(s.titleKey)}</h4>
          <p class="text-[11px] font-mono font-black text-[var(--accent-gold-bright)] mt-0.5">${rewardText}</p>
        </div>
      </div>
      <span class="text-[10px] font-black px-2 py-0.5 rounded-lg border shrink-0 ${statusBadgeClass}">${statusText}</span>
    `;
    container.appendChild(card);
  });

  if (claimBtn) {
    if (state.nextStage === 1) {
      claimBtn.removeAttribute('disabled');
      claimBtn.className = "w-full min-h-[46px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-1.5 shadow-lg";
      if (claimBtnSpan) claimBtnSpan.textContent = t('daily_chest_btn_free', { gold: 50 });
    } else if (state.nextStage === 2) {
      claimBtn.removeAttribute('disabled');
      claimBtn.className = "w-full min-h-[46px] btn-3d-cyan font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-1.5 shadow-lg";
      if (claimBtnSpan) claimBtnSpan.textContent = t('daily_chest_btn_ad_stage2', { gold: 75, crystals: 2 });
    } else if (state.nextStage === 3) {
      claimBtn.removeAttribute('disabled');
      claimBtn.className = "w-full min-h-[46px] btn-3d-cyan font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-1.5 shadow-lg";
      if (claimBtnSpan) claimBtnSpan.textContent = t('daily_chest_btn_ad_stage3', { gold: 125, crystals: 5 });
    } else {
      claimBtn.setAttribute('disabled', 'true');
      claimBtn.className = "w-full min-h-[46px] bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-subtle)] font-bold py-2.5 rounded-2xl text-xs sm:text-sm flex items-center justify-center opacity-60 pointer-events-none";
      if (claimBtnSpan) claimBtnSpan.textContent = t('daily_chest_btn_all_claimed');
    }
  }
}

export function refreshTiers() {
  const v = selectedCustomVariant, limit = selectedCustomTimeSec;
  tiers.forEach((tier, i) => {
    const btn = document.getElementById('btn-custom-' + tier);
    if (!btn) return;
    const separate = v === 'irregular' || v === 'samurai';
    btn.style.display = (tier === 'usta' && limit) || (separate && i > 2) ? 'none' : '';
    const best = timedBest(auth.currentUser?.uid || 'guest', v, tier, limit);
    const set = (id: string, value: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    set('tier-best-' + tier, best ? t('tier_best') + ' ' + Math.floor(best / 60) + ':' + String(best % 60).padStart(2,'0') : '');
    set('tier-topic-' + tier, separate ? '' : t('tier_' + tier));
    set('badge-custom-' + tier + '-reward', '+' + Math.round([10,20,35,35,35][i] * (limit === 180 ? 1.5 : 1)) + ' ' + t('label_gold'));
  });
}
