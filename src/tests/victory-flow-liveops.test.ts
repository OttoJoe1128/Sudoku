// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { UIManager } from '../ui';
import { openLeagueModal, closeLeagueModal, renderLeagueModalUI } from '../controllers/leagueController';
import { setLang } from '../i18n/translations';

describe('Faz IV — Adım 3: Zafer Akışı Pul Animasyonu & Sezonluk Ligler', () => {
  beforeEach(() => {
    localStorage.clear();
    setLang('tr');
    document.body.innerHTML = '<div id="app"></div>';
    UIManager.mountUI();
  });

  it('1. animateStampDropAndFly: Tahtada zafer pulu belirmeli ve uçuş akışı tamamlanmalı', () => {
    let completed = false;
    UIManager.animateStampDropAndFly(3, 'season_egypt_name', () => {
      completed = true;
    });

    const flyer = document.getElementById('victory-stamp-flyer');
    expect(flyer).not.toBeNull();
    expect(flyer?.textContent).toContain('#4 Pul');
  });

  it('2. Lig Modalı Kapsamı: Kalan sezon günleri ve lig sandığı ödülü render edilmeli', () => {
    openLeagueModal();

    const leagueModal = document.getElementById('league-modal');
    expect(leagueModal?.classList.contains('hidden')).toBe(false);

    const daysLabel = document.getElementById('league-season-days-label');
    expect(daysLabel).not.toBeNull();
    expect(daysLabel?.innerText).toContain('Gün Kaldı');

    const claimBtn = document.getElementById('btn-claim-league-reward');
    expect(claimBtn).not.toBeNull();

    closeLeagueModal();
    expect(leagueModal?.classList.contains('hidden')).toBe(true);
  });

  describe('3. Görev G1.4 — 2x Ödül (Double Reward) Reklam Köprüsü Unit Testleri', () => {
    it('#btn-match-double-reward zaferde görünmeli, kaybetme ve beraberlikte gizlenmeli', async () => {
      const { initGameController, showMatchResult } = await import('../controllers/gameController');
      initGameController();

      const doubleBtn = document.getElementById('btn-match-double-reward');
      expect(doubleBtn).not.toBeNull();

      // Zafer senaryosu
      showMatchResult(true, 50, 'RakipBot');
      expect(doubleBtn?.classList.contains('hidden')).toBe(false);

      // Kaybetme senaryosu
      showMatchResult(false, 0, 'RakipBot');
      expect(doubleBtn?.classList.contains('hidden')).toBe(true);

      // Beraberlik senaryosu
      showMatchResult('draw', 0, 'RakipBot');
      expect(doubleBtn?.classList.contains('hidden')).toBe(true);
    });

    it('#btn-match-double-reward reklam izlendiğinde ekstra altını tam 1 kez eklemeli (anti-exploit)', async () => {
      const { initGameController, showMatchResult } = await import('../controllers/gameController');
      const { UserManager } = await import('../store/userState');
      const { AdService } = await import('../services/adService');
      const { vi } = await import('vitest');

      localStorage.setItem('sudoku_gold', '100');
      initGameController();

      showMatchResult(true, 50, 'RakipBot');

      const doubleBtn = document.getElementById('btn-match-double-reward');
      expect(doubleBtn?.classList.contains('hidden')).toBe(false);

      // Mock AdService.showRewardedReviveAd -> { rewarded: true }
      vi.spyOn(AdService, 'showRewardedReviveAd').mockResolvedValueOnce({ rewarded: true });

      (doubleBtn as HTMLElement)?.click();
      await new Promise(r => setTimeout(r, 60));

      // 100 + 50 = 150 Altın olmalı
      expect(UserManager.getGold()).toBe(150);
      expect(doubleBtn?.getAttribute('disabled')).toBe('true');
      expect(document.getElementById('match-result-reward')?.innerText).toContain('2x!');

      // İkinci tıklamayı dene -> Anti-exploit engellemeli, altın artmamalı
      (doubleBtn as HTMLElement)?.click();
      await new Promise(r => setTimeout(r, 60));
      expect(UserManager.getGold()).toBe(150);
    });

    it('Tek oyunculu zaferde #single-victory-modal açılmalı ve reklamla 2x altın verilmeli', async () => {
      const { initGameController, startGame, showSingleVictoryModal } = await import('../controllers/gameController');
      const { UserManager } = await import('../store/userState');
      const { AdService } = await import('../services/adService');
      const { vi } = await import('vitest');

      localStorage.setItem('sudoku_gold', '100');
      initGameController();

      startGame(1, 'basit', undefined, undefined, 'classic', false);

      const victoryModal = document.getElementById('single-victory-modal');
      const doubleBtn = document.getElementById('btn-victory-double-reward');
      expect(victoryModal).not.toBeNull();

      // Zafer modalını göster
      showSingleVictoryModal(20, 1, () => {});

      expect(victoryModal?.classList.contains('hidden')).toBe(false);
      expect(doubleBtn?.classList.contains('hidden')).toBe(false);

      // Mock AdService
      vi.spyOn(AdService, 'showRewardedReviveAd').mockResolvedValueOnce({ rewarded: true });

      (doubleBtn as HTMLElement)?.click();
      await new Promise(r => setTimeout(r, 60));

      // 100 + 20 = 120 Altın olmalı
      expect(UserManager.getGold()).toBe(120);
      expect(doubleBtn?.getAttribute('disabled')).toBe('true');

      // Devam Et tıkla
      let continued = false;
      showSingleVictoryModal(20, 0, () => { continued = true; });
      (document.getElementById('btn-victory-continue') as HTMLElement)?.click();
      await new Promise(r => setTimeout(r, 60));

      expect(victoryModal?.classList.contains('hidden')).toBe(true);
      expect(continued).toBe(true);
    });
  });
});
