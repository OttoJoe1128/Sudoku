import { SudokuVariant, SudokuGen } from '../engine/sudoku';
import { UIManager } from '../ui';
import { UserManager } from '../store/userState';
import { openLevelPrepModal } from './levelPrepController';
import { AbilityId } from '../engine/abilities';
import { getMapGateDef } from '../engine/mapGates';
import { updateCrystalDisplays } from './abilitiesController';
import { SoundManager } from '../engine/soundManager';
import { t } from '../i18n/translations';

let selectedMapVariant: SudokuVariant = 'classic';
let mapWindowStart = 1;
let mapWindowEnd = 25;
let storedOnStartLevel: ((level: number, diff: 'basit' | 'orta' | 'zor', variant: SudokuVariant, selectedAbilities?: AbilityId[]) => void) | null = null;
let storedGetRuleDescription: ((variant: SudokuVariant) => string) | null = null;

export function getSelectedMapVariant(): SudokuVariant {
  return selectedMapVariant;
}

export function refreshMapLanguageUI(): void {
  const mapContainer = document.getElementById('view-map');
  if (!mapContainer || mapContainer.classList.contains('hidden')) return;

  if (storedGetRuleDescription) {
    const descEl = document.getElementById('map-variant-rule-desc');
    if (descEl) descEl.innerText = storedGetRuleDescription(selectedMapVariant);
  }

  if (storedOnStartLevel) {
    renderMapPathUI(storedOnStartLevel, false);
  }
}

export function openMapAtLevel(
  variant: SudokuVariant,
  highlightLevel?: number,
  onStartLevel?: (level: number, diff: 'basit' | 'orta' | 'zor', variant: SudokuVariant) => void
): void {
  if (onStartLevel) {
    storedOnStartLevel = onStartLevel;
  }
  const startFn = storedOnStartLevel;
  if (!startFn) return;

  selectedMapVariant = variant;

  (['classic', 'irregular', 'killer', 'wordoku', 'samurai'] as SudokuVariant[]).forEach(other => {
    const btn = document.getElementById(`map-variant-${other}`);
    if (btn) {
      if (other === variant) {
        btn.className = "map-variant-btn min-h-[48px] p-1.5 rounded-xl bg-[var(--surface-pill-active)] text-[var(--text-on-pill-active)] border border-[var(--accent-gold)] shadow-md flex flex-col items-center justify-center gap-1 transition-all cursor-pointer";
      } else {
        btn.className = "map-variant-btn min-h-[48px] p-1.5 rounded-xl bg-[var(--surface-pill)] text-[var(--text-secondary)] border border-transparent hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer";
      }
    }
  });

  if (storedGetRuleDescription) {
    const descEl = document.getElementById('map-variant-rule-desc');
    if (descEl) descEl.innerText = storedGetRuleDescription(variant);
  }

  const targetLvl = highlightLevel || UserManager.getVariantLevel(variant);
  mapWindowStart = Math.max(1, targetLvl - 8);
  mapWindowEnd = Math.min(1000, targetLvl + 14);

  UIManager.navigate('map');
  renderMapPathUI(startFn, true);
  setupMapScrollListener(startFn);

  if (highlightLevel) {
    requestAnimationFrame(() => {
      setTimeout(() => {
        UIManager.animateMapLevelUnlock(highlightLevel);
      }, 120);
    });
  }
}

export function renderMapPathUI(
  onStartLevel: (level: number, diff: 'basit' | 'orta' | 'zor', variant: SudokuVariant, selectedAbilities?: any) => void,
  autoScrollToCurrent: boolean = false
): void {
  const userLvl = UserManager.getVariantLevel(selectedMapVariant);
  UIManager.renderMap(
    userLvl,
    mapWindowStart,
    mapWindowEnd,
    (lvl) => {
      const diff = SudokuGen.getDifficulty(lvl);
      const saveKey = `sudoku_map_save_${selectedMapVariant}_${lvl}`;
      const hasSave = typeof localStorage !== 'undefined' && Boolean(localStorage.getItem(saveKey));

      if (hasSave) {
        onStartLevel(lvl, diff, selectedMapVariant);
      } else {
        openLevelPrepModal({
          level: lvl,
          diff,
          variant: selectedMapVariant,
          onConfirmStart: (selectedAbilities) => {
            onStartLevel(lvl, diff, selectedMapVariant, selectedAbilities);
          }
        });
      }
    },
    autoScrollToCurrent,
    selectedMapVariant,
    async (gateLevel) => {
      const gateDef = getMapGateDef(gateLevel, selectedMapVariant);
      if (!gateDef) return;

      const res = await UserManager.claimMapGate(selectedMapVariant, gateLevel);
      if (res.ok) {
        SoundManager.playWin();
        UIManager.showToast(t('gate_toast_claimed', { gold: res.rewardGold || 0, crystals: res.rewardCrystals || 0 }), "success");
        updateCrystalDisplays();
        UIManager.updateHeaderGold(UserManager.getGold());
        renderMapPathUI(onStartLevel, false);
      } else if (res.reason === 'insufficient_crystals') {
        const collected = UserManager.getBlockCollectedCrystals(selectedMapVariant, gateDef.startLevel, gateDef.endLevel);
        const missing = gateDef.requiredCrystals - collected;
        UIManager.showToast(t('gate_toast_locked', { missing }), "info");
      }
    }
  );
}

export function setupMapScrollListener(
  onStartLevel: (level: number, diff: 'basit' | 'orta' | 'zor', variant: SudokuVariant) => void
): void {
  const scrollEl = document.getElementById('map-scroll-area');
  if (!scrollEl) return;

  scrollEl.onscroll = () => {
    if (scrollEl.scrollTop < 140 && mapWindowEnd < 1000) {
      const prevH = scrollEl.scrollHeight;
      const prevTop = scrollEl.scrollTop;

      mapWindowEnd = Math.min(1000, mapWindowEnd + 15);
      renderMapPathUI(onStartLevel, false);

      const newH = scrollEl.scrollHeight;
      scrollEl.scrollTop = prevTop + (newH - prevH);
    } else if (scrollEl.scrollHeight - scrollEl.scrollTop - scrollEl.clientHeight < 140 && mapWindowStart > 1) {
      mapWindowStart = Math.max(1, mapWindowStart - 15);
      renderMapPathUI(onStartLevel, false);
    }
  };
}

export function initMapController(callbacks: {
  onStartLevel: (level: number, diff: 'basit' | 'orta' | 'zor', variant: SudokuVariant, selectedAbilities?: AbilityId[]) => void;
  onBackToMenu: () => void;
  getRuleDescription: (variant: SudokuVariant) => string;
}): void {
  const { onStartLevel, onBackToMenu, getRuleDescription } = callbacks;
  storedOnStartLevel = onStartLevel;
  storedGetRuleDescription = getRuleDescription;

  (['classic', 'irregular', 'killer', 'wordoku', 'samurai'] as SudokuVariant[]).forEach(v => {
    document.getElementById(`map-variant-${v}`)?.addEventListener('click', () => {
      selectedMapVariant = v;
      (['classic', 'irregular', 'killer', 'wordoku', 'samurai'] as SudokuVariant[]).forEach(other => {
        const btn = document.getElementById(`map-variant-${other}`);
        if (btn) {
          if (other === v) {
            btn.className = "map-variant-btn min-h-[48px] p-1.5 rounded-xl bg-[var(--surface-pill-active)] text-[var(--text-on-pill-active)] border border-[var(--accent-gold)] shadow-md flex flex-col items-center justify-center gap-1 transition-all cursor-pointer";
          } else {
            btn.className = "map-variant-btn min-h-[48px] p-1.5 rounded-xl bg-[var(--surface-pill)] text-[var(--text-secondary)] border border-transparent hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer";
          }
        }
      });

      const descEl = document.getElementById('map-variant-rule-desc');
      if (descEl) descEl.innerText = getRuleDescription(v);

      const userLvl = UserManager.getVariantLevel(v);
      mapWindowStart = Math.max(1, userLvl - 8);
      mapWindowEnd = Math.min(1000, userLvl + 14);
      renderMapPathUI(onStartLevel, true);
    });
  });

  document.getElementById('btn-open-map')?.addEventListener('click', () => {
    const userLvl = UserManager.getVariantLevel(selectedMapVariant);
    mapWindowStart = Math.max(1, userLvl - 8);
    mapWindowEnd = Math.min(1000, userLvl + 14);
    UIManager.navigate('map');
    renderMapPathUI(onStartLevel, true);
    setupMapScrollListener(onStartLevel);
  });

  document.getElementById('btn-map-focus-current')?.addEventListener('click', () => {
    const userLvl = UserManager.getVariantLevel(selectedMapVariant);
    mapWindowStart = Math.max(1, userLvl - 8);
    mapWindowEnd = Math.min(1000, userLvl + 14);
    renderMapPathUI(onStartLevel, true);
  });

  document.getElementById('btn-map-start-current')?.addEventListener('click', () => {
    const userLvl = UserManager.getVariantLevel(selectedMapVariant);
    const diff = SudokuGen.getDifficulty(userLvl);
    const saveKey = `sudoku_map_save_${selectedMapVariant}_${userLvl}`;
    const hasSave = typeof localStorage !== 'undefined' && Boolean(localStorage.getItem(saveKey));

    if (hasSave) {
      if (storedOnStartLevel) {
        storedOnStartLevel(userLvl, diff, selectedMapVariant);
      }
    } else {
      openLevelPrepModal({
        level: userLvl,
        diff,
        variant: selectedMapVariant,
        onConfirmStart: (selectedAbilities) => {
          if (storedOnStartLevel) {
            storedOnStartLevel(userLvl, diff, selectedMapVariant, selectedAbilities);
          }
        }
      });
    }
  });

  document.getElementById('btn-back-map')?.addEventListener('click', () => {
    onBackToMenu();
  });
}
