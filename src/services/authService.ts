import { requestId } from './requestId';
import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  linkWithCredential,
  sendPasswordResetEmail,
  signOut,
  deleteUser
} from 'firebase/auth';
import { doc, deleteDoc } from 'firebase/firestore';
import { auth, db } from '../api/firebase';
import { UserManager } from '../store/userState';
import { AnalyticsService } from './analyticsService';
import { stopPushNotifications } from './pushNotifications';
import { LocalNotificationService } from './localNotifications';

export function validateAuthInput(
  email: string,
  password: string
): { ok: boolean; reason?: 'invalid_email' | 'weak_password' } {
  const cleanEmail = email ? email.trim() : '';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!cleanEmail || !emailRegex.test(cleanEmail)) {
    return { ok: false, reason: 'invalid_email' };
  }

  if (!password || password.length < 6) {
    return { ok: false, reason: 'weak_password' };
  }

  return { ok: true };
}

export function getAuthAccountInfo(): {
  isSignedInWithEmail: boolean;
  email: string | null;
  uid: string | null;
} {
  const user = auth.currentUser;
  const isSignedInWithEmail = Boolean(user && !user.isAnonymous && user.email);
  return {
    isSignedInWithEmail,
    email: user ? user.email : null,
    uid: user ? user.uid : null
  };
}

export async function registerOrLinkWithEmail(
  email: string,
  password: string
): Promise<{ ok: boolean; code?: string }> {
  const v = validateAuthInput(email, password);
  if (!v.ok) return { ok: false, code: v.reason };

  const cleanEmail = email.trim();

  try {
    if (auth.currentUser && auth.currentUser.isAnonymous) {
      const cred = EmailAuthProvider.credential(cleanEmail, password);
      await linkWithCredential(auth.currentUser, cred);
    } else {
      await createUserWithEmailAndPassword(auth, cleanEmail, password);
    }

    if (!UserManager.getUsername()) {
      const fallbackName = 'Player_' + requestId().slice(0, 8);
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('sudoku_username', fallbackName);
      }
    }

    await UserManager.syncFullEconomyToCloud();

    return { ok: true };
  } catch (e: any) {
    return { ok: false, code: e?.code || 'auth/generic-error' };
  }
}

export async function loginWithEmail(
  email: string,
  password: string
): Promise<{ ok: boolean; code?: string }> {
  const v = validateAuthInput(email, password);
  if (!v.ok) return { ok: false, code: v.reason };

  const cleanEmail = email.trim();

  try {
    await signInWithEmailAndPassword(auth, cleanEmail, password);
    await UserManager.initUser();
    return { ok: true };
  } catch (e: any) {
    return { ok: false, code: e?.code || 'auth/generic-error' };
  }
}

export async function sendPasswordReset(
  email: string
): Promise<{ ok: boolean; code?: string }> {
  const cleanEmail = email ? email.trim() : '';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!cleanEmail || !emailRegex.test(cleanEmail)) {
    return { ok: false, code: 'invalid_email' };
  }

  try {
    await sendPasswordResetEmail(auth, cleanEmail);
    return { ok: true };
  } catch (e: any) {
    return { ok: false, code: e?.code || 'auth/generic-error' };
  }
}

export async function logoutAccount(): Promise<{ ok: boolean; code?: string }> {
  try {
    await stopPushNotifications().catch(() => {});
    await signOut(auth);
    return { ok: true };
  } catch (e: any) {
    return { ok: false, code: e?.code || 'auth/generic-error' };
  }
}

export async function deleteAccountPermanently(): Promise<{ ok: boolean; code?: string }> {
  if (!auth.currentUser) return { ok: false, code: 'no_user' };

  try {
    const user = auth.currentUser;
    // Avoid removing the profile before discovering a stale login.
    if (!user.isAnonymous) {
      const {authTime} = await user.getIdTokenResult(true);
      const age = Date.now() - Date.parse(authTime);
      if (!Number.isFinite(age) || age < -60000 || age > 240000) {
        return { ok: false, code: 'auth/requires-recent-login' };
      }
    }
    if (auth.currentUser?.uid !== user.uid) return {ok:false,code:'no_user'};
    await deleteDoc(doc(db, 'leaderboard', user.uid));
    await stopPushNotifications().catch(() => {});
    await deleteUser(user);
    if (typeof localStorage !== 'undefined') localStorage.clear();
    if (typeof sessionStorage !== 'undefined') sessionStorage.clear();
    await AnalyticsService.init();
    await LocalNotificationService.cancelDailyReminder();

    return { ok: true };
  } catch (e: any) {
    if (e?.code === 'auth/requires-recent-login' || String(e?.message).includes('requires-recent-login')) {
      return { ok: false, code: 'auth/requires-recent-login' };
    }
    return { ok: false, code: e?.code || 'auth/generic-error' };
  }
}
