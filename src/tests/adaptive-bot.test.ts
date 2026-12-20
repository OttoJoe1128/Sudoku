// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { computeAdaptiveBotTick, MatchEngine } from '../engine/matchEngine';

describe('Görev G2.1 — Adaptif & İnsansı Bot AI Test Paketi', () => {
  beforeEach(() => {
    MatchEngine.clearActiveMatch();
    vi.useRealTimers();
  });

  describe('1. Saf Adaptif Bot Hız Hesaplayıcı (computeAdaptiveBotTick)', () => {
    it('Zorluk seviyelerine göre doğru taban sıralama yapmalı (basit > orta > zor)', () => {
      const tickBasit = computeAdaptiveBotTick({ difficulty: 'basit', botFilled: 10, playerFilled: 10, totalEmpty: 45, randomVal: 0.5 });
      const tickOrta = computeAdaptiveBotTick({ difficulty: 'orta', botFilled: 10, playerFilled: 10, totalEmpty: 45, randomVal: 0.5 });
      const tickZor = computeAdaptiveBotTick({ difficulty: 'zor', botFilled: 10, playerFilled: 10, totalEmpty: 45, randomVal: 0.5 });

      expect(tickBasit.delayMs).toBeGreaterThan(tickOrta.delayMs);
      expect(tickOrta.delayMs).toBeGreaterThan(tickZor.delayMs);
    });

    it('Bot belirgin öndeyken (gap > 0.12) yavaşlamalı (rubber-band yavaşlama)', () => {
      // Bot: %50 (20/40), Oyuncu: %10 (4/40) -> gap = +0.40 (> 0.12)
      const tickAhead = computeAdaptiveBotTick({
        difficulty: 'orta',
        botFilled: 20,
        playerFilled: 4,
        totalEmpty: 40,
        randomVal: 0.5
      });

      // Eşit durum: Bot %25, Oyuncu %25
      const tickEqual = computeAdaptiveBotTick({
        difficulty: 'orta',
        botFilled: 10,
        playerFilled: 10,
        totalEmpty: 40,
        randomVal: 0.5
      });

      expect(tickAhead.delayMs).toBeGreaterThan(tickEqual.delayMs);
    });

    it('Bot belirgin gerideyken (gap < -0.15) hızlanmalı (rubber-band hızlanma)', () => {
      // Bot: %10 (4/40), Oyuncu: %50 (20/40) -> gap = -0.40 (< -0.15)
      const tickBehind = computeAdaptiveBotTick({
        difficulty: 'orta',
        botFilled: 4,
        playerFilled: 20,
        totalEmpty: 40,
        randomVal: 0.5
      });

      // Eşit durum: Bot %25, Oyuncu %25
      const tickEqual = computeAdaptiveBotTick({
        difficulty: 'orta',
        botFilled: 10,
        playerFilled: 10,
        totalEmpty: 40,
        randomVal: 0.5
      });

      expect(tickBehind.delayMs).toBeLessThan(tickEqual.delayMs);
    });

    it('Gecikme süresi (delayMs) alt [900ms] ve üst [9000ms] güvenlik sınırlarında kalmalı', () => {
      // Çok aşırı hızlı şartlar
      const tickFast = computeAdaptiveBotTick({
        difficulty: 'zor',
        botFilled: 0,
        playerFilled: 40,
        totalEmpty: 40,
        randomVal: 0.0
      });

      // Çok aşırı yavaş şartlar
      const tickSlow = computeAdaptiveBotTick({
        difficulty: 'basit',
        botFilled: 40,
        playerFilled: 0,
        totalEmpty: 40,
        randomVal: 0.99
      });

      expect(tickFast.delayMs).toBeGreaterThanOrEqual(900);
      expect(tickSlow.delayMs).toBeLessThanOrEqual(9000);
    });

    it('stepCells değeri 1 veya 2 olmalı', () => {
      const tickNormal = computeAdaptiveBotTick({ difficulty: 'basit', botFilled: 5, playerFilled: 5, totalEmpty: 40, randomVal: 0.5 });
      expect(tickNormal.stepCells).toBe(1);

      const tickZorBurst = computeAdaptiveBotTick({ difficulty: 'zor', botFilled: 5, playerFilled: 20, totalEmpty: 40, randomVal: 0.05 });
      expect([1, 2]).toContain(tickZorBurst.stepCells);
    });
  });

  describe('2. MatchEngine.startBotAI ve Zamanlayıcı Temizliği', () => {
    it('customSpeedMs verildiğinde sabit modda çalışmalı', async () => {
      vi.useFakeTimers();
      const progressCb = vi.fn();

      MatchEngine.startBotAI('orta', progressCb, 100);

      vi.advanceTimersByTime(250);
      expect(progressCb).toHaveBeenCalled();

      MatchEngine.clearActiveMatch();
      vi.useRealTimers();
    });

    it('adaptiveOpts verildiğinde adaptif döngü çalışmalı ve clearActiveMatch sonrası durmalı', async () => {
      vi.useFakeTimers();
      const progressCb = vi.fn();

      MatchEngine.startBotAI(
        'zor',
        progressCb,
        undefined,
        { getPlayerFilled: () => 5, getTotalEmpty: () => 30 }
      );

      vi.advanceTimersByTime(5000);
      const callCountBeforeClear = progressCb.mock.calls.length;
      expect(callCountBeforeClear).toBeGreaterThan(0);

      MatchEngine.clearActiveMatch();

      vi.advanceTimersByTime(10000);
      expect(progressCb.mock.calls.length).toBe(callCountBeforeClear);

      vi.useRealTimers();
    });
  });
});
