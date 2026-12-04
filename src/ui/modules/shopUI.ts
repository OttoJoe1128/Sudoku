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
import { ShopItems, ShopCrystalPacks, ShopManager } from '../../engine/shop';
import { BadgeStatus } from '../../engine/achievements';
import { ProfileStats, UserManager } from '../../store/userState';
import { ChallengeRequest } from '../../engine/matchEngine';
import { BotCharacter } from '../../engine/botData';
import { SudokuVariant, KillerCage, SudokuGen } from '../../engine/sudoku';
import { SamuraiViewport, renderSamuraiBoard, SamuraiBoardData } from '../samuraiViewport';
import { SoundManager } from '../../engine/soundManager';
import { escapeHTML, formatDisplayName } from '../../utils/sanitize';
import { SavedGameRecord } from '../types';
import { utilsUI } from './utilsUI';

export const shopUI = {
  renderShop(onBuyOrSelect: (itemId: string) => void, onBuyCrystalPack?: (packId: string) => void, onWatchGoldAd?: () => void) {
    const listEl = document.getElementById('shop-list');
    if (!listEl) return;

    const purchased = ShopManager.getPurchasedThemes();
    const active = ShopManager.getActiveTheme();
    const isEn = getLang() === 'en';

    const freeGoldHTML = `
      <div class="p-3.5 spatial-glass-card rounded-2xl flex justify-between items-center border border-amber-500/20 bg-gradient-to-r from-amber-950/30 to-transparent mb-3">
        <div class="flex items-center gap-3">
          <img src="/assets/ui/icons/icon_gold.webp" class="w-7 h-7 object-contain drop-shadow-md shrink-0" alt="Gold" />
          <div>
            <p class="font-black text-[var(--text-primary)] text-sm flex items-center gap-1.5">
              <span>${t('shop_free_gold_title')}</span>
            </p>
            <p class="text-[10px] text-[var(--text-secondary)] font-bold">${t('shop_free_gold_desc')}</p>
          </div>
        </div>
        <button id="shop-free-gold-ad-btn" class="btn-3d-gold px-4 py-2 rounded-xl font-black text-xs transition-all active:scale-95 shrink-0 whitespace-nowrap cursor-pointer">
          +50 🪙
        </button>
      </div>
    `;

    const crystalPacksHTML = ShopCrystalPacks.map(pack => {
      const packTitle = t(pack.titleKey);
      return `
        <div class="p-3.5 spatial-glass-card rounded-2xl flex justify-between items-center border border-cyan-500/20 bg-gradient-to-r from-cyan-950/30 to-transparent">
          <div class="flex items-center gap-3">
            <img src="/assets/ui/icons/icon_crystal.webp" class="w-7 h-7 object-contain drop-shadow-md shrink-0" alt="Crystal" />
            <div>
              <p class="font-black text-[var(--text-primary)] text-sm whitespace-nowrap">${packTitle}</p>
              <div class="flex items-center gap-1.5 mt-0.5">
                <span class="text-[10px] text-cyan-400 font-bold whitespace-nowrap inline-flex items-center bg-cyan-950/60 border border-cyan-500/30 px-1.5 py-0.5 rounded-md">
                  +${pack.crystals} 💎
                </span>
                <span class="text-[10px] text-[var(--text-secondary)] font-bold">${t('shop_pack_crystal_desc')}</span>
              </div>
            </div>
          </div>
          <button data-crystal-pack-id="${pack.id}" class="shop-crystal-buy-btn btn-3d-gold px-4 py-2 rounded-xl font-black text-xs transition-all active:scale-95 shrink-0 whitespace-nowrap cursor-pointer">
            ${pack.price} ${t('label_gold')}
          </button>
        </div>
      `;
    }).join('');

    const themesHTML = ShopItems.map(item => {
      const isPurchased = purchased.includes(item.id);
      const isActive = active === item.id;
      const name = isEn && item.nameEn ? item.nameEn : item.name;

      let btnText = `${item.price} ${t('label_gold')}`;
      let btnClass = "btn-3d-gold cursor-pointer";

      if (isActive) {
        btnText = t('btn_active');
        btnClass = "btn-3d-cyan cursor-default";
      } else if (isPurchased) {
        btnText = t('btn_use');
        btnClass = "spatial-inner-panel text-[var(--text-primary)] border-[var(--border-strong)] hover:border-[var(--accent-gold)] cursor-pointer";
      }

      return `
        <div class="p-3.5 spatial-glass-card rounded-2xl flex justify-between items-center">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl border border-[var(--border-strong)] flex items-center justify-center p-1 shadow-inner" style="background-color: ${item.previewColor}">
              <div class="w-4 h-4 rounded-full shadow" style="background-color: ${item.accentColor}"></div>
            </div>
            <div>
              <p class="font-black text-[var(--text-primary)] text-sm">${name}</p>
              <p class="text-[10px] text-[var(--text-secondary)] font-bold">${isPurchased ? t('shop_owned') : t('shop_item')}</p>
            </div>
          </div>
          <button data-shop-id="${item.id}" class="shop-action-btn ${btnClass} px-4 py-2 rounded-xl font-black text-xs transition-all active:scale-95 shrink-0 whitespace-nowrap">
            ${btnText}
          </button>
        </div>
      `;
    }).join('');

    listEl.innerHTML = `
      <div class="space-y-3">
        ${freeGoldHTML}

        <div class="text-xs font-black text-[var(--accent-gold-text)] uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <span>💎</span>
          <span>${t('shop_section_crystals')}</span>
        </div>
        ${crystalPacksHTML}

        <div class="text-xs font-black text-[var(--accent-gold-text)] uppercase tracking-wider mt-5 mb-2 flex items-center gap-1.5">
          <span>🎨</span>
          <span>${t('shop_section_themes')}</span>
        </div>
        ${themesHTML}
      </div>
    `;

    listEl.querySelector('#shop-free-gold-ad-btn')?.addEventListener('click', () => {
      if (onWatchGoldAd) onWatchGoldAd();
    });

    listEl.querySelectorAll('.shop-crystal-buy-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const packId = (e.currentTarget as HTMLElement).getAttribute('data-crystal-pack-id');
        if (packId && onBuyCrystalPack) onBuyCrystalPack(packId);
      });
    });

    listEl.querySelectorAll('.shop-action-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = (e.currentTarget as HTMLElement).getAttribute('data-shop-id');
        if (id) onBuyOrSelect(id);
      });
    });
  },

  renderAchievements(badges: BadgeStatus[], onClaim: (badgeId: string) => void) {
    const listEl = document.getElementById('achievements-list');
    const unlockedCountEl = document.getElementById('badges-unlocked-count');
    const progressBarEl = document.getElementById('badges-progress-bar');

    const unlockedCount = badges.filter(b => b.isUnlocked).length;
    if (unlockedCountEl) unlockedCountEl.innerText = `${unlockedCount} / ${badges.length}`;
    if (progressBarEl) progressBarEl.style.width = `${Math.round((unlockedCount / badges.length) * 100)}%`;

    if (!listEl) return;

    const isEn = getLang() === 'en';

    listEl.innerHTML = badges.map(b => {
      const title = isEn && b.titleEn ? b.titleEn : b.title;
      const desc = isEn && b.descEn ? b.descEn : b.desc;
      const svgIcon = Icons[b.icon as keyof typeof Icons] || Icons.target;

      let statusBtn = `<span class="text-xs font-bold text-[var(--text-secondary)] spatial-inner-panel px-3 py-1.5 rounded-xl shrink-0 whitespace-nowrap">${t('label_locked')}</span>`;

      if (b.isClaimed) {
        statusBtn = `<span class="text-xs font-bold text-[var(--accent-cyan)] spatial-inner-panel px-3 py-1.5 rounded-xl shrink-0 whitespace-nowrap">${t('label_claimed')}</span>`;
      } else if (b.isUnlocked) {
        statusBtn = `<button data-badge-id="${b.id}" class="claim-badge-btn btn-3d-gold font-black text-xs px-3.5 py-1.5 rounded-xl active:scale-95 transition-transform animate-pulse shrink-0 whitespace-nowrap cursor-pointer">+${b.rewardGold} ${t('label_gold')}</button>`;
      }

      const iconContainerClass = b.isUnlocked
        ? "w-11 h-11 rounded-2xl spatial-inner-panel border-2 border-[var(--accent-gold)] text-[var(--accent-gold-bright)] flex items-center justify-center shrink-0 shadow-lg"
        : "w-11 h-11 rounded-2xl spatial-inner-panel text-[var(--text-secondary)] flex items-center justify-center shrink-0 opacity-60";

      return `
        <div class="p-3 spatial-glass-card rounded-2xl flex justify-between items-center ${b.isUnlocked ? 'shadow-md' : 'opacity-65'}">
          <div class="flex items-center gap-3">
            <div class="${iconContainerClass}">${svgIcon}</div>
            <div class="text-left">
              <p class="font-black text-[var(--text-primary)] text-xs">${title}</p>
              <p class="text-[10px] text-[var(--text-secondary)] font-medium">${desc}</p>
            </div>
          </div>
          <div>${statusBtn}</div>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.claim-badge-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = (e.currentTarget as HTMLElement).getAttribute('data-badge-id');
        if (id) onClaim(id);
      });
    });
  },

  renderSavedGamesList(
    records: SavedGameRecord[],
    onPlay: (record: SavedGameRecord) => void,
    onDelete: (record: SavedGameRecord) => void,
    emptyText?: string
  ) {
    const listEl = document.getElementById('saved-games-list');
    if (!listEl) return;

    if (records.length === 0) {
      listEl.innerHTML = `
        <div class="flex flex-col items-center justify-center py-10 text-center">
          <svg class="w-10 h-10 text-[var(--text-secondary)] opacity-50 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          <p class="text-xs font-bold text-[var(--text-primary)] mb-0.5">${emptyText || t('no_active_games')}</p>
          <p class="text-[10px] text-[var(--text-secondary)]">${t('no_active_games_desc')}</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = records.map(r => {
      const variant = r.variant || 'classic';
      const emblem = utilsUI.getVariantEmblemSVG(variant, 20);
      const level = typeof r.level === 'number' ? r.level : 1;
      const diffStr = r.diff ? t('diff_' + r.diff).toUpperCase() : t('diff_basit').toUpperCase();
      const timeSec = typeof r.timeElapsed === 'number' ? r.timeElapsed : 0;
      const m = Math.floor(timeSec / 60).toString().padStart(2, '0');
      const s = (timeSec % 60).toString().padStart(2, '0');
      const isCustom = !!r.isCustomMode;
      const isMatch = !!r.isMatchMode;

      const deleteBtnHTML = `
        <button data-record-id="${r.id}" class="delete-saved-game-btn bg-rose-950/60 border border-rose-500/40 text-rose-300 font-black text-xs p-1.5 rounded-xl active:scale-90 transition-transform">
          ✕
        </button>
      `;

      let badgeHTML = `<span class="bg-[var(--accent-gold)] text-[var(--text-on-gold)] text-[8px] font-black px-1.5 py-0.5 rounded-md">${t('tag_map')}</span>`;
      let sublineHTML = `${t('label_level')} ${level} • ${diffStr} • ${timeSec > 0 ? `${m}:${s}` : t('label_ready')}`;

      if (isMatch) {
        badgeHTML = `<span class="bg-rose-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-md">${t('saved_tab_duel')}</span>`;
        sublineHTML = `VS ${escapeHTML(r.enemyName || t('label_rival'))} • ${diffStr} • ${m}:${s}`;
      } else if (isCustom) {
        badgeHTML = `<span class="bg-[var(--accent-cyan)] text-[var(--text-on-gold)] text-[8px] font-black px-1.5 py-0.5 rounded-md">${t('tag_custom')}</span>`;
        sublineHTML = `${diffStr} • ${timeSec > 0 ? `${m}:${s}` : t('label_ready')}`;
      }

      return `
        <div class="p-3 spatial-glass-card rounded-2xl flex items-center justify-between transition-all">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl spatial-inner-panel flex items-center justify-center shrink-0">
              ${emblem}
            </div>
            <div class="text-left">
              <div class="flex items-center gap-1">
                <p class="font-black text-[var(--text-primary)] text-xs">${t('var_' + variant + '_full')}</p>
                ${badgeHTML}
              </div>
              <p class="text-[10px] text-[var(--text-secondary)] font-bold">${sublineHTML}</p>
            </div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button data-record-id="${r.id}" class="play-saved-game-btn btn-3d-gold font-black text-xs px-3 py-1.5 rounded-xl active:scale-95 transition-transform flex items-center gap-1 cursor-pointer">
              <span>▶</span><span>${t('btn_continue')}</span>
            </button>
            ${deleteBtnHTML}
          </div>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.play-saved-game-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = (e.currentTarget as HTMLElement).getAttribute('data-record-id');
        const target = records.find(r => r.id === id);
        if (target) onPlay(target);
      });
    });

    listEl.querySelectorAll('.delete-saved-game-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = (e.currentTarget as HTMLElement).getAttribute('data-record-id');
        const target = records.find(r => r.id === id);
        if (target) onDelete(target);
      });
    });
  }
};
