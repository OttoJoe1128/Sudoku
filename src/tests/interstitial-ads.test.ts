// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import {
  AD_CONFIG,
  AdService,
  evaluateInterstitialEligibility,
  isAdsRemoved
} from '../services/adService';

describe('Görev G1.6 — Kontrollü Geçiş Reklamı (Interstitial) & Preload Koruma Kuralları Test Paketi', () => {
  beforeEach(() => {
    localStorage.clear();
    AdService.resetInterstitialStateForTests();
  });

  describe('1. Saf Kural Motoru (evaluateInterstitialEligibility)', () => {
    const baseOpts = {
      isAdsRemoved: false,
      totalCompleted: 5,
      lastRewardedAdShownAtMs: 0,
      gamesSinceLastInterstitial: 2,
      lastInterstitialShownAtMs: 0,
      isNativePlatform: true,
      isOnline: true,
      isInterstitialReady: true,
      nowMs: 1_000_000
    };

    it('Kural 1 (Ads Removed): sudoku_ads_removed true ise reklam engellenmeli', () => {
      const res = evaluateInterstitialEligibility({
        ...baseOpts,
        isAdsRemoved: true
      });
      expect(res.eligible).toBe(false);
      expect(res.reason).toBe('ads_removed');
    });

    it('Kural 2 (New User Exempt): totalCompleted < 3 ise ilk 3 oyun muaf olmalı', () => {
      const res0 = evaluateInterstitialEligibility({ ...baseOpts, totalCompleted: 0 });
      const res2 = evaluateInterstitialEligibility({ ...baseOpts, totalCompleted: 2 });
      const res3 = evaluateInterstitialEligibility({ ...baseOpts, totalCompleted: 3 });

      expect(res0.eligible).toBe(false);
      expect(res0.reason).toBe('new_user_exempt');

      expect(res2.eligible).toBe(false);
      expect(res2.reason).toBe('new_user_exempt');

      expect(res3.eligible).toBe(true);
    });

    it('Kural 3 (Rewarded Grace Period): Ödüllü reklam sonrası 90 sn geçiş reklamı engellenmeli', () => {
      const nowMs = 1_000_000;
      // 30 sn önce ödüllü reklam izlendi
      const resGrace = evaluateInterstitialEligibility({
        ...baseOpts,
        nowMs,
        lastRewardedAdShownAtMs: nowMs - 30_000
      });
      expect(resGrace.eligible).toBe(false);
      expect(resGrace.reason).toBe('rewarded_grace_period');

      // 91 sn önce izlendi -> Süre doldu, izin verilmeli
      const resPass = evaluateInterstitialEligibility({
        ...baseOpts,
        nowMs,
        lastRewardedAdShownAtMs: nowMs - 91_000
      });
      expect(resPass.eligible).toBe(true);
    });

    it('Kural 4 (Frequency Cap): En az 2 oyun arayla gösterilmeli', () => {
      const res0 = evaluateInterstitialEligibility({ ...baseOpts, gamesSinceLastInterstitial: 0 });
      const res1 = evaluateInterstitialEligibility({ ...baseOpts, gamesSinceLastInterstitial: 1 });
      const res2 = evaluateInterstitialEligibility({ ...baseOpts, gamesSinceLastInterstitial: 2 });

      expect(res0.eligible).toBe(false);
      expect(res0.reason).toBe('frequency_cap');

      expect(res1.eligible).toBe(false);
      expect(res1.reason).toBe('frequency_cap');

      expect(res2.eligible).toBe(true);
    });

    it('Kural 5 (Cooldown): En az 180 saniye (3 dk) bekleme süresi olmalı', () => {
      const nowMs = 1_000_000;
      // 60 sn önce geçiş reklamı gösterildi
      const resCooldown = evaluateInterstitialEligibility({
        ...baseOpts,
        nowMs,
        lastInterstitialShownAtMs: nowMs - 60_000
      });
      expect(resCooldown.eligible).toBe(false);
      expect(resCooldown.reason).toBe('cooldown');

      // 181 sn önce gösterildi -> İzin verilmeli
      const resPass = evaluateInterstitialEligibility({
        ...baseOpts,
        nowMs,
        lastInterstitialShownAtMs: nowMs - 181_000
      });
      expect(resPass.eligible).toBe(true);
    });

    it('Kural 6 (Not Ready): Reklam henüz hazır/yüklü değilse not_ready dönmeli', () => {
      const resNotReady = evaluateInterstitialEligibility({
        ...baseOpts,
        isInterstitialReady: false
      });
      expect(resNotReady.eligible).toBe(false);
      expect(resNotReady.reason).toBe('not_ready');
    });

    it('Tüm şartlar uygunken eligible: true dönmeli', () => {
      const res = evaluateInterstitialEligibility(baseOpts);
      expect(res.eligible).toBe(true);
    });
  });

  describe('2. AdService Yordamları & Sayaç Entegrasyonu', () => {
    it('recordCompletedGameForInterstitial sayaç değerini artırmalı', () => {
      expect(AdService.getGamesSinceLastInterstitial()).toBe(0);
      AdService.recordCompletedGameForInterstitial();
      expect(AdService.getGamesSinceLastInterstitial()).toBe(1);
      AdService.recordCompletedGameForInterstitial();
      expect(AdService.getGamesSinceLastInterstitial()).toBe(2);
    });

    it('isAdsRemoved localStorage sudoku_ads_removed kontrolü yapmalı', () => {
      expect(isAdsRemoved()).toBe(false);
      localStorage.setItem('sudoku_ads_removed', 'true');
      expect(isAdsRemoved()).toBe(true);
    });

    it('tryShowInterstitialIfEligible web ortamında çökmeden { shown: false, reason: "web_unsupported" } dönmeli', async () => {
      AdService.setGamesSinceLastInterstitialForTests(2);
      AdService.setInterstitialReadyForTests(true);

      const res = await AdService.tryShowInterstitialIfEligible(5);
      expect(res.shown).toBe(false);
      expect(res.reason).toBe('web_unsupported');
    });
  });
});
