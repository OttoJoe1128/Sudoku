import { Capacitor } from '@capacitor/core';
import { AdMob, RewardAdPluginEvents, InterstitialAdPluginEvents, type AdMobRevenueData } from '@capacitor-community/admob';
import { auth } from '../api/firebase';
import { SoundManager } from '../engine/soundManager';
import { AnalyticsService, adInterval } from './analyticsService';

export function getAdSsvOptions(placement?: string): { userId: string; customData: string } {
  let uid = '';
  try {
    if (auth && auth.currentUser?.uid) {
      uid = auth.currentUser.uid;
    }
  } catch {
    // ignore
  }
  if (!uid && typeof localStorage !== 'undefined') {
    uid = localStorage.getItem('sudoku_local_uid') || '';
    if (!uid) {
      uid = 'anon_' + Math.random().toString(36).substring(2, 10);
      try { localStorage.setItem('sudoku_local_uid', uid); } catch {}
    }
  }
  if (!uid) uid = 'anonymous_player';
  const customData = placement ? placement.slice(0, 64) : 'rewarded';
  return { userId: uid, customData };
}

export const AD_CONFIG = {
  USE_TEST_ADS: false,
  TEST_REWARDED_ANDROID_ID: 'ca-app-pub-3940256099942544/5224354917',
  PROD_REWARDED_ANDROID_ID: 'ca-app-pub-9186685815420341/4830997068',
  TEST_INTERSTITIAL_ANDROID_ID: 'ca-app-pub-3940256099942544/1033173712',
  PROD_INTERSTITIAL_ANDROID_ID: 'ca-app-pub-9186685815420341/4019118433',
  REVIVE_GOLD_COST: 50,
  INTERSTITIAL_MIN_COMPLETED_GAMES: 3,
  INTERSTITIAL_GAMES_INTERVAL: 2,
  INTERSTITIAL_COOLDOWN_MS: 180_000,
  INTERSTITIAL_REWARDED_GRACE_MS: 90_000
};

export function isAdsRemoved(): boolean {
  if (typeof localStorage === 'undefined') return false;
  return localStorage.getItem('sudoku_ads_removed') === 'true';
}

export function canOfferSecondChance(opts: { isMatchMode: boolean }): boolean {
  return !opts.isMatchMode;
}

export function tryGoldRevive(currentGold: number, cost: number = AD_CONFIG.REVIVE_GOLD_COST): { success: boolean; newGold: number; newErrors: number } {
  if (currentGold >= cost) {
    return { success: true, newGold: currentGold - cost, newErrors: 2 };
  }
  return { success: false, newGold: currentGold, newErrors: 3 };
}

let adsAllowed = false;
let sdkReady = false;
let activePlacement = '';
let showing = false;
const paidIds = new Set<string>();
export function recordAdValue(data: AdMobRevenueData, format: 'rewarded' | 'interstitial', placement: string) {
  if (!Number.isSafeInteger(data.valueMicros) || data.valueMicros < 0 || !/^[A-Z]{3}$/.test(data.currencyCode)) return;
  if (data.impressionId) {
    if (paidIds.has(data.impressionId)) return;
    if (paidIds.size >= 256) paidIds.delete(paidIds.values().next().value!);
    paidIds.add(data.impressionId);
  }
  AnalyticsService.trackEvent('placement_value', {
    format, placement, currency:data.currencyCode, micros:data.valueMicros, precision:data.precision
  });
}
function adState(value: boolean) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('metrics-ad',{detail:value}));
}
let isAdReady = false;
let isPreloading = false;
let lastRewardedAdShownAtMs = 0;
let lastRewardedAdErrorAtMs = 0;

let isInterstitialReady = false;
let isInterstitialPreloading = false;

function getLastInterstitialTime(): number {
  if (typeof localStorage !== 'undefined') {
    const stored = localStorage.getItem('sudoku_last_interstitial_ms');
    if (stored) return parseInt(stored, 10);
    const now = Date.now();
    localStorage.setItem('sudoku_last_interstitial_ms', now.toString());
    return now;
  }
  return Date.now();
}

let lastInterstitialShownAtMs = getLastInterstitialTime();
let lastInterstitialErrorAtMs = 0;
let gamesSinceLastInterstitial = 0;

export interface InterstitialEligibilityCheck {
  eligible: boolean;
  reason?: 'ads_removed' | 'new_user_exempt' | 'rewarded_grace_period' | 'frequency_cap' | 'cooldown' | 'offline' | 'web_unsupported' | 'not_ready';
}

export function evaluateInterstitialEligibility(opts: {
  isAdsRemoved: boolean;
  totalCompleted: number;
  lastRewardedAdShownAtMs: number;
  gamesSinceLastInterstitial: number;
  lastInterstitialShownAtMs: number;
  isNativePlatform: boolean;
  isOnline: boolean;
  interval?: number;
  isInterstitialReady: boolean;
  nowMs: number;
}): InterstitialEligibilityCheck {
  if (opts.isAdsRemoved) {
    return { eligible: false, reason: 'ads_removed' };
  }
  if (opts.totalCompleted < AD_CONFIG.INTERSTITIAL_MIN_COMPLETED_GAMES) {
    return { eligible: false, reason: 'new_user_exempt' };
  }
  if (opts.lastRewardedAdShownAtMs > 0 && opts.nowMs - opts.lastRewardedAdShownAtMs < AD_CONFIG.INTERSTITIAL_REWARDED_GRACE_MS) {
    return { eligible: false, reason: 'rewarded_grace_period' };
  }
  if (opts.gamesSinceLastInterstitial < (opts.interval ?? AD_CONFIG.INTERSTITIAL_GAMES_INTERVAL)) {
    return { eligible: false, reason: 'frequency_cap' };
  }
  if (opts.lastInterstitialShownAtMs > 0 && opts.nowMs - opts.lastInterstitialShownAtMs < AD_CONFIG.INTERSTITIAL_COOLDOWN_MS) {
    return { eligible: false, reason: 'cooldown' };
  }
  if (!opts.isOnline) {
    return { eligible: false, reason: 'offline' };
  }
  if (!opts.isNativePlatform) {
    return { eligible: false, reason: 'web_unsupported' };
  }
  if (!opts.isInterstitialReady) {
    return { eligible: false, reason: 'not_ready' };
  }
  return { eligible: true };
}

export const AdService = {
  isAdReady(): boolean {
    return isAdReady;
  },

  isInterstitialReady(): boolean {
    return isInterstitialReady;
  },

  getGamesSinceLastInterstitial(): number {
    return gamesSinceLastInterstitial;
  },

  getLastRewardedAdShownAtMs(): number {
    return lastRewardedAdShownAtMs;
  },

  getLastInterstitialShownAtMs(): number {
    return lastInterstitialShownAtMs;
  },

  recordCompletedGameForInterstitial(): void {
    gamesSinceLastInterstitial++;
  },

  resetInterstitialStateForTests(): void {
    isAdReady = false;
    isPreloading = false;
    lastRewardedAdShownAtMs = 0;
    lastRewardedAdErrorAtMs = 0;

    isInterstitialReady = false;
    isInterstitialPreloading = false;
    lastInterstitialShownAtMs = 0;
    lastInterstitialErrorAtMs = 0;
    gamesSinceLastInterstitial = 0;
  },

  setInterstitialReadyForTests(ready: boolean): void {
    isInterstitialReady = ready;
  },

  setLastRewardedAdShownAtMsForTests(ms: number): void {
    lastRewardedAdShownAtMs = ms;
  },

  setGamesSinceLastInterstitialForTests(count: number): void {
    gamesSinceLastInterstitial = count;
  },

  async preloadRewardedAd(): Promise<void> {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return;
    }
    if (!adsAllowed || !Capacitor.isNativePlatform()) {
      return;
    }
    if (isAdReady || isPreloading) {
      return;
    }
    if (Date.now() - lastRewardedAdErrorAtMs < 30_000) {
      return;
    }

    isPreloading = true;
    try {
      const adId = AD_CONFIG.USE_TEST_ADS
        ? AD_CONFIG.TEST_REWARDED_ANDROID_ID
        : AD_CONFIG.PROD_REWARDED_ANDROID_ID;

      await AdMob.prepareRewardVideoAd({
        adId,
        isTesting: AD_CONFIG.USE_TEST_ADS,
        ssv: getAdSsvOptions('preload')
      });
      isAdReady = true;
    } catch (e) {
      isAdReady = false;
      lastRewardedAdErrorAtMs = Date.now();
      console.warn("Rewarded ad preload error:", e);
    } finally {
      isPreloading = false;
    }
  },

  async preloadInterstitialIfEligible(totalCompleted: number): Promise<void> {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return;
    }
    if (!adsAllowed || !Capacitor.isNativePlatform()) {
      return;
    }
    if (isAdsRemoved()) {
      return;
    }
    if (totalCompleted < AD_CONFIG.INTERSTITIAL_MIN_COMPLETED_GAMES) {
      return;
    }
    if (isInterstitialReady || isInterstitialPreloading) {
      return;
    }
    if (Date.now() - lastInterstitialErrorAtMs < 30_000) {
      return;
    }

    isInterstitialPreloading = true;
    try {
      const adId = AD_CONFIG.USE_TEST_ADS
        ? AD_CONFIG.TEST_INTERSTITIAL_ANDROID_ID
        : AD_CONFIG.PROD_INTERSTITIAL_ANDROID_ID;

      await AdMob.prepareInterstitial({
        adId,
        isTesting: AD_CONFIG.USE_TEST_ADS
      });
      isInterstitialReady = true;
    } catch (e) {
      isInterstitialReady = false;
      lastInterstitialErrorAtMs = Date.now();
      console.warn("Interstitial ad preload error:", e);
    } finally {
      isInterstitialPreloading = false;
    }
  },

  async init(edit = false): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    adsAllowed = false;
    isAdReady = isInterstitialReady = false;
    try {
      if (edit) await AdMob.showPrivacyOptionsForm();
      let info = await AdMob.requestConsentInfo();
      if (info.status === 'REQUIRED' && info.isConsentFormAvailable) {
        document.getElementById('privacy-ads')?.classList.remove('hidden');
        info = await AdMob.showConsentForm();
      }
      document.getElementById('privacy-ads')?.classList.toggle('hidden',info.privacyOptionsRequirementStatus !== 'REQUIRED');
      if (!info.canRequestAds) return;
      if (!sdkReady) {
        await AdMob.initialize({initializeForTesting: AD_CONFIG.USE_TEST_ADS});
        sdkReady = true;
        await AdMob.addListener(RewardAdPluginEvents.AdImpression, d => recordAdValue(d,'rewarded',activePlacement || 'unknown'));
        await AdMob.addListener(InterstitialAdPluginEvents.AdImpression, d => recordAdValue(d,'interstitial','game_end'));
        await AdMob.addListener(RewardAdPluginEvents.Showed, () => AnalyticsService.trackEvent('ad_visible',{placement:activePlacement,format:'rewarded'}));
        await AdMob.addListener(InterstitialAdPluginEvents.Showed, () => AnalyticsService.trackEvent('ad_visible',{placement:'game_end',format:'interstitial'}));
      }
      adsAllowed = true;
      await this.preloadRewardedAd();
    } catch { console.warn('Ad consent or initialization unavailable'); }
  },

  async showRewardedReviveAd(placement = 'unknown'): Promise<{ rewarded: boolean; reason?: string }> {
    if (showing) return {rewarded:false,reason:'busy'};
    showing = true;
    activePlacement = placement;
    const start = performance.now();
    AnalyticsService.trackEvent('ad_request',{placement,format:'rewarded'});
    try {
      const result = await playRewarded();
      AnalyticsService.trackEvent('ad_result',{placement,format:'rewarded',
        status: result.rewarded ? 'earned' : result.reason || 'dismissed', value_ms:Math.round(performance.now()-start)});
      return result;
    } finally {
      adState(false);
      showing = false;
    }
  },

  async tryShowInterstitialIfEligible(totalCompleted: number, nowMs: number = Date.now()): Promise<{ shown: boolean; reason?: string }> {
    const isOnline = typeof navigator === 'undefined' || navigator.onLine !== false;
    const check = evaluateInterstitialEligibility({
      isAdsRemoved: isAdsRemoved(),
      totalCompleted,
      lastRewardedAdShownAtMs,
      gamesSinceLastInterstitial,
      lastInterstitialShownAtMs,
      isNativePlatform: Capacitor.isNativePlatform(),
      isOnline,
      interval:adInterval(),
      isInterstitialReady,
      nowMs
    });

    if (!check.eligible) {
      if (check.reason === 'not_ready') {
        this.preloadInterstitialIfEligible(totalCompleted).catch(() => {});
      }
      return { shown: false, reason: check.reason };
    }

    if (!adsAllowed || showing) return {shown:false,reason:'unavailable'};
    showing = true;
    AnalyticsService.trackEvent('ad_request',{format:'interstitial',placement:'game_end'});
    try {
      adState(true);
      SoundManager.pauseForBackground();
      await AdMob.showInterstitial();
      AnalyticsService.trackEvent('ad_interstitial_shown', { total_completed: totalCompleted });
      return { shown: true };
    } catch (e) {
      AnalyticsService.trackEvent('ad_result',{format:'interstitial',placement:'game_end',status:'show_failed'});
      console.warn("Interstitial ad show error:", e);
      return { shown: false, reason: 'show_failed' };
    } finally {
      showing = false;
      adState(false);
      isInterstitialReady = false;
      lastInterstitialShownAtMs = Date.now();
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('sudoku_last_interstitial_ms', lastInterstitialShownAtMs.toString());
      }
      gamesSinceLastInterstitial = 0;
      SoundManager.resumeFromBackground();
    }
  }
};

async function playRewarded(): Promise<{ rewarded:boolean; reason?:string }> {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return { rewarded: false, reason: 'offline' };
    }

    if (!Capacitor.isNativePlatform()) {
      return { rewarded: false, reason: 'web_unsupported' };
    }

    if (!adsAllowed) return {rewarded:false,reason:'privacy_or_init'};
    let isRewarded = false;
    let listener: any = null;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    try {
      listener = await AdMob.addListener(RewardAdPluginEvents.Rewarded, () => {
        isRewarded = true;
      });

      if (!isAdReady) {
        const adId = AD_CONFIG.USE_TEST_ADS
          ? AD_CONFIG.TEST_REWARDED_ANDROID_ID
          : AD_CONFIG.PROD_REWARDED_ANDROID_ID;

        const preparePromise = AdMob.prepareRewardVideoAd({
          adId,
          isTesting: AD_CONFIG.USE_TEST_ADS,
          ssv: getAdSsvOptions(activePlacement || 'rewarded')
        });

        const loadTimeoutPromise = new Promise<{ loadFailed: boolean }>((resolve) => {
          timeoutId = setTimeout(() => resolve({ loadFailed: true }), 15000);
        });

        const prepResult = await Promise.race([preparePromise, loadTimeoutPromise]);
        if (prepResult && (prepResult as any).loadFailed) {
          return { rewarded: false, reason: 'timeout' };
        }
        if (timeoutId) clearTimeout(timeoutId);
      }

      SoundManager.pauseForBackground();
      adState(true);
      await AdMob.showRewardVideoAd();

      if (isRewarded) {
        lastRewardedAdShownAtMs = Date.now();
      }

      return { rewarded: isRewarded };
    } catch (e) {
      console.warn("Ödüllü reklam gösterilemedi:", e);
      return { rewarded: false, reason: 'load_failed' };
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      if (listener && typeof listener.remove === 'function') {
        try {
          listener.remove();
        } catch {
          // ignore
        }
      }
      isAdReady = false;
      SoundManager.resumeFromBackground();
      setTimeout(() => {
        AdService.preloadRewardedAd().catch(() => {});
      }, 1000);
    }
  }
