// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { UIManager } from '../ui';
import { UserManager } from '../store/userState';
import { setLang, t, applyStaticTranslations } from '../i18n/translations';
import {
  createBoardMechanicsState,
  isCellSealed,
  applyValidMoveMechanics,
  applyMistakeMechanics,
  activateOracleEye,
  activateSealBreaker,
  computeFinalRunCrystals
} from '../engine/boardMechanics';
import {
  initLevelPrepController,
  openLevelPrepModal,
  closeLevelPrepModal
} from '../controllers/levelPrepController';
import { initAbilitiesController } from '../controllers/abilitiesController';
import { initGameController, startGame, getGameRuntimeState, handleExitGameRequest } from '../controllers/gameController';
import { initMapController } from '../controllers/mapController';

describe('Faz 3c Tahta İçi Özel Hücreler & 5 Yeteneğin Gerçek Oyun İçi Etkileri Test Paketi', () => {
  beforeEach(() => {
    localStorage.clear();
    setLang('tr');

    document.body.innerHTML = '<div id="app"></div>';
    UIManager.mountUI();
    initAbilitiesController();
    initLevelPrepController();
    initGameController();
  });

  describe('1. Mühür & Anahtar Zinciri (DOM & State)', () => {
    it('Seviye 4 (sealed_path) başlatıldığında mühürlü hücre kilitli olmalı, anahtar çözülünce açılmalı', () => {
      startGame(4, 'basit', undefined, undefined, 'classic', false);
      const state = getGameRuntimeState().boardMechanics;
      expect(state).not.toBeNull();

      if (!state) return;

      const keyCell = state.cells.find(c => c.kind === 'key');
      const sealCell = state.cells.find(c => c.kind === 'seal');

      expect(keyCell).not.toBeUndefined();
      expect(sealCell).not.toBeUndefined();

      if (keyCell && sealCell) {
        expect(isCellSealed(state, sealCell.r, sealCell.c)).toBe(true);

        // DOM Üzerinden Mühürlü Hücreye Tıkla ve Numpad Bas -> Rakam girilmemeli
        const sealIndex = sealCell.r * 9 + sealCell.c;
        const gridEl = document.getElementById('sudoku-grid');
        const sealCellEl = gridEl?.children[sealIndex] as HTMLElement;
        sealCellEl?.click();

        const numpadBtn1 = document.querySelectorAll('#numpad-grid button')[0] as HTMLElement;
        numpadBtn1?.click();

        expect(getGameRuntimeState().userBoard[sealCell.r][sealCell.c]).toBe(0);

        // Anahtar hücresini çöz
        const keyIndex = keyCell.r * 9 + keyCell.c;
        const keyCellEl = gridEl?.children[keyIndex] as HTMLElement;
        keyCellEl?.click();

        const keySol = getGameRuntimeState().currentSolution[keyCell.r][keyCell.c];
        const numpadKeyBtn = document.querySelectorAll('#numpad-grid button')[keySol - 1] as HTMLElement;
        numpadKeyBtn?.click();

        expect(isCellSealed(state, sealCell.r, sealCell.c)).toBe(false);

        // Şimdi mühürlü hücreye tıkla ve doğru rakamı bas -> Rakam girmeli
        sealCellEl?.click();
        const sealSol = getGameRuntimeState().currentSolution[sealCell.r][sealCell.c];
        const numpadSealBtn = document.querySelectorAll('#numpad-grid button')[sealSol - 1] as HTMLElement;
        numpadSealBtn?.click();

        expect(getGameRuntimeState().userBoard[sealCell.r][sealCell.c]).toBe(sealSol);
      }
    });
  });

  describe('2. Kristal Toplama, Çatlama & Kalkan Koruması', () => {
    it('Kalkan yokken hatalı hamlede kristal çatlamalı, crystal_shield takılıysa rünü korumalı', async () => {
      const puzzle = [
        [0, 2, 3, 4, 5, 6, 7, 8, 9],
        [4, 5, 6, 7, 8, 9, 1, 2, 3],
        [7, 8, 9, 1, 2, 3, 4, 5, 6],
        [2, 3, 1, 5, 6, 4, 8, 9, 7],
        [5, 6, 4, 8, 9, 7, 2, 3, 1],
        [8, 9, 7, 2, 3, 1, 5, 6, 4],
        [3, 1, 2, 6, 4, 5, 9, 7, 8],
        [6, 4, 5, 9, 7, 8, 3, 1, 2],
        [9, 7, 8, 3, 1, 2, 6, 4, 5]
      ];

      // Kalkan yokken
      const stateNoShield = createBoardMechanicsState(puzzle, 1, 'classic', []);
      const crystalCell = stateNoShield.cells.find(c => c.kind === 'crystal') || stateNoShield.cells[0];
      const mistRes1 = applyMistakeMechanics(stateNoShield, crystalCell.r, crystalCell.c);

      expect(mistRes1.crystalCracked).toBe(true);
      expect(mistRes1.crystalProtectedByShield).toBe(false);

      // Kalkan Sv.1 takılıyken
      localStorage.setItem('sudoku_crystals', '999');
      localStorage.setItem('sudoku_gold', '9999');
      await UserManager.upgradeAbility('crystal_shield'); // Sv.1

      const stateWithShield = createBoardMechanicsState(puzzle, 1, 'classic', ['crystal_shield'], UserManager.getAbilitiesState());
      const crystalCell2 = stateWithShield.cells.find(c => c.kind === 'crystal') || stateWithShield.cells[0];
      const mistRes2 = applyMistakeMechanics(stateWithShield, crystalCell2.r, crystalCell2.c);

      expect(mistRes2.crystalProtectedByShield).toBe(true);
      expect(mistRes2.crystalCracked).toBe(false);
      expect(mistRes2.newlyConsumedAbilities).toContain('crystal_shield');

      // Ardından doğru hamle yapılınca kristal toplanmalı
      const validRes = applyValidMoveMechanics(stateWithShield, crystalCell2.r, crystalCell2.c);
      expect(validRes.crystalCollected).toBe(true);
      expect(stateWithShield.crystalsEarnedInRun).toBe(1);
    });
  });

  describe('3. Sıfır İsraf Cooldown Kuralı (Hamlesiz Çıkış vs 1. Hamle)', () => {
    it('Hamle yapılmadan oyundan çıkılırsa pasif yetenekler cooldowna girmemeli', async () => {
      localStorage.setItem('sudoku_crystals', '999');
      localStorage.setItem('sudoku_gold', '9999');
      await UserManager.upgradeAbility('rhythm_bender');

      startGame(9, 'basit', undefined, undefined, 'classic', false, 0, ['rhythm_bender']);

      // Hiç hamle yapmadan çık
      await handleExitGameRequest();

      const prog = UserManager.getAbilityProgress('rhythm_bender');
      expect(prog.cooldownEndsAtMs).toBe(0);
    });

    it('1 geçerli hamle yapıldığında takılı pasif yetenekler cooldowna girmeli', async () => {
      localStorage.setItem('sudoku_crystals', '999');
      localStorage.setItem('sudoku_gold', '9999');
      await UserManager.upgradeAbility('rhythm_bender');

      const now = Date.now();
      startGame(9, 'basit', undefined, undefined, 'classic', false, 0, ['rhythm_bender']);

      const state = getGameRuntimeState().boardMechanics;
      expect(state).not.toBeNull();

      if (state) {
        const res = applyValidMoveMechanics(state, 0, 0, now);
        expect(res.newlyConsumedAbilities).toContain('rhythm_bender');
      }
    });
  });

  describe('4. Kâhin Gözü (oracle_eye) & Mühür Kırıcı (seal_breaker) Aktif Kullanımı', () => {
    it('oracle_eye çalıştırıldığında aday notlarını taramalı ve cooldowna girmeli', async () => {
      const puzzle = [
        [0, 2, 3, 4, 5, 6, 7, 8, 9],
        [4, 5, 6, 7, 8, 9, 1, 2, 3],
        [7, 8, 9, 1, 2, 3, 4, 5, 6],
        [2, 3, 1, 5, 6, 4, 8, 9, 7],
        [5, 6, 4, 8, 9, 7, 2, 3, 1],
        [8, 9, 7, 2, 3, 1, 5, 6, 4],
        [3, 1, 2, 6, 4, 5, 9, 7, 8],
        [6, 4, 5, 9, 7, 8, 3, 1, 2],
        [9, 7, 8, 3, 1, 2, 6, 4, 5]
      ];
      const state = createBoardMechanicsState(puzzle, 1, 'classic', ['oracle_eye'], { oracle_eye: { level: 1, cooldownEndsAtMs: 0 } } as any);

      const res = activateOracleEye(state, puzzle, { r: 0, c: 0 });
      expect(res.ok).toBe(true);
      expect(res.newlyConsumed).toBe(true);
      expect(res.scannedCells.length).toBeGreaterThan(0);
      expect(res.scannedCells[0].candidates).toEqual([1]);
    });

    it('seal_breaker Sv.3 mühürü kırmalı ve cooldowna girmeli', () => {
      const puzzle = Array.from({ length: 9 }, () => Array(9).fill(0));
      const state = createBoardMechanicsState(puzzle, 4, 'classic', ['seal_breaker'], { seal_breaker: { level: 3, cooldownEndsAtMs: 0 } } as any);

      const sealCell = state.cells.find(c => c.kind === 'seal');
      expect(sealCell).not.toBeUndefined();

      const res = activateSealBreaker(state, sealCell ? { r: sealCell.r, c: sealCell.c } : null);
      expect(res.ok).toBe(true);
      expect(res.newlyConsumed).toBe(true);
      expect(sealCell?.state).toBe('unlocked');
    });
  });

  describe('5. Seviye 8 (one_breath — 2 Hata Hakkı & Canlanma)', () => {
    it('Seviye 8 modifiye profili maxMistakes = 2 vermeli ve DOM göstergesi 0/2 olmalı', () => {
      startGame(8, 'basit', undefined, undefined, 'classic', false);
      const state = getGameRuntimeState().boardMechanics;
      expect(state?.profile.maxMistakes).toBe(2);

      const errorEl = document.getElementById('game-errors');
      expect(errorEl?.innerText).toContain('0/2');
    });
  });

  describe('6. Geri Dönüş & Anti-Farm Tam Zafer Döngüsü (Uçtan Uca)', () => {
    it('Bölüm sonu kristal hesaplaması kusursuz bonusu ve depar bonusunu tavan sınırı içinde vermeli', () => {
      const puzzle = Array.from({ length: 9 }, () => Array(9).fill(0));

      const stateFlawless = createBoardMechanicsState(puzzle, 6, 'classic', []);
      stateFlawless.crystalsEarnedInRun = 2;

      const totalCrystals0Errors = computeFinalRunCrystals(stateFlawless, 0, 100);
      expect(totalCrystals0Errors).toBe(4);

      const totalCrystals1Error = computeFinalRunCrystals(stateFlawless, 1, 100);
      expect(totalCrystals1Error).toBe(2);
    });

    it('Harita zaferinde Seviye 1 (basit) için +5 altın verilmeli (100 -> 105)', async () => {
      localStorage.setItem('sudoku_gold', '100');
      startGame(1, 'basit', undefined, undefined, 'classic', false);

      const state = getGameRuntimeState();
      const solution = state.currentSolution;
      const uBoard = state.userBoard;
      const iBoard = state.initialBoard;

      let emptyCells: { r: number; c: number }[] = [];
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (iBoard[r][c] === 0) {
            emptyCells.push({ r, c });
          }
        }
      }

      // Son hücre hariç tümünü doldur
      const last = emptyCells.pop()!;
      emptyCells.forEach(cell => {
        uBoard[cell.r][cell.c] = solution[cell.r][cell.c];
      });

      // Son boş hücreyi çöz
      const gridEl = document.getElementById('sudoku-grid');
      const lastCellEl = gridEl?.children[last.r * 9 + last.c] as HTMLElement;
      lastCellEl?.click();

      const lastSol = solution[last.r][last.c];
      const numpadBtn = document.querySelectorAll('#numpad-grid button')[lastSol - 1] as HTMLElement;
      numpadBtn?.click();

      await new Promise(r => setTimeout(r, 100));

      expect(UserManager.getGold()).toBe(105); // 100 + 5 (basit map base reward)
    }, 15000);
  });

  describe('7. Çift Dilli Sızıntı & Hazırlık Paneli Canlı Etkisi', () => {
    it('Hazırlık panelinde rhythm_bender seçildiğinde depar süresi canlı uzamalı', async () => {
      localStorage.setItem('sudoku_crystals', '999');
      localStorage.setItem('sudoku_gold', '9999');
      await UserManager.upgradeAbility('rhythm_bender');

      openLevelPrepModal({
        level: 9,
        diff: 'basit',
        variant: 'classic',
        onConfirmStart: () => {}
      });

      const summaryEl = document.getElementById('prep-modifiers-summary');
      expect(summaryEl?.innerText).toContain('180s');

      // rhythm_bender yeteneğini seç
      const btnBender = document.querySelector('[data-select-ability="rhythm_bender"]') as HTMLElement;
      btnBender?.click();

      expect(summaryEl?.innerText).toContain('200s');

      closeLevelPrepModal();
    });

    it('#game-mechanics-bar EN modunda Türkçe karakter, TR modunda yasaklı İngilizce kelime içermemeli', () => {
      setLang('en');
      applyStaticTranslations();

      startGame(1, 'basit', undefined, undefined, 'classic', false);

      const bar = document.getElementById('game-mechanics-bar');
      const textEn = bar?.textContent || '';
      const trCharRegex = /[ğĞşŞıİçÇöÖüÜ]/;
      expect(trCharRegex.test(textEn)).toBe(false);

      setLang('tr');
      applyStaticTranslations();

      startGame(1, 'basit', undefined, undefined, 'classic', false);
      const textTr = bar?.textContent || '';
      const forbiddenEnWords = /\b(Sealed|Cracked|Combo|Spark|Shield|Oracle|Crystal|Gold|Energy|Level|Locked|Ready|Mistake)\b/i;
      expect(forbiddenEnWords.test(textTr)).toBe(false);
    });
  });

  describe('8. Kayıtlı Oyun Mekanik & Yetenek Çubuğu Entegrasyonu (Regresyon)', () => {
    it('Kayıtlı bir harita bölümünden devam edildiğinde activeBoardMechanics ve #game-mechanics-bar aktif olmalı', async () => {
      localStorage.setItem('sudoku_crystals', '999');
      localStorage.setItem('sudoku_gold', '9999');
      await UserManager.upgradeAbility('oracle_eye');

      const savedGameRecord = {
        id: 'saved_map_classic_151',
        variant: 'classic',
        level: 151,
        diff: 'basit',
        timeElapsed: 45,
        userBoard: [
          [0, 2, 3, 4, 5, 6, 7, 8, 9],
          [4, 5, 6, 7, 8, 9, 1, 2, 3],
          [7, 8, 9, 1, 2, 3, 4, 5, 6],
          [2, 3, 1, 5, 6, 4, 8, 9, 7],
          [5, 6, 4, 8, 9, 7, 2, 3, 1],
          [8, 9, 7, 2, 3, 1, 5, 6, 4],
          [3, 1, 2, 6, 4, 5, 9, 7, 8],
          [6, 4, 5, 9, 7, 8, 3, 1, 2],
          [9, 7, 8, 3, 1, 2, 6, 4, 5]
        ],
        initialBoard: [
          [0, 2, 3, 4, 5, 6, 7, 8, 9],
          [4, 5, 6, 7, 8, 9, 1, 2, 3],
          [7, 8, 9, 1, 2, 3, 4, 5, 6],
          [2, 3, 1, 5, 6, 4, 8, 9, 7],
          [5, 6, 4, 8, 9, 7, 2, 3, 1],
          [8, 9, 7, 2, 3, 1, 5, 6, 4],
          [3, 1, 2, 6, 4, 5, 9, 7, 8],
          [6, 4, 5, 9, 7, 8, 3, 1, 2],
          [9, 7, 8, 3, 1, 2, 6, 4, 5]
        ],
        currentSolution: [
          [1, 2, 3, 4, 5, 6, 7, 8, 9],
          [4, 5, 6, 7, 8, 9, 1, 2, 3],
          [7, 8, 9, 1, 2, 3, 4, 5, 6],
          [2, 3, 1, 5, 6, 4, 8, 9, 7],
          [5, 6, 4, 8, 9, 7, 2, 3, 1],
          [8, 9, 7, 2, 3, 1, 5, 6, 4],
          [3, 1, 2, 6, 4, 5, 9, 7, 8],
          [6, 4, 5, 9, 7, 8, 3, 1, 2],
          [9, 7, 8, 3, 1, 2, 6, 4, 5]
        ],
        errors: 0
      };

      localStorage.setItem('sudoku_map_save_classic_151', JSON.stringify(savedGameRecord));

      startGame(151, 'basit', undefined, savedGameRecord, 'classic', false, 0, ['oracle_eye']);

      const state = getGameRuntimeState().boardMechanics;
      expect(state).not.toBeNull();

      const bar = document.getElementById('game-mechanics-bar');
      expect(bar?.classList.contains('hidden')).toBe(false);

      const oracleBtn = document.querySelector('[data-game-ability="oracle_eye"]');
      expect(oracleBtn).not.toBeNull();
    });
  });

  describe('9. Faz 3e Görsel Cila & Akış Düzeltmeleri Test Paketi', () => {
    it('Kayıtlı oyunda hazırlık modalı atlanıp doğrudan oyuna başlanmalı', async () => {
      let started = false;
      initMapController({
        onStartLevel: () => { started = true; },
        onBackToMenu: () => {},
        getRuleDescription: () => 'Rule'
      });

      const savedRecord = {
        id: 'saved_map_classic_151',
        variant: 'classic',
        level: 151,
        diff: 'basit',
        userBoard: Array.from({ length: 9 }, () => Array(9).fill(0)),
        initialBoard: Array.from({ length: 9 }, () => Array(9).fill(0)),
        currentSolution: Array.from({ length: 9 }, () => Array(9).fill(1)),
        errors: 0
      };
      localStorage.setItem('sudoku_map_save_classic_151', JSON.stringify(savedRecord));
      await UserManager.updateVariantLevel('classic', 151, 0);

      const startBtn = document.getElementById('btn-map-start-current');
      startBtn?.click();

      const modal = document.getElementById('level-prep-modal');
      expect(modal?.classList.contains('hidden')).toBe(true);
      expect(started).toBe(true);

      // Kaydı silince hazırlık modalı açılmalı
      localStorage.removeItem('sudoku_map_save_classic_151');
      startBtn?.click();
      expect(modal?.classList.contains('hidden')).toBe(false);

      closeLevelPrepModal();
    });

    it('Kristal hücresi bg-[var(--accent-cyan)]/10 koyu dolgu sınıfı içermemeli', () => {
      startGame(1, 'basit', undefined, undefined, 'classic', false);

      const crystalCell = document.querySelector('[data-special-cell="crystal"]');
      expect(crystalCell).not.toBeNull();
      if (crystalCell) {
        expect(crystalCell.classList.contains('bg-[var(--accent-cyan)]/10')).toBe(false);
        expect(crystalCell.innerHTML).toContain('💎');
      }
    });

    it('#btn-open-match kalkan butonu DOMda tekil olmalı ve #btn-open-saved-games sonrasında yer almalı', () => {
      const matchBtns = document.querySelectorAll('#btn-open-match');
      expect(matchBtns.length).toBe(1);

      const matchBtn = matchBtns[0] as HTMLElement;
      expect(matchBtn.querySelector('img, svg')).not.toBeNull();
      expect(matchBtn.textContent?.toUpperCase()).toContain('ARENA');

      const savedGamesBtn = document.getElementById('btn-open-saved-games');
      expect(savedGamesBtn).not.toBeNull();

      if (savedGamesBtn) {
        const compare = savedGamesBtn.compareDocumentPosition(matchBtn);
        expect(compare & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      }
    });
  });

  describe('10. Küresel Cooldown Otoritesi & Kayıt Senkronizasyonu Testleri', () => {
    it('Çık-Gir Testi: Seviye 149da oracle_eye kullanılıp çıkılınca kayıttan oracleChargesLeft: 0 olarak yüklenmeli ve (0) göstermeli', async () => {
      localStorage.setItem('sudoku_crystals', '999');
      localStorage.setItem('sudoku_gold', '9999');
      await UserManager.upgradeAbility('oracle_eye');

      startGame(149, 'basit', undefined, undefined, 'classic', false, 0, ['oracle_eye']);
      expect(getGameRuntimeState().boardMechanics?.oracleChargesLeft).toBe(1);

      const oracleBtn = document.querySelector('[data-game-ability="oracle_eye"]') as HTMLElement;
      expect(oracleBtn).not.toBeNull();
      oracleBtn.click();

      expect(getGameRuntimeState().boardMechanics?.oracleChargesLeft).toBe(0);
      expect(UserManager.getAbilityProgress('oracle_eye').cooldownEndsAtMs).toBeGreaterThan(Date.now());

      await handleExitGameRequest();

      const rawSaved = localStorage.getItem('sudoku_map_save_classic_149');
      expect(rawSaved).not.toBeNull();
      const saved149 = JSON.parse(rawSaved!);

      startGame(149, 'basit', undefined, saved149, 'classic', false, 0, ['oracle_eye']);

      expect(getGameRuntimeState().boardMechanics?.oracleChargesLeft).toBe(0);
      const oracleBtnResumed = document.querySelector('[data-game-ability="oracle_eye"]');
      expect(oracleBtnResumed?.textContent).toContain('(0)');
    });

    it('Çapraz Bölüm Küresel Cooldown Testi (151 -> 149): Seviye 149 snapshotında 1 yazsa bile 151de cooldowna girmiş yetenek 0 olmalı', async () => {
      localStorage.setItem('sudoku_crystals', '999');
      localStorage.setItem('sudoku_gold', '9999');
      await UserManager.upgradeAbility('oracle_eye');

      // Seviye 149'da oyuna başla ve henüz yetenek kullanmadan kaydet (1 hamle yaparak kaydı tutulabilir kıl)
      startGame(149, 'basit', undefined, undefined, 'classic', false, 0, ['oracle_eye']);
      expect(getGameRuntimeState().boardMechanics?.oracleChargesLeft).toBe(1);

      let emptyR = 0, emptyC = 0;
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (getGameRuntimeState().initialBoard[r][c] === 0) {
            emptyR = r; emptyC = c; break;
          }
        }
      }
      getGameRuntimeState().userBoard[emptyR][emptyC] = getGameRuntimeState().currentSolution[emptyR][emptyC];

      await handleExitGameRequest();

      const rawSaved149 = localStorage.getItem('sudoku_map_save_classic_149');
      expect(rawSaved149).not.toBeNull();
      const saved149 = JSON.parse(rawSaved149!);
      expect(saved149.mechanicsSnapshot?.oracleChargesLeft).toBe(1);

      // Ardından Seviye 151'de oracle_eye kullan (global cooldown başlasın)
      startGame(151, 'basit', undefined, undefined, 'classic', false, 0, ['oracle_eye']);
      const oracleBtn151 = document.querySelector('[data-game-ability="oracle_eye"]') as HTMLElement;
      expect(oracleBtn151).not.toBeNull();
      oracleBtn151.click();

      expect(UserManager.getAbilityProgress('oracle_eye').cooldownEndsAtMs).toBeGreaterThan(Date.now());
      await handleExitGameRequest();

      // Şimdi Seviye 149'un eski kaydına dön
      startGame(149, 'basit', undefined, saved149, 'classic', false, 0, ['oracle_eye']);

      // Eski kayıtta 1 yazsa dahi küresel cooldown aktif olduğu için 0 olmalı!
      expect(getGameRuntimeState().boardMechanics?.oracleChargesLeft).toBe(0);
      const oracleBtnResumed = document.querySelector('[data-game-ability="oracle_eye"]');
      expect(oracleBtnResumed?.textContent).toContain('(0)');
    });
  });
});
