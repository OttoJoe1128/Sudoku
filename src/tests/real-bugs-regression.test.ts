// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { UIManager } from '../ui';
import { UserManager } from '../store/userState';
import { userStorage } from '../store/userStorage';
import { Leaderboard } from '../engine/leaderboard';
import { setLang } from '../i18n/translations';
import { clearSavedGame, getSavedGamesList, saveActiveGameRecord, getPrimaryJourneyTarget, setLastJourneyVariant } from '../controllers/saveController';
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
});
