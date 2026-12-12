// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import {
  initPushNotifications,
  consumePendingInviteId,
  onDuelInviteTap
} from '../services/pushNotifications';

describe('Faz 4.2 FCM Push Bildirim Modülü Test Paketi', () => {
  beforeEach(() => {
    consumePendingInviteId();
  });

  it('1. Web platformunda initPushNotifications hata vermeden sessizce dönmeli', async () => {
    await expect(initPushNotifications('test-uid-123')).resolves.toBeUndefined();
  });

  it('2. consumePendingInviteId başlangıçta null dönmeli', () => {
    expect(consumePendingInviteId()).toBeNull();
  });

  it('3. onDuelInviteTap dinleyicisi eklenebilmeli ve kaldırılabilmeli', () => {
    let receivedInvite: string | null = null;
    const unsubscribe = onDuelInviteTap((inviteId) => {
      receivedInvite = inviteId;
    });

    expect(receivedInvite).toBeNull();
    expect(typeof unsubscribe).toBe('function');
    unsubscribe();
  });
});
