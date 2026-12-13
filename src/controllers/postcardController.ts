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
import { openMapAtLevel, getSelectedMapVariant } from './mapController';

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
  if (subEl) subEl.innerText = `${t('season_days_left', { days: remDays })} • ${t(currentSeason.descKey)}`;

  if (countLabel) countLabel.innerText = `${collected.length} / 9`;
  if (progressBar) progressBar.style.width = `${Math.min(100, Math.round((collected.length / 9) * 100))}%`;

  const uiDef = SeasonalUI.getActiveUIDef();

  const tabletBody = document.getElementById('postcard-tablet-body');
  if (tabletBody) {
      tabletBody.className = `relative w-52 h-52 sm:w-60 sm:h-60 aspect-square mx-auto my-1.5 p-2.5 border-[3px] rounded-3xl shadow-2xl flex flex-col justify-center items-center overflow-hidden transition-all duration-700 shrink-0 ${uiDef.objShellClass}`;
      tabletBody.style.borderColor = uiDef.primaryColor;
  }

  const headerBg = document.getElementById('postcard-header-bg') as HTMLImageElement | null;
  if (headerBg) {
      headerBg.style.display = '';
      headerBg.src = `/assets/season/${uiDef.bgImageId}.webp`;
      headerBg.onerror = () => {
          headerBg.onerror = () => {
            headerBg.onerror = null;
            headerBg.src = `/assets/season/season_kyoto_bg.svg`;
          };
          headerBg.src = `/assets/season/${uiDef.bgImageId}.png`;
      };
  }

  const particlesContainer = document.getElementById('postcard-particles');
  if (particlesContainer) {
      particlesContainer.innerHTML = SeasonalUI.renderParticles();
  }

  if (gridEl) {
    gridEl.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const tile = document.createElement('div');
      const hasStamp = collected.includes(i);

      if (hasStamp) {
        // En son toplanan pula veya tüm pullara ufak gecikmeli animasyon
        const isLatest = collected[collected.length - 1] === i;
        const src = `/assets/season/stamps/${currentSeason.id}_${i + 1}.webp`;
        const fallbackSrc = `/assets/season/stamps/${currentSeason.id}_${i + 1}.svg`;

        tile.className = `stamp-wrapper w-full h-full ${isLatest ? 'animate-stamp-pop z-30' : 'z-10'}`;
        tile.innerHTML = `
          <div class="stamp-paper">
              <img src="${src}" onerror="this.onerror=null; this.src='${fallbackSrc}'; this.onerror=function(){this.outerHTML='<span class=\\'text-amber-400 font-mono text-xl font-black\\'>${i + 1}</span>'};">
              <div class="stamp-foil"></div>
          </div>
        `;
      } else {
        const src = `/assets/season/stamps/${currentSeason.id}_${i + 1}.webp`;
        const fallbackSrc = `/assets/season/stamps/${currentSeason.id}_${i + 1}.svg`;

        tile.className = 'stamp-wrapper w-full h-full grayscale opacity-60 z-0';
        tile.innerHTML = `
          <div class="stamp-paper">
              <img src="${src}" onerror="this.onerror=null; this.src='${fallbackSrc}'; this.onerror=function(){this.outerHTML='';};" class="opacity-40">
              <div class="absolute inset-0 bg-black/40 z-10 pointer-events-none"></div>
              <div class="absolute z-20 text-[var(--text-secondary)] drop-shadow-md text-3xl">${Icons.lock}</div>
          </div>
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
      claimBtn.onclick = null;
    } else if (isCompleted) {
      claimBtn.removeAttribute('disabled');
      claimBtn.className = 'w-full btn-3d-gold animate-pulse font-black py-3 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer';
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
      claimBtn.removeAttribute('disabled');
      claimBtn.className = 'w-full btn-3d-gold font-black py-3 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer';
      claimBtn.innerText = t('season_btn_go_map');
      claimBtn.onclick = () => {
        SoundManager.playTap();
        closePostcardModal();
        openMapAtLevel(getSelectedMapVariant());
        const mapContainer = document.getElementById('view-map');
        if (mapContainer?.classList.contains('hidden')) {
          UIManager.navigate('map');
        }
      };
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
