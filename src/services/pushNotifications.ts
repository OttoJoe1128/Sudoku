import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../api/firebase';

let initialized = false;
let activeUid: string | null = null;
let currentFcmToken: string | null = null;
let pendingInviteId: string | null = null;
const duelInviteCallbacks: Array<(inviteId: string) => void> = [];

async function saveTokenToFirestore(uid: string, token: string) {
  try {
    await setDoc(
      doc(db, 'users', uid),
      {
        fcmToken: token,
        fcmUpdatedAt: serverTimestamp()
      },
      { merge: true }
    );
  } catch (e) {
    console.warn('FCM token kaydetme hatasi:', e);
  }
}

export async function initPushNotifications(uid: string): Promise<void> {
  activeUid = uid;

  if (!Capacitor.isNativePlatform()) {
    return;
  }

  if (enabled() && currentFcmToken && activeUid) {
    saveTokenToFirestore(activeUid, currentFcmToken);
  }

  if (initialized) return;
  initialized = true;

  try {
    await PushNotifications.createChannel({
      id: 'duel_invites',
      name: '1v1 Düello Davetleri',
      importance: 5,
      visibility: 1,
      sound: 'default',
      vibration: true
    });

    await PushNotifications.addListener('registration', (token) => {
      if (!enabled()) return;
      currentFcmToken = token.value;
      if (activeUid) {
        saveTokenToFirestore(activeUid, currentFcmToken);
      }
    });

    await PushNotifications.addListener('registrationError', (err) => {
      console.warn('Push registration error:', err);
    });

    await PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
      const inviteId = action.notification.data?.inviteId;
      if (inviteId && typeof inviteId === 'string') {
        pendingInviteId = inviteId;
        duelInviteCallbacks.forEach((cb) => cb(inviteId));
      }
    });

    const permStatus = await PushNotifications.checkPermissions();

    if (enabled() && permStatus.receive === 'granted') {
      await PushNotifications.register();
    }
  } catch (e) {
    console.warn('PushNotifications init hatasi:', e);
  }
}

export function consumePendingInviteId(): string | null {
  const id = pendingInviteId;
  pendingInviteId = null;
  return id;
}

export function onDuelInviteTap(cb: (inviteId: string) => void): () => void {
  duelInviteCallbacks.push(cb);
  return () => {
    const idx = duelInviteCallbacks.indexOf(cb);
    if (idx !== -1) {
      duelInviteCallbacks.splice(idx, 1);
    }
  };
}

function enabled() {
  return localStorage.getItem('sudoku_notifications_enabled') === 'true';
}

export async function stopPushNotifications() {
  currentFcmToken = null;
  pendingInviteId = null;
  if (Capacitor.isNativePlatform()) await PushNotifications.unregister();
}
