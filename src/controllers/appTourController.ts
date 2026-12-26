import { UIManager } from '../ui';
import { t } from '../i18n/translations';
import { SoundManager } from '../engine/soundManager';

export interface AppTourStep {
  targetId: string;
  titleKey: string;
  descKey: string;
}

export const APP_TOUR_STEPS: AppTourStep[] = [
  { targetId: 'btn-quick-play', titleKey: 'tour_v2_step1_title', descKey: 'tour_v2_step1_desc' },
  { targetId: 'btn-open-postcards', titleKey: 'tour_v2_step2_title', descKey: 'tour_v2_step2_desc' },
  { targetId: 'menu-crystal-capsule', titleKey: 'tour_v2_step3_title', descKey: 'tour_v2_step3_desc' },
  { targetId: 'btn-open-multiplayer', titleKey: 'tour_v2_step4_title', descKey: 'tour_v2_step4_desc' },
  { targetId: 'btn-open-drawer', titleKey: 'tour_v2_step5_title', descKey: 'tour_v2_step5_desc' }
];

let currentTourIndex = 0;
let savedGamesWasHiddenTemp = false;
let activeScrollCleanup: (() => void) | null = null;
let currentTargetStepId: string | null = null;

export function isAppTourDone(): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    return localStorage.getItem('sudoku_app_tour_done') === '1';
  } catch {
    return false;
  }
}

export function finishAppTour(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('sudoku_app_tour_done', '1');
    }
  } catch {
    // ignore
  }

  if (activeScrollCleanup) {
    activeScrollCleanup();
    activeScrollCleanup = null;
  }
  currentTargetStepId = null;

  if (typeof document === 'undefined') return;

  const overlay = document.getElementById('app-tour-overlay');
  if (overlay) overlay.remove();

  if (savedGamesWasHiddenTemp) {
    const savedGamesBtn = document.getElementById('btn-open-saved-games');
    if (savedGamesBtn) {
      savedGamesBtn.classList.add('hidden');
      savedGamesBtn.classList.remove('flex');
      savedGamesBtn.style.opacity = '1';
    }
    savedGamesWasHiddenTemp = false;
  }

  currentTourIndex = 0;
}

function syncSpotlightToTarget(): void {
  if (typeof document === 'undefined' || !currentTargetStepId) return;

  const targetEl = document.getElementById(currentTargetStepId);
  const spotlightBox = document.getElementById('tour-spotlight-box');
  const tooltipCard = document.getElementById('tour-tooltip-card');

  if (!targetEl || !spotlightBox || !tooltipCard) return;

  const rect = targetEl.getBoundingClientRect();
  const pad = 6;

  spotlightBox.style.top = `${rect.top - pad}px`;
  spotlightBox.style.left = `${rect.left - pad}px`;
  spotlightBox.style.width = `${rect.width + (pad * 2)}px`;
  spotlightBox.style.height = `${rect.height + (pad * 2)}px`;

  const isTopHalf = rect.top < (window.innerHeight / 2);
  const cardWidth = Math.min(300, window.innerWidth - 32);
  const cardLeft = Math.max(16, Math.min(window.innerWidth - cardWidth - 16, rect.left + (rect.width / 2) - (cardWidth / 2)));

  tooltipCard.style.width = `${cardWidth}px`;
  tooltipCard.style.left = `${cardLeft}px`;

  if (isTopHalf) {
    tooltipCard.style.top = `${rect.bottom + 14}px`;
    tooltipCard.style.bottom = 'auto';
  } else {
    tooltipCard.style.bottom = `${(window.innerHeight - rect.top) + 14}px`;
    tooltipCard.style.top = 'auto';
  }
}

function updateSpotlightPosition(step: AppTourStep) {
  if (typeof document === 'undefined') return;

  const targetEl = document.getElementById(step.targetId);
  if (!targetEl) return;

  currentTargetStepId = step.targetId;

  // Handle temporary display of saved games if hidden
  if (step.targetId === 'btn-open-saved-games' && targetEl.classList.contains('hidden')) {
    savedGamesWasHiddenTemp = true;
    targetEl.classList.remove('hidden');
    targetEl.classList.add('flex');
    targetEl.style.opacity = '0.9';
  } else if (savedGamesWasHiddenTemp && step.targetId !== 'btn-open-saved-games') {
    const savedGamesBtn = document.getElementById('btn-open-saved-games');
    if (savedGamesBtn) {
      savedGamesBtn.classList.add('hidden');
      savedGamesBtn.classList.remove('flex');
      savedGamesBtn.style.opacity = '1';
    }
    savedGamesWasHiddenTemp = false;
  }

  // Scroll target into view immediately without smooth animation latency to avoid coordinate mismatch
  if (step.targetId === 'btn-open-drawer') {
    const viewMenu = document.getElementById('view-menu');
    if (viewMenu) {
      viewMenu.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      targetEl.scrollIntoView({ behavior: 'auto', block: 'center' });
    }
  } else {
    targetEl.scrollIntoView({ behavior: 'auto', block: 'center' });
  }

  // Double sync: immediate and post-layout paint
  syncSpotlightToTarget();
  requestAnimationFrame(() => {
    syncSpotlightToTarget();
  });
  setTimeout(syncSpotlightToTarget, 50);

  // Attach live scroll and resize listeners if not already active
  if (!activeScrollCleanup) {
    const viewMenu = document.getElementById('view-menu');
    const onScrollOrResize = () => syncSpotlightToTarget();

    viewMenu?.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    activeScrollCleanup = () => {
      viewMenu?.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }
}

export function renderTourStep(index: number): void {
  if (index < 0 || index >= APP_TOUR_STEPS.length) {
    finishAppTour();
    return;
  }

  currentTourIndex = index;
  const step = APP_TOUR_STEPS[index];
  let overlay = document.getElementById('app-tour-overlay');

  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'app-tour-overlay';
    overlay.className = 'fixed inset-0 z-[98] pointer-events-auto';
    overlay.innerHTML = `
      <!-- Spotlight Altın Kutusu -->
      <div id="tour-spotlight-box" class="fixed z-[99] rounded-2xl border-2 border-[var(--accent-gold)] ring-4 ring-[var(--accent-gold)]/30 shadow-[0_0_0_9999px_rgba(7,13,25,0.82)] pointer-events-none transition-all duration-300"></div>

      <!-- Açıklama Kartı (Tooltip - Spatial Glass) -->
      <div id="tour-tooltip-card" class="fixed z-[100] spatial-modal-shell modal-fixed-shell text-[var(--text-primary)] rounded-3xl p-4 flex flex-col transition-all duration-300">
        <div class="flex justify-between items-center mb-2 border-b border-[var(--border-subtle)] pb-1.5">
          <span id="tour-step-counter" class="text-xs font-black text-[var(--accent-gold-bright)] tracking-wider">1 / 16</span>
          <button id="btn-tour-skip" class="text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer">${t('tour_btn_skip')}</button>
        </div>
        <h4 id="tour-step-title" class="text-sm font-black text-[var(--text-primary)] mb-1"></h4>
        <p id="tour-step-desc" class="text-xs text-[var(--text-secondary)] font-medium leading-relaxed mb-4"></p>
        <div class="flex justify-between items-center pt-1 border-t border-[var(--border-subtle)]">
          <button id="btn-tour-prev" class="spatial-inner-panel hover:border-[var(--border-strong)] text-[var(--text-primary)] px-3 py-1.5 rounded-xl font-bold text-xs active:scale-95 transition-all cursor-pointer">
            ← ${t('btn_prev')}
          </button>
          <button id="btn-tour-next" class="btn-3d-gold font-black px-4 py-1.5 rounded-xl text-xs active:scale-95 transition-all cursor-pointer">
            ${t('btn_next')} ➔
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    document.getElementById('btn-tour-skip')?.addEventListener('click', () => finishAppTour());

    document.getElementById('btn-tour-prev')?.addEventListener('click', () => {
      SoundManager.playNumber();
      renderTourStep(currentTourIndex - 1);
    });

    document.getElementById('btn-tour-next')?.addEventListener('click', () => {
      SoundManager.playNumber();
      renderTourStep(currentTourIndex + 1);
    });
  }

  const counterEl = document.getElementById('tour-step-counter');
  const titleEl = document.getElementById('tour-step-title');
  const descEl = document.getElementById('tour-step-desc');
  const prevBtn = document.getElementById('btn-tour-prev');
  const nextBtn = document.getElementById('btn-tour-next');

  if (counterEl) counterEl.innerText = `${index + 1} / ${APP_TOUR_STEPS.length}`;
  if (titleEl) titleEl.innerText = t(step.titleKey);
  if (descEl) descEl.innerText = t(step.descKey);

  if (prevBtn) {
    if (index === 0) prevBtn.classList.add('hidden');
    else prevBtn.classList.remove('hidden');
  }

  if (nextBtn) {
    if (index === APP_TOUR_STEPS.length - 1) {
      nextBtn.innerText = `✓ ${t('btn_finish')}`;
    } else {
      nextBtn.innerText = `${t('btn_next')} ➔`;
    }
  }

  updateSpotlightPosition(step);
}

export function startAppTour(): void {
  if (typeof document === 'undefined') return;
  UIManager.navigate('menu');
  renderTourStep(0);
}
