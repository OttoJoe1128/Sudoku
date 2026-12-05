// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { UIManager } from '../ui';
import { UserManager } from '../store/userState';
import { userStorage } from '../store/userStorage';
import { Leaderboard } from '../engine/leaderboard';
import { setLang } from '../i18n/translations';
import { clearSavedGame, getSavedGamesList, saveActiveGameRecord, getPrimaryJourneyTarget, setLastJourneyVariant } from '../controllers/saveController';
import { startGame, handleExitGameRequest, getGameRuntimeState } from '../controllers/gameController';
import { ShopManager } from '../engine/shop';

describe('Faz 13 - Gerçek Hata Regresyonları & UI/Mimarisi Test Paketi', () => {
  beforeEach(() => {
    localStorage.clear();
    setLang('tr');
    document.body.innerHTML = '<div id="app"></div>';
    UIManager.mountUI();
  });

  it('1. Serbest Mod Temizliği: Serbest Mod oyunu kaydedilip clearSavedGame(true) ile silindiğinde list boşalmalı', () => {
    const validSol = [
      [1,2,3,4,5,6,7,8,9],
      [4,5,6,7,8,9,1,2,3],
      [7,8,9,1,2,3,4,5,6],
      [2,3,4,5,6,7,8,9,1],
      [5,6,7,8,9,1,2,3,4],
      [8,9,1,2,3,4,5,6,7],
      [3,4,5,6,7,8,9,1,2],
      [6,7,8,9,1,2,3,4,5],
      [9,1,2,3,4,5,6,7,8]
    ];
    const validInit = [
      [1,2,3,4,5,6,7,8,0],
      [4,5,6,7,8,9,1,2,3],
      [7,8,9,1,2,3,4,5,6],
      [2,3,4,5,6,7,8,9,1],
      [5,6,7,8,9,1,2,3,4],
      [8,9,1,2,3,4,5,6,7],
      [3,4,5,6,7,8,9,1,2],
      [6,7,8,9,1,2,3,4,5],
      [9,1,2,3,4,5,6,7,8]
    ];
    const validUser = [
      [1,2,3,4,5,6,7,8,9],
      [4,5,6,7,8,9,1,2,3],
      [7,8,9,1,2,3,4,5,6],
      [2,3,4,5,6,7,8,9,1],
      [5,6,7,8,9,1,2,3,4],
      [8,9,1,2,3,4,5,6,7],
      [3,4,5,6,7,8,9,1,2],
      [6,7,8,9,1,2,3,4,5],
      [9,1,2,3,4,5,6,7,0]
    ];

    saveActiveGameRecord({
      isMatchMode: false,
      isCustomGameMode: true,
      variant: 'classic',
      level: 1,
      diff: 'basit',
      timeElapsed: 10,
      userBoard: validUser,
      initialBoard: validInit,
      currentSolution: validSol,
      errors: 0,
      notesBoard: Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => new Set<number>()))
    });

    expect(getSavedGamesList().filter(g => g.isCustomMode).length).toBe(1);

    clearSavedGame('classic', 1, true);

    expect(getSavedGamesList().filter(g => g.isCustomMode).length).toBe(0);
  });

  it('2. Yolculuk Koruması: Serbest Mod kaydı asla Yolculuk (getPrimaryJourneyTarget) hedefini değiştirmemeli', async () => {
    // Haritada irregular 15. seviyedeyiz
    await UserManager.updateVariantLevel('irregular', 15);
    setLastJourneyVariant('irregular');

    const validSol = [
      [1,2,3,4,5,6,7,8,9],
      [4,5,6,7,8,9,1,2,3],
      [7,8,9,1,2,3,4,5,6],
      [2,3,4,5,6,7,8,9,1],
      [5,6,7,8,9,1,2,3,4],
      [8,9,1,2,3,4,5,6,7],
      [3,4,5,6,7,8,9,1,2],
      [6,7,8,9,1,2,3,4,5],
      [9,1,2,3,4,5,6,7,8]
    ];
    const validInit = [
      [1,2,3,4,5,6,7,8,0],
      [4,5,6,7,8,9,1,2,3],
      [7,8,9,1,2,3,4,5,6],
      [2,3,4,5,6,7,8,9,1],
      [5,6,7,8,9,1,2,3,4],
      [8,9,1,2,3,4,5,6,7],
      [3,4,5,6,7,8,9,1,2],
      [6,7,8,9,1,2,3,4,5],
      [9,1,2,3,4,5,6,7,8]
    ];
    const validUser = [
      [1,2,3,4,5,6,7,8,9],
      [4,5,6,7,8,9,1,2,3],
      [7,8,9,1,2,3,4,5,6],
      [2,3,4,5,6,7,8,9,1],
      [5,6,7,8,9,1,2,3,4],
      [8,9,1,2,3,4,5,6,7],
      [3,4,5,6,7,8,9,1,2],
      [6,7,8,9,1,2,3,4,5],
      [9,1,2,3,4,5,6,7,0]
    ];

    saveActiveGameRecord({
      isMatchMode: false,
      isCustomGameMode: true,
      variant: 'classic',
      level: 1,
      diff: 'basit',
      timeElapsed: 10,
      userBoard: validUser,
      initialBoard: validInit,
      currentSolution: validSol,
      errors: 0,
      notesBoard: Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => new Set<number>()))
    });

    expect(getSavedGamesList().filter(g => g.isCustomMode).length).toBe(1);

    const target = getPrimaryJourneyTarget();
    expect(target.variant).toBe('irregular');
    expect(target.level).toBe(15);
    expect(target.savedRecord).toBeUndefined(); // Serbest mod kaydını döndürmemeli
  });

  it('3. Altın Zaman Damgası & Mağaza UI: Tema satın alındığında altın senkronizasyon damgası güncellenmeli', async () => {
    userStorage.setGold(1000);
    const initialTs = userStorage.getGoldUpdatedAt();

    // Zaman geçmesi için mock
    await new Promise(r => setTimeout(r, 10));

    await ShopManager.buyItem('theme-shogun'); // price 250
    expect(UserManager.getGold()).toBe(750);
    expect(userStorage.getGoldUpdatedAt()).toBeGreaterThan(initialTs);
  });

  it('4. Sıralama Disiplin Puanı: variantScores hesaplaması çalışmalı ve DOMda 0 yerine gerçek puanı göstermeli', async () => {
    const players: any[] = [{
      uid: 'user1',
      username: 'TestUser',
      level: 1,
      gold: 100,
      variantScores: { classic: 0, irregular: 0, killer: 450, wordoku: 0, samurai: 0 },
      dominantVariant: 'killer'
    }];

    UIManager.renderLeaderboard(players, 'discipline', undefined, 'killer');

    const listEl = document.getElementById('leaderboard-list');
    expect(listEl?.innerText).toContain('450');
  });

  it('5. Faz 45: Seviye 153 oyuncusunda eski Seviye 3 kaydı (sudoku_map_save_classic_3) temizlenmeli ve saveActiveGameRecord Seviye 3 kaydetmemeli', async () => {
    await UserManager.updateVariantLevel('classic', 153);
    setLastJourneyVariant('classic');

    const validSol = Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => ((r * 3 + Math.floor(r / 3) + c) % 9) + 1));
    const validInit = validSol.map(row => [...row]);
    validInit[0][0] = 0;
    const validUser = validSol.map(row => [...row]);

    localStorage.setItem('sudoku_map_save_classic_3', JSON.stringify({
      variant: 'classic',
      level: 3,
      diff: 'basit',
      timeElapsed: 20,
      userBoard: validUser,
      initialBoard: validInit,
      currentSolution: validSol,
      errors: 0,
      notesBoard: [],
      updatedAtMs: Date.now()
    }));

    const savedList = getSavedGamesList();
    expect(savedList.find(s => s.variant === 'classic' && s.level === 3)).toBeUndefined();
    expect(localStorage.getItem('sudoku_map_save_classic_3')).toBeNull();

    saveActiveGameRecord({
      isMatchMode: false,
      isCustomGameMode: false,
      variant: 'classic',
      level: 3,
      diff: 'basit',
      timeElapsed: 30,
      userBoard: validUser,
      initialBoard: validInit,
      currentSolution: validSol,
      errors: 0,
      notesBoard: Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => new Set<number>()))
    });

    expect(localStorage.getItem('sudoku_map_save_classic_3')).toBeNull();

    const target = getPrimaryJourneyTarget();
    expect(target.variant).toBe('classic');
    expect(target.level).toBe(153);
    expect(target.savedRecord).toBeUndefined();
  });

  it('6. Faz 45: Geçmiş bölümde (Seviye 3, açık seviye 153) hamle yapıp çıkıldığında past-level-exit-modal açılmalı ve onaylanınca Seviye 3 kaydedilmemeli', async () => {
    await UserManager.updateVariantLevel('classic', 153);
    setLastJourneyVariant('classic');

    startGame(3, 'basit', undefined, undefined, 'classic', false);

    const state = getGameRuntimeState();
    if (state.userBoard && state.initialBoard) {
      state.userBoard[0][0] = 5;
    }

    const exitPromise = handleExitGameRequest();

    const modal = document.getElementById('past-level-exit-modal');
    expect(modal).not.toBeNull();
    expect(modal?.classList.contains('hidden')).toBe(false);

    const confirmBtn = document.getElementById('btn-confirm-past-exit');
    expect(confirmBtn).not.toBeNull();
    confirmBtn?.click();

    const result = await exitPromise;
    expect(result).toBe(true);

    expect(localStorage.getItem('sudoku_map_save_classic_3')).toBeNull();
  });
});
