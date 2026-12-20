import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { t, getLang } from '../i18n/translations';

export const DAILY_REMINDER_ID = 1001;

export function computeNextReminderDate(nowMs: number = Date.now()): Date {
  const target = new Date(nowMs + 22 * 3600 * 1000);
  const hour = target.getHours();

  // Gece rahatsız etmeme kuralı (21:00 sonrası veya 10:00 öncesi ise ertesi gün 19:30)
  if (hour >= 21 || hour < 10) {
    const fixedTarget = new Date(target);
    if (hour >= 21) {
      fixedTarget.setDate(fixedTarget.getDate() + 1);
    }
    fixedTarget.setHours(19, 30, 0, 0);
    return fixedTarget;
  }

  return target;
}

export const LocalNotificationService = {
  async cancelDailyReminder(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    try {
      await LocalNotifications.cancel({ notifications: [{ id: DAILY_REMINDER_ID }] });
    } catch {
      // Fail-silent
    }
  },

  async rescheduleDailyReminder(nowMs: number = Date.now()): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) return false;
    try {
      const enabled = localStorage.getItem('sudoku_notifications_enabled') === 'true';
      if (!enabled) {
        await this.cancelDailyReminder();
        return false;
      }

      await this.cancelDailyReminder();

      const nextDate = computeNextReminderDate(nowMs);
      const isEn = getLang() === 'en';

      const messages = [
        {
          title: isEn ? '🔥 Keep Your Streak Alive!' : '🔥 Serin Kırılmak Üzere!',
          body: isEn ? 'Solve 1 quick Sudoku puzzle today to save your daily streak.' : 'Günlük serini korumak için bugün 1 hızlı Sudoku çöz.'
        },
        {
          title: isEn ? '🎁 Your Daily Treasure Awaits!' : '🎁 Günlük Hazinen Seni Bekliyor!',
          body: isEn ? 'Claim your daily chest rewards and free gold now!' : 'Günlük sandık ödüllerini ve ücretsiz altınlarını hemen al!'
        },
        {
          title: isEn ? '⚔️ Arena 1v1 Challenge!' : '⚔️ Arena 1v1 Düello İsteği!',
          body: isEn ? 'An opponent is ready for a quick match. Jump into the arena!' : 'Rakibin hazır! Arenaya gir ve hünerlerini göster.'
        }
      ];

      const chosen = messages[Math.floor(Math.random() * messages.length)];

      let permStatus = await LocalNotifications.checkPermissions();
      if (permStatus.display !== 'granted') {
        permStatus = await LocalNotifications.requestPermissions();
      }

      if (permStatus.display === 'granted') {
        await LocalNotifications.schedule({
          notifications: [
            {
              id: DAILY_REMINDER_ID,
              title: chosen.title,
              body: chosen.body,
              schedule: { at: nextDate }
            }
          ]
        });
        return true;
      }
    } catch {
      // Fail-silent
    }
    return false;
  }
};
