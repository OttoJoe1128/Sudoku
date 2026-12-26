// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import {
  STREAK_DAILY_REWARDS,
  getTodayStreakMilestoneInfo,
  claimTodayStreakMilestone
} from '../engine/streakRewards';
import { computeNextReminderDate, LocalNotificationService } from '../services/localNotifications';
import { UserManager } from '../store/userState';

describe('Görev G2.3 — 7 Günlük Kademeli Seri Ödülleri & Akıllı Yerel Bildirimler Test Paketi', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('1. 7 Günlük Kademeli Seri Ödülleri & Anti-Exploit', () => {
    it('1-7 gün arası ödül tablosu doğru tanımlanmalı', () => {
      expect(STREAK_DAILY_REWARDS.length).toBe(7);
      expect(STREAK_DAILY_REWARDS[0]).toEqual({ day: 1, gold: 30, crystals: 1 });
      expect(STREAK_DAILY_REWARDS[2]).toEqual({ day: 3, gold: 50, crystals: 2 });
      expect(STREAK_DAILY_REWARDS[4]).toEqual({ day: 5, gold: 80, crystals: 3 });
      expect(STREAK_DAILY_REWARDS[6]).toEqual({ day: 7, gold: 150, crystals: 5 });
    });

    it('getTodayStreakMilestoneInfo seri sayısına göre doğru döngü adımı ve ödülü vermeli', () => {
      const day1 = getTodayStreakMilestoneInfo(1);
      expect(day1.dayInCycle).toBe(1);
      expect(day1.gold).toBe(30);
      expect(day1.crystals).toBe(1);

      const day3 = getTodayStreakMilestoneInfo(3);
      expect(day3.dayInCycle).toBe(3);
      expect(day3.gold).toBe(50);
      expect(day3.crystals).toBe(2);

      const day8 = getTodayStreakMilestoneInfo(8); // 8. gün -> döngü 1. adım
      expect(day8.dayInCycle).toBe(1);
      expect(day8.gold).toBe(30);
      expect(day8.crystals).toBe(1);
    });

    it('claimTodayStreakMilestone ilk kullanımda ödül vermeli, aynı gün 2. kez alımda engellemeli (anti-exploit)', async () => {
      const initialGold = UserManager.getGold();
      const initialCrystals = UserManager.getCrystals();

      const res1 = await claimTodayStreakMilestone(3);
      expect(res1.success).toBe(true);
      expect(res1.gold).toBe(50);
      expect(res1.crystals).toBe(2);

      expect(UserManager.getGold()).toBe(initialGold + 50);
      expect(UserManager.getCrystals()).toBe(initialCrystals + 2);

      // İkinci kez aynı gün isteme
      const res2 = await claimTodayStreakMilestone(3);
      expect(res2.success).toBe(false);
      expect(res2.message).toBe('already_claimed');
    });
  });

  describe('2. Akıllı Yerel Bildirim Zamanlayıcı (computeNextReminderDate)', () => {
    it('Gece rahatsız etmeme kuralı: 23:00 zamanında hesaplama yapıldığında ertesi gün 19:30 belirlenmeli', () => {
      // 2026-03-29 23:00:00 (11 PM)
      const lateNightMs = new Date(2026, 2, 29, 23, 0, 0).getTime();
      const targetDate = computeNextReminderDate(lateNightMs);

      expect(targetDate.getHours()).toBe(19);
      expect(targetDate.getMinutes()).toBe(30);
    });

    it('Gece rahatsız etmeme kuralı: 03:00 zamanında hesaplama yapıldığında aynı gün 19:30 belirlenmeli', () => {
      // 2026-03-30 03:00:00 (3 AM)
      const earlyMorningMs = new Date(2026, 2, 30, 3, 0, 0).getTime();
      const targetDate = computeNextReminderDate(earlyMorningMs);

      expect(targetDate.getHours()).toBe(19);
      expect(targetDate.getMinutes()).toBe(30);
    });
  });

  describe('3. LocalNotificationService Fail-Silent Testleri', () => {
    it('Web/happy-dom ortamında reschedule ve cancel metotları çökmeden çalışmalı', async () => {
      await expect(LocalNotificationService.cancelDailyReminder()).resolves.not.toThrow();
      await expect(LocalNotificationService.rescheduleDailyReminder()).resolves.not.toThrow();
    });
  });
});
