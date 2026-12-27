import { countMatchSpaces } from './game/gameCalculations';
import { hardest, lessons } from '../engine/practice';
import { openPractice } from './practiceController';
import { freeReward, timedBest } from '../engine/tiers';
import type { Tier } from '../engine/tiers';
import { SudokuVariant, SudokuGen, GeneratedSudoku, KillerCage } from '../engine/sudoku';
import { UIManager } from '../ui';
import { GameEngine } from '../engine/gameEngine';
import { UserManager, computeNextJourneyLevel } from '../store/userState';
import { isTestRuntime } from '../store/userTypes';
import { MatchEngine, MatchState, calculateEloChange } from '../engine/matchEngine';
import { AchievementManager } from '../engine/achievements';
import { saveActiveGameRecord, clearSavedGame, updateSavedGamesCountUI, clearVariantJourneySaves, clearDuelSavedGame, setLastJourneyVariant, hasPlayerMadeAnyMove } from './saveController';
import { validateSavedGameRecord } from '../engine/saveValidator';
import { t, getLang } from '../i18n/translations';
import { ClanManager } from '../engine/clanSystem';
import { auth } from '../api/firebase';
import { getLevelConfig } from '../engine/rhythmConfig';
import { SoundManager } from '../engine/soundManager';
import { canOfferSecondChance, tryGoldRevive, AdService } from '../services/adService';
import { AnalyticsService } from '../services/analyticsService';
import { maybeShowRegionIntroLesson } from './academyController';
import { openLevelPrepModal } from './levelPrepController';
import { findSmartHint, SmartHint, formatHintSymbol } from '../engine/hintSolver';
import { AbilityId, ECONOMY_CONFIG, isAbilityReady } from '../engine/abilities';
import {
  BoardMechanicsState,
  createBoardMechanicsState,
  isCellSealed,
  applyValidMoveMechanics,
  applyMistakeMechanics,
  activateOracleEye,
  activateSealBreaker,
  computeFinalRunCrystals,
  repairLastCrackedCrystal
} from '../engine/boardMechanics';
import { updateCrystalDisplays } from './abilitiesController';
import { getCurrentSeason, SeasonalEventManager } from '../engine/seasonalEvents';
import { createInitialPaceMetrics, recordMoveInMetrics, evaluateDDA, PlayerPaceMetrics } from '../engine/adaptiveDifficulty';
import { calculateRemainingCounts, getSamuraiCompletionStatuses as getSamuraiCompletionStatusesHelper, syncSamuraiCell as syncSamuraiCellHelper } from './game/gameCalculations';
import {
  stopTimer,
  pauseGameTimer,
  startTimer as startTimerInternal,
  resumeGameTimer as resumeGameTimerInternal,
  getGameTimeElapsed,
  setGameTimeElapsed,
  getMatchTimeRemaining,
  setMatchTimeRemaining
} from './game/gameTimer';
import { duelSocketClient, DuelMatchReady } from '../services/duelSocketClient';

export { pauseGameTimer };

export function resumeGameTimer(): void {
  resumeGameTimerInternal(
    (elapsed, remaining) => {
      timeElapsed = elapsed;
      if (activeBoardMechanics) {
        UIManager.updateMechanicsLiveTimers(activeBoardMechanics, elapsed);
      }
      const timerEl = typeof document !== 'undefined' ? document.getElementById('game-timer') : null;
      if (timerEl) {
        if (remaining > 0) {
          const m = Math.floor(Math.max(0, remaining) / 60).toString().padStart(2, '0');
          const s = (Math.max(0, remaining) % 60).toString().padStart(2, '0');
          timerEl.innerText = `⏱️ ${m}:${s}`;
        } else {
          const m = Math.floor(elapsed / 60).toString().padStart(2, '0');
          const s = (elapsed % 60).toString().padStart(2, '0');
          timerEl.innerText = `${m}:${s}`;
        }
      }
    },
    () => {
      handleMatchTimeExpired();
    }
  );
}

let pendingSmartHint: SmartHint | null = null;
let pendingConfirmHint: SmartHint | null = null;
let pendingSmartHintIsFree = false;
let activeBoardMechanics: BoardMechanicsState | null = null;
let paceMetrics: PlayerPaceMetrics = createInitialPaceMetrics();

let currentSolution: number[][];
let userBoard: number[][];
let initialBoard: number[][];
let notesBoard: Set<number>[][];
let selectedCell: { r: number; c: number } | null = null;
let errors = 0;
let hintsUsed = 0;
let timeElapsed = 0;
let currentDifficulty: Tier = 'basit';
let currentVariant: SudokuVariant = 'classic';
let activeGeneratedSudoku: GeneratedSudoku | null = null;
let isNotesMode = false;
let currentLevelNumber = 1;
let isCustomGameMode = false;
let currentTimeLimitSec = 0;
let customSaveId: string | undefined;
let currentRegionMap: number[][] | undefined = undefined;
let currentCages: KillerCage[] | undefined = undefined;

let samuraiBoards: { userBoard: number[][]; initialBoard: number[][]; solution: number[][]; notesBoard: Set<number>[][] }[] = [];
let activeSamuraiIndex = 0;
let activeRefreshFn: any = null;

let noteUndoStack: { r: number; c: number; prevNotes: number[]; gridIdx?: number }[][] = [];

function pushNoteUndoStep(snapshots: { r: number; c: number; prevNotes: number[]; gridIdx?: number }[]): void {
  if (!snapshots || snapshots.length === 0) return;
  noteUndoStack.push(snapshots);
  if (noteUndoStack.length > 30) {
    noteUndoStack.shift();
  }
}

const settledMatchIds = new Set<string>();
let isMatchMode = false;
let isColyseusDuel = false;
let pendingDuelCells = new Map<string, number>();
let colyseusUnsubscribers: Array<() => void> = [];
let activeMatch: MatchState | null = null;
let matchUserFilled = 0;
let matchEnemyFilled = 0;
let matchTotalEmpty = 30;
let matchTimeRemaining = 180;

let lastMatchDoubleRewardAmount = 0;
let hasClaimedMatchDoubleReward = false;

let lastSingleVictoryRewardGold = 0;
let hasClaimedSingleDoubleReward = false;
let pendingSingleVictoryOnContinue: (() => void) | null = null;

export function isColyseusDuelActive(): boolean {
  return isColyseusDuel;
}

export function cancelColyseusDuel(): void {
  pendingDuelCells.clear();
  cancelPersistDebounce();
  duelSocketClient.leaveDuel();
  stopTimer();
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.removeItem('duel_active_ready_data');
  }
  isColyseusDuel = false;
  isMatchMode = false;
  duelSocketClient.setLobbyStatus('online');
  renderDuelOverlay('none');
  clearColyseusListeners();
  UIManager.hideMatchHeader();
  UIManager.navigate('menu');
}

function clearColyseusListeners(): void {
  colyseusUnsubscribers.forEach(unsub => unsub());
  colyseusUnsubscribers = [];
}

function renderDuelOverlay(type: 'none' | 'waiting' | 'countdown' | 'disconnect', text?: string): void {
  let overlay = document.getElementById('duel-status-overlay');
  if (type === 'none') {
    if (overlay) overlay.remove();
    return;
  }
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'duel-status-overlay';
    const boardBox = document.getElementById('sudoku-grid')?.parentElement || document.getElementById('game-view');
    if (boardBox) {
      boardBox.style.position = 'relative';
      boardBox.appendChild(overlay);
    }
  }

  if (type === 'waiting') {
    overlay.className = "absolute inset-0 z-30 bg-black/75 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center text-white p-4";
    overlay.innerHTML = `
      <div class="w-9 h-9 border-3 border-[var(--accent-gold)] border-t-transparent rounded-full animate-spin mb-3"></div>
      <p class="text-sm font-black text-[var(--accent-gold-bright)]">${text || 'Rakip bekleniyor...'}</p>
    `;
  } else if (type === 'countdown') {
    overlay.className = "absolute inset-0 z-30 bg-black/70 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center text-white p-4";
    overlay.innerHTML = `
      <p class="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2">Düello Başlıyor</p>
      <span class="text-7xl font-black text-[var(--accent-gold-bright)] animate-ping">${text || '3'}</span>
    `;
  } else if (type === 'disconnect') {
    overlay.className = "absolute top-3 left-1/2 -translate-x-1/2 z-40 bg-rose-950/95 border border-rose-500/60 text-rose-200 px-4 py-2 rounded-2xl text-xs font-bold shadow-2xl flex items-center gap-2 animate-pulse";
    overlay.innerHTML = `
      <span class="text-rose-400">⚠️</span>
      <span>${text || 'Rakip bağlantısı koptu, 30 sn bekleniyor...'}</span>
    `;
  }
}

export function startColyseusDuelMatch(readyData: DuelMatchReady): void {
  UIManager.closeAllModals();
  clearColyseusListeners();
  pendingDuelCells.clear();
  isColyseusDuel = true;

  const myUid = auth.currentUser ? auth.currentUser.uid : '';
  const opponent = readyData.players.find(p => p.uid !== myUid);
  const opponentName = opponent ? opponent.displayName : 'Rakip';

  const emptyPuzzle = Array.from({ length: 9 }, () => new Array(9).fill(0));
  const dummyMatchData: MatchState = {
    matchId: readyData.matchId,
    difficulty: readyData.difficulty,
    durationSec: readyData.timeLimitSec,
    variant: 'classic',
    puzzle: emptyPuzzle,
    solution: emptyPuzzle,
    status: 'in_progress',
    player1: { uid: myUid, username: UserManager.getUsername() || 'Oyuncu', progress: 0, errors: 0 },
    player2: { uid: opponent?.uid || 'opp', username: opponentName, progress: 0, errors: 0 }
  };

  startGame(1, readyData.difficulty, dummyMatchData, undefined, 'classic', false, readyData.timeLimitSec);
  isColyseusDuel = true;

  renderDuelOverlay('waiting', 'Rakip bekleniyor...');

  colyseusUnsubscribers.push(
    duelSocketClient.onBoardSync(({ board, initialPuzzle }) => {
      pendingDuelCells.clear();
      userBoard = board.map(r => [...r]);
      initialBoard = initialPuzzle.map(r => [...r]);

      let emptyCount = 0;
      initialBoard.forEach(row => {
        row.forEach(val => {
          if (val === 0) emptyCount++;
        });
      });
      matchTotalEmpty = emptyCount || 30;

      if (activeRefreshFn) activeRefreshFn();
    })
  );

  colyseusUnsubscribers.push(
    duelSocketClient.onDuelStateChange((snapshot) => {
      if (!isColyseusDuel) return;
      timeElapsed = Math.max(0, Math.floor(snapshot.elapsedMs / 1000));

      if (snapshot.phase === 'WAITING_READY') {
        renderDuelOverlay('waiting', 'Rakip bekleniyor...');
      } else if (snapshot.phase === 'COUNTDOWN') {
        renderDuelOverlay('countdown', String(snapshot.countdownSec ?? 3));
      } else if (snapshot.phase === 'PLAYING') {
        const oppPlayer = Array.from(snapshot.players.values()).find(p => p.uid !== myUid);
        if (oppPlayer && oppPlayer.connected === false) {
          renderDuelOverlay('disconnect', 'Rakip bağlantısı koptu, 30 sn bekleniyor...');
        } else {
          renderDuelOverlay('none');
        }
      }

      const timerEl = document.getElementById('game-timer');
      if (timerEl) {
        const totalMs = snapshot.isUntimed ? snapshot.elapsedMs : snapshot.remainingMs;
        const totalSec = Math.max(0, Math.floor(totalMs / 1000));
        const m = Math.floor(totalSec / 60).toString().padStart(2, '0');
        const s = (totalSec % 60).toString().padStart(2, '0');
        timerEl.innerText = snapshot.isUntimed ? `${m}:${s}` : `⏱️ ${m}:${s}`;
      }

      const oppPlayer = Array.from(snapshot.players.values()).find(p => p.uid !== myUid);
      if (oppPlayer) {
        matchEnemyFilled = Math.round((oppPlayer.progressPercent / 100) * matchTotalEmpty);
        UIManager.renderMatchProgress(matchUserFilled, matchEnemyFilled, oppPlayer.displayName || opponentName, matchTotalEmpty);
      }
    })
  );

  colyseusUnsubscribers.push(
    duelSocketClient.onDuelStarted(() => {
      renderDuelOverlay('none');
    })
  );

  colyseusUnsubscribers.push(
    duelSocketClient.onCellResult((payload) => {
      if (!isColyseusDuel) return;
      const { row, col, value, correct, remainingLives, progressPercent } = payload;
      const key = `${row}_${col}`;
      pendingDuelCells.delete(key);

      if (correct) {
        userBoard[row][col] = value;

        const isRowComplete = userBoard[row].every(v => v !== 0);
        const isColComplete = userBoard.every(r => r[col] !== 0);
        const boxR = Math.floor(row / 3) * 3;
        const boxC = Math.floor(col / 3) * 3;
        let isBoxComplete = true;
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            if (userBoard[boxR + i][boxC + j] === 0) {
              isBoxComplete = false;
              break;
            }
          }
        }
        if (isRowComplete || isColComplete || isBoxComplete) {
          SoundManager.playBlockComplete();
        }

        if (typeof progressPercent === 'number') {
          matchUserFilled = Math.round((progressPercent / 100) * matchTotalEmpty);
          UIManager.renderMatchProgress(matchUserFilled, matchEnemyFilled, opponentName, matchTotalEmpty);
        }

        if (activeRefreshFn) activeRefreshFn();
      } else {
        userBoard[row][col] = 0;
        UIManager.showError(row, col);
        UIManager.triggerBoardShakeAndCrack();
        SoundManager.playError();

        const lives = typeof remainingLives === 'number' ? remainingLives : 3;
        errors = Math.max(0, 3 - lives);

        const errorEl = document.getElementById('game-errors');
        if (errorEl) {
          errorEl.innerText = `Hak: ${lives}/3`;
        }

        if (activeRefreshFn) activeRefreshFn();
      }
    })
  );

  colyseusUnsubscribers.push(
    duelSocketClient.onDuelFinished((payload) => {
      pendingDuelCells.clear();
      renderDuelOverlay('none');
      UIManager.hideMatchHeader();
      stopTimer();
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem('duel_active_ready_data');
      }

      const isWin = payload.winnerUid === myUid;
      const isDraw = payload.winnerUid === 'DRAW' || !payload.winnerUid;
      const opp = payload.players.find(p => p.uid !== myUid);
      const finalOpponentName = opp ? opp.displayName : opponentName;

      duelSocketClient.leaveDuel();
      isColyseusDuel = false;
      isMatchMode = false;
      duelSocketClient.setLobbyStatus('online');
      clearColyseusListeners();

      if (isDraw) {
        if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();
        showMatchResult('draw', 0, finalOpponentName);
      } else if (isWin) {
        const reward = 50;
        UserManager.updateProgress(UserManager.getCurrentLevel(), UserManager.getGold() + reward);
        if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();
        showMatchResult(true, reward, finalOpponentName);
      } else {
        if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();
        showMatchResult(false, 0, finalOpponentName);
      }
    })
  );
}

let onUpdateGoldDisplayCallback: (() => void) | null = null;
let onReturnToMapCallback: ((variant: SudokuVariant, unlockedLevel?: number) => void) | null = null;

let activeEquippedAbilities: AbilityId[] = [];

export function getGameRuntimeState(): {
  isMatchMode: boolean;
  isNotesMode: boolean;
  currentSolution: number[][];
  initialBoard: number[][];
  userBoard: number[][];
  notesBoard: Set<number>[][];
  equippedAbilities: AbilityId[];
  boardMechanics: BoardMechanicsState | null;
} {
  return { isMatchMode, isNotesMode, currentSolution, initialBoard, userBoard, notesBoard, equippedAbilities: activeEquippedAbilities, boardMechanics: activeBoardMechanics };
}

const getSamuraiCompletionStatuses = () => {
  return getSamuraiCompletionStatusesHelper(samuraiBoards);
};

const getMatchEnemyName = (match: MatchState | null): string => {
  if (!match) return 'Rakip';
  const myUid = auth.currentUser ? auth.currentUser.uid : '';
  if (match.player1 && match.player1.uid === myUid) {
    return match.player2?.username || 'Rakip';
  }
  return match.player1?.username || 'Rakip';
};

const applyPendingSmartHint = async (hint: SmartHint) => {
  if (isMatchMode) return;
  if (activeBoardMechanics && isCellSealed(activeBoardMechanics, hint.row, hint.col)) {
    UIManager.showToast(t('toast_cell_sealed'), "info");
    pendingSmartHint = null;
    pendingSmartHintIsFree = false;
    UIManager.hideSmartHintBanner();
    return;
  }

  const targetR = hint.row;
  const targetC = hint.col;
  const correctNum = hint.digit;

  userBoard[targetR][targetC] = correctNum;
  selectedCell = { r: targetR, c: targetC };

  notesBoard[targetR][targetC].clear();

  if (activeBoardMechanics) {
    const mechRes = applyValidMoveMechanics(activeBoardMechanics, targetR, targetC);
    for (const abId of mechRes.newlyConsumedAbilities) {
      await UserManager.triggerAbilityCooldown(abId);
    }
  }

  if (currentVariant === 'irregular' && currentRegionMap) {
    const currentRegionId = currentRegionMap[targetR][targetC];
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (i === targetR || j === targetC || currentRegionMap[i][j] === currentRegionId) {
          notesBoard[i][j].delete(correctNum);
        }
      }
    }
  } else {
    const boxR = Math.floor(targetR / 3) * 3;
    const boxC = Math.floor(targetC / 3) * 3;
    for (let i = 0; i < 9; i++) {
      notesBoard[targetR][i].delete(correctNum);
      notesBoard[i][targetC].delete(correctNum);
    }
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        notesBoard[boxR + i][boxC + j].delete(correctNum);
      }
    }
  }

  if (currentVariant === 'samurai') {
    syncSamuraiCell(activeSamuraiIndex, targetR, targetC, correctNum);
  }

  if (isMatchMode && activeMatch) {
    matchUserFilled++;
    const isP1 = activeMatch.player1.uid === (auth.currentUser ? auth.currentUser.uid : '');
    MatchEngine.updateProgress(activeMatch.matchId, isP1, matchUserFilled, errors);
    const enemyName = getMatchEnemyName(activeMatch);
    UIManager.renderMatchProgress(matchUserFilled, matchEnemyFilled, enemyName, matchTotalEmpty);
  }

  pendingSmartHint = null;
  pendingSmartHintIsFree = false;
  UIManager.hideSmartHintBanner();

  persistCurrentGame();
  if (activeRefreshFn) activeRefreshFn();

  let isWin = false;
  if (currentVariant === 'samurai') {
    const currentDone = userBoard.every((row, ri) => row.every((val, ci) => val === currentSolution[ri][ci]));
    const allDone = samuraiBoards.every(b => b.userBoard.every((row, ri) => row.every((val, ci) => val === b.solution[ri][ci])));

    if (!allDone) {
      if (currentDone) {
        UIManager.showToast(t('samurai_board_done_toast'), "success");
      }
      persistCurrentGame();
      if (activeRefreshFn) activeRefreshFn();
      return;
    }
    isWin = true;
  } else {
    isWin = userBoard.every((row, ri) => row.every((val, ci) => val === currentSolution[ri][ci]));
  }

  if (!isWin) {
    let hintStep = 1;
    const totalSteps = 2;

    const updateHintStepUI = () => {
      const lesson = hint.lesson ?? (hint.technique === 'naked_single' ? 'Naked Single' :
        hint.technique.startsWith('hidden_single') ? 'Hidden Single' : undefined);
      const techLabel = lesson ? t('hint_found') + ' · ' + t('tech_' + lessons[lesson]) :
        t(hint.technique === 'user_error_warning' ? 'hint_error_title' : 'hint_solution_title');
      const practiceButton = document.getElementById('hint-practice');
      if (practiceButton) {
        practiceButton.style.display = lesson ? 'block' : 'none';
        practiceButton.onclick = lesson ? () => openPractice(lesson) : null;
      }
      const symbol = formatHintSymbol(hint.digit, currentVariant);
      let reasonText = '';

      if (hintStep === 1) {
        if (hint.explanationText) {
          reasonText = hint.explanationText;
        } else if (hint.technique === 'naked_single') {
          reasonText = t('hint_explain_naked_single', { row: hint.row + 1, col: hint.col + 1, val: symbol });
        } else if (hint.technique === 'hidden_single_row') {
          reasonText = t('hint_explain_hidden_single_row', { row: hint.row + 1, val: symbol });
        } else if (hint.technique === 'hidden_single_col') {
          reasonText = t('hint_explain_hidden_single_col', { col: hint.col + 1, val: symbol });
        } else if (hint.technique === 'hidden_single_box') {
          reasonText = t('hint_explain_hidden_single_box', { box: hint.unitIndex + 1, val: symbol });
        } else {
          reasonText = t('hint_explain_fallback', { val: symbol });
        }
      } else {
        reasonText = `🎯 ${t('hint_step_place_title')}: [${hint.row + 1},${hint.col + 1}] ➔ ${symbol}`;
      }

      UIManager.showSmartHintBanner(techLabel, reasonText, {
        currentStep: hintStep,
        totalSteps,
        onNextStep: () => {
          hintStep = Math.min(totalSteps, hintStep + 1);
          updateHintStepUI();
          if (activeRefreshFn) activeRefreshFn();
        }
      });

      const applyBtnSpan = document.querySelector('#btn-apply-smart-hint span');
      if (applyBtnSpan) {
        applyBtnSpan.setAttribute('data-i18n', 'hint_btn_understood');
        applyBtnSpan.textContent = t('hint_btn_understood');
      }
    };

    const analyticLesson = hint.lesson ?? (hint.technique === 'naked_single' ? 'Naked Single' :
      hint.technique.startsWith('hidden_single') ? 'Hidden Single' : undefined);
    AnalyticsService.trackEvent('hint_view',{technique:analyticLesson ? lessons[analyticLesson] : hint.technique});
    pendingSmartHint = hint;
    if (activeRefreshFn) activeRefreshFn();
    updateHintStepUI();
    UIManager.showToast(t('toast_hint_placed'), "success");
  } else {
    stopTimer();
    clearCurrentSavedGame();

    ClanManager.recordPuzzleContribution(currentDifficulty, currentVariant, errors === 0)
      .then((clanRes) => {
        if (!clanRes.contributed) return;
        if (clanRes.bossDefeatedNow) {
          UIManager.showToast(t('clan_boss_defeated'), 'success');
        } else if (clanRes.dungeonUnlockedNow) {
          UIManager.showToast(t('clan_dungeon_unlocked'), 'success');
        } else if (clanRes.damageDealt) {
          UIManager.showToast(t('clan_toast_boss_damage', { amount: clanRes.damageDealt }), 'info');
        } else if (clanRes.dustGained) {
          UIManager.showToast(t('clan_toast_dust_earned', { amount: clanRes.dustGained }), 'info');
        }
        updateSavedGamesCountUI();
      })
      .catch(() => {});

    if (isMatchMode) {
      const mid = activeMatch?.matchId;
      if (mid && settledMatchIds.has(mid)) return;
      if (mid) settledMatchIds.add(mid);

      const reward = currentDifficulty === 'basit' ? 50 : currentDifficulty === 'orta' ? 100 : 200;
      const finalGold = UserManager.getGold() + reward;
      await UserManager.updateProgress(UserManager.getCurrentLevel(), finalGold);
      await UserManager.recordDuelResult(true, !!activeMatch?.player2?.isBot, 25, reward);
      if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();

      AchievementManager.checkAndUnlockBadges({
        level: UserManager.getCurrentLevel(),
        gold: finalGold,
        totalCompleted: UserManager.getTotalCompleted(),
        lastTimeElapsed: timeElapsed,
        lastErrors: errors
      });

      isMatchMode = false;
      MatchEngine.clearActiveMatch();
      UIManager.hideMatchHeader();
      showMatchResult(true, reward, getMatchEnemyName(activeMatch));
    } else if (isCustomGameMode) {
      timedBest(auth.currentUser?.uid || 'guest', currentVariant, currentDifficulty, currentTimeLimitSec, timeElapsed);
      const baseReward = freeReward(currentDifficulty, currentTimeLimitSec);
      const newGold = UserManager.getGold() + baseReward;

      await UserManager.updateProgress(UserManager.getCurrentLevel(), newGold);
      await UserManager.recordGameCompletion({
        level: currentLevelNumber,
        difficulty: currentDifficulty,
        variant: currentVariant,
        category: 'custom',
        timeElapsed,
        timeFormatted: `${Math.floor(timeElapsed / 60).toString().padStart(2, '0')}:${(timeElapsed % 60).toString().padStart(2, '0')}`,
        errors,
        hintsUsed
      });

      AchievementManager.checkAndUnlockBadges({
        level: UserManager.getCurrentLevel(),
        gold: newGold,
        totalCompleted: UserManager.getTotalCompleted(),
        lastTimeElapsed: timeElapsed,
        lastErrors: errors
      });

      if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();
      UIManager.showToast(t('toast_custom_complete', { variant: currentVariant.toUpperCase(), reward: baseReward }), "success");
      showSingleVictoryModal(baseReward, 0, () => {
        UIManager.navigate('menu');
      });
    } else {
      let baseReward = ECONOMY_CONFIG.mapBaseReward[currentDifficulty];
      const mult = getLevelConfig(currentLevelNumber, currentVariant).rewardMultiplier;
      let reward = Math.round(baseReward * mult);

      let crystalDelta = 0;
      if (activeBoardMechanics) {
        const finalCrystals = computeFinalRunCrystals(activeBoardMechanics, errors, timeElapsed);
        const crystalRes = await UserManager.recordLevelCrystals(currentVariant, currentLevelNumber, finalCrystals, activeBoardMechanics.profile.maxCollectibleCrystals);
        if (crystalRes && crystalRes.delta > 0) {
          crystalDelta = crystalRes.delta;
        }
        if (activeBoardMechanics.sparkBonusGold > 0) {
          reward += activeBoardMechanics.sparkBonusGold;
        }
        updateCrystalDisplays();
      }

      const userLvl = UserManager.getVariantLevel(currentVariant);
      const nextLevel = computeNextJourneyLevel(currentLevelNumber, userLvl);

      await UserManager.updateVariantLevel(currentVariant, nextLevel, reward);
      clearVariantJourneySaves(currentVariant, nextLevel - 1);
      const finalGold = UserManager.getGold();

      if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();

      const minutes = Math.floor(timeElapsed / 60).toString().padStart(2, '0');
      const seconds = (timeElapsed % 60).toString().padStart(2, '0');
      await UserManager.recordGameCompletion({
        level: currentLevelNumber,
        difficulty: currentDifficulty,
        variant: currentVariant,
        category: 'map',
        timeElapsed,
        timeFormatted: `${minutes}:${seconds}`,
        errors,
        hintsUsed
      });

      AchievementManager.checkAndUnlockBadges({
        level: nextLevel,
        gold: finalGold,
        totalCompleted: UserManager.getTotalCompleted(),
        lastTimeElapsed: timeElapsed,
        lastErrors: errors
      });

      const crystalSuffix = crystalDelta > 0 ? ` • +${crystalDelta} 💎` : '';
      const isEn = getLang() === 'en';
      const toastMsg = isEn
        ? `🎉 Level ${currentLevelNumber} Completed! Level ${nextLevel} Unlocked! +${reward} 🪙${crystalSuffix}`
        : `🎉 Seviye ${currentLevelNumber} Tamamlandı! Seviye ${nextLevel} Açıldı! +${reward} 🪙${crystalSuffix}`;

      UIManager.showToast(toastMsg, "success");

      const isFtueDuelPromptEligible = !isCustomGameMode && currentLevelNumber === 2 && localStorage.getItem('sudoku_ftue_duel_prompted') !== '1';
      showSingleVictoryModal(reward, crystalDelta, () => {
        if (onReturnToMapCallback) {
          onReturnToMapCallback(currentVariant, nextLevel);
        } else {
          UIManager.navigate('map');
        }
      }, { showDuelInvite: isFtueDuelPromptEligible });
    }
  }
};

const syncSamuraiCell = (gridIdx: number, r: number, c: number, val: number) => {
  syncSamuraiCellHelper(currentVariant, samuraiBoards, gridIdx, r, c, val);
};

const switchSamuraiGrid = (idx: number, shouldFocusCamera: boolean = true) => {
  if (currentVariant !== 'samurai' || !samuraiBoards[idx]) return;

  activeSamuraiIndex = idx;
  const target = samuraiBoards[idx];
  userBoard = target.userBoard;
  initialBoard = target.initialBoard;
  currentSolution = target.solution;
  notesBoard = target.notesBoard;
  selectedCell = null;
  noteUndoStack = [];

  if (shouldFocusCamera) {
    UIManager.focusSamuraiGrid(idx);
  }

  if (activeRefreshFn) activeRefreshFn();
};

let persistDebounceTimer: ReturnType<typeof setTimeout> | null = null;

export const cancelPersistDebounce = () => {
  if (persistDebounceTimer !== null) {
    clearTimeout(persistDebounceTimer);
    persistDebounceTimer = null;
  }
};

const persistCurrentGame = (immediate: boolean = false) => {
  if (!isMatchMode && !isCustomGameMode && currentLevelNumber < UserManager.getVariantLevel(currentVariant)) return;

  const doSave = () => {
    const mechanicsSnapshot = activeBoardMechanics ? {
      oracleChargesLeft: activeBoardMechanics.oracleChargesLeft,
      shieldChargesLeft: activeBoardMechanics.shieldChargesLeft,
      sealBreakerChargesLeft: activeBoardMechanics.sealBreakerChargesLeft,
      consumedAbilities: [...activeBoardMechanics.consumedAbilities],
      firstMoveMade: activeBoardMechanics.firstMoveMade,
      crackedCrystals: activeBoardMechanics.crackedCrystals ? activeBoardMechanics.crackedCrystals.map(c => ({ r: c.r, c: c.c })) : [],
      freeHintsGranted: activeBoardMechanics.freeHintsGranted,
      errorShieldsGranted: activeBoardMechanics.errorShieldsGranted
    } : undefined;

    saveActiveGameRecord({
      isMatchMode,
      isCustomGameMode,
      variant: currentVariant,
      level: currentLevelNumber,
      diff: currentDifficulty,
      timeLimitSec: currentTimeLimitSec,
      customSaveId,
      timeElapsed,
      userBoard,
      initialBoard,
      currentSolution,
      errors,
      notesBoard,
      regionMap: currentRegionMap,
      cages: currentCages,
      samuraiBoards: samuraiBoards.length === 5 ? samuraiBoards : undefined,
      activeSamuraiIndex: currentVariant === 'samurai' ? activeSamuraiIndex : undefined,
      equippedAbilities: activeEquippedAbilities,
      mechanicsSnapshot,
      matchData: activeMatch,
      enemyName: activeMatch?.player2?.username
    });
  };

  cancelPersistDebounce();

  if (immediate || isTestRuntime()) {
    doSave();
  } else {
    persistDebounceTimer = setTimeout(() => {
      persistDebounceTimer = null;
      doSave();
    }, 450);
  }
};

export function persistCurrentGameImmediate(): void {
  persistCurrentGame(true);
}

const clearCurrentSavedGame = () => {
  cancelPersistDebounce();
  clearSavedGame(currentVariant, currentLevelNumber, isCustomGameMode, activeMatch?.matchId, customSaveId);
  updateSavedGamesCountUI();
};

const startTimer = (limitSeconds: number = 0) => {
  if (isCustomGameMode && limitSeconds) limitSeconds = Math.max(1, limitSeconds - timeElapsed);
  setGameTimeElapsed(timeElapsed);
  setMatchTimeRemaining(limitSeconds);
  startTimerInternal(
    limitSeconds,
    (elapsed, remaining) => {
      timeElapsed = elapsed;
      if (activeBoardMechanics) {
        UIManager.updateMechanicsLiveTimers(activeBoardMechanics, elapsed);
      }

      if (limitSeconds > 0) {
        const timerEl = typeof document !== 'undefined' ? document.getElementById('game-timer') : null;
        if (timerEl) {
          const m = Math.floor(Math.max(0, remaining) / 60).toString().padStart(2, '0');
          const s = (Math.max(0, remaining) % 60).toString().padStart(2, '0');
          timerEl.innerText = `⏱️ ${m}:${s}`;
        }
      } else {
        const timerEl = typeof document !== 'undefined' ? document.getElementById('game-timer') : null;
        if (timerEl) {
          const m = Math.floor(elapsed / 60).toString().padStart(2, '0');
          const s = (elapsed % 60).toString().padStart(2, '0');
          timerEl.innerText = `${m}:${s}`;
        }
      }

      if (!isMatchMode && elapsed % 5 === 0) {
        persistCurrentGame();
      }
    },
    () => {
      handleMatchTimeExpired();
    }
  );
};

function showTechniqueBadge(titleId: string) {
  document.getElementById(titleId + '-technique')?.remove();
  const title = document.getElementById(titleId);
  if (!title) return;
  const tech = currentVariant === 'samurai' && samuraiBoards.length
    ? hardest(samuraiBoards[0].initialBoard) : hardest(initialBoard, currentRegionMap);
  if (!tech) return;
  const badge = document.createElement('button');
  badge.id = titleId + '-technique';
  badge.className = 'relative min-h-[44px] text-xs font-bold text-[var(--accent-gold-text)]';
  badge.textContent = t('practice_badge') + ' · ' + t('tech_' + lessons[tech]) + ' →';
  badge.onclick = () => openPractice(tech);
  title.after(badge);
  return tech;
}

export const showMatchResult = (isWin: boolean | 'draw', rewardGold: number, enemyName: string) => {
  AdService.recordCompletedGameForInterstitial();
  hasClaimedMatchDoubleReward = false;
  lastMatchDoubleRewardAmount = isWin === true ? rewardGold : 0;

  AnalyticsService.trackEvent('duel_complete', {
    result: isWin === 'draw' ? 'draw' : (isWin ? 'win' : 'loss'),
    is_bot: !!activeMatch?.player2?.isBot,
    reward_gold: isWin === true ? rewardGold : 0,
    time_sec: timeElapsed,
    errors
  });

  showTechniqueBadge('match-result-title');
  const iconEl = document.getElementById('match-result-icon');
  const titleEl = document.getElementById('match-result-title');
  const subtitleEl = document.getElementById('match-result-subtitle');
  const timeEl = document.getElementById('match-result-time');
  const errorsEl = document.getElementById('match-result-errors');
  const rewardEl = document.getElementById('match-result-reward');
  const btnReturn = document.getElementById('btn-return-arena');
  const btnClose = document.getElementById('btn-close-match-result');
  const doubleRewardBtn = document.getElementById('btn-match-double-reward');
  const doubleRewardBtnSpan = document.querySelector('#btn-match-double-reward span');

  const minutes = Math.floor(timeElapsed / 60).toString().padStart(2, '0');
  const seconds = (timeElapsed % 60).toString().padStart(2, '0');

  if (iconEl) {
    iconEl.innerText = isWin === 'draw' ? "🤝" : (isWin ? "🏆" : "💔");
  }
  if (titleEl) {
    titleEl.innerText = isWin === 'draw'
      ? (t('toast_tie_time') || "BERABERLİK")
      : (isWin ? t('match_result_win') : t('match_result_loss'));
  }
  if (subtitleEl) {
    subtitleEl.innerText = isWin === 'draw'
      ? t('match_result_draw_sub', { enemy: enemyName })
      : (isWin ? `${enemyName} ${t('match_result_sub')}` : t('match_result_loss_sub', { enemy: enemyName }));
  }
  if (timeEl) timeEl.innerText = `${minutes}:${seconds}`;
  if (errorsEl) errorsEl.innerText = `${errors} / 3`;
  if (rewardEl) rewardEl.innerText = isWin === true ? `+${rewardGold} 🪙` : "0 🪙";

  if (isWin === true && rewardGold > 0) {
    if (doubleRewardBtn) {
      doubleRewardBtn.classList.remove('hidden');
      doubleRewardBtn.removeAttribute('disabled');
      doubleRewardBtn.className = "w-full min-h-[46px] btn-3d-cyan font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-1.5 shadow-lg";
    }
    if (doubleRewardBtnSpan) {
      doubleRewardBtnSpan.textContent = t('match_btn_double_reward', { gold: rewardGold });
    }
  } else {
    if (doubleRewardBtn) {
      doubleRewardBtn.classList.add('hidden');
    }
  }

  if (btnReturn) {
    btnReturn.classList.remove('hidden');
    (btnReturn as HTMLElement).style.display = '';
  }
  if (btnClose) {
    btnClose.classList.remove('hidden');
    (btnClose as HTMLElement).style.display = '';
  }

  UIManager.toggleModal('match-result-modal', true);
};

export const showSingleVictoryModal = (
  earnedGold: number,
  crystalDelta: number,
  onContinue: () => void,
  opts?: { showDuelInvite?: boolean }
) => {
  AdService.recordCompletedGameForInterstitial();
  hasClaimedSingleDoubleReward = false;
  lastSingleVictoryRewardGold = earnedGold;
  pendingSingleVictoryOnContinue = onContinue;

  const technique = showTechniqueBadge('single-victory-title');
  AnalyticsService.trackEvent('level_complete', {
    technique:technique ? lessons[technique] : 'unknown',
    mode: isCustomGameMode ? 'custom' : 'map',
    variant: currentVariant,
    level: currentLevelNumber,
    difficulty: currentDifficulty,
    time_sec: timeElapsed,
    errors,
    hints_used: hintsUsed,
    reward_gold: earnedGold
  });

  const timeEl = document.getElementById('single-victory-time');
  const errorsEl = document.getElementById('single-victory-errors');
  const rewardEl = document.getElementById('single-victory-reward');
  const doubleBtn = document.getElementById('btn-victory-double-reward');
  const doubleBtnSpan = document.querySelector('#btn-victory-double-reward span');
  const duelBtn = document.getElementById('btn-victory-try-duel');

  const minutes = Math.floor(timeElapsed / 60).toString().padStart(2, '0');
  const seconds = (timeElapsed % 60).toString().padStart(2, '0');

  if (timeEl) timeEl.innerText = `${minutes}:${seconds}`;
  if (errorsEl) errorsEl.innerText = `${errors} / 3`;

  const crystalSuffix = crystalDelta > 0 ? ` • +${crystalDelta} 💎` : '';
  if (rewardEl) rewardEl.innerText = `+${earnedGold} 🪙${crystalSuffix}`;

  if (earnedGold > 0) {
    if (doubleBtn) {
      doubleBtn.classList.remove('hidden');
      doubleBtn.removeAttribute('disabled');
      doubleBtn.className = "w-full min-h-[46px] btn-3d-cyan font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-1.5 shadow-lg";
    }
    if (doubleBtnSpan) {
      doubleBtnSpan.textContent = t('single_victory_btn_double', { gold: earnedGold });
    }

    if (opts?.showDuelInvite) {
      if (duelBtn) {
        duelBtn.classList.remove('hidden');
      }
      AnalyticsService.trackEvent('ftue_duel_cta_shown', { level: 2 });
    } else {
      if (duelBtn) {
        duelBtn.classList.add('hidden');
      }
    }

    UIManager.toggleModal('single-victory-modal', true);
  } else {
    if (doubleBtn) doubleBtn.classList.add('hidden');
    if (duelBtn) duelBtn.classList.add('hidden');
    onContinue();
  }
};

const handleMatchTimeExpired = async () => {
  if (isMatchMode) {
    const mid = activeMatch?.matchId;
    if (mid && settledMatchIds.has(mid)) return;
    if (mid) settledMatchIds.add(mid);

    isMatchMode = false;
    MatchEngine.clearActiveMatch();
    UIManager.hideMatchHeader();

    const enemyName = getMatchEnemyName(activeMatch);

    if (matchUserFilled > matchEnemyFilled) {
      const reward = currentDifficulty === 'basit' ? 50 : currentDifficulty === 'orta' ? 100 : 200;
      const newGold = UserManager.getGold() + reward;
      await UserManager.updateProgress(UserManager.getCurrentLevel(), newGold);
      await UserManager.recordDuelResult(true);
      if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();
      showMatchResult(true, reward, enemyName);
    } else if (matchUserFilled < matchEnemyFilled) {
      await UserManager.recordDuelResult(false);
      showMatchResult(false, 0, enemyName);
    } else {
      if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();
      showMatchResult('draw', 0, enemyName);
    }
  } else if (isCustomGameMode) {
    stopTimer();
    clearCurrentSavedGame();
    UIManager.showToast(t('time_expired_custom_toast'), "error");
    UIManager.navigate('menu');
  }
};

export function getMatchProgressSnapshot(): { userFilled: number; totalEmpty: number } {
  return {
    userFilled: matchUserFilled,
    totalEmpty: matchTotalEmpty || 30
  };
}

export async function handleBotMatchProgress(botProgress: number, enemyName: string): Promise<void> {
  matchEnemyFilled = botProgress;
  UIManager.renderMatchProgress(matchUserFilled, matchEnemyFilled, enemyName, matchTotalEmpty);

  if (matchEnemyFilled >= matchTotalEmpty && isMatchMode) {
    const mid = activeMatch?.matchId;
    if (mid && settledMatchIds.has(mid)) return;
    if (mid) settledMatchIds.add(mid);

    stopTimer();
    isMatchMode = false;
    MatchEngine.clearActiveMatch();
    UIManager.hideMatchHeader();
    await UserManager.recordDuelResult(false, true, -15, 0);
    showMatchResult(false, 0, enemyName);
  }
}

export async function handleExitGameRequest(): Promise<boolean> {
  UIManager.setDynamicBackground('lobby');
  pendingSmartHint = null;
  noteUndoStack = [];
  UIManager.hideSmartHintBanner();

  if (isColyseusDuel) {
    return new Promise((resolve) => {
      UIManager.toggleModal('duel-exit-modal', true);

      const confirmBtn = document.getElementById('btn-confirm-duel-exit');
      const cancelBtn = document.getElementById('btn-cancel-duel-exit');

      const cleanup = () => {
        UIManager.toggleModal('duel-exit-modal', false);
        confirmBtn?.removeEventListener('click', onConfirm);
        cancelBtn?.removeEventListener('click', onCancel);
      };

      const onConfirm = () => {
        cleanup();
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem('duel_active_ready_data');
        }
        duelSocketClient.forfeitDuel();
        duelSocketClient.leaveDuel();
        isColyseusDuel = false;
        isMatchMode = false;
        duelSocketClient.setLobbyStatus('online');
        renderDuelOverlay('none');
        clearColyseusListeners();
        UIManager.hideMatchHeader();
        stopTimer();
        UIManager.hideSamuraiSpace();
        UIManager.navigate('menu');
        UIManager.showToast(t('toast_forfeit_duel'), "error");
        resolve(true);
      };

      const onCancel = () => {
        cleanup();
        UIManager.setDynamicBackground('board', currentVariant);
        resolve(false);
      };

      confirmBtn?.addEventListener('click', onConfirm, { once: true });
      cancelBtn?.addEventListener('click', onCancel, { once: true });
    });
  }

  if (isMatchMode && activeMatch && activeMatch.durationSec === 0) {
    persistCurrentGame(true);
    isMatchMode = false;
    MatchEngine.clearActiveMatch();
    UIManager.hideMatchHeader();
    activeRefreshFn = null;
    stopTimer();
    UIManager.hideSamuraiSpace();
    UIManager.navigate('menu');
    UIManager.showToast(t('toast_exit_unlimited_duel'), "info");
    return true;
  }

  if (isMatchMode && activeMatch) {
    return new Promise((resolve) => {
      UIManager.toggleModal('duel-exit-modal', true);

      const confirmBtn = document.getElementById('btn-confirm-duel-exit');
      const cancelBtn = document.getElementById('btn-cancel-duel-exit');

      const cleanup = () => {
        UIManager.toggleModal('duel-exit-modal', false);
      };

      if (confirmBtn) {
        confirmBtn.onclick = async () => {
          cleanup();
          stopTimer();

          const myUid = auth.currentUser ? auth.currentUser.uid : '';
          const isP1 = activeMatch?.player1.uid === myUid;
          const enemyUid = isP1 ? (activeMatch?.player2?.uid || '') : (activeMatch?.player1.uid || '');

          if (!activeMatch?.player2?.isBot && activeMatch?.matchId) {
            await MatchEngine.notifyMatchForfeit(activeMatch.matchId, myUid, enemyUid);
          }

          await UserManager.recordDuelResult(false, !!activeMatch?.player2?.isBot, -30, -50);
          if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();

          isMatchMode = false;
          MatchEngine.clearActiveMatch();
          UIManager.hideMatchHeader();
          UIManager.navigate('menu');
          UIManager.showToast(t('toast_forfeit_duel'), "error");
          resolve(true);
        };
      }

      if (cancelBtn) {
        cancelBtn.onclick = () => {
          cleanup();
          resolve(false);
        };
      }
    });
  }

  const isPastMapLevel = !isMatchMode && !isCustomGameMode && currentLevelNumber < UserManager.getVariantLevel(currentVariant);

  if (isPastMapLevel) {
    const hasMovedOrTimePassed = hasPlayerMadeAnyMove({
      variant: currentVariant,
      userBoard,
      initialBoard,
      notesBoard,
      samuraiBoards,
      errors
    }) || timeElapsed >= 5;

    const modalEl = typeof document !== 'undefined' ? document.getElementById('past-level-exit-modal') : null;

    if (hasMovedOrTimePassed && modalEl) {
      return new Promise((resolve) => {
        UIManager.toggleModal('past-level-exit-modal', true);

        const confirmBtn = document.getElementById('btn-confirm-past-exit');
        const cancelBtn = document.getElementById('btn-cancel-past-exit');

        const cleanup = () => {
          UIManager.toggleModal('past-level-exit-modal', false);
        };

        if (confirmBtn) {
          confirmBtn.onclick = () => {
            cleanup();
            activeRefreshFn = null;
            activeBoardMechanics = null;
            UIManager.updateHintButtonLabel(0, 0);
            UIManager.renderGameMechanicsBar(null, { onUseOracle: () => {}, onUseSealBreaker: () => {} });
            stopTimer();
            UIManager.hideSamuraiSpace();
            UIManager.navigate('menu');
            resolve(true);
          };
        }

        if (cancelBtn) {
          cancelBtn.onclick = () => {
            cleanup();
            UIManager.setDynamicBackground('board', currentVariant);
            resolve(false);
          };
        }
      });
    }

    activeRefreshFn = null;
    activeBoardMechanics = null;
    UIManager.updateHintButtonLabel(0, 0);
    UIManager.renderGameMechanicsBar(null, { onUseOracle: () => {}, onUseSealBreaker: () => {} });
    stopTimer();
    UIManager.hideSamuraiSpace();
    UIManager.navigate('menu');
    return true;
  }

  if (!isMatchMode) {
    persistCurrentGame(true);
  }

  activeRefreshFn = null;
  activeBoardMechanics = null;
  UIManager.updateHintButtonLabel(0, 0);
  UIManager.renderGameMechanicsBar(null, { onUseOracle: () => {}, onUseSealBreaker: () => {} });
  stopTimer();
  UIManager.hideSamuraiSpace();
  UIManager.navigate('menu');
  return true;
}

export function startGame(
  level: number,
  diff: Tier,
  matchData?: MatchState,
  restoredState?: any,
  variant: SudokuVariant = 'classic',
  isCustom: boolean = false,
  customTimeLimitSec: number = 0,
  equippedAbilities: AbilityId[] = []
) {
  UIManager.closeAllModals();
  if (!matchData && UserManager.getTotalCompleted() >= 3) {
    AdService.preloadInterstitialIfEligible(UserManager.getTotalCompleted()).catch(() => {});
  }

  if (matchData) {
    if ((matchData.matchId && settledMatchIds.has(matchData.matchId)) || matchData.status === 'completed') {
      return;
    }
  }

  if (!isColyseusDuel) {
    clearColyseusListeners();
    renderDuelOverlay('none');
  }

  UIManager.setDynamicBackground('board', variant);

  const isFreshJourneyGame = !matchData && !isCustom && !restoredState;
  const isFtueOracleEligible = isFreshJourneyGame && level <= 2 && localStorage.getItem('sudoku_ftue_oracle_done') !== '1';

  let resolvedEquipped = equippedAbilities;
  if (isFtueOracleEligible) {
    const oracleProg = UserManager.getAbilityProgress('oracle_eye');
    if (oracleProg.level >= 1 && isAbilityReady(oracleProg, 'oracle_eye')) {
      if (!resolvedEquipped.includes('oracle_eye')) {
        resolvedEquipped = [...resolvedEquipped, 'oracle_eye'];
      }
    }
  }

  activeEquippedAbilities = resolvedEquipped;
  stopTimer();
  UIManager.hideSamuraiSpace();

  pendingSmartHint = null;
  UIManager.hideSmartHintBanner();

  isMatchMode = !!matchData;
  activeMatch = matchData || null;

  let resolvedRestoredState = restoredState;
  if (!resolvedRestoredState && !matchData && !isCustom) {
    try {
      const saveKey = `sudoku_map_save_${variant}_${level}`;
      const rawSave = localStorage.getItem(saveKey);
      if (rawSave) {
        const parsed = JSON.parse(rawSave);
        if (validateSavedGameRecord(parsed)) {
          resolvedRestoredState = parsed;
        } else {
          localStorage.removeItem(saveKey);
        }
      }
    } catch {
      // ignore
    }
  }

  if (resolvedRestoredState && resolvedRestoredState.isMatchMode && resolvedRestoredState.matchData) {
    isMatchMode = true;
    activeMatch = resolvedRestoredState.matchData;
  }

  currentDifficulty = diff;
  currentVariant = variant;
  currentLevelNumber = level;
  isCustomGameMode = isCustom;
  currentTimeLimitSec = resolvedRestoredState?.timeLimitSec ?? (matchData ? (matchData.durationSec || 0) : customTimeLimitSec);
  customSaveId = isCustom ? (resolvedRestoredState?.id || `saved_custom_${variant}_${level}_${diff}_${currentTimeLimitSec}`) : undefined;
  noteUndoStack = [];

  UserManager.setPresence(isMatchMode ? 'in_duel' : 'in_game');

  const isValidRestored = !!(
    resolvedRestoredState &&
    Array.isArray(resolvedRestoredState.userBoard) && resolvedRestoredState.userBoard.length === 9 &&
    Array.isArray(resolvedRestoredState.initialBoard) && resolvedRestoredState.initialBoard.length === 9 &&
    Array.isArray(resolvedRestoredState.currentSolution) && resolvedRestoredState.currentSolution.length === 9
  );

  AnalyticsService.trackEvent(isValidRestored ? 'level_resume' : 'level_start', {
    mode: isMatchMode ? 'duel' : isCustomGameMode ? 'custom' : 'map',
    level, difficulty:diff, variant, timer_sec:currentTimeLimitSec,
    is_bot:!!activeMatch?.player2?.isBot
  });

  if (isValidRestored) {
    if (Array.isArray(resolvedRestoredState.equippedAbilities) && resolvedRestoredState.equippedAbilities.length > 0) {
      equippedAbilities = resolvedRestoredState.equippedAbilities;
      activeEquippedAbilities = equippedAbilities;
    }
    currentVariant = resolvedRestoredState.variant || variant;
    currentLevelNumber = resolvedRestoredState.level || level;
    currentDifficulty = resolvedRestoredState.diff || diff;
    userBoard = resolvedRestoredState.userBoard.map((row: number[]) => [...row]);
    initialBoard = resolvedRestoredState.initialBoard.map((row: number[]) => [...row]);
    currentSolution = resolvedRestoredState.currentSolution.map((row: number[]) => [...row]);
    errors = typeof resolvedRestoredState.errors === 'number' ? resolvedRestoredState.errors : 0;
    timeElapsed = typeof resolvedRestoredState.timeElapsed === 'number' ? resolvedRestoredState.timeElapsed : 0;
    hintsUsed = 0;
    selectedCell = null;
    isNotesMode = false;
    currentRegionMap = resolvedRestoredState.regionMap;
    currentCages = resolvedRestoredState.cages;

    notesBoard = Array.from({ length: 9 }, (_, r) =>
      Array.from({ length: 9 }, (_, c) => {
        const raw = resolvedRestoredState.notesBoard && resolvedRestoredState.notesBoard[r] && resolvedRestoredState.notesBoard[r][c];
        return new Set<number>(Array.isArray(raw) ? raw : []);
      })
    );

    if (currentVariant === 'samurai' && resolvedRestoredState.samuraiBoards) {
      activeSamuraiIndex = resolvedRestoredState.activeSamuraiIndex || 0;
      samuraiBoards = resolvedRestoredState.samuraiBoards.map((b: any) => ({
        userBoard: b.userBoard,
        initialBoard: b.initialBoard,
        solution: b.solution,
        notesBoard: Array.from({ length: 9 }, (_, r) =>
          Array.from({ length: 9 }, (_, c) => {
            const raw = b.notesBoard && b.notesBoard[r] && b.notesBoard[r][c];
            return new Set<number>(Array.isArray(raw) ? raw : []);
          })
        )
      }));
      const activeBoard = samuraiBoards[activeSamuraiIndex];
      userBoard = activeBoard.userBoard;
      initialBoard = activeBoard.initialBoard;
      currentSolution = activeBoard.solution;
      notesBoard = activeBoard.notesBoard;
    } else {
      samuraiBoards = [];
    }
  } else {
    errors = 0;
    hintsUsed = 0;
    timeElapsed = 0;
    selectedCell = null;
    isNotesMode = false;
    paceMetrics = createInitialPaceMetrics();


    if (isMatchMode && matchData && !matchData.botSamurai) {
      currentVariant = matchData.variant || variant;
      currentDifficulty = matchData.difficulty || diff;
      currentRegionMap = matchData.regionMap;
      currentCages = matchData.cages;
      userBoard = matchData.puzzle.map(row => [...row]);
      initialBoard = matchData.puzzle.map(row => [...row]);
      currentSolution = matchData.solution.map(row => [...row]);
      activeGeneratedSudoku = null;
      samuraiBoards = [];
    } else {
      const isJourneyMode = !isMatchMode && !isCustomGameMode;
      const generated = matchData?.botSamurai ?? (isJourneyMode
        ? SudokuGen.generateForLevel(currentLevelNumber, currentVariant)
        : SudokuGen.generateVariant(diff, currentVariant));

      activeGeneratedSudoku = generated;
      currentRegionMap = generated.regionMap;
      currentCages = generated.cages;

      if (currentVariant === 'samurai' && generated.samuraiGrids) {
        activeSamuraiIndex = 0;
        samuraiBoards = generated.samuraiGrids.map(gridObj => ({
          userBoard: gridObj.puzzle.map(row => [...row]),
          initialBoard: gridObj.puzzle,
          solution: gridObj.solution,
          notesBoard: Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => new Set<number>()))
        }));

        const activeBoard = samuraiBoards[0];
        userBoard = activeBoard.userBoard;
        initialBoard = activeBoard.initialBoard;
        currentSolution = activeBoard.solution;
        notesBoard = activeBoard.notesBoard;
      } else {
        userBoard = generated.puzzle.map(row => [...row]);
        initialBoard = generated.puzzle;
        currentSolution = generated.solution;
        samuraiBoards = [];
      }
    }

    if (currentVariant !== 'samurai') {
      notesBoard = Array.from({ length: 9 }, () =>
        Array.from({ length: 9 }, () => new Set<number>())
      );
    }
  }

  if (!isMatchMode && !isCustomGameMode) {
    setLastJourneyVariant(currentVariant);

    activeBoardMechanics = createBoardMechanicsState(
      initialBoard || [],
      currentLevelNumber,
      currentVariant,
      activeEquippedAbilities,
      UserManager.getAbilitiesState()
    );

    if (isValidRestored && activeBoardMechanics) {
      activeBoardMechanics.cells.forEach(cell => {
        if (userBoard && userBoard[cell.r] && userBoard[cell.r][cell.c] !== 0) {
          if (cell.kind === 'crystal' && cell.state === 'active') {
            cell.state = 'collected';
            activeBoardMechanics!.crystalsEarnedInRun += 1;
          } else if (cell.kind === 'key' && cell.state === 'active') {
            cell.state = 'collected';
            const seal = activeBoardMechanics!.cells.find(s => s.kind === 'seal' && s.pairId === cell.pairId && s.state === 'active');
            if (seal) {
              seal.state = 'unlocked';
            }
          } else if ((cell.kind === 'spark' || cell.kind === 'treasure') && cell.state === 'active') {
            cell.state = 'collected';
          }
        }
      });
    }

    if (activeBoardMechanics) {
      // Adım A (Kayıtlı snapshot geri yükleme)
      if (isValidRestored && resolvedRestoredState && resolvedRestoredState.mechanicsSnapshot) {
        const ms = resolvedRestoredState.mechanicsSnapshot;
        if (typeof ms.oracleChargesLeft === 'number') activeBoardMechanics.oracleChargesLeft = ms.oracleChargesLeft;
        if (typeof ms.shieldChargesLeft === 'number') activeBoardMechanics.shieldChargesLeft = ms.shieldChargesLeft;
        if (typeof ms.sealBreakerChargesLeft === 'number') activeBoardMechanics.sealBreakerChargesLeft = ms.sealBreakerChargesLeft;
        if (Array.isArray(ms.consumedAbilities)) activeBoardMechanics.consumedAbilities = [...ms.consumedAbilities];
        if (typeof ms.firstMoveMade === 'boolean') activeBoardMechanics.firstMoveMade = ms.firstMoveMade;
        if (typeof ms.freeHintsGranted === 'number') activeBoardMechanics.freeHintsGranted = ms.freeHintsGranted;
        if (typeof ms.errorShieldsGranted === 'number') activeBoardMechanics.errorShieldsGranted = ms.errorShieldsGranted;
        if (Array.isArray(ms.crackedCrystals)) {
          activeBoardMechanics.crackedCrystals = ms.crackedCrystals.map((c: { r: number; c: number }) => ({ r: c.r, c: c.c }));
          activeBoardMechanics.crackedCrystals.forEach(cc => {
            const cell = activeBoardMechanics!.cells.find(c => c.r === cc.r && c.c === cc.c);
            if (cell) {
              cell.state = 'cracked';
            }
          });
        }
      }

      // Adım B (MUTLAK KÜRESEL COOLDOWN KİLİDİ — Her oyun ve her kayıt için her zaman çalışır!)
      const globalAbilities = UserManager.getAbilitiesState();
      activeBoardMechanics.equippedAbilities.forEach(id => {
        const prog = globalAbilities[id];
        if (!isAbilityReady(prog, id)) {
          if (id === 'oracle_eye') activeBoardMechanics!.oracleChargesLeft = 0;
          if (id === 'crystal_shield') activeBoardMechanics!.shieldChargesLeft = 0;
          if (id === 'seal_breaker') activeBoardMechanics!.sealBreakerChargesLeft = 0;
          if (!activeBoardMechanics!.consumedAbilities.includes(id)) {
            activeBoardMechanics!.consumedAbilities.push(id);
          }
        }
      });
    }
  } else {
    activeBoardMechanics = null;
  }

  const variantTitleEl = document.getElementById('game-variant-title');
  const variantMultEl = document.getElementById('game-variant-multiplier');
  if (variantTitleEl) {
    const emblemSVG = UIManager.getVariantEmblemSVG(currentVariant, 18);
    variantTitleEl.innerHTML = `${emblemSVG} <span>${t('var_' + currentVariant + '_full')}</span>`;
  }
  if (variantMultEl) {
    const mults: Record<SudokuVariant, string> = {
      classic: '1.0x',
      wordoku: '1.2x',
      irregular: '1.5x',
      killer: '1.8x',
      samurai: '2.5x'
    };
    variantMultEl.innerText = t('pts_multiplier', { mult: mults[currentVariant] || '1.0x' });
  }

  if (isMatchMode && activeMatch) {
    matchUserFilled = 0;
    matchEnemyFilled = 0;
    matchTotalEmpty = countMatchSpaces(samuraiBoards.length === 5
      ? samuraiBoards.map(board => board.initialBoard) : [initialBoard]);

    const enemyName = getMatchEnemyName(activeMatch);
    UIManager.renderMatchProgress(0, 0, enemyName, matchTotalEmpty);

    if (!isColyseusDuel && !activeMatch.player2?.isBot) {
      const isP1 = activeMatch.player1.uid === (auth.currentUser ? auth.currentUser.uid : '');
      const myUid = isP1 ? activeMatch.player1.uid : (activeMatch.player2?.uid || '');

      MatchEngine.listenMatchUpdates(activeMatch.matchId, async (updatedMatch) => {
        if (updatedMatch.status === 'completed' && updatedMatch.forfeitBy && isMatchMode) {
          if (updatedMatch.winnerUid === myUid) {
            const mid = activeMatch?.matchId;
            if (mid && settledMatchIds.has(mid)) return;
            if (mid) settledMatchIds.add(mid);

            stopTimer();
            isMatchMode = false;
            MatchEngine.clearActiveMatch();
            UIManager.hideMatchHeader();

            const rewardGold = 50;
            const gainedMmr = 30;
            await UserManager.recordDuelResult(true, false, gainedMmr, rewardGold);
            if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();
            UIManager.showToast(t('toast_enemy_forfeit', { gold: rewardGold }), "success");
            showMatchResult(true, rewardGold, updatedMatch.player1.uid === myUid ? (updatedMatch.player2?.username || 'Rakip') : updatedMatch.player1.username);
            return;
          }
        }

        const opp = isP1 ? updatedMatch.player2 : updatedMatch.player1;
        if (opp) {
          matchEnemyFilled = opp.progress;
          UIManager.renderMatchProgress(matchUserFilled, matchEnemyFilled, opp.username || enemyName, matchTotalEmpty);

          if (matchEnemyFilled >= matchTotalEmpty && isMatchMode) {
            const mid = activeMatch?.matchId;
            if (mid && settledMatchIds.has(mid)) return;
            if (mid) settledMatchIds.add(mid);

            stopTimer();
            isMatchMode = false;
            MatchEngine.clearActiveMatch();
            UIManager.hideMatchHeader();
            await UserManager.recordDuelResult(false, false, -20, 0);
            showMatchResult(false, 0, opp.username || enemyName);
          }
        }
      });
    }
  } else {
    UIManager.hideMatchHeader();
  }

  const hintBtnEl = document.getElementById('btn-hint');
  if (hintBtnEl) {
    if (isMatchMode) {
      hintBtnEl.classList.add('hidden');
    } else {
      hintBtnEl.classList.remove('hidden');
    }
  }

  const restartBtnEl = document.getElementById('btn-restart-game');
  if (restartBtnEl) {
    if (isMatchMode) {
      restartBtnEl.classList.add('hidden');
      restartBtnEl.classList.remove('flex');
    } else {
      restartBtnEl.classList.remove('hidden');
      restartBtnEl.classList.add('flex');
    }
  }

  const toggleNotesBtnEl = document.getElementById('btn-toggle-notes');
  const startNotesTextEl = document.getElementById('notes-status-text');
  if (toggleNotesBtnEl) toggleNotesBtnEl.classList.remove('active-mode');
  if (startNotesTextEl) startNotesTextEl.innerText = t('btn_notes_off');

  const title = document.getElementById('game-title');
  if (title) {
    if (isMatchMode) {
      title.innerText = t('duel_diff_title', { diff: t('diff_' + diff).toUpperCase() });
    } else if (isCustomGameMode) {
      title.innerText = t('diff_' + diff);
    } else {
      title.innerText = `${t('label_level')} ${level}`;
    }
  }

  const updateErrorUI = () => {
    const errorEl = document.getElementById('game-errors');
    const maxMistakes = activeBoardMechanics ? activeBoardMechanics.profile.maxMistakes : 3;
    if (errorEl) {
      if (isColyseusDuel) {
        errorEl.innerText = `Hak: 3/3`;
      } else {
        errorEl.innerText = t('game_errors_dynamic', { count: errors, max: maxMistakes });
      }
    }
  };
  updateErrorUI();

  UIManager.navigate('game');
  if (!isColyseusDuel) {
    startTimer(currentTimeLimitSec);
  }

  const refreshSelection = (prevSelectedVal?: number) => {
    const selectedVal = (selectedCell && userBoard[selectedCell.r] && userBoard[selectedCell.r][selectedCell.c] > 0)
      ? userBoard[selectedCell.r][selectedCell.c]
      : 0;

    if (currentVariant === 'samurai' && samuraiBoards.length === 5) {
      UIManager.renderSamuraiSpace(
        samuraiBoards,
        activeSamuraiIndex,
        selectedCell?.r ?? -1,
        selectedCell?.c ?? -1,
        (clickedGridIdx, r, c) => {
          SoundManager.playTap();
          if (clickedGridIdx !== activeSamuraiIndex) {
            switchSamuraiGrid(clickedGridIdx, false);
          } else {
            const prevVal = (selectedCell && userBoard[selectedCell.r] && userBoard[selectedCell.r][selectedCell.c] > 0)
              ? userBoard[selectedCell.r][selectedCell.c]
              : 0;
            selectedCell = { r, c };
            refreshSelection(prevVal);
          }
        }
      );
    } else {
      UIManager.renderBoard(
        userBoard,
        onCellClick,
        selectedCell?.r ?? -1,
        selectedCell?.c ?? -1,
        initialBoard,
        notesBoard,
        currentVariant,
        currentRegionMap,
        currentCages,
        undefined,
        pendingSmartHint,
        activeBoardMechanics?.cells
      );
    }

    if (prevSelectedVal === undefined || selectedVal !== prevSelectedVal) {
      UIManager.renderNumpad(
        (num) => handleNumpadInput(num),
        calculateRemainingCounts(userBoard),
        currentVariant === 'wordoku',
        selectedVal
      );
    }
  };

  const onCellClick = (r: number, c: number) => {
    SoundManager.playTap();
    const prevSelectedVal = (selectedCell && userBoard[selectedCell.r] && userBoard[selectedCell.r][selectedCell.c] > 0)
      ? userBoard[selectedCell.r][selectedCell.c]
      : 0;
    selectedCell = { r, c };
    refreshSelection(prevSelectedVal);
  };

  const refresh = () => {
    if (currentVariant === 'samurai' && samuraiBoards.length === 5) {
      UIManager.renderSamuraiSpace(
        samuraiBoards,
        activeSamuraiIndex,
        selectedCell?.r ?? -1,
        selectedCell?.c ?? -1,
        (clickedGridIdx, r, c) => {
          SoundManager.playTap();
          if (clickedGridIdx !== activeSamuraiIndex) {
            switchSamuraiGrid(clickedGridIdx, false);
          } else {
            const prevVal = (selectedCell && userBoard[selectedCell.r] && userBoard[selectedCell.r][selectedCell.c] > 0)
              ? userBoard[selectedCell.r][selectedCell.c]
              : 0;
            selectedCell = { r, c };
            refreshSelection(prevVal);
          }
        }
      );
      UIManager.renderSamuraiRadar(activeSamuraiIndex, getSamuraiCompletionStatuses(), (idx) => switchSamuraiGrid(idx, true));
    } else {
      UIManager.hideSamuraiSpace();
      UIManager.renderBoard(
        userBoard,
        onCellClick,
        selectedCell?.r ?? -1,
        selectedCell?.c ?? -1,
        initialBoard,
        notesBoard,
        currentVariant,
        currentRegionMap,
        currentCages,
        undefined,
        pendingSmartHint,
        activeBoardMechanics?.cells
      );
      UIManager.hideSamuraiRadar();
    }

    UIManager.renderGameMechanicsBar(activeBoardMechanics, {
      onUseOracle: async () => {
        if (!activeBoardMechanics) return;
        const oracleProg = UserManager.getAbilityProgress('oracle_eye');
        const ready = isAbilityReady(oracleProg, 'oracle_eye');
        const isSameRunSecondaryUse = activeBoardMechanics.consumedAbilities.includes('oracle_eye') && activeBoardMechanics.oracleChargesLeft > 0;
        if (!ready && !isSameRunSecondaryUse) {
          UIManager.showToast(t('toast_ability_no_charges'), "info");
          return;
        }
        const res = activateOracleEye(activeBoardMechanics, userBoard, selectedCell, currentRegionMap);
        if (!res.ok) {
          UIManager.showToast(t('toast_ability_no_charges'), "info");
          return;
        }
        if (localStorage.getItem('sudoku_ftue_oracle_done') !== '1') {
          localStorage.setItem('sudoku_ftue_oracle_done', '1');
          UIManager.hideFtueOracleTipBanner();
          UIManager.highlightAbilityButton('oracle_eye', false);
          AnalyticsService.trackEvent('ftue_oracle_used', { level: currentLevelNumber });
        }
        if (res.newlyConsumed) {
          UserManager.triggerAbilityCooldown('oracle_eye');
        }
        const oracleSnapshots: { r: number; c: number; prevNotes: number[]; gridIdx?: number }[] = [];
        res.scannedCells.forEach(sc => {
          const prev = Array.from(notesBoard[sc.r][sc.c]);
          oracleSnapshots.push({ r: sc.r, c: sc.c, prevNotes: prev, gridIdx: currentVariant === 'samurai' ? activeSamuraiIndex : undefined });
          notesBoard[sc.r][sc.c] = new Set(sc.candidates);
        });
        if (oracleSnapshots.length > 0) {
          pushNoteUndoStep(oracleSnapshots);
        }
        UIManager.showToast(t('toast_oracle_scanned'), "success");
        persistCurrentGame();
        refresh();
      },
      onUseSealBreaker: async () => {
        if (!activeBoardMechanics) return;
        const sealProg = UserManager.getAbilityProgress('seal_breaker');
        const ready = isAbilityReady(sealProg, 'seal_breaker');
        const isSameRunSecondaryUse = activeBoardMechanics.consumedAbilities.includes('seal_breaker') && activeBoardMechanics.sealBreakerChargesLeft > 0;
        if (!ready && !isSameRunSecondaryUse) {
          UIManager.showToast(t('toast_no_seal_to_break'), "info");
          return;
        }
        const res = activateSealBreaker(activeBoardMechanics, selectedCell);
        if (!res.ok) {
          UIManager.showToast(t('toast_no_seal_to_break'), "info");
          return;
        }
        if (res.newlyConsumed) {
          UserManager.triggerAbilityCooldown('seal_breaker');
        }
        UIManager.showToast(t('toast_seal_unlocked'), "success");
        persistCurrentGame();
        refresh();
      },
      onOpenRepair: () => {
        UIManager.toggleModal('crystal-repair-modal', true);
      }
    }, timeElapsed);

    if (isFtueOracleEligible && activeBoardMechanics && activeBoardMechanics.oracleChargesLeft > 0) {
      UIManager.showFtueOracleTipBanner();
      UIManager.highlightAbilityButton('oracle_eye', true);
      AnalyticsService.trackEvent('ftue_oracle_hint_shown', { level });
    } else {
      UIManager.hideFtueOracleTipBanner();
    }

    UIManager.updateHintButtonLabel(activeBoardMechanics ? activeBoardMechanics.freeHintsGranted : 0, hintsUsed, pendingSmartHintIsFree);

    const selectedVal = (selectedCell && userBoard[selectedCell.r] && userBoard[selectedCell.r][selectedCell.c] > 0)
      ? userBoard[selectedCell.r][selectedCell.c]
      : 0;

    UIManager.renderNumpad(
      (num) => handleNumpadInput(num),
      calculateRemainingCounts(userBoard),
      currentVariant === 'wordoku',
      selectedVal
    );
  };
  activeRefreshFn = refresh;

  const handleNumpadInput = async (num: number) => {
    if (!selectedCell) return;
    pendingSmartHint = null;
    pendingSmartHintIsFree = false;
    UIManager.hideSmartHintBanner();
    const { r, c } = selectedCell;

    if (activeBoardMechanics && isCellSealed(activeBoardMechanics, r, c)) {
      UIManager.showToast(t('toast_cell_sealed'), "info");
      return;
    }

    if (userBoard[r][c] !== 0) {
      UIManager.showToast(t('cell_locked_toast'), "info");
      return;
    }

    if (isNotesMode) {
      if (num >= 1 && num <= 9) {
        SoundManager.playNumber();
        const prev = Array.from(notesBoard[r][c]);
        pushNoteUndoStep([{ r, c, prevNotes: prev, gridIdx: currentVariant === 'samurai' ? activeSamuraiIndex : undefined }]);
        if (notesBoard[r][c].has(num)) {
          notesBoard[r][c].delete(num);
        } else {
          notesBoard[r][c].add(num);
        }
        persistCurrentGame();
        refresh();
      }
      return;
    }

    if (isColyseusDuel) {
      if (num >= 1 && num <= 9) {
        const key = `${r}_${c}`;
        if (pendingDuelCells.has(key) || userBoard[r][c] !== 0) {
          return;
        }
        userBoard[r][c] = num;
        pendingDuelCells.set(key, num);
        SoundManager.playNumber();
        refresh();
        duelSocketClient.submitDuelCell(r, c, num);
      }
      return;
    }

    const isMoveCorrect = num === currentSolution[r][c];
    paceMetrics = recordMoveInMetrics(paceMetrics, isMoveCorrect);
    const dda = evaluateDDA(paceMetrics);

    if (activeBoardMechanics && isMoveCorrect) {
      if (dda.masterFlowActive) {
        activeBoardMechanics.sparkBonusGold += 1;
      }
      const mechRes = applyValidMoveMechanics(activeBoardMechanics, r, c, num);
      for (const abId of mechRes.newlyConsumedAbilities) {
        await UserManager.triggerAbilityCooldown(abId);
      }
      if (mechRes.crystalCollected || mechRes.unlockedSeal || mechRes.treasureReward) {
        SoundManager.vibrate(20);
      }
      if (mechRes.crystalCollected) UIManager.showToast(t('toast_crystal_collected'), "success");
      if (mechRes.unlockedSeal) UIManager.showToast(t('toast_seal_unlocked'), "success");
      if (mechRes.sparkTriggered) UIManager.showToast(t('toast_spark_flow_active'), "info");
      if (mechRes.treasureReward === 'free_hint') UIManager.showToast(t('toast_treasure_free_hint'), "success");
      if (mechRes.treasureReward === 'error_shield') UIManager.showToast(t('toast_treasure_error_shield'), "success");
    }

    const success = GameEngine.processInput(
      r,
      c,
      num,
      userBoard,
      currentSolution,
      initialBoard,
      async () => {
        if (currentVariant === 'samurai') {
          const currentDone = userBoard.every((row, ri) => row.every((val, ci) => val === currentSolution[ri][ci]));
          const allDone = samuraiBoards.every(b => b.userBoard.every((row, ri) => row.every((val, ci) => val === b.solution[ri][ci])));

          if (!allDone) {
            if (currentDone) {
              UIManager.showToast(t('samurai_board_done_toast'), "success");
            }
            persistCurrentGame();
            refresh();
            return;
          }
        }

        stopTimer();
        clearCurrentSavedGame();

        ClanManager.recordPuzzleContribution(diff, currentVariant, errors === 0)
          .then((clanRes) => {
            if (!clanRes.contributed) return;
            if (clanRes.bossDefeatedNow) {
              UIManager.showToast(t('clan_boss_defeated'), 'success');
            } else if (clanRes.dungeonUnlockedNow) {
              UIManager.showToast(t('clan_dungeon_unlocked'), 'success');
            } else if (clanRes.damageDealt) {
              UIManager.showToast(t('clan_toast_boss_damage', { amount: clanRes.damageDealt }), 'info');
            } else if (clanRes.dustGained) {
              UIManager.showToast(t('clan_toast_dust_earned', { amount: clanRes.dustGained }), 'info');
            }
            updateSavedGamesCountUI();
          })
          .catch(() => {});

        if (isMatchMode) {
          const mid = activeMatch?.matchId;
          if (mid && settledMatchIds.has(mid)) return;
          if (mid) settledMatchIds.add(mid);

          const isBot = !!activeMatch?.player2?.isBot;
          let reward = diff === 'basit' ? 50 : diff === 'orta' ? 100 : 200;
          let gainedMmr = 25;

          if (!isBot && activeMatch?.player2) {
            const eloRes = calculateEloChange(1000, 1000, true, activeMatch.difficulty, errors, timeElapsed);
            gainedMmr = eloRes.mmrChangeA;
          } else {
            reward = diff === 'basit' ? 25 : diff === 'orta' ? 50 : 100;
            gainedMmr = diff === 'basit' ? 15 : diff === 'orta' ? 25 : 35;
          }

          await UserManager.recordDuelResult(true, isBot, gainedMmr, reward);
          const finalGold = UserManager.getGold();
          if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();

          AchievementManager.checkAndUnlockBadges({
            level: UserManager.getCurrentLevel(),
            gold: finalGold,
            totalCompleted: UserManager.getTotalCompleted(),
            lastTimeElapsed: timeElapsed,
            lastErrors: errors
          });

          isMatchMode = false;
          MatchEngine.clearActiveMatch();
          UIManager.hideMatchHeader();
          showMatchResult(true, reward, getMatchEnemyName(activeMatch));
          return;
        }

        if (isCustomGameMode) {
          timedBest(auth.currentUser?.uid || 'guest', currentVariant, currentDifficulty, currentTimeLimitSec, timeElapsed);
          const baseReward = freeReward(currentDifficulty, currentTimeLimitSec);
          const newGold = UserManager.getGold() + baseReward;

          await UserManager.updateProgress(UserManager.getCurrentLevel(), newGold);
          await UserManager.recordGameCompletion({
            level,
            difficulty: diff,
            variant: currentVariant,
            category: 'custom',
            timeElapsed,
            timeFormatted: `${Math.floor(timeElapsed / 60).toString().padStart(2, '0')}:${(timeElapsed % 60).toString().padStart(2, '0')}`,
            errors,
            hintsUsed
          });

          AchievementManager.checkAndUnlockBadges({
            level: UserManager.getCurrentLevel(),
            gold: newGold,
            totalCompleted: UserManager.getTotalCompleted(),
            lastTimeElapsed: timeElapsed,
            lastErrors: errors
          });

          if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();
          UIManager.showToast(t('toast_custom_complete', { variant: currentVariant.toUpperCase(), reward: baseReward }), "success");
          showSingleVictoryModal(baseReward, 0, () => {
            UIManager.navigate('menu');
          });
          return;
        }

        let baseReward = ECONOMY_CONFIG.mapBaseReward[diff];
        const mult = getLevelConfig(level, currentVariant).rewardMultiplier;
        let reward = Math.round(baseReward * mult);

        let crystalDelta = 0;
        if (activeBoardMechanics) {
          const finalCrystals = computeFinalRunCrystals(activeBoardMechanics, errors, timeElapsed);
          const crystalRes = await UserManager.recordLevelCrystals(currentVariant, currentLevelNumber, finalCrystals, activeBoardMechanics.profile.maxCollectibleCrystals);
          if (crystalRes && crystalRes.delta > 0) {
            crystalDelta = crystalRes.delta;
          }
          if (activeBoardMechanics.sparkBonusGold > 0) {
            reward += activeBoardMechanics.sparkBonusGold;
          }
          updateCrystalDisplays();
        }

        const userLvl = UserManager.getVariantLevel(currentVariant);
        const nextLevel = computeNextJourneyLevel(level, userLvl);

        await UserManager.updateVariantLevel(currentVariant, nextLevel, reward);
        clearVariantJourneySaves(currentVariant, nextLevel - 1);
        const newGold = UserManager.getGold();

        await UserManager.recordGameCompletion({
          level,
          difficulty: diff,
          variant: currentVariant,
          category: 'map',
          timeElapsed,
          timeFormatted: `${Math.floor(timeElapsed / 60).toString().padStart(2, '0')}:${(timeElapsed % 60).toString().padStart(2, '0')}`,
          errors,
          hintsUsed
        });

        if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();

        AchievementManager.checkAndUnlockBadges({
          level: nextLevel,
          gold: newGold,
          totalCompleted: UserManager.getTotalCompleted(),
          lastTimeElapsed: timeElapsed,
          lastErrors: errors
        });

        const crystalSuffix = crystalDelta > 0 ? ` • +${crystalDelta} 💎` : '';
        const isEn = getLang() === 'en';
        const toastMsg = isEn
          ? `🎉 Level ${level} Completed! Level ${nextLevel} Unlocked! +${reward} 🪙${crystalSuffix}`
          : `🎉 Seviye ${level} Tamamlandı! Seviye ${nextLevel} Açıldı! +${reward} 🪙${crystalSuffix}`;

        UIManager.showToast(toastMsg, "success");
        // Sezonluk Pul Düşüşü (Postcard Stamp Drop & Victory Flow Animation)
        try {
          const currentSeason = getCurrentSeason();
          const stampRes = SeasonalEventManager.awardRandomStamp(currentSeason.id);
          if (stampRes.newStampIndex !== -1) {
            const totalCollected = SeasonalEventManager.getCollectedStamps(currentSeason.id).length;
            UIManager.animateStampDropAndFly(stampRes.newStampIndex, currentSeason.nameKey, () => {
              UIManager.showToast(t('season_toast_stamp_found', { count: totalCollected }), "info");
            });
          }
        } catch {
          // ignore
        }


        const isFtueDuelPromptEligible = !isCustomGameMode && currentLevelNumber === 2 && localStorage.getItem('sudoku_ftue_duel_prompted') !== '1';
        showSingleVictoryModal(reward, crystalDelta, () => {
          if (onReturnToMapCallback) {
            onReturnToMapCallback(currentVariant, nextLevel);
          } else {
            UIManager.navigate('map');
          }
        }, { showDuelInvite: isFtueDuelPromptEligible });
      },
      async (errCount) => {
        UIManager.triggerBoardShakeAndCrack();

        if (activeBoardMechanics) {
          const mistakeRes = applyMistakeMechanics(activeBoardMechanics, r, c);
          for (const abId of mistakeRes.newlyConsumedAbilities) {
            await UserManager.triggerAbilityCooldown(abId);
          }
          if (mistakeRes.comboBroken) {
            UIManager.showToast(t('spark_combo_broken'), "error");
            SoundManager.vibrate(35);
          }
          if (mistakeRes.crystalProtectedByShield) {
            UIManager.showToast(t('toast_crystal_shield_saved'), "info");
          } else if (mistakeRes.crystalCracked) {
            UIManager.showToast(t('toast_crystal_cracked'), "error");
          }

          if (mistakeRes.absorbMistake) {
            persistCurrentGame();
            refresh();
            return;
          }
        }

        errors += errCount;
        updateErrorUI();
        persistCurrentGame();
        refresh();
        const maxMistakes = activeBoardMechanics ? activeBoardMechanics.profile.maxMistakes : 3;
        if (errors >= maxMistakes) {
          if (!canOfferSecondChance({ isMatchMode })) {
            stopTimer();
            clearCurrentSavedGame();
            if (isMatchMode) {
              const mid = activeMatch?.matchId;
              if (mid && settledMatchIds.has(mid)) return;
              if (mid) settledMatchIds.add(mid);

              const myUid = auth.currentUser ? auth.currentUser.uid : '';
              const isP1 = activeMatch?.player1.uid === myUid;
              const enemyUid = isP1 ? (activeMatch?.player2?.uid || '') : (activeMatch?.player1.uid || '');

              if (!activeMatch?.player2?.isBot && activeMatch?.matchId) {
                await MatchEngine.notifyMatchForfeit(activeMatch.matchId, myUid, enemyUid);
              }

              const enemyName = getMatchEnemyName(activeMatch);
              isMatchMode = false;
              MatchEngine.clearActiveMatch();
              UIManager.hideMatchHeader();
              await UserManager.recordDuelResult(false);
              showMatchResult(false, 0, enemyName);
            } else {
              UIManager.showToast(t('toast_game_over'), "error");
              UIManager.navigate('menu');
            }
            return;
          }

          // Journey Map or Custom Mode: Second Chance Flow
          stopTimer();

          const promptSecondChance = () => {
            const currentGold = UserManager.getGold();
            const goldBalEl = document.getElementById('revive-gold-balance');
            if (goldBalEl) {
              goldBalEl.innerText = t('sc_gold_balance', { gold: currentGold });
            }

            const btnGold = document.getElementById('btn-revive-gold');
            const btnAd = document.getElementById('btn-revive-ad');
            const btnGiveUp = document.getElementById('btn-revive-giveup');

            if (btnGold) {
              btnGold.onclick = async () => {
                const res = tryGoldRevive(UserManager.getGold());
                if (!res.success) {
                  UIManager.showToast(t('sc_toast_gold_insufficient'), "error");
                  return;
                }

                await UserManager.updateProgress(UserManager.getCurrentLevel(), res.newGold);
                if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();

                const maxMistakes = activeBoardMechanics ? activeBoardMechanics.profile.maxMistakes : 3;
                errors = Math.max(0, maxMistakes - 1);
                updateErrorUI();
                UIManager.toggleModal('second-chance-modal', false);
                persistCurrentGame();
                startTimer(currentTimeLimitSec);
                UIManager.showToast(t('sc_toast_gold_success'), "success");
              };
            }

            if (btnAd) {
              btnAd.onclick = async () => {
                const originalText = btnAd.innerHTML;
                btnAd.innerHTML = `<span class="animate-pulse">${t('sc_ad_loading')}</span>`;
                (btnAd as HTMLButtonElement).disabled = true;

                const res = await AdService.showRewardedReviveAd('revive');

                btnAd.innerHTML = originalText;
                (btnAd as HTMLButtonElement).disabled = false;

                if (res.rewarded) {
                  AnalyticsService.trackEvent('ad_rewarded_complete', { placement: 'revive' });
                  const maxMistakes = activeBoardMechanics ? activeBoardMechanics.profile.maxMistakes : 3;
                  errors = Math.max(0, maxMistakes - 1);
                  updateErrorUI();
                  UIManager.toggleModal('second-chance-modal', false);
                  persistCurrentGame();
                  startTimer(currentTimeLimitSec);
                  UIManager.showToast(t('sc_toast_ad_success'), "success");
                } else {
                  let msg = t('sc_toast_ad_failed');
                  if (res.reason === 'offline') msg = t('sc_toast_ad_offline');
                  else if (res.reason === 'dismissed') msg = t('sc_toast_ad_dismissed');

                  UIManager.showToast(msg, "error");
                }
              };
            }

            if (btnGiveUp) {
              btnGiveUp.onclick = async () => {
                UIManager.toggleModal('second-chance-modal', false);
                clearCurrentSavedGame();
                AdService.recordCompletedGameForInterstitial();
                AnalyticsService.trackEvent('level_fail', {
                  variant: currentVariant,
                  level: currentLevelNumber,
                  errors,
                  time_sec: timeElapsed
                });
                await AdService.tryShowInterstitialIfEligible(UserManager.getTotalCompleted());
                UIManager.showToast(t('toast_game_over'), "error");
                if (onReturnToMapCallback) {
                  onReturnToMapCallback(currentVariant);
                } else {
                  UIManager.navigate('menu');
                }
              };
            }

            UIManager.toggleModal('second-chance-modal', true);
          };

          promptSecondChance();
        }
      }
    );

    if (success) {
      notesBoard[r][c].clear();

      if (currentVariant === 'irregular' && currentRegionMap) {
        const currentRegionId = currentRegionMap[r][c];
        for (let i = 0; i < 9; i++) {
          for (let j = 0; j < 9; j++) {
            if (i === r || j === c || currentRegionMap[i][j] === currentRegionId) {
              notesBoard[i][j].delete(num);
            }
          }
        }
      } else {
        const boxR = Math.floor(r / 3) * 3;
        const boxC = Math.floor(c / 3) * 3;
        for (let i = 0; i < 9; i++) {
          notesBoard[r][i].delete(num);
          notesBoard[i][c].delete(num);
        }
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            notesBoard[boxR + i][boxC + j].delete(num);
          }
        }
      }

      if (currentVariant === 'samurai') {
        syncSamuraiCell(activeSamuraiIndex, r, c, num);
      }

      if (isMatchMode && activeMatch) {
        matchUserFilled++;
        const isP1 = activeMatch.player1.uid === (auth.currentUser ? auth.currentUser.uid : '');
        MatchEngine.updateProgress(activeMatch.matchId, isP1, matchUserFilled, errors);
        const enemyName = getMatchEnemyName(activeMatch);
        UIManager.renderMatchProgress(matchUserFilled, matchEnemyFilled, enemyName, matchTotalEmpty);
      }

      // Blok, satır veya sütun tamamlanma denetimi (Xylophone Chord & Medium Haptic)
      const isRowComplete = userBoard[r].every(v => v !== 0);
      const isColComplete = userBoard.every(row => row[c] !== 0);
      let isBoxComplete = true;
      if (currentVariant === 'irregular' && currentRegionMap) {
        const regionId = currentRegionMap[r][c];
        for (let i = 0; i < 9; i++) {
          for (let j = 0; j < 9; j++) {
            if (currentRegionMap[i][j] === regionId && userBoard[i][j] === 0) {
              isBoxComplete = false;
              break;
            }
          }
          if (!isBoxComplete) break;
        }
      } else {
        const boxR = Math.floor(r / 3) * 3;
        const boxC = Math.floor(c / 3) * 3;
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            if (userBoard[boxR + i][boxC + j] === 0) {
              isBoxComplete = false;
              break;
            }
          }
          if (!isBoxComplete) break;
        }
      }

      if (isRowComplete || isColComplete || isBoxComplete) {
        SoundManager.playBlockComplete();
      }

      persistCurrentGame();
      refresh();
    }
  };

  const toggleNotesBtn = document.getElementById('btn-toggle-notes');
  const notesTextEl = document.getElementById('notes-status-text');
  if (toggleNotesBtn) {
    toggleNotesBtn.onclick = () => {
      isNotesMode = !isNotesMode;
      if (notesTextEl) notesTextEl.innerText = isNotesMode ? t('btn_notes_on') : t('btn_notes_off');
      toggleNotesBtn.classList.toggle('active-mode', isNotesMode);
      if (isNotesMode) {
        UIManager.showToast(t('notes_active_toast'), "info");
      }
    };
  }

  const eraseBtn = document.getElementById('btn-erase');
  if (eraseBtn) {
    eraseBtn.onclick = () => {
      if (!selectedCell) return;
      const { r, c } = selectedCell;
      if (userBoard[r][c] !== 0) {
        UIManager.showToast(t('cell_locked_erase_toast'), "info");
        return;
      }
      if (notesBoard[r][c].size > 0) {
        SoundManager.playErase();
        const prev = Array.from(notesBoard[r][c]);
        pushNoteUndoStep([{ r, c, prevNotes: prev, gridIdx: currentVariant === 'samurai' ? activeSamuraiIndex : undefined }]);
        notesBoard[r][c].clear();
        persistCurrentGame();
        refresh();
      }
    };
  }

  const undoBtn = document.getElementById('btn-undo');
  if (undoBtn) {
    undoBtn.onclick = () => {
      if (!noteUndoStack || noteUndoStack.length === 0) {
        UIManager.showToast(t('toast_undo_empty'), "info");
        return;
      }
      const lastStep = noteUndoStack.pop()!;
      lastStep.forEach(item => {
        let targetNotesBoard = notesBoard;
        if (currentVariant === 'samurai' && typeof item.gridIdx === 'number' && samuraiBoards[item.gridIdx]) {
          targetNotesBoard = samuraiBoards[item.gridIdx].notesBoard;
        }
        if (targetNotesBoard && targetNotesBoard[item.r] && targetNotesBoard[item.r][item.c]) {
          targetNotesBoard[item.r][item.c] = new Set(item.prevNotes);
        }
      });
      SoundManager.playTap();
      persistCurrentGame();
      refresh();
    };
  }

  const hintBtn = document.getElementById('btn-hint');
  if (hintBtn) {
    if (isMatchMode) {
      hintBtn.classList.add('hidden');
    } else {
      hintBtn.classList.remove('hidden');
    }

    hintBtn.onclick = () => {
      if (isMatchMode) return;

      if (selectedCell && activeBoardMechanics && isCellSealed(activeBoardMechanics, selectedCell.r, selectedCell.c)) {
        UIManager.showToast(t('toast_cell_sealed'), "info");
        return;
      }

      if (hintsUsed >= 5) {
        return UIManager.showToast(t('toast_hint_limit_reached'), "error");
      }

      const isFreeHintFromTreasure = activeBoardMechanics && activeBoardMechanics.freeHintsGranted > 0;
      const playerGold = UserManager.getGold();

      const sealedCells = activeBoardMechanics
        ? activeBoardMechanics.cells.filter(c => isCellSealed(activeBoardMechanics!, c.r, c.c)).map(c => ({ r: c.r, c: c.c }))
        : [];

      const hint = findSmartHint(userBoard, currentSolution, {
        preferredCell: selectedCell,
        regionMap: currentRegionMap,
        sealedCells,
        lang: getLang()
      });

      if (!hint) {
        return UIManager.showToast(t('toast_no_empty_cells'), "info");
      }

      pendingConfirmHint = hint;

      const descEl = document.getElementById('hint-confirm-desc');
      const metaEl = document.getElementById('hint-confirm-meta');
      const acceptBtn = document.getElementById('btn-accept-hint-confirm');
      const acceptBtnSpan = document.querySelector('#btn-accept-hint-confirm span');
      const adBtn = document.getElementById('btn-hint-watch-ad');
      const adBtnSpan = document.querySelector('#btn-hint-watch-ad span');

      if (descEl) descEl.innerText = t('hint_confirm_desc');
      const remaining = Math.max(0, 5 - hintsUsed);

      if (isFreeHintFromTreasure) {
        if (metaEl) metaEl.innerText = t('hint_confirm_meta_free', { count: activeBoardMechanics!.freeHintsGranted, used: remaining, max: 5 });
        if (acceptBtn) {
          acceptBtn.classList.remove('hidden');
          acceptBtn.className = "w-full min-h-[44px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center";
        }
        if (acceptBtnSpan) acceptBtnSpan.textContent = t('hint_confirm_btn_free');
        if (adBtn) adBtn.classList.add('hidden');
      } else if (playerGold >= 10) {
        if (metaEl) metaEl.innerText = t('hint_confirm_meta_gold', { gold: 10, used: remaining, max: 5 });
        if (acceptBtn) {
          acceptBtn.classList.remove('hidden');
          acceptBtn.className = "w-full min-h-[44px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center";
        }
        if (acceptBtnSpan) acceptBtnSpan.textContent = t('hint_confirm_btn');
        if (adBtn) {
          adBtn.classList.remove('hidden');
          adBtn.className = "w-full min-h-[44px] btn-3d-cyan font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center gap-1.5";
        }
        if (adBtnSpan) adBtnSpan.textContent = t('hint_confirm_btn_ad');
      } else {
        if (metaEl) metaEl.innerText = t('hint_confirm_meta_no_gold');
        if (acceptBtn) acceptBtn.classList.add('hidden');
        if (adBtn) {
          adBtn.classList.remove('hidden');
          adBtn.className = "w-full min-h-[44px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center gap-1.5";
        }
        if (adBtnSpan) adBtnSpan.textContent = t('hint_confirm_btn_ad');
      }

      UIManager.toggleModal('hint-confirm-modal', true);
    };
  }

  refresh();

  if (!isValidRestored && !isMatchMode && !isCustomGameMode) {
    maybeShowRegionIntroLesson(currentLevelNumber);
  }
}

export async function repairActiveCrystalWithGold(): Promise<boolean> {
  if (!activeBoardMechanics || activeBoardMechanics.crackedCrystals.length === 0) return false;
  const currentGold = UserManager.getGold();
  if (currentGold < 15) {
    UIManager.showToast(t('repair_toast_no_gold'), "error");
    return false;
  }
  const newGold = currentGold - 15;
  await UserManager.updateProgress(UserManager.getCurrentLevel(), newGold);
  if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();
  repairLastCrackedCrystal(activeBoardMechanics, userBoard);
  UIManager.showToast(t('repair_toast_success'), "success");
  return true;
}

export function repairActiveCrystalWithAd(): boolean {
  if (!activeBoardMechanics || activeBoardMechanics.crackedCrystals.length === 0) return false;
  repairLastCrackedCrystal(activeBoardMechanics, userBoard);
  UIManager.showToast(t('repair_toast_success'), "success");
  return true;
}

export function initGameController(callbacks?: {
  onUpdateGoldDisplay?: () => void;
  onReturnToMap?: (variant: SudokuVariant, unlockedLevel?: number) => void;
}): void {
  if (callbacks?.onUpdateGoldDisplay) {
    onUpdateGoldDisplayCallback = callbacks.onUpdateGoldDisplay;
  }
  if (callbacks?.onReturnToMap) {
    onReturnToMapCallback = callbacks.onReturnToMap;
  }

  document.getElementById('btn-back-menu')?.addEventListener('click', () => {
    handleExitGameRequest();
  });

  const resetDuelStateAndReturnLobby = () => {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('duel_active_ready_data');
    }
    if (isColyseusDuel) {
      duelSocketClient.leaveDuel();
      isColyseusDuel = false;
    }
    isMatchMode = false;
    MatchEngine.clearActiveMatch();
    stopTimer();
    UIManager.hideMatchHeader();
    UIManager.hideSamuraiSpace();
    clearColyseusListeners();
    renderDuelOverlay('none');
    duelSocketClient.setLobbyStatus('online');
    UserManager.setPresence('available');
    UIManager.navigate('menu');
  };

  document.getElementById('btn-return-arena')?.addEventListener('click', async () => {
    UIManager.toggleModal('match-result-modal', false);
    await AdService.tryShowInterstitialIfEligible(UserManager.getTotalCompleted());
    resetDuelStateAndReturnLobby();
    UIManager.toggleModal('match-search-modal', true);
    const btnOpenMatch = document.getElementById('btn-open-match');
    if (btnOpenMatch) {
      btnOpenMatch.click();
    } else {
      duelSocketClient.getOnlineUsers();
    }
  });

  document.getElementById('btn-close-match-result')?.addEventListener('click', async () => {
    UIManager.toggleModal('match-result-modal', false);
    await AdService.tryShowInterstitialIfEligible(UserManager.getTotalCompleted());
    resetDuelStateAndReturnLobby();
  });

  document.getElementById('btn-apply-smart-hint')?.addEventListener('click', () => {
    pendingSmartHint = null;
    pendingSmartHintIsFree = false;
    UIManager.hideSmartHintBanner();
    if (activeRefreshFn) activeRefreshFn();
  });

  document.getElementById('btn-dismiss-smart-hint')?.addEventListener('click', () => {
    pendingSmartHint = null;
    pendingSmartHintIsFree = false;
    UIManager.hideSmartHintBanner();
    if (activeRefreshFn) activeRefreshFn();
  });

  // Hint Confirmation Modal Handlers
  const closeHintConfirm = () => {
    pendingConfirmHint = null;
    UIManager.toggleModal('hint-confirm-modal', false);
  };
  document.getElementById('btn-close-hint-confirm')?.addEventListener('click', closeHintConfirm);
  document.getElementById('btn-cancel-hint-confirm')?.addEventListener('click', closeHintConfirm);

  document.getElementById('btn-accept-hint-confirm')?.addEventListener('click', async () => {
    if (!pendingConfirmHint) {
      UIManager.toggleModal('hint-confirm-modal', false);
      return;
    }
    const hint = pendingConfirmHint;
    pendingConfirmHint = null;
    UIManager.toggleModal('hint-confirm-modal', false);

    const isFreeHintFromTreasure = activeBoardMechanics && activeBoardMechanics.freeHintsGranted > 0;
    if (isFreeHintFromTreasure && activeBoardMechanics) {
      activeBoardMechanics.freeHintsGranted -= 1;
      pendingSmartHintIsFree = true;
    } else {
      pendingSmartHintIsFree = false;
      const currentGold = UserManager.getGold();
      if (currentGold < 10) {
        return UIManager.showToast(t('toast_insufficient_gold_hint'), "error");
      }
      const newGold = currentGold - 10;
      await UserManager.updateProgress(UserManager.getCurrentLevel(), newGold);
      if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();
    }

    hintsUsed++;
    UIManager.updateHintButtonLabel(
      activeBoardMechanics ? activeBoardMechanics.freeHintsGranted : 0,
      hintsUsed,
      pendingSmartHintIsFree
    );
    persistCurrentGame();

    await applyPendingSmartHint(hint);
  });

  let isHintAdLoading = false;
  document.getElementById('btn-hint-watch-ad')?.addEventListener('click', async () => {
    if (!pendingConfirmHint || isHintAdLoading) {
      if (!pendingConfirmHint) UIManager.toggleModal('hint-confirm-modal', false);
      return;
    }
    isHintAdLoading = true;
    const adBtnSpan = document.querySelector('#btn-hint-watch-ad span');
    const originalText = adBtnSpan ? adBtnSpan.textContent : '';
    if (adBtnSpan) adBtnSpan.textContent = '⏳ ...';

    try {
      const adRes = await AdService.showRewardedReviveAd('smart_hint');
      if (adRes.rewarded === true) {
        AnalyticsService.trackEvent('ad_rewarded_complete', { placement: 'smart_hint' });
        const hint = pendingConfirmHint;
        pendingConfirmHint = null;
        UIManager.toggleModal('hint-confirm-modal', false);

        pendingSmartHintIsFree = true;
        hintsUsed++;
        UIManager.updateHintButtonLabel(
          activeBoardMechanics ? activeBoardMechanics.freeHintsGranted : 0,
          hintsUsed,
          pendingSmartHintIsFree
        );
        persistCurrentGame();
        await applyPendingSmartHint(hint);
      } else {
        if (adRes.reason === 'offline') {
          UIManager.showToast(t('sc_toast_ad_offline'), "error");
        } else if (adRes.reason === 'web_unsupported') {
          UIManager.showToast(t('crystal_vault_web_only'), "info");
        } else {
          UIManager.showToast(t('toast_ad_failed'), "error");
        }
      }
    } finally {
      isHintAdLoading = false;
      if (adBtnSpan && originalText) adBtnSpan.textContent = originalText;
    }
  });

  // 1v1 Match Result 2x Double Reward Handler
  let isMatchDoubleRewardLoading = false;
  document.getElementById('btn-match-double-reward')?.addEventListener('click', async () => {
    if (hasClaimedMatchDoubleReward || lastMatchDoubleRewardAmount <= 0 || isMatchDoubleRewardLoading) return;
    isMatchDoubleRewardLoading = true;
    const doubleRewardBtn = document.getElementById('btn-match-double-reward');
    const doubleRewardBtnSpan = document.querySelector('#btn-match-double-reward span');
    const originalText = doubleRewardBtnSpan ? doubleRewardBtnSpan.textContent : '';
    if (doubleRewardBtnSpan) doubleRewardBtnSpan.textContent = '⏳ ...';

    try {
      const adRes = await AdService.showRewardedReviveAd('double_reward_match');
      if (adRes.rewarded === true) {
        AnalyticsService.trackEvent('ad_rewarded_complete', { placement: 'double_reward_match' });
        hasClaimedMatchDoubleReward = true;
        const extraGold = lastMatchDoubleRewardAmount;
        await UserManager.updateProgress(UserManager.getCurrentLevel(), UserManager.getGold() + extraGold);
        if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();

        const rewardEl = document.getElementById('match-result-reward');
        if (rewardEl) {
          rewardEl.innerText = `+${extraGold * 2} 🪙 (2x!)`;
        }

        if (doubleRewardBtn) {
          doubleRewardBtn.setAttribute('disabled', 'true');
          doubleRewardBtn.className = "w-full min-h-[46px] bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-subtle)] font-bold py-2.5 rounded-2xl text-xs sm:text-sm flex items-center justify-center opacity-60 pointer-events-none";
        }
        if (doubleRewardBtnSpan) {
          doubleRewardBtnSpan.textContent = t('match_btn_double_claimed');
        }

        UIManager.showToast(t('match_toast_double_success', { gold: extraGold }), "success");
      } else {
        if (adRes.reason === 'offline') {
          UIManager.showToast(t('sc_toast_ad_offline'), "error");
        } else if (adRes.reason === 'web_unsupported') {
          UIManager.showToast(t('crystal_vault_web_only'), "info");
        } else {
          UIManager.showToast(t('toast_ad_failed'), "error");
        }
      }
    } finally {
      isMatchDoubleRewardLoading = false;
      if (!hasClaimedMatchDoubleReward && doubleRewardBtnSpan && originalText) {
        doubleRewardBtnSpan.textContent = originalText;
      }
    }
  });

  // Single Player Victory 2x Double Reward Handler
  let isSingleDoubleRewardLoading = false;
  document.getElementById('btn-victory-double-reward')?.addEventListener('click', async () => {
    if (hasClaimedSingleDoubleReward || lastSingleVictoryRewardGold <= 0 || isSingleDoubleRewardLoading) return;
    isSingleDoubleRewardLoading = true;
    const doubleBtn = document.getElementById('btn-victory-double-reward');
    const doubleBtnSpan = document.querySelector('#btn-victory-double-reward span');
    const originalText = doubleBtnSpan ? doubleBtnSpan.textContent : '';
    if (doubleBtnSpan) doubleBtnSpan.textContent = '⏳ ...';

    try {
      const adRes = await AdService.showRewardedReviveAd('double_reward_single');
      if (adRes.rewarded === true) {
        AnalyticsService.trackEvent('ad_rewarded_complete', { placement: 'double_reward_single' });
        hasClaimedSingleDoubleReward = true;
        const extraGold = lastSingleVictoryRewardGold;
        await UserManager.updateProgress(UserManager.getCurrentLevel(), UserManager.getGold() + extraGold);
        if (onUpdateGoldDisplayCallback) onUpdateGoldDisplayCallback();

        const rewardEl = document.getElementById('single-victory-reward');
        if (rewardEl) {
          rewardEl.innerText = `+${extraGold * 2} 🪙 (2x!)`;
        }

        if (doubleBtn) {
          doubleBtn.setAttribute('disabled', 'true');
          doubleBtn.className = "w-full min-h-[46px] bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-subtle)] font-bold py-2.5 rounded-2xl text-xs sm:text-sm flex items-center justify-center opacity-60 pointer-events-none";
        }
        if (doubleBtnSpan) {
          doubleBtnSpan.textContent = t('single_victory_btn_claimed');
        }

        UIManager.showToast(t('single_victory_toast_double_success', { gold: extraGold }), "success");
      } else {
        if (adRes.reason === 'offline') {
          UIManager.showToast(t('sc_toast_ad_offline'), "error");
        } else if (adRes.reason === 'web_unsupported') {
          UIManager.showToast(t('crystal_vault_web_only'), "info");
        } else {
          UIManager.showToast(t('toast_ad_failed'), "error");
        }
      }
    } finally {
      isSingleDoubleRewardLoading = false;
      if (!hasClaimedSingleDoubleReward && doubleBtnSpan && originalText) {
        doubleBtnSpan.textContent = originalText;
      }
    }
  });

  document.getElementById('btn-victory-continue')?.addEventListener('click', async () => {
    UIManager.toggleModal('single-victory-modal', false);
    const duelBtn = document.getElementById('btn-victory-try-duel');
    if (duelBtn && !duelBtn.classList.contains('hidden')) {
      localStorage.setItem('sudoku_ftue_duel_prompted', '1');
    }
    await AdService.tryShowInterstitialIfEligible(UserManager.getTotalCompleted());
    if (pendingSingleVictoryOnContinue) {
      const cb = pendingSingleVictoryOnContinue;
      pendingSingleVictoryOnContinue = null;
      cb();
    }
  });

  document.getElementById('btn-victory-try-duel')?.addEventListener('click', async () => {
    localStorage.setItem('sudoku_ftue_duel_prompted', '1');
    AnalyticsService.trackEvent('ftue_duel_cta_clicked', { level: 2 });
    UIManager.toggleModal('single-victory-modal', false);
    pendingSingleVictoryOnContinue = null;

    const btnOpenMatch = document.getElementById('btn-open-match');
    if (btnOpenMatch) {
      btnOpenMatch.click();
    } else {
      UIManager.toggleModal('match-search-modal', true);
    }

    const btnQuickMatch = document.getElementById('btn-quick-online-match');
    if (btnQuickMatch) {
      btnQuickMatch.click();
    }
  });

  // Restart Game Modal Handlers
  document.getElementById('btn-restart-game')?.addEventListener('click', () => {
    if (isMatchMode) return;
    const descEl = document.getElementById('restart-modal-desc');
    if (descEl) {
      if (isCustomGameMode) {
        descEl.innerText = t('restart_modal_desc_custom');
      } else {
        descEl.innerText = t('restart_modal_desc_journey');
      }
    }
    UIManager.toggleModal('restart-game-modal', true);
  });

  const closeRestartModal = () => {
    UIManager.toggleModal('restart-game-modal', false);
  };
  document.getElementById('btn-close-restart-modal')?.addEventListener('click', closeRestartModal);
  document.getElementById('btn-cancel-restart-game')?.addEventListener('click', closeRestartModal);

  document.getElementById('btn-confirm-restart-game')?.addEventListener('click', () => {
    UIManager.toggleModal('restart-game-modal', false);
    stopTimer();
    UIManager.hideSmartHintBanner();
    clearCurrentSavedGame();

    if (!isCustomGameMode && !isMatchMode) {
      UIManager.navigate('map');
      openLevelPrepModal({
        level: currentLevelNumber,
        diff: currentDifficulty,
        variant: currentVariant,
        onConfirmStart: (selectedAbilities) => {
          startGame(currentLevelNumber, currentDifficulty, undefined, undefined, currentVariant, false, 0, selectedAbilities);
        }
      });
    } else if (isCustomGameMode) {
      startGame(currentLevelNumber, currentDifficulty, undefined, undefined, currentVariant, true, currentTimeLimitSec);
    }
  });

  document.getElementById('btn-close-crystal-repair')?.addEventListener('click', () => {
    UIManager.toggleModal('crystal-repair-modal', false);
  });

  document.getElementById('btn-repair-crystal-gold')?.addEventListener('click', async () => {
    const ok = await repairActiveCrystalWithGold();
    if (ok) {
      UIManager.toggleModal('crystal-repair-modal', false);
      if (activeRefreshFn) activeRefreshFn();
    }
  });

  document.getElementById('btn-repair-crystal-ad')?.addEventListener('click', async () => {
    const res = await AdService.showRewardedReviveAd('crystal_repair');
    if (res.rewarded) {
      repairActiveCrystalWithAd();
      UIManager.toggleModal('crystal-repair-modal', false);
      if (activeRefreshFn) activeRefreshFn();
    } else {
      UIManager.showToast(t('toast_ad_failed'), "error");
    }
  });
}

export function refreshGameLanguageUI(): void {
  const errorEl = document.getElementById('game-errors');
  const maxMistakes = activeBoardMechanics ? activeBoardMechanics.profile.maxMistakes : 3;
  if (errorEl) errorEl.innerText = t('game_errors_dynamic', { count: errors, max: maxMistakes });

  if (activeRefreshFn) {
    activeRefreshFn();
  }
}
