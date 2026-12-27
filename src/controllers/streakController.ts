import { UIManager } from '../ui';
import { UserManager } from '../store/userState';
import { SoundManager } from '../engine/soundManager';
import { AdService } from '../services/adService';
import { AnalyticsService } from '../services/analyticsService';
import { t, applyStaticTranslations } from '../i18n/translations';
import { AbilityId, getAbilityDef } from '../engine/abilities';
import { openAbilitiesModal, updateCrystalDisplays } from './abilitiesController';
import { STREAK_DAILY_REWARDS, getTodayStreakMilestoneInfo, claimTodayStreakMilestone } from '../engine/streakRewards';

let onUpdateGoldDisplayCallback: (() => void) | null = null;

export function openStreakModal(): void {
  UIManager.toggleModal('streak-modal', true);
  applyStaticTranslations();
  renderStreakModalUI();
}

export function closeStreakModal(): void {
  UIManager.toggleModal('streak-modal', false);
}

export function refreshStreakLanguageUI(): void {
  const modal = document.getElementById('streak-modal');
  if (!modal || modal.classList.contains('hidden')) return;
  applyStaticTranslations();
  renderStreakModalUI();
}

function getMissedWeekDates(): string[] {
  const now = new Date();
  const jsDay = now.getDay();
  const currentMondayIdx = jsDay === 0 ? 6 : jsDay - 1;

  const mondayDate = new Date(now);
  mondayDate.setDate(now.getDate() - currentMondayIdx);

  const loggedInDates = UserManager.getDailyStreakDates();
  const missed: string[] = [];

  for (let dayIdx = 0; dayIdx < currentMondayIdx; dayIdx++) {
    const targetDate = new Date(mondayDate);
    targetDate.setDate(mondayDate.getDate() + dayIdx);
    const dateStr = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}-${String(targetDate.getDate()).padStart(2, '0')}`;
    if (!loggedInDates.includes(dateStr)) {
      missed.push(dateStr);
    }
  }
  return missed;
}

export function showRewardClaimedPopup(abilityId: AbilityId): void {
  const popup = document.getElementById('streak-reward-popup-modal');
  if (!popup) return;

  applyStaticTranslations();
  const def = getAbilityDef(abilityId);

  const iconBox = document.getElementById('streak-popup-icon-box');
  const nameEl = document.getElementById('streak-popup-ability-name');
  const descEl = document.getElementById('streak-popup-ability-desc');

  if (iconBox) iconBox.innerHTML = def.icon;
  if (nameEl) nameEl.innerText = t('ability_name_' + abilityId);
  if (descEl) descEl.innerText = t('ability_desc_' + abilityId);

  SoundManager.playWin();
  UIManager.toggleModal('streak-reward-popup-modal', true);
}

export function triggerRewardFlightAnimation(): void {
  const source = document.getElementById('streak-reward-banner') || document.getElementById('streak-popup-icon-container');
  const target = document.getElementById('btn-menu-open-abilities') || document.getElementById('menu-crystal-capsule') || document.getElementById('btn-open-abilities');

  if (!source || !target || typeof document === 'undefined') return;

  const srcRect = source.getBoundingClientRect();
  const tgtRect = target.getBoundingClientRect();

  const flyer = document.createElement('div');
  flyer.className = 'fixed z-[999] pointer-events-none text-2xl flex items-center justify-center p-2 rounded-2xl bg-amber-400/30 border border-amber-300 shadow-xl backdrop-blur-sm transition-all duration-700 ease-in-out';
  flyer.innerHTML = '⚡';
  flyer.style.left = `${srcRect.left + srcRect.width / 2 - 20}px`;
  flyer.style.top = `${srcRect.top + srcRect.height / 2 - 20}px`;
  flyer.style.width = '40px';
  flyer.style.height = '40px';
  flyer.style.transform = 'scale(1)';

  document.body.appendChild(flyer);

  requestAnimationFrame(() => {
    flyer.style.left = `${tgtRect.left + tgtRect.width / 2 - 20}px`;
    flyer.style.top = `${tgtRect.top + tgtRect.height / 2 - 20}px`;
    flyer.style.transform = 'scale(0.3) rotate(360deg)';
    flyer.style.opacity = '0';
  });

  setTimeout(() => {
    flyer.remove();
    target.classList.add('animate-bounce');
    setTimeout(() => target.classList.remove('animate-bounce'), 1000);
  }, 750);
}

function renderStreakModalUI(): void {
  const streak = UserManager.getDailyStreak();
  const subEl = document.getElementById('streak-modal-subtitle');
  const gridEl = document.getElementById('streak-calendar-grid');
  const rewardBadgeEl = document.getElementById('streak-reward-badge');

  if (subEl) {
    subEl.innerText = t('streak_sub_active', { count: streak });
  }

  const tempAbility = UserManager.getTemporaryAbilityInfo();
  if (rewardBadgeEl) {
    if (tempAbility.id) {
      rewardBadgeEl.className = "bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 text-[10px] font-black px-2 py-1 rounded-lg shrink-0";
      rewardBadgeEl.innerText = `✅ ${t('ability_name_' + tempAbility.id)}`;
    } else {
      rewardBadgeEl.className = "bg-amber-400/20 text-amber-300 border border-amber-400/50 text-[10px] font-black px-2 py-1 rounded-lg shrink-0";
      rewardBadgeEl.innerText = `🎁 24Sa`;
    }
  }

  if (gridEl) {
    gridEl.innerHTML = '';
    const activeCycleStep = streak === 0 ? 0 : ((streak - 1) % 7) + 1; // 1 ile 7 arası adımlar

    for (let dayIdx = 1; dayIdx <= 7; dayIdx++) {
      const card = document.createElement('div');
      let classes = 'flex flex-col justify-between items-center p-1 sm:p-1.5 rounded-xl border box-border text-center transition-all select-none min-h-[72px] h-[72px] ';

      let dayIcon = '🔒';
      if (dayIdx < activeCycleStep) {
        classes += 'bg-[var(--bg-card)] text-[var(--accent-gold)] border-[var(--border-strong)] opacity-90';
        dayIcon = '🔥';
      } else if (dayIdx === activeCycleStep) {
        classes += 'bg-amber-500/25 text-amber-300 border-2 border-amber-400 shadow-md shadow-amber-500/20 z-10';
        dayIcon = dayIdx === 7 ? '🎁' : '🔥';
      } else {
        if (dayIdx === 7) {
          classes += 'bg-purple-500/15 text-purple-300 border-purple-400/40 opacity-80';
          dayIcon = '🎁';
        } else {
          classes += 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-subtle)] opacity-40';
          dayIcon = '🔒';
        }
      }

      const dayLabel = t('streak_day_tag', { day: dayIdx });
      const dayReward = STREAK_DAILY_REWARDS.find(r => r.day === dayIdx) || { gold: 30, crystals: 1 };

      card.className = classes;
      card.innerHTML = `
        <span class="text-[8px] font-black opacity-80 uppercase tracking-tighter leading-none h-3 flex items-center justify-center truncate w-full whitespace-nowrap">${dayLabel}</span>
        <span class="text-base my-auto leading-none flex items-center justify-center">${dayIcon}</span>
        <div class="flex flex-col items-center justify-center leading-none tracking-tighter w-full min-h-[18px]">
          <span class="text-[8px] font-mono font-bold text-[var(--accent-gold)] leading-tight">+${dayReward.gold}🪙</span>
          ${dayReward.crystals > 0 ? `<span class="text-[8px] font-mono font-black text-cyan-300 leading-tight">+${dayReward.crystals}💎</span>` : ''}
        </div>
      `;
      gridEl.appendChild(card);
    }
  }

  const milestoneInfo = getTodayStreakMilestoneInfo(streak);
  const claimBtn = document.getElementById('btn-streak-claim-today') as HTMLButtonElement | null;
  const claimBtnSpan = document.querySelector('#btn-streak-claim-today span');

  if (claimBtn) {
    if (milestoneInfo.alreadyClaimedToday) {
      claimBtn.setAttribute('disabled', 'true');
      claimBtn.className = "w-full min-h-[46px] bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)] font-bold py-2.5 rounded-2xl text-xs flex items-center justify-center opacity-60 pointer-events-none";
      if (claimBtnSpan) claimBtnSpan.textContent = t('streak_claimed_btn');
    } else {
      claimBtn.removeAttribute('disabled');
      claimBtn.className = "w-full min-h-[46px] btn-3d-gold font-black py-2.5 rounded-2xl shadow-lg active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer";
      const crystalSuffix = milestoneInfo.crystals > 0 ? ` +${milestoneInfo.crystals} 💎` : '';
      if (claimBtnSpan) claimBtnSpan.textContent = t('streak_claim_btn', { day: milestoneInfo.dayInCycle, gold: milestoneInfo.gold, crystalSuffix });
    }
  }

  // 7 günlük seri tamamlandığında 24 saatlik geçici yetenek hediyesi kontrolü
  if (streak >= 7 && !tempAbility.id) {
    const granted = UserManager.grantTemporaryAbilityReward();
    showRewardClaimedPopup(granted.id);
  }

  const hasRepairableDay = UserManager.isStreakBroken() || getMissedWeekDates().length > 0;
  const btnAd = document.getElementById('btn-streak-repair-ad') as HTMLButtonElement | null;

  if (btnAd) {
    if (hasRepairableDay) {
      btnAd.removeAttribute('disabled');
      btnAd.className = "w-full min-h-[48px] bg-gradient-to-b from-emerald-500 to-emerald-700 hover:brightness-110 text-white font-black py-3 rounded-2xl shadow-lg active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer";
    } else {
      btnAd.setAttribute('disabled', 'true');
      btnAd.className = "w-full min-h-[48px] bg-[var(--bg-elevated)] text-[var(--text-secondary)] opacity-40 border border-[var(--border-subtle)] font-black py-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 pointer-events-none cursor-not-allowed";
    }
  }
}

export function initStreakController(callbacks?: { onUpdateGoldDisplay?: () => void }): void {
  if (callbacks?.onUpdateGoldDisplay) {
    onUpdateGoldDisplayCallback = callbacks.onUpdateGoldDisplay;
  }
  document.getElementById('menu-streak-capsule')?.addEventListener('click', () => {
    SoundManager.playTap();
    openStreakModal();
  });

  document.getElementById('btn-close-streak')?.addEventListener('click', () => {
    closeStreakModal();
  });

  document.getElementById('btn-streak-popup-close')?.addEventListener('click', () => {
    UIManager.toggleModal('streak-reward-popup-modal', false);
    triggerRewardFlightAnimation();
  });

  document.getElementById('btn-streak-popup-goto-abilities')?.addEventListener('click', () => {
    UIManager.toggleModal('streak-reward-popup-modal', false);
    closeStreakModal();
    triggerRewardFlightAnimation();
    openAbilitiesModal();
  });

  document.getElementById('streak-reward-banner')?.addEventListener('click', () => {
    const tempInfo = UserManager.getTemporaryAbilityInfo();
    if (tempInfo.id) {
      showRewardClaimedPopup(tempInfo.id);
    }
  });

  document.getElementById('btn-streak-open-abilities')?.addEventListener('click', () => {
    SoundManager.playTap();
    closeStreakModal();
    openAbilitiesModal();
  });

  document.getElementById('btn-streak-open-map')?.addEventListener('click', () => {
    SoundManager.playTap();
    closeStreakModal();
    const mapBtn = document.getElementById('btn-open-map');
    if (mapBtn) {
      mapBtn.click();
    } else {
      UIManager.navigate('map');
    }
  });

  document.getElementById('btn-streak-claim-today')?.addEventListener('click', async () => {
    const streak = UserManager.getDailyStreak();
    const res = await claimTodayStreakMilestone(streak);
    if (res.success) {
      if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();
      updateCrystalDisplays();
      triggerRewardFlightAnimation();
      AnalyticsService.trackEvent('streak_milestone_claim', {
        day: res.dayInCycle || 1,
        gold: res.gold || 0,
        crystals: res.crystals || 0
      });
      const crystalSuffix = (res.crystals && res.crystals > 0) ? ` +${res.crystals} 💎` : '';
      UIManager.showToast(t('streak_claim_toast', { gold: res.gold || 0, crystalSuffix }), "success");
      renderStreakModalUI();
    } else {
      UIManager.showToast(t('streak_claimed_btn'), "info");
    }
  });

  document.getElementById('btn-streak-repair-ad')?.addEventListener('click', async () => {
    const missedDates = getMissedWeekDates();
    const isBroken = UserManager.isStreakBroken();

    if (!isBroken && missedDates.length === 0) {
      UIManager.showToast(t('streak_status_perfect'), "info");
      return;
    }

    const adRes = await AdService.showRewardedReviveAd('streak_repair');
    if (adRes.rewarded) {
      AnalyticsService.trackEvent('ad_rewarded_complete', { placement: 'streak_repair' });
      if (isBroken) {
        UserManager.repairDailyStreak();
      }
      if (missedDates.length > 0) {
        const targetDate = missedDates[missedDates.length - 1];
        const loggedInDates = UserManager.getDailyStreakDates();
        if (!loggedInDates.includes(targetDate)) {
          loggedInDates.push(targetDate);
          loggedInDates.sort();
          localStorage.setItem('sudoku_streak_dates', JSON.stringify(loggedInDates));
        }
        const newStreakCount = UserManager.getDailyStreak() + 1;
        localStorage.setItem('sudoku_daily_streak', newStreakCount.toString());
        const streakEl = document.getElementById('menu-streak-count');
        if (streakEl) streakEl.innerText = newStreakCount.toString();
      }

      UIManager.showToast(t('streak_toast_repaired', { count: UserManager.getDailyStreak() }), 'success');
      renderStreakModalUI();
    } else {
      if (adRes.reason === 'web_unsupported') {
        UIManager.showToast(t('crystal_vault_web_only'), 'info');
      } else if (adRes.reason === 'offline') {
        UIManager.showToast(t('sc_toast_ad_offline'), 'error');
      } else {
        UIManager.showToast(t('toast_ad_failed'), 'error');
      }
    }
  });
}
