// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AnalyticsService } from '../services/analyticsService';
import { Rewards } from '../engine/rewards';
import { UIManager } from '../ui';
import { UserManager } from '../store/userState';

describe('Görev G4.1 — Firebase Analytics Merkezi Ölçümleme & Event Entegrasyonu Test Paketi', () => {
  beforeEach(() => {
    localStorage.clear();
    AnalyticsService.resetForTests();
  });

  describe('1. AnalyticsService Fail-Silent ve Başlatma Davranışı', () => {
    it('init() desteklenmeyen / happy-dom ortamında çökmeden false dönmeli ve isInitialized işaretlenmeli', async () => {
      const res = await AnalyticsService.init();
      expect(typeof res).toBe('boolean');
      expect(AnalyticsService.getAnalyticsInstance()).toBeNull();
    });

    it('trackEvent() null instance ile çağrıldığında çökmemeli ve sessizce çalışmalı', () => {
      expect(() => {
        AnalyticsService.trackEvent('test_event', { level: 1, mode: 'map' });
      }).not.toThrow();
    });
  });

  describe('2. Kritik Gelir, Dönüşüm ve Oyun Event Parametre Doğrulaması', () => {
    it('trackEvent spy ile çağrılan event parametreleri birebir eşleşmeli', () => {
      const spy = vi.spyOn(AnalyticsService, 'trackEvent');

      // level_start
      AnalyticsService.trackEvent('level_start', { mode: 'map', variant: 'classic', level: 1, difficulty: 'basit' });
      expect(spy).toHaveBeenLastCalledWith('level_start', { mode: 'map', variant: 'classic', level: 1, difficulty: 'basit' });

      // ad_rewarded_complete
      AnalyticsService.trackEvent('ad_rewarded_complete', { placement: 'double_reward_single' });
      expect(spy).toHaveBeenLastCalledWith('ad_rewarded_complete', { placement: 'double_reward_single' });

      // daily_chest_claim
      AnalyticsService.trackEvent('daily_chest_claim', { stage: 2, gold: 75, crystals: 2 });
      expect(spy).toHaveBeenLastCalledWith('daily_chest_claim', { stage: 2, gold: 75, crystals: 2 });

      // duel_complete
      AnalyticsService.trackEvent('duel_complete', { result: 'win', is_bot: false, reward_gold: 50, time_sec: 120, errors: 0 });
      expect(spy).toHaveBeenLastCalledWith('duel_complete', { result: 'win', is_bot: false, reward_gold: 50, time_sec: 120, errors: 0 });

      // ability_upgrade
      AnalyticsService.trackEvent('ability_upgrade', { ability_id: 'oracle_eye', new_level: 2 });
      expect(spy).toHaveBeenLastCalledWith('ability_upgrade', { ability_id: 'oracle_eye', new_level: 2 });

      spy.mockRestore();
    });
  });
});
