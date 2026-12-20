import { getAnalytics, isSupported, logEvent, Analytics } from 'firebase/analytics';
import { app } from '../api/firebase';

let analyticsInstance: Analytics | null = null;
let isInitialized = false;

export const AnalyticsService = {
  async init(): Promise<boolean> {
    if (isInitialized) return !!analyticsInstance;
    isInitialized = true;
    try {
      const supported = await isSupported().catch(() => false);
      if (supported) {
        analyticsInstance = getAnalytics(app);
        return true;
      }
    } catch {
      analyticsInstance = null;
    }
    return false;
  },

  trackEvent(name: string, params?: Record<string, string | number | boolean>): void {
    try {
      if (analyticsInstance) {
        logEvent(analyticsInstance, name, params);
      }
    } catch {
      // Fail-silent, never crash the game or test runner
    }
  },

  getAnalyticsInstance(): Analytics | null {
    return analyticsInstance;
  },

  resetForTests(): void {
    analyticsInstance = null;
    isInitialized = false;
  }
};
