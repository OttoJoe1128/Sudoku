import { menuTemplate } from '../templates/menu';
import { mapTemplate } from '../templates/map';
import { customModeTemplate } from '../templates/custom';
import { leaderboardTemplate } from '../templates/leaderboard';
import { shopTemplate } from '../templates/shop';
import { usernameModalTemplate } from '../templates/usernameModal';
import { achievementsTemplate } from '../templates/achievements';
import { profileModalTemplate } from '../templates/profileModal';
import { matchModalTemplate } from '../templates/matchModal';
import { inboxModalTemplate } from '../templates/inboxModal';
import { savedGamesModalTemplate } from '../templates/savedGamesModal';
import { secondChanceModalTemplate } from '../templates/secondChanceModal';
import { onboardingModalTemplate } from '../templates/onboardingModal';
import { academyModalTemplate } from '../templates/academyModal';
import { abilitiesModalTemplate } from '../templates/abilitiesModal';
import { levelPrepModalTemplate } from '../templates/levelPrepModal';
import { crystalRepairModalTemplate } from '../templates/crystalRepairModal';
import { authModalTemplate } from '../templates/authModal';
import { streakModalTemplate } from '../templates/streakModal';
import { abilityDetailModalTemplate } from '../templates/abilityDetailModal';
import { postcardModalTemplate } from '../templates/postcardModal';
import { clanModalTemplate } from '../templates/clanModal';
import { leagueModalTemplate } from '../templates/leagueModal';
import { AdService } from '../../services/adService';
import { AnalyticsService } from '../../services/analyticsService';
import { getLevelModifierProfile, isBranchingLevel } from '../../engine/levelModifiers';
import { getRelicDef } from '../../engine/relics';
import { getMapGateDef } from '../../engine/mapGates';
import { getAmbientBackgroundHTML } from '../../design/backgrounds';
import { Icons, renderAvatarSVG, renderRankBadgeSVG, AVATAR_LIST } from '../../design/icons';
import { t, getLang, translateRankName } from '../../i18n/translations';
import { getLevelConfig, getRegionForLevel } from '../../engine/rhythmConfig';
import { BoardMechanicsState, SpecialCellRuntime } from '../../engine/boardMechanics';
import { getAbilityDef, AbilityId } from '../../engine/abilities';
import { Player, SpeedRecord } from '../../engine/leaderboard';
import { ShopItems, ShopManager } from '../../engine/shop';
import { BadgeStatus } from '../../engine/achievements';
import { ProfileStats, UserManager } from '../../store/userState';
import { ChallengeRequest } from '../../engine/matchEngine';
import { BotCharacter } from '../../engine/botData';
import { SudokuVariant, KillerCage, SudokuGen } from '../../engine/sudoku';
import { SamuraiViewport, renderSamuraiBoard, SamuraiBoardData } from '../samuraiViewport';
import { SoundManager } from '../../engine/soundManager';
import { escapeHTML, formatDisplayName } from '../../utils/sanitize';
import { SavedGameRecord } from '../types';
import { coreUI } from './coreUI';
import { filterUnlockedBadges, getVariantSymbolInfoDef } from '../../engine/progressionHelpers';

export const modalsUI = {
  toggleModal(id: string, show: boolean) {
    if (typeof document === 'undefined') return;
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('hidden', !show);
    el.classList.toggle('flex', show);
  },

  closeAllModals() {
    if (typeof document === 'undefined') return;
    const allModals = [
      'auth-modal',
      'avatar-gallery-modal',
      'username-modal',
      'view-profile',
      'view-inbox',
      'view-saved-games',
      'view-leaderboard',
      'view-shop',
      'view-achievements',
      'match-search-modal',
      'multiplayer-hub-modal',
      'match-result-modal',
      'duel-exit-modal',
      'past-level-exit-modal',
      'academy-modal',
      'onboarding-modal',
      'postcard-modal',
      'clan-modal',
      'league-modal',
      'abilities-modal',
      'ability-detail-modal',
      'level-prep-modal',
      'streak-modal',
      'crystal-repair-modal',
      'crystal-vault-modal',
      'second-chance-modal',
      'hint-confirm-modal',
      'restart-game-modal',
      'single-victory-modal',
      'daily-chest-modal'
    ];
    allModals.forEach(mId => this.toggleModal(mId, false));
    document.getElementById('challenge-popup')?.remove();
    document.getElementById('notify-permission-modal')?.remove();
  },

  renderProfileModal(stats: ProfileStats, badges: BadgeStatus[], isOwnProfile: boolean = true) {
    const nameEl = document.getElementById('profile-username');
    const editNameBtn = document.getElementById('btn-profile-edit-name');
    const levelEl = document.getElementById('profile-level-badge');
    const goldEl = document.getElementById('profile-gold-badge');
    const avatarEl = document.getElementById('profile-avatar-display');
    const titleEl = document.getElementById('profile-player-title');
    const completedEl = document.getElementById('profile-stat-completed');
    const duelEl = document.getElementById('profile-stat-duel');
    const basitEl = document.getElementById('profile-best-basit');
    const ortaEl = document.getElementById('profile-best-orta');
    const zorEl = document.getElementById('profile-best-zor');
    const badgesCountEl = document.getElementById('profile-badges-count');
    const badgesPreviewEl = document.getElementById('profile-badges-preview');
    const ownControls = document.getElementById('profile-own-controls');
    const otherControls = document.getElementById('profile-other-controls');
    const notifyToggle = document.getElementById('toggle-notifications') as HTMLInputElement;

    const pvpMmrEl = document.getElementById('profile-stat-pvp-mmr');
    const botMmrEl = document.getElementById('profile-stat-bot-mmr');

    if (nameEl) nameEl.innerText = stats.username;
    if (editNameBtn) {
      if (isOwnProfile) editNameBtn.classList.remove('hidden');
      else editNameBtn.classList.add('hidden');
    }
    if (levelEl) levelEl.innerText = `${t('label_level')} ${stats.level}`;
    if (goldEl) goldEl.innerText = `${stats.gold} ${t('label_gold')}`;
    if (avatarEl) avatarEl.innerHTML = renderAvatarSVG(stats.avatar || 'av_prism', 36);
    if (titleEl) titleEl.innerHTML = renderRankBadgeSVG(translateRankName(stats.title || 'Çırak'));
    if (completedEl) completedEl.innerText = stats.totalCompleted.toString();
    if (duelEl) duelEl.innerText = t('duel_wl', { w: stats.duelWins, l: stats.duelLosses });
    if (pvpMmrEl) pvpMmrEl.innerText = `${stats.duelMmr} MMR`;
    if (botMmrEl) botMmrEl.innerText = `${stats.botMmr || 1000} ${t('lb_tab_bot')}`;
    if (basitEl) basitEl.innerText = stats.bestBasitFormatted;
    if (ortaEl) ortaEl.innerText = stats.bestOrtaFormatted;
    if (zorEl) zorEl.innerText = stats.bestZorFormatted;

    const tabsBar = document.getElementById('profile-tabs-bar');
    const tabOverview = document.getElementById('profile-tab-overview');
    const tabSettings = document.getElementById('profile-tab-settings');
    const panelOverview = document.getElementById('profile-panel-overview');
    const panelSettings = document.getElementById('profile-panel-settings');

    if (tabsBar) {
      if (isOwnProfile) tabsBar.classList.remove('hidden');
      else tabsBar.classList.add('hidden');
    }

    if (panelOverview && panelSettings) {
      panelOverview.classList.remove('hidden');
      panelOverview.classList.add('flex');
      panelSettings.classList.add('hidden');
      panelSettings.classList.remove('flex');
    }

    if (tabOverview && tabSettings) {
      tabOverview.className = "min-h-[38px] py-1.5 rounded-xl font-black text-xs transition-all bg-[var(--bg-card)] text-[var(--accent-gold-text)] shadow-sm cursor-pointer flex items-center justify-center";
      tabSettings.className = "min-h-[38px] py-1.5 rounded-xl font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer flex items-center justify-center";
    }

    if (ownControls && otherControls) {
      if (isOwnProfile) {
        ownControls.classList.remove('hidden');
        otherControls.classList.add('hidden');
        if (notifyToggle) notifyToggle.checked = stats.notificationsEnabled;

        const avatarSelector = document.getElementById('profile-avatar-selector');
        if (avatarSelector) {
          const isEn = getLang() === 'en';
          avatarSelector.innerHTML = AVATAR_LIST.slice(0, 8).map(a => {
            const name = isEn && a.nameEn ? a.nameEn : a.name;
            return `
              <button data-avatar="${a.key}" class="avatar-option-btn p-2 rounded-xl border flex flex-col items-center justify-center active:scale-90 transition-transform ${a.key === stats.avatar ? 'bg-[var(--accent-gold)] text-[var(--text-on-gold)] border-[var(--accent-gold)] shadow-md ring-2 ring-[var(--accent-gold-bright)]' : 'bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:bg-[var(--bg-card-hover)]'}">
                ${renderAvatarSVG(a.key, 32)}
                <span class="text-[8px] font-black mt-1 line-clamp-1">${name}</span>
              </button>
            `;
          }).join('');
        }
      } else {
        ownControls.classList.add('hidden');
        otherControls.classList.remove('hidden');
      }
    }

    const badgesSection = document.getElementById('profile-badges-section');
    if (badgesSection) {
      if (isOwnProfile) {
        badgesSection.classList.remove('hidden');
      } else {
        badgesSection.classList.add('hidden');
      }
    }

    const accountSection = document.getElementById('profile-account-section');
    if (accountSection) {
      if (isOwnProfile) {
        accountSection.classList.remove('hidden');
      } else {
        accountSection.classList.add('hidden');
      }
    }

    const openAchievementsBtn = document.getElementById('btn-profile-open-achievements');
    if (openAchievementsBtn) {
      if (isOwnProfile) {
        openAchievementsBtn.classList.remove('hidden');
      } else {
        openAchievementsBtn.classList.add('hidden');
      }
    }

    const unlockedBadges = filterUnlockedBadges(badges);
    if (badgesCountEl) badgesCountEl.innerText = `${unlockedBadges.length} / ${badges.length} ${t('menu_badges')}`;

    if (badgesPreviewEl) {
      if (unlockedBadges.length === 0) {
        badgesPreviewEl.innerHTML = `<p class="text-xs text-[var(--text-secondary)] font-medium py-1">${t('no_badges_yet')}</p>`;
      } else {
        const isEn = getLang() === 'en';
        badgesPreviewEl.innerHTML = unlockedBadges.slice(0, 4).map(b => {
          const title = isEn && b.titleEn ? b.titleEn : b.title;
          const svgIcon = Icons[b.icon as keyof typeof Icons] || Icons.target;
          return `
            <div class="flex items-center gap-1.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] px-2.5 py-1 rounded-xl shrink-0 text-[var(--accent-gold)]">
              <span>${svgIcon}</span>
              <span class="text-[11px] font-bold text-[var(--text-primary)]">${title}</span>
            </div>
          `;
        }).join('');
      }
    }
  },

  renderAvatarGallery(currentAvatar: string, onSelect: (avatarKey: string) => void) {
    const gridEl = document.getElementById('avatar-gallery-grid');
    if (!gridEl) return;

    const isEn = getLang() === 'en';

    gridEl.innerHTML = AVATAR_LIST.map(a => {
      const isSelected = a.key === currentAvatar;
      const name = isEn && a.nameEn ? a.nameEn : a.name;

      const activeClass = isSelected
        ? 'bg-[var(--bg-card)] border-2 border-[var(--accent-gold)] ring-2 ring-[var(--accent-gold-bright)] shadow-lg'
        : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-card-hover)]';

      return `
        <button data-avatar="${a.key}" class="avatar-gallery-item p-3 rounded-2xl ${activeClass} flex flex-col items-center justify-center cursor-pointer active:scale-95 transition-transform text-center group">
          <div class="mb-1.5">${renderAvatarSVG(a.key, 48)}</div>
          <span class="text-[10px] font-black text-[var(--text-primary)] leading-tight line-clamp-1">${name}</span>
        </button>
      `;
    }).join('');

    gridEl.querySelectorAll('.avatar-gallery-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const key = (e.currentTarget as HTMLElement).getAttribute('data-avatar');
        if (key) onSelect(key);
      });
    });
  },

  showRulesAndScoringModal(mode: 'arena' | 'custom') {
    const existing = document.getElementById('rules-scoring-modal');
    if (existing) existing.remove();

    const isArena = mode === 'arena';
    const title = isArena ? t('rules_scoring_title_arena') : t('rules_scoring_title_custom');

    const contentHTML = isArena ? `
      <div class="text-left text-xs space-y-3 font-medium text-[var(--text-secondary)] leading-relaxed">
        <div class="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl p-3">
          <p class="font-black text-[var(--accent-gold-text)] text-sm mb-1">${t('gold_rewards')}</p>
          <p>• <span class="w-2 h-2 rounded-full inline-block bg-emerald-500 mr-1"></span>${t('diff_basit')}: <strong class="text-[var(--text-primary)]">+50 ${t('label_gold')}</strong></p>
          <p>• <span class="w-2 h-2 rounded-full inline-block bg-amber-500 mr-1"></span>${t('diff_orta')}: <strong class="text-[var(--text-primary)]">+100 ${t('label_gold')}</strong></p>
          <p>• <span class="w-2 h-2 rounded-full inline-block bg-rose-500 mr-1"></span>${t('diff_zor')}: <strong class="text-[var(--text-primary)]">+200 ${t('label_gold')}</strong></p>
        </div>

        <div class="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl p-3">
          <p class="font-black text-[var(--accent-gold-text)] text-sm mb-1">${t('mmr_rank_pts')}</p>
          <p>• PvP: <strong class="text-[var(--accent-cyan)]">+25 MMR</strong> (Flawless: <strong class="text-[var(--accent-cyan)]">+30 MMR</strong>)</p>
          <p>• Bot: <strong class="text-[var(--accent-cyan)]">+15 ${t('lb_tab_bot')} MMR</strong></p>
        </div>

        <div class="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl p-3">
          <p class="font-black text-[var(--accent-gold-text)] text-sm mb-1">${t('discipline_mults')}</p>
          <p>• ${t('var_classic')}: <strong>1.0x</strong> | ${t('var_wordoku')}: <strong>1.2x</strong> | ${t('var_irregular')}: <strong>1.5x</strong></p>
          <p>• ${t('var_killer')}: <strong>1.8x</strong> | ${t('var_samurai')}: <strong>2.5x</strong></p>
        </div>

        <div class="bg-[var(--bg-elevated)] border border-rose-500/40 rounded-2xl p-3">
          <p class="font-black text-rose-400 text-sm mb-1">${t('forfeit_rule_title')}</p>
          <p>• <strong class="text-rose-500">-50 ${t('label_gold')} & -30 MMR</strong></p>
        </div>
      </div>
    ` : `
      <div class="text-left text-xs space-y-3 font-medium text-[var(--text-secondary)] leading-relaxed">
        <div class="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl p-3">
          <p class="font-black text-[var(--accent-gold-text)] text-sm mb-1">${t('custom_mode_purpose')}</p>
          <p>${t('custom_mode_purpose_desc')}</p>
        </div>

        <div class="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl p-3">
          <p class="font-black text-[var(--accent-gold-text)] text-sm mb-1">${t('gold_and_blitz')}</p>
          <p>• <span class="w-2 h-2 rounded-full inline-block bg-emerald-500 mr-1"></span>${t('diff_basit')}: +10 ${t('label_gold')} | <span class="w-2 h-2 rounded-full inline-block bg-amber-500 mr-1"></span>${t('diff_orta')}: +20 ${t('label_gold')} | <span class="w-2 h-2 rounded-full inline-block bg-rose-500 mr-1"></span>${t('diff_zor')} / ${t('diff_uzman')} / ${t('diff_usta')}: +35 ${t('label_gold')}</p>
          <p>• <span class="mr-1">${Icons.zap}</span>${t('time_3m')} Blitz: <strong class="text-[var(--accent-cyan)]">+%50 ${t('label_gold')}</strong></p>
        </div>

        <div class="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl p-3">
          <p class="font-black text-[var(--accent-gold-text)] text-sm mb-1">${t('mastery_and_rp')}</p>
          <p>• ${t('mastery_and_rp_desc')}</p>
        </div>
      </div>
    `;

    const modal = document.createElement('div');
    modal.id = 'rules-scoring-modal';
    modal.className = "fixed inset-0 spatial-modal-backdrop z-[96] flex items-center justify-center p-3 sm:p-4 font-sans";

    modal.innerHTML = `
      <div class="spatial-modal-shell modal-fixed-shell max-h-[82dvh] text-[var(--text-primary)] drop-shadow-md rounded-3xl p-4 sm:p-5 w-full max-w-sm text-center relative flex flex-col overflow-hidden animate-slide-up">
        <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-2 w-full">
          <h3 class="text-base sm:text-lg font-black text-[var(--accent-gold-text)] truncate flex items-center gap-1.5 min-w-0 flex-1 text-left">
            ${title}
          </h3>
          <button id="close-rules-scoring-modal" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">✕</button>
        </div>

        <div class="modal-scroll-list flex-1 min-h-0 pr-0.5">
          ${contentHTML}
        </div>

        <div class="modal-fixed-footer w-full pt-2 border-t border-[var(--border-subtle)] mt-1">
          <button id="btn-confirm-rules-modal" class="w-full min-h-[44px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
            ${t('btn_got_it')}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    document.getElementById('close-rules-scoring-modal')?.addEventListener('click', () => modal.remove());
    document.getElementById('btn-confirm-rules-modal')?.addEventListener('click', () => modal.remove());
  },

  showVariantSymbolInfo(variant: SudokuVariant) {
    const info = getVariantSymbolInfoDef(variant);
    coreUI.showToast(`💠 ${info.title}\n${info.desc} (${info.mult})`, "info");
  },

  showGoldRewardAdModal(onGoldEarned?: () => void) {
    if (typeof document === 'undefined') return;

    const MAX_DAILY_GOLD_ADS = 5;
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const savedDate = localStorage.getItem('sudoku_gold_ad_day_date');
    if (savedDate !== todayStr) {
      localStorage.setItem('sudoku_gold_ad_day_date', todayStr);
      localStorage.setItem('sudoku_gold_ad_day_count', '0');
    }
    const used = parseInt(localStorage.getItem('sudoku_gold_ad_day_count') || '0', 10);

    const existing = document.getElementById('gold-reward-ad-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'gold-reward-ad-modal';
    modal.className = "fixed inset-0 spatial-modal-backdrop z-[96] flex items-center justify-center p-3 sm:p-4 font-sans";

    modal.innerHTML = `
      <div class="spatial-modal-shell modal-fixed-shell text-[var(--text-primary)] drop-shadow-md rounded-3xl p-4 sm:p-5 w-full max-w-sm text-center relative flex flex-col items-center justify-between overflow-hidden animate-slide-up">
        <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-2 w-full">
          <div class="flex items-center gap-2 min-w-0 flex-1 text-left">
            <img src="/assets/ui/icons/icon_gold.webp" class="w-7 h-7 object-contain drop-shadow-md shrink-0" alt="Gold" />
            <h3 class="text-base sm:text-lg font-black text-[var(--accent-gold-text)] truncate">${t('gold_ad_modal_title')}</h3>
          </div>
          <button id="btn-close-gold-ad-modal" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">✕</button>
        </div>

        <div class="modal-fixed-body flex flex-col items-center justify-center w-full my-auto py-2">
          <img src="/assets/ui/icons/icon_gold.webp" class="w-14 h-14 object-contain mx-auto mb-2 drop-shadow-md shrink-0" alt="Gold" />
          <p class="text-xs text-[var(--text-secondary)] font-medium mb-2 leading-relaxed text-center px-1">${t('gold_ad_modal_desc')}</p>
          <p class="text-[11px] font-bold text-[var(--accent-gold-text)] mb-3">${t('gold_ad_daily_limit', { used, max: MAX_DAILY_GOLD_ADS })}</p>

          <button id="btn-watch-gold-ad" class="w-full min-h-[44px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs mb-2 cursor-pointer flex items-center justify-center gap-2 ${used >= MAX_DAILY_GOLD_ADS ? 'opacity-50 pointer-events-none' : ''}">
            ${t('gold_ad_btn_watch')}
          </button>

          <button id="btn-cancel-gold-ad" class="w-full min-h-[40px] spatial-inner-panel hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-bold py-2 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
            ${t('btn_cancel')}
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const closeModal = () => modal.remove();
    document.getElementById('btn-close-gold-ad-modal')?.addEventListener('click', closeModal);
    document.getElementById('btn-cancel-gold-ad')?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    document.getElementById('btn-watch-gold-ad')?.addEventListener('click', async () => {
      const freshNow = new Date();
      const freshTodayStr = `${freshNow.getFullYear()}-${String(freshNow.getMonth() + 1).padStart(2, '0')}-${String(freshNow.getDate()).padStart(2, '0')}`;
      const freshSavedDate = localStorage.getItem('sudoku_gold_ad_day_date');
      if (freshSavedDate !== freshTodayStr) {
        localStorage.setItem('sudoku_gold_ad_day_date', freshTodayStr);
        localStorage.setItem('sudoku_gold_ad_day_count', '0');
      }
      const currentUsed = parseInt(localStorage.getItem('sudoku_gold_ad_day_count') || '0', 10);
      if (currentUsed >= MAX_DAILY_GOLD_ADS) {
        coreUI.showToast(t('gold_ad_limit_reached'), 'info');
        return;
      }

      const res = await AdService.showRewardedReviveAd();
      if (res.rewarded) {
        AnalyticsService.trackEvent('ad_rewarded_complete', { placement: 'gold_modal' });
        const newCount = currentUsed + 1;
        localStorage.setItem('sudoku_gold_ad_day_count', newCount.toString());
        await UserManager.updateProgress(UserManager.getCurrentLevel(), UserManager.getGold() + 50);

        ['menu-gold', 'abilities-gold-balance', 'ability-detail-gold-balance', 'profile-gold-badge'].forEach(id => {
          const el = document.getElementById(id);
          if (el) {
            if (id === 'profile-gold-badge') {
              el.innerText = `${UserManager.getGold()} ${t('label_gold')}`;
            } else {
              el.innerText = UserManager.getGold().toString();
            }
          }
        });

        coreUI.showToast(t('gold_ad_reward_success'), 'success');
        modal.remove();
        if (onGoldEarned) onGoldEarned();
      } else {
        if (res.reason === 'web_unsupported') {
          coreUI.showToast(t('crystal_vault_web_only'), 'info');
        } else if (res.reason === 'offline') {
          coreUI.showToast(t('sc_toast_ad_offline'), 'error');
        } else {
          coreUI.showToast(t('crystal_vault_ad_failed'), 'error');
        }
      }
    });
  }
};
