import { AnalyticsService } from './analyticsService';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { LocalNotificationService } from './localNotifications';
import { stopPushNotifications } from './pushNotifications';
import { UserManager } from '../store/userState';
import { t } from '../i18n/translations';

export function syncNotificationControls() {
  const enabled = UserManager.getNotificationsEnabled();
  const bell = document.getElementById('btn-notification-toggle');
  bell?.setAttribute('aria-pressed', String(enabled));
  bell?.setAttribute('aria-label', t('notification_toggle'));
  const checkbox = document.querySelector<HTMLInputElement>('#toggle-notifications');
  if (checkbox) checkbox.checked = enabled;
}

let pending: Promise<boolean> | undefined;
export function changeNotifications(enable: boolean) {
  return pending ??= applyPreference(enable).finally(() => {
    pending = undefined;
    syncNotificationControls();
  });
}

async function applyPreference(enable: boolean) {
  localStorage.setItem('sudoku_notify_prompted', '1');
  const native = Capacitor.isNativePlatform();
  try {
    const allowed = enable && (native
      ? (await PushNotifications.requestPermissions()).receive === 'granted'
      : 'Notification' in window && await Notification.requestPermission() === 'granted');
    UserManager.saveNotificationsEnabled(allowed);
    if (allowed) {
      if (native) await PushNotifications.register();
      await LocalNotificationService.rescheduleDailyReminder();
    } else {
      await LocalNotificationService.cancelDailyReminder();
      if (native && !enable) await stopPushNotifications();
    }
    AnalyticsService.trackEvent('notification_choice',{choice:allowed ? 'on' : enable ? 'denied' : 'off'});
    return allowed;
  } catch (error) {
    console.warn('Notification preference', error);
    UserManager.saveNotificationsEnabled(false);
    return false;
  }
}

// Android settings can revoke permission while the app is in the background.
// Never re-prompt or turn notifications on merely because permission is granted.
export async function reconcileNotificationPermission() {
  if (!Capacitor.isNativePlatform() || pending || !UserManager.getNotificationsEnabled()) return;
  try {
    const permission = await PushNotifications.checkPermissions();
    if (permission.receive !== 'granted' && !pending && UserManager.getNotificationsEnabled()) {
      await changeNotifications(false);
    }
  } catch { /* Preserve the user's choice on a transient bridge failure. */ }
}
