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
import {
  getWordokuLetter,
  buildKillerCageMap,
  getIrregularBorders,
  isSamuraiCornerCell,
  getKillerFrameBorders,
  getSpecialCellInfo
} from './boardLayoutHelpers';

let activeBoardCellClickHandler: ((r: number, c: number) => void) | null = null;
let activeNumpadClickHandler: ((num: number) => void) | null = null;
let lastGridPointerDownAt = 0;
let lastNumpadPointerDownAt = 0;
let activeMechanicsHandlers: {
  onUseOracle: () => void;
  onUseSealBreaker: () => void;
  onOpenRepair?: () => void;
} | null = null;

export const boardUI = {
  renderBoard(
    board: number[][],
    onCellClick: (r: number, c: number) => void,
    selectedR: number,
    selectedC: number,
    initialBoard?: number[][],
    notesBoard?: Set<number>[][],
    variant: SudokuVariant = 'classic',
    regionMap?: number[][],
    cages?: KillerCage[],
    samuraiGridIndex?: number,
    smartHint?: { row: number; col: number; relatedCells: { r: number; c: number }[] } | null,
    specialCells?: SpecialCellRuntime[]
  ) {
    const boardEl = document.getElementById('sudoku-grid');
    if (!boardEl) return;

    activeBoardCellClickHandler = onCellClick;

    if (boardEl.dataset.delegated !== '1') {
      boardEl.dataset.delegated = '1';

      const handleGridInput = (e: Event) => {
        const cell = (e.target as HTMLElement).closest('[data-r][data-c]') as HTMLElement | null;
        if (cell && activeBoardCellClickHandler) {
          const r = parseInt(cell.getAttribute('data-r') || '-1', 10);
          const c = parseInt(cell.getAttribute('data-c') || '-1', 10);
          if (r >= 0 && c >= 0) {
            activeBoardCellClickHandler(r, c);
          }
        }
      };

      boardEl.addEventListener('pointerdown', (e) => {
        lastGridPointerDownAt = Date.now();
        handleGridInput(e);
      });

      boardEl.addEventListener('click', (e) => {
        if (Date.now() - lastGridPointerDownAt < 400) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        handleGridInput(e);
      });
    }

    const selectedVal = (selectedR >= 0 && selectedC >= 0) ? board[selectedR][selectedC] : 0;
    const selectedBoxR = selectedR >= 0 ? Math.floor(selectedR / 3) : -1;
    const selectedBoxC = selectedC >= 0 ? Math.floor(selectedC / 3) : -1;
    const cageMap = buildKillerCageMap(variant, cages);

    let cellEls = Array.from(boardEl.querySelectorAll(':scope > div[data-cell-idx]')) as HTMLElement[];

    if (cellEls.length !== 81) {
      const oldNodes = Array.from(boardEl.children).filter(child => child.id !== 'hint-raycast-overlay');
      oldNodes.forEach(node => node.remove());

      const fragment = document.createDocumentFragment();
      for (let idx = 0; idx < 81; idx++) {
        const r = Math.floor(idx / 9);
        const c = idx % 9;
        const cell = document.createElement('div');
        cell.setAttribute('data-cell-idx', idx.toString());
        cell.setAttribute('data-r', r.toString());
        cell.setAttribute('data-c', c.toString());
        fragment.appendChild(cell);
      }
      boardEl.appendChild(fragment);
      cellEls = Array.from(boardEl.querySelectorAll(':scope > div[data-cell-idx]')) as HTMLElement[];
    }

    for (let idx = 0; idx < 81; idx++) {
      const r = Math.floor(idx / 9);
      const c = idx % 9;
      const cell = cellEls[idx];
      const val = board[r][c];

      const isSelected = r === selectedR && c === selectedC;
      const isInitial = initialBoard ? initialBoard[r][c] !== 0 : false;

      const isRelatedGroup = selectedR >= 0 && (
        r === selectedR ||
        c === selectedC ||
        (variant === 'irregular' && regionMap ? (regionMap[r][c] === regionMap[selectedR][selectedC]) : (Math.floor(r / 3) === selectedBoxR && Math.floor(c / 3) === selectedBoxC))
      );

      const isMatchingValue = selectedVal !== 0 && val === selectedVal;
      const isSamuraiCorner = isSamuraiCornerCell(variant, samuraiGridIndex, r, c);

      const isHintTarget = !!(smartHint && smartHint.row === r && smartHint.col === c);
      const isHintPattern = !!(smartHint && (smartHint as any).primaryCells && (smartHint as any).primaryCells.some((pc: any) => pc.r === r && pc.c === c));
      const isHintElimination = !!(smartHint && (smartHint as any).eliminatedCells && (smartHint as any).eliminatedCells.some((ec: any) => ec.r === r && ec.c === c));
      const isHintRelated = !!(smartHint && !isHintTarget && !isHintPattern && !isHintElimination && smartHint.relatedCells.some(rc => rc.r === r && rc.c === c));

      if (isHintTarget) cell.setAttribute('data-hint-target', 'true');
      else cell.removeAttribute('data-hint-target');

      if (isHintPattern) cell.setAttribute('data-hint-pattern', 'true');
      else cell.removeAttribute('data-hint-pattern');

      if (isHintElimination) cell.setAttribute('data-hint-elimination', 'true');
      else cell.removeAttribute('data-hint-elimination');

      if (isHintRelated) cell.setAttribute('data-hint-related', 'true');
      else cell.removeAttribute('data-hint-related');

      const specCell = specialCells ? specialCells.find(sc => sc.r === r && sc.c === c) : undefined;
      const { badgeHTML: specialBadgeHTML, dataSpecialCell, isSealed } = getSpecialCellInfo(specCell);

      if (dataSpecialCell) cell.setAttribute('data-special-cell', dataSpecialCell);
      else cell.removeAttribute('data-special-cell');

      if (isSealed) cell.setAttribute('data-sealed', 'true');
      else cell.removeAttribute('data-sealed');

      let bgStyle = 'bg-[var(--cell-bg)]';
      if (isSealed) {
        bgStyle = 'bg-[var(--cell-bg)] ring-1 ring-rose-400/70';
      } else if (isHintTarget) {
        bgStyle = 'bg-emerald-500/20 ring-2 ring-emerald-400 z-10';
      } else if (isHintPattern) {
        bgStyle = 'bg-amber-500/25 ring-2 ring-amber-400 z-10 animate-pulse';
      } else if (isHintElimination) {
        bgStyle = 'bg-rose-500/15 ring-1 ring-rose-400 z-5';
      } else if (isHintRelated) {
        bgStyle = 'bg-[var(--accent-cyan)]/10';
      } else if (isMatchingValue) {
        bgStyle = 'bg-[var(--cell-match-bg)] ring-1 ring-[var(--accent-gold)]/50 z-1';
      } else if (isRelatedGroup) {
        bgStyle = 'bg-[var(--cell-related-bg)]';
      } else if (isSamuraiCorner) {
        bgStyle = 'bg-[var(--cell-initial-bg)] ring-1 ring-inset ring-rose-500/50';
      } else if (isInitial) {
        bgStyle = 'bg-[var(--cell-initial-bg)]';
      }

      const textColor = isInitial ? 'text-[var(--cell-initial-text)] font-black' : 'text-[var(--cell-user-text)] font-black';

      let stateClass = '';
      if (isSelected) {
        stateClass = 'sudoku-cell-selected bg-[var(--cell-selected-bg)] text-[var(--text-on-gold)] font-black ring-2 ring-[var(--accent-gold-bright)] z-10';
      } else {
        stateClass = `${bgStyle} ${textColor} cursor-pointer`;
      }

      const { borderRight, borderBottom } = getIrregularBorders(r, c, variant, regionMap);
      const newClassName = `w-full h-full min-w-0 min-h-0 box-border border border-[var(--border-subtle)] flex items-center justify-center text-lg select-none cursor-pointer relative ${stateClass} ${borderRight} ${borderBottom}`;

      if (cell.className !== newClassName) {
        cell.className = newClassName;
      }

      let innerHTML = specialBadgeHTML;

      const frameBorders = getKillerFrameBorders(r, c, variant, cages);
      if (frameBorders) {
        innerHTML += `<div class="${frameBorders}"></div>`;
      }

      const cageSum = cageMap.get(`${r}_${c}`);
      if (variant === 'killer' && cageSum !== undefined) {
        innerHTML += `<span class="absolute top-[2px] left-[3px] text-[8px] font-mono font-black text-[var(--accent-gold)] leading-none pointer-events-none z-10">${cageSum}</span>`;
      }

      const cellNotes = notesBoard ? notesBoard[r][c] : undefined;
      if (val === 0 && cellNotes && cellNotes.size > 0) {
        const notesHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<div>${cellNotes.has(n) ? (variant === 'wordoku' ? getWordokuLetter(n) : n) : ''}</div>`).join('');
        innerHTML += `<div class="grid grid-cols-3 gap-0 w-full h-full p-0.5 pointer-events-none text-[8px] font-mono leading-none text-[var(--text-secondary)] font-bold items-center justify-center text-center">${notesHTML}</div>`;
      } else if (val !== 0) {
        const textLabel = variant === 'wordoku' ? getWordokuLetter(val) : val.toString();
        const textClass = (variant === 'killer' && cageSum !== undefined) ? 'mt-1.5 text-base' : '';
        innerHTML += `<span class="${textClass}">${textLabel}</span>`;
      }

      if (cell.innerHTML !== innerHTML) {
        cell.innerHTML = innerHTML;
      }
    }

    const existingSvg = boardEl.querySelector('#hint-raycast-overlay');
    if (existingSvg) existingSvg.remove();

    const advHint = smartHint as any;
    if (advHint && advHint.primaryCells && advHint.primaryCells.length >= 2) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('id', 'hint-raycast-overlay');
      svg.setAttribute('class', 'absolute inset-0 pointer-events-none w-full h-full z-15');
      svg.setAttribute('viewBox', '0 0 900 900');

      const pts = advHint.primaryCells.map((pc: any) => ({
        x: pc.c * 100 + 50,
        y: pc.r * 100 + 50
      }));

      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          if (pts[i].x === pts[j].x || pts[i].y === pts[j].y) {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', pts[i].x.toString());
            line.setAttribute('y1', pts[i].y.toString());
            line.setAttribute('x2', pts[j].x.toString());
            line.setAttribute('y2', pts[j].y.toString());
            line.setAttribute('stroke', '#F59E0B');
            line.setAttribute('stroke-width', '4');
            line.setAttribute('stroke-dasharray', '8,6');
            line.setAttribute('stroke-opacity', '0.85');
            line.setAttribute('class', 'animate-pulse');
            svg.appendChild(line);
          }
        }
      }
      boardEl.appendChild(svg);
    }
  },

  renderNumpad(
    onNumberClick: (num: number) => void,
    remainingCounts?: Map<number, number>,
    isWordoku: boolean = false,
    selectedNum: number = 0
  ) {
    const grid = document.getElementById('numpad-grid');
    if (!grid) return;

    activeNumpadClickHandler = onNumberClick;

    if (grid.dataset.delegated !== '1') {
      grid.dataset.delegated = '1';

      const handleNumpadInput = (e: Event) => {
        const btn = (e.target as HTMLElement).closest('[data-numpad-num]') as HTMLElement | null;
        if (btn && activeNumpadClickHandler) {
          const numStr = btn.getAttribute('data-numpad-num');
          if (numStr) {
            const num = parseInt(numStr, 10);
            if (num >= 1 && num <= 9) {
              SoundManager.vibrate(10);
              activeNumpadClickHandler(num);
            }
          }
        }
      };

      grid.addEventListener('pointerdown', (e) => {
        lastNumpadPointerDownAt = Date.now();
        handleNumpadInput(e);
      });

      grid.addEventListener('click', (e) => {
        if (Date.now() - lastNumpadPointerDownAt < 400) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        handleNumpadInput(e);
      });
    }

    let row1 = document.getElementById('numpad-row-1');
    let row2 = document.getElementById('numpad-row-2');

    if (!row1 || !row2) {
      grid.innerHTML = `
        <div id="numpad-row-1" class="grid grid-cols-5 gap-1.5 sm:gap-2 w-full"></div>
        <div id="numpad-row-2" class="grid grid-cols-4 gap-1.5 sm:gap-2 w-[82%] sm:w-[84%] mx-auto"></div>
      `;
      row1 = document.getElementById('numpad-row-1');
      row2 = document.getElementById('numpad-row-2');
    }

    [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(num => {
      const label = isWordoku ? getWordokuLetter(num) : num.toString();
      const remaining = remainingCounts ? remainingCounts.get(num) ?? 9 : 9;
      const isCompleted = remaining <= 0;
      const isSelected = selectedNum === num;

      const targetRow = num <= 5 ? row1 : row2;
      if (!targetRow) return;

      let btn = targetRow.querySelector(`button[data-numpad-num="${num}"]`) as HTMLButtonElement | null;
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-numpad-num', num.toString());
        targetRow.appendChild(btn);
      }

      let btnClasses = 'min-h-[48px] py-1.5 px-2 rounded-2xl font-black text-base flex flex-col items-center justify-center relative select-none ';

      if (isCompleted) {
        btnClasses += 'opacity-30 pointer-events-none cursor-not-allowed spatial-inner-panel text-[var(--text-secondary)] border border-[var(--border-subtle)]';
      } else if (isSelected) {
        btnClasses += 'panel-tactile !bg-[var(--accent-gold)]/20 text-[var(--accent-gold-bright)] !border-[var(--accent-gold)] ring-1 ring-[var(--accent-gold)] shadow-lg z-10 cursor-pointer transform translate-y-[2px]';
      } else {
        btnClasses += 'panel-tactile text-[var(--text-primary)] cursor-pointer';
      }

      if (btn.className !== btnClasses) {
        btn.className = btnClasses;
      }

      const innerHTML = `
        <span class="pointer-events-none text-base sm:text-lg font-black leading-none">${label}</span>
        <span class="absolute bottom-1 right-1.5 text-[8.5px] font-mono font-black pointer-events-none leading-none px-1 py-0.5 rounded ${isCompleted ? 'text-amber-400 bg-amber-500/20 border border-amber-400/40' : 'text-[var(--accent-gold)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)]'}">${isCompleted ? '✓' : remaining}</span>
      `;

      if (btn.innerHTML !== innerHTML) {
        btn.innerHTML = innerHTML;
      }
    });
  },

  updateHintButtonLabel(freeHints: number = 0, hintsUsed: number = 0, isPendingHintFree: boolean = false) {
    const hintSpan = document.querySelector('#btn-hint [data-i18n="btn_hint"]');
    const applySpan = document.querySelector('#btn-apply-smart-hint [data-i18n="hint_btn_apply"]');
    const costBadge = document.getElementById('hint-cost-badge');
    const remainingBadge = document.getElementById('hint-remaining-badge');

    const remaining = Math.max(0, 5 - hintsUsed);
    if (remainingBadge) {
      remainingBadge.textContent = `${remaining}/5`;
      if (remaining === 0) {
        remainingBadge.classList.add('opacity-50');
      } else {
        remainingBadge.classList.remove('opacity-50');
      }
    }

    if (costBadge) {
      if (freeHints > 0) {
        costBadge.textContent = t('hint_badge_free');
        costBadge.className = 'px-1 py-0.5 rounded bg-emerald-500/40 text-emerald-100 border border-emerald-400/50 whitespace-nowrap shrink-0 font-mono font-extrabold text-[10px]';
      } else {
        costBadge.textContent = '10 🪙';
        costBadge.className = 'px-1 py-0.5 rounded bg-black/20 whitespace-nowrap shrink-0 font-mono font-extrabold text-[10px]';
      }
    }

    if (freeHints > 0) {
      if (hintSpan) hintSpan.textContent = t('btn_hint_free', { count: freeHints });
    } else {
      if (hintSpan) hintSpan.textContent = t('btn_hint');
    }

    if (applySpan) {
      if (isPendingHintFree) {
        applySpan.textContent = t('hint_btn_apply_free');
      } else {
        applySpan.textContent = t('hint_btn_apply');
      }
    }
  },

  renderGameMechanicsBar(
    state: BoardMechanicsState | null,
    handlers: { onUseOracle: () => void; onUseSealBreaker: () => void; onOpenRepair?: () => void },
    timeElapsedSec: number = 0
  ) {
    const bar = document.getElementById('game-mechanics-bar');
    const energyPill = document.getElementById('game-energy-pill');
    const crystalCounter = document.getElementById('game-crystal-counter');
    const abilitiesContainer = document.getElementById('game-equipped-abilities');
    const gamePopover = document.getElementById('game-info-popover');

    if (!bar || !state) {
      if (bar) { bar.classList.add('hidden'); bar.classList.remove('flex'); }
      if (gamePopover) { gamePopover.classList.add('hidden'); gamePopover.innerText = ''; }
      if (abilitiesContainer) { abilitiesContainer.dataset.renderKey = ''; }
      activeMechanicsHandlers = null;
      return;
    }

    activeMechanicsHandlers = handlers;
    bar.classList.remove('hidden');
    bar.classList.add('flex');

    if (energyPill) {
      energyPill.className = "bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-2 py-0.5 rounded-lg text-[10px] font-black text-[var(--accent-gold)] flex items-center gap-1 shadow-inner cursor-pointer hover:brightness-110 active:scale-95 transition-all";
      energyPill.innerHTML = `${state.profile.icon} <span>${t('energy_name_' + state.profile.energyId)}</span> <span class="text-[10px] opacity-80 font-normal">ⓘ</span>`;
      energyPill.onclick = () => {
        coreUI.toggleGameInfoPopover(state.profile.energyId);
      };
    }

    if (crystalCounter) crystalCounter.innerText = `${state.crystalsEarnedInRun}/${state.profile.maxCollectibleCrystals}💎`;
    const relicPill = document.getElementById('game-relic-pill');
    const equippedRelic = UserManager.getEquippedRelic();
    if (relicPill) {
      if (equippedRelic) {
        const rDef = getRelicDef(equippedRelic);
        relicPill.classList.remove('hidden');
        relicPill.innerHTML = `<span>${rDef.icon}</span><span class="text-[9px] font-mono font-bold hidden sm:inline">${t(rDef.nameKey).slice(0, 6)}</span>`;
        relicPill.onclick = (e) => {
          e.stopPropagation();
          coreUI.showToast(`🧭 ${t(rDef.nameKey)}: ${t(rDef.descKey)}`, 'info');
        };
      } else {
        relicPill.classList.add('hidden');
      }
    }

    this.updateMechanicsLiveTimers(state, timeElapsedSec);

    if (abilitiesContainer) {
      const renderKey = `${state.equippedAbilities.join(',')}_O:${state.oracleChargesLeft}_S:${state.sealBreakerChargesLeft}_SH:${state.shieldChargesLeft}_E:${state.errorShieldsGranted}_C:${state.crackedCrystals ? state.crackedCrystals.length : 0}`;
      if (abilitiesContainer.dataset.renderKey !== renderKey) {
        abilitiesContainer.dataset.renderKey = renderKey;
        abilitiesContainer.innerHTML = '';
        state.equippedAbilities.forEach(id => {
          const def = getAbilityDef(id);
          let charges = 0;
          if (id === 'oracle_eye') charges = state.oracleChargesLeft;
          if (id === 'seal_breaker') charges = state.sealBreakerChargesLeft;
          if (id === 'crystal_shield') charges = state.shieldChargesLeft;

          const btn = document.createElement('button');
          let btnClasses = 'px-1.5 py-0.5 rounded-xl font-extrabold text-[10px] border shadow-sm flex items-center gap-1 transition-all active:scale-95 shrink-0 ';

          if (def.triggerType === 'active') {
            if (charges > 0) {
              btnClasses += 'bg-[var(--accent-gold)] text-[var(--text-on-gold)] border-[var(--accent-gold-bright)] cursor-pointer';
            } else {
              btnClasses += 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] opacity-50 cursor-not-allowed';
            }
          } else {
            btnClasses += 'bg-[var(--bg-elevated)] text-[var(--accent-gold)] border-[var(--border-subtle)] cursor-default';
          }

          btn.className = btnClasses;
          btn.setAttribute('data-game-ability', id);

          const chargesBadge = (def.triggerType === 'active' || id === 'crystal_shield')
            ? `<span class="text-[9px] font-mono font-black opacity-90">(${charges})</span>`
            : '';

          btn.innerHTML = `<span class="w-5 h-5 inline-flex items-center justify-center shrink-0 overflow-hidden">${def.icon}</span>${chargesBadge}`;

          if (def.triggerType === 'active' && charges > 0) {
            btn.onclick = () => {
              if (id === 'oracle_eye') activeMechanicsHandlers?.onUseOracle();
              if (id === 'seal_breaker') activeMechanicsHandlers?.onUseSealBreaker();
            };
          }

          abilitiesContainer.appendChild(btn);
        });

        if (state.errorShieldsGranted > 0) {
          const shieldBadge = document.createElement('span');
          shieldBadge.setAttribute('data-treasure-shield', 'true');
          shieldBadge.className = 'px-1.5 py-0.5 rounded-lg text-[10px] font-mono font-black bg-emerald-500/20 text-emerald-400 border border-emerald-400/40';
          shieldBadge.innerHTML = `🛡️x${state.errorShieldsGranted}`;
          abilitiesContainer.appendChild(shieldBadge);
        }

        if (state.crackedCrystals.length > 0) {
          const repairBtn = document.createElement('button');
          repairBtn.id = 'btn-open-crystal-repair';
          repairBtn.className = 'px-2 py-1 rounded-xl font-extrabold text-[10px] bg-rose-950/80 text-rose-300 border border-rose-500/50 shadow-sm flex items-center gap-1 transition-all active:scale-95 cursor-pointer animate-pulse';
          repairBtn.innerHTML = `<span>${t('repair_btn_open')}</span>`;
          repairBtn.onclick = () => {
            if (activeMechanicsHandlers?.onOpenRepair) {
              activeMechanicsHandlers.onOpenRepair();
            }
          };
          abilitiesContainer.appendChild(repairBtn);
        }
      }
    }
  },

  showSmartHintBanner(
    techLabel: string,
    reasonText: string,
    stepInfo?: { currentStep: number; totalSteps: number; onNextStep?: () => void }
  ) {
    const banner = document.getElementById('smart-hint-banner');
    const techEl = document.getElementById('smart-hint-tech');
    const textEl = document.getElementById('smart-hint-text');
    const stepBadge = document.getElementById('smart-hint-step-badge');
    const stepBtn = document.getElementById('btn-step-smart-hint');

    if (techEl) techEl.innerText = techLabel;
    if (textEl) textEl.innerText = reasonText;

    if (stepInfo && stepInfo.totalSteps > 1) {
      if (stepBadge) {
        stepBadge.classList.remove('hidden');
        stepBadge.innerText = `${t('hint_step_label')} ${stepInfo.currentStep}/${stepInfo.totalSteps}`;
      }
      if (stepBtn) {
        if (stepInfo.currentStep < stepInfo.totalSteps) {
          stepBtn.classList.remove('hidden');
          stepBtn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (stepInfo.onNextStep) stepInfo.onNextStep();
          };
        } else {
          stepBtn.classList.add('hidden');
        }
      }
    } else {
      if (stepBadge) stepBadge.classList.add('hidden');
      if (stepBtn) stepBtn.classList.add('hidden');
    }

    if (banner) {
      banner.classList.remove('hidden');
      banner.classList.add('flex');
    }
  },

  hideSmartHintBanner() {
    const banner = document.getElementById('smart-hint-banner');
    if (banner) {
      banner.classList.add('hidden');
      banner.classList.remove('flex');
    }
    const stepBadge = document.getElementById('smart-hint-step-badge');
    const stepBtn = document.getElementById('btn-step-smart-hint');
    if (stepBadge) stepBadge.classList.add('hidden');
    if (stepBtn) stepBtn.classList.add('hidden');
  },

  highlightAbilityButton(id: string, highlight: boolean) {
    const btn = document.querySelector(`[data-game-ability="${id}"]`);
    if (btn) {
      if (highlight) {
        btn.classList.add('ring-2', 'ring-[var(--accent-gold-bright)]', 'animate-pulse');
      } else {
        btn.classList.remove('ring-2', 'ring-[var(--accent-gold-bright)]', 'animate-pulse');
      }
    }
  },

  showFtueOracleTipBanner() {
    let banner = document.getElementById('ftue-oracle-tip');
    if (!banner) {
      const container = document.getElementById('game-view');
      if (!container) return;
      banner = document.createElement('div');
      banner.id = 'ftue-oracle-tip';
      banner.className = 'w-full max-w-md mx-auto my-1 px-3 py-2 bg-gradient-to-r from-amber-500/20 via-amber-400/20 to-amber-500/20 border border-[var(--accent-gold)]/60 text-[var(--accent-gold-text)] font-black text-xs rounded-xl flex items-center justify-between shadow-md backdrop-blur-sm animate-fade-in z-20';
      banner.innerHTML = `
        <span class="flex-1 text-center">${t('ftue_oracle_tip')}</span>
        <button id="btn-close-ftue-oracle-tip" class="ml-2 text-xs opacity-70 hover:opacity-100 font-bold px-1 text-[var(--text-secondary)]">✕</button>
      `;
      const mechanicsBar = document.getElementById('game-mechanics-bar');
      if (mechanicsBar && mechanicsBar.parentNode) {
        mechanicsBar.parentNode.insertBefore(banner, mechanicsBar);
      } else {
        container.appendChild(banner);
      }
      document.getElementById('btn-close-ftue-oracle-tip')?.addEventListener('click', () => {
        this.hideFtueOracleTipBanner();
      });
    } else {
      banner.classList.remove('hidden');
      banner.classList.add('flex');
    }
  },

  hideFtueOracleTipBanner() {
    const banner = document.getElementById('ftue-oracle-tip');
    if (banner) {
      banner.remove();
    }
  },

  triggerBoardShakeAndCrack(): void {
    const boardEl = document.getElementById('sudoku-grid');
    if (!boardEl) return;
    boardEl.classList.add('ring-4', 'ring-rose-600', 'border-rose-600', 'scale-[0.98]');
    setTimeout(() => {
      boardEl.classList.remove('ring-4', 'ring-rose-600', 'border-rose-600', 'scale-[0.98]');
    }, 400);
  },

  updateMechanicsLiveTimers(
    state: BoardMechanicsState | null,
    timeElapsedSec: number = 0,
    nowMs: number = Date.now()
  ): void {
    if (typeof document === 'undefined') return;
    const momentumPill = document.getElementById('game-momentum-pill');
    if (!momentumPill || !state) {
      if (momentumPill) {
        momentumPill.classList.add('hidden');
      }
      return;
    }

    const isSparkActive = nowMs < state.sparkFlowEndsAtMs;
    if (isSparkActive) {
      const remSec = Math.ceil((state.sparkFlowEndsAtMs - nowMs) / 1000);
      momentumPill.classList.remove('hidden');
      if (state.sparkCombo >= 5) {
        momentumPill.className = 'bg-gradient-to-r from-amber-500/30 via-orange-500/30 to-rose-500/30 text-amber-200 border-2 border-orange-400 px-2 py-0.5 rounded-md text-[9px] font-mono font-black animate-pulse shadow-md';
      } else if (state.sparkCombo >= 3) {
        momentumPill.className = 'bg-orange-500/25 text-orange-200 border border-orange-400/50 px-1.5 py-0.5 rounded-md text-[9px] font-mono font-black animate-pulse shadow-sm';
      } else {
        momentumPill.className = 'bg-amber-500/20 text-amber-300 border border-amber-400/40 px-1.5 py-0.5 rounded-md text-[9px] font-mono font-black animate-pulse';
      }
      momentumPill.innerText = `⚡ x${state.sparkCombo} (${remSec}s)`;
    } else if (state.profile.sprintTargetSec > 0) {
      const remainingSec = state.profile.sprintTargetSec - timeElapsedSec;
      momentumPill.classList.remove('hidden');
      if (remainingSec >= 0) {
        const mm = Math.floor(remainingSec / 60).toString().padStart(2, '0');
        const ss = (remainingSec % 60).toString().padStart(2, '0');
        momentumPill.className = 'bg-amber-500/20 text-amber-300 border border-amber-400/40 px-1.5 py-0.5 rounded-md text-[9px] font-mono font-black';
        momentumPill.innerText = `⏱️ ${mm}:${ss}`;
      } else {
        momentumPill.className = 'bg-slate-700/40 text-slate-400 border border-slate-600/40 px-1.5 py-0.5 rounded-md text-[9px] font-mono font-black';
        momentumPill.innerText = t('sprint_missed');
      }
    } else {
      momentumPill.classList.add('hidden');
    }

    const boardEl = document.getElementById('sudoku-grid');
    if (boardEl) {
      if (isSparkActive) {
        if (state.sparkCombo >= 5) {
          boardEl.classList.add('border-rose-500', 'ring-4', 'ring-rose-500/50');
          boardEl.classList.remove('border-[var(--border-strong)]', 'border-amber-400', 'border-cyan-400', 'ring-2', 'ring-3', 'ring-cyan-400/40', 'ring-amber-400/50');
        } else if (state.sparkCombo >= 3) {
          boardEl.classList.add('border-amber-400', 'ring-3', 'ring-amber-400/50');
          boardEl.classList.remove('border-[var(--border-strong)]', 'border-rose-500', 'border-cyan-400', 'ring-2', 'ring-4', 'ring-cyan-400/40', 'ring-rose-500/50');
        } else {
          boardEl.classList.add('border-cyan-400', 'ring-2', 'ring-cyan-400/40');
          boardEl.classList.remove('border-[var(--border-strong)]', 'border-rose-500', 'border-amber-400', 'ring-3', 'ring-4', 'ring-amber-400/50', 'ring-rose-500/50');
        }
      } else {
        boardEl.classList.remove('border-rose-500', 'border-amber-400', 'border-cyan-400', 'ring-2', 'ring-3', 'ring-4', 'ring-cyan-400/40', 'ring-amber-400/50', 'ring-rose-500/50');
        boardEl.classList.add('border-[var(--border-strong)]');
      }
    }
  },

  renderSamuraiRadar(
    activeIndex: number,
    completionStatuses: { completed: boolean; remaining: number }[],
    onSelect: (idx: number) => void
  ) {
    const barEl = document.getElementById('samurai-radar-bar');
    if (!barEl) return;
    barEl.classList.remove('hidden');
    barEl.classList.add('grid');

    const radarItems = [
      { idx: 1, label: t('radar_top_left') },
      { idx: 2, label: t('radar_top_right') },
      { idx: 0, label: t('radar_center') },
      { idx: 3, label: t('radar_bottom_left') },
      { idx: 4, label: t('radar_bottom_right') }
    ];

    barEl.innerHTML = radarItems.map(item => {
      const isSelected = item.idx === activeIndex;
      const status = completionStatuses[item.idx] || { completed: false, remaining: 0 };

      let btnClass = "bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]";
      if (isSelected) {
        btnClass = "bg-rose-600 text-white font-black shadow-sm ring-2 ring-rose-400";
      } else if (status.completed) {
        btnClass = "bg-emerald-500 text-white font-black";
      }

      const badgeText = status.completed ? '✓' : t('radar_empty_count', { count: status.remaining });

      return `
        <button data-samurai-idx="${item.idx}" class="samurai-radar-btn ${btnClass} py-1.5 rounded-xl text-[10px] font-bold flex flex-col items-center justify-center transition-all active:scale-95 leading-tight">
          <span>${item.label}</span>
          <span class="text-[8px] font-mono opacity-90">${badgeText}</span>
        </button>
      `;
    }).join('');

    barEl.querySelectorAll('.samurai-radar-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt((e.currentTarget as HTMLElement).getAttribute('data-samurai-idx') || '0');
        onSelect(idx);
      });
    });
  },

  hideSamuraiRadar() {
    const barEl = document.getElementById('samurai-radar-bar');
    if (barEl) {
      barEl.classList.add('hidden');
      barEl.classList.remove('grid');
    }
  },

  renderSamuraiSpace(
    boards: SamuraiBoardData[],
    activeGridIdx: number,
    selectedR: number,
    selectedC: number,
    onCellClick: (gridIdx: number, r: number, c: number) => void
  ) {
    const gridEl = document.getElementById('sudoku-grid');
    const vpEl = document.getElementById('samurai-viewport');

    if (gridEl) {
      gridEl.classList.add('hidden');
      gridEl.classList.remove('grid');
    }
    if (vpEl) {
      vpEl.classList.remove('hidden');
      renderSamuraiBoard(vpEl, boards, activeGridIdx, selectedR, selectedC, onCellClick);
    }
  },

  hideSamuraiSpace() {
    const gridEl = document.getElementById('sudoku-grid');
    const vpEl = document.getElementById('samurai-viewport');

    if (vpEl) {
      vpEl.classList.add('hidden');
    }
    if (gridEl) {
      gridEl.classList.remove('hidden');
      gridEl.classList.add('grid');
    }
    SamuraiViewport.resetCamera();
  },

  focusSamuraiGrid(gridIdx: number) {
    const vpEl = document.getElementById('samurai-viewport');
    if (vpEl && !vpEl.classList.contains('hidden')) {
      SamuraiViewport.focusGrid(gridIdx, vpEl, true);
    }
  }
};
