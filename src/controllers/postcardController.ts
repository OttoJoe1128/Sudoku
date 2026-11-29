import { UIManager } from '../ui';
import { SoundManager } from '../engine/soundManager';
import { t, applyStaticTranslations } from '../i18n/translations';
import {
  getCurrentSeason,
  getRemainingSeasonDays,
  SeasonalEventManager,
  SeasonDef
} from '../engine/seasonalEvents';
import { UserManager } from '../store/userState';
import { SeasonalUI } from '../ui/modules/seasonalUI';
import { Icons } from '../design/icons';


export function openPostcardModal(): void {
  UIManager.toggleModal('postcard-modal', true);
  applyStaticTranslations();
  renderPostcardModalUI();
}

export function closePostcardModal(): void {
  SoundManager.playTap();
  UIManager.toggleModal('postcard-modal', false);
}

export function renderPostcardModalUI(): void {
  const currentSeason = getCurrentSeason();
  const collected = SeasonalEventManager.getCollectedStamps(currentSeason.id);
  const isCompleted = SeasonalEventManager.isPostcardCompleted(currentSeason.id);
  const isClaimed = SeasonalEventManager.isRewardClaimed(currentSeason.id);
  const remDays = getRemainingSeasonDays();

  const titleEl = document.getElementById('postcard-modal-title');
  const subEl = document.getElementById('postcard-modal-subtitle');
  const gridEl = document.getElementById('postcard-grid');
  const countLabel = document.getElementById('postcard-stamps-count-label');
  const progressBar = document.getElementById('postcard-progress-bar');
  const claimBtn = document.getElementById('btn-claim-postcard-reward') as HTMLButtonElement | null;
  const overlay = document.getElementById('postcard-completed-overlay');

  if (titleEl) titleEl.innerText = t(currentSeason.nameKey);
  if (subEl) subEl.innerText = `${remDays} Gün Kaldı • ${t(currentSeason.descKey)}`;

  if (countLabel) countLabel.innerText = `${collected.length} / 9`;
  if (progressBar) progressBar.style.width = `${Math.min(100, Math.round((collected.length / 9) * 100))}%`;

  const uiDef = SeasonalUI.getActiveUIDef();

  const tabletBody = document.getElementById('postcard-tablet-body');
  if (tabletBody) {
      tabletBody.className = `relative w-64 h-64 sm:w-72 sm:h-72 mx-auto my-2 p-3 sm:p-4 border-[3px] rounded-3xl shadow-2xl flex flex-col justify-center items-center overflow-hidden transition-all duration-700 ${uiDef.objShellClass}`;
      tabletBody.style.borderColor = uiDef.primaryColor;
  }

  const headerBg = document.getElementById('postcard-header-bg') as HTMLImageElement | null;
  if (headerBg) {
      headerBg.src = `/assets/season/${uiDef.bgImageId}.png`;
  }

  const particlesContainer = document.getElementById('postcard-particles');
  if (particlesContainer) {
      particlesContainer.innerHTML = SeasonalUI.renderParticles();
  }

  const seasonIcon = document.getElementById('postcard-season-icon');
  if (seasonIcon) {
      seasonIcon.innerHTML = uiDef.stampIcon;
  }

  if (gridEl) {
    gridEl.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const tile = document.createElement('div');
      const hasStamp = collected.includes(i);

      if (hasStamp) {
        // En son toplanan pula veya tüm pullara ufak gecikmeli animasyon
        const isLatest = collected[collected.length - 1] === i;
        tile.className = `rounded-xl flex flex-col items-center justify-center font-mono font-black text-xs text-white panel-tactile select-none border-2 border-white/20 relative overflow-hidden ${isLatest ? 'animate-stamp-pop z-10' : ''}`;
        tile.style.backgroundColor = currentSeason.artworkColors[i] || '#D97706';
        const src = `/assets/season/stamps/${currentSeason.id}_${i + 1}.svg`;
        tile.innerHTML = `
          <div class="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent pointer-events-none"></div>
          <img src="${src}" alt="Stamp ${i + 1}" class="w-full h-full object-cover z-0" onerror="this.outerHTML='<span class=\\'text-amber-400 font-mono text-[9px] font-black\\'>${i + 1}</span>'">
        `;
      } else {
        tile.className = 'rounded-xl flex flex-col items-center justify-center panel-tactile grayscale opacity-80 border-2 border-[var(--border-subtle)] relative overflow-hidden select-none';
        const src = `/assets/season/stamps/${currentSeason.id}_${i + 1}.svg`;
        tile.innerHTML = `
          <div class="absolute inset-0 bg-black/60 z-10 pointer-events-none"></div>
          <div class="absolute inset-0 flex items-center justify-center opacity-30 z-0"><img src="${src}" class="w-full h-full object-cover" onerror="this.outerHTML='<span class=\\'text-amber-400 font-mono text-[9px] font-black\\'>${i + 1}</span>'"></div>
          <div class="z-20 text-[var(--text-secondary)] drop-shadow-md">${Icons.lock}</div>
        `;
      }
      gridEl.appendChild(tile);
    }
  }

  if (overlay) {
    if (isClaimed) {
      overlay.classList.remove('hidden');
      overlay.innerHTML = `
        <div class="absolute inset-0 bg-gradient-to-t from-[var(--season-primary)]/80 to-transparent"></div>
        <div class="z-30 text-[var(--season-primary)] text-6xl drop-shadow-2xl opacity-50 mb-2">${uiDef.stampIcon}</div>
        <span class="z-30 text-3xl mb-1 drop-shadow-lg animate-bounce">🎉</span>
        <span class="z-30 text-xs font-black text-white uppercase tracking-widest drop-shadow-lg" data-i18n="season_reward_claimed">${t('season_reward_claimed')}</span>
      `;
    } else {
      overlay.classList.add('hidden');
    }
  }

  if (claimBtn) {
    if (isClaimed) {
      claimBtn.setAttribute('disabled', 'true');
      claimBtn.className = 'w-full bg-[var(--bg-elevated)] text-[var(--text-secondary)] opacity-50 border border-[var(--border-subtle)] font-bold py-3 rounded-2xl text-xs cursor-not-allowed';
      claimBtn.innerText = t('season_reward_claimed');
    } else if (isCompleted) {
      claimBtn.removeAttribute('disabled');
      claimBtn.className = 'w-full bg-[var(--accent-gold)] hover:brightness-110 text-[var(--text-on-gold)] font-black py-3 rounded-2xl shadow-lg active:scale-95 transition-all text-xs cursor-pointer animate-pulse';
      claimBtn.innerText = t('season_btn_claim');
      claimBtn.onclick = async () => {
        SoundManager.playNumber();
        const res = await SeasonalEventManager.claimSeasonReward(currentSeason.id);
        if (res.success) {
          UIManager.showToast(t('season_toast_reward_claimed', { gold: res.gold, crystals: res.crystals }), 'success');
          renderPostcardModalUI();
        }
      };
    } else {
      claimBtn.setAttribute('disabled', 'true');
      claimBtn.className = 'w-full bg-[var(--bg-elevated)] text-[var(--text-secondary)] opacity-50 border border-[var(--border-subtle)] font-bold py-3 rounded-2xl text-xs cursor-not-allowed';
      claimBtn.innerText = `${t('season_stamps_progress', { current: collected.length })}`;
    }
  }
}

export function initPostcardController(): void {
  document.getElementById('btn-open-postcards')?.addEventListener('click', () => {
    SoundManager.playTap();
    openPostcardModal();
  });
  document.getElementById('postcard-modal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      closePostcardModal();
    }
  });


  document.getElementById('btn-close-postcard')?.addEventListener('click', () => {
    closePostcardModal();
  });
}
