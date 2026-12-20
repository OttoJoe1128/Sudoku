// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UIManager } from '../ui';
import { AnalyticsService } from '../services/analyticsService';
import { setLang } from '../i18n/translations';
import { showSingleVictoryModal, startGame, initGameController } from '../controllers/gameController';

describe('Görev G2.2 — İlk 5 Dakika Oyuncu Kancası (FTUE) Test Paketi', () => {
  beforeEach(() => {
    localStorage.clear();
    setLang('tr');
    document.body.innerHTML = '<div id="app"></div>';
    UIManager.mountUI();
    initGameController();
    vi.restoreAllMocks();
  });

  describe('1. Kanca 1 — İlk Bölümlerde Kâhin Gözü FTUE Deneyimi', () => {
    it('Seviye 1 Journey maçında FTUE tamamlanmamışsa Kâhin Gözü ipucu bandı gösterilmeli', () => {
      expect(localStorage.getItem('sudoku_ftue_oracle_done')).toBeNull();

      startGame(1, 'basit', undefined, undefined, 'classic', false, 0, []);

      const banner = document.getElementById('ftue-oracle-tip');
      expect(banner).not.toBeNull();

      const oracleBtn = document.querySelector('[data-game-ability="oracle_eye"]');
      expect(oracleBtn).not.toBeNull();
      expect(oracleBtn?.classList.contains('animate-pulse')).toBe(true);
    });

    it('Kâhin Gözü kullanıldığında sudoku_ftue_oracle_done = 1 kaydedilmeli ve ipucu bandı temizlenmeli', () => {
      startGame(1, 'basit', undefined, undefined, 'classic', false, 0, []);

      const oracleBtn = document.querySelector('[data-game-ability="oracle_eye"]') as HTMLElement;
      expect(oracleBtn).not.toBeNull();
      oracleBtn.click();

      expect(localStorage.getItem('sudoku_ftue_oracle_done')).toBe('1');
      const banner = document.getElementById('ftue-oracle-tip');
      expect(banner).toBeNull();
    });
  });

  describe('2. Kanca 2 — 2. Bölüm Zaferinde 1v1 Düello Daveti', () => {
    it('showDuelInvite: true iken #btn-victory-try-duel görünür olmalı', () => {
      showSingleVictoryModal(20, 0, () => {}, { showDuelInvite: true });

      const duelBtn = document.getElementById('btn-victory-try-duel');
      expect(duelBtn).not.toBeNull();
      expect(duelBtn?.classList.contains('hidden')).toBe(false);
    });

    it('showDuelInvite: false veya parametresiz çağrıda #btn-victory-try-duel gizli olmalı', () => {
      showSingleVictoryModal(20, 0, () => {});

      const duelBtn = document.getElementById('btn-victory-try-duel');
      expect(duelBtn?.classList.contains('hidden')).toBe(true);
    });

    it('#btn-victory-try-duel tıklandığında sudoku_ftue_duel_prompted = 1 yazılmalı ve modal kapanmalı', () => {
      const spyAnalytics = vi.spyOn(AnalyticsService, 'trackEvent');

      showSingleVictoryModal(20, 0, () => {}, { showDuelInvite: true });

      const duelBtn = document.getElementById('btn-victory-try-duel');
      expect(duelBtn).not.toBeNull();
      duelBtn?.click();

      expect(localStorage.getItem('sudoku_ftue_duel_prompted')).toBe('1');
      expect(spyAnalytics).toHaveBeenCalledWith('ftue_duel_cta_clicked', { level: 2 });

      const modal = document.getElementById('single-victory-modal');
      expect(modal?.classList.contains('hidden')).toBe(true);
    });
  });
});
