import { UserManager } from '../store/userState';

export interface StreakDayReward {
  day: number;
  gold: number;
  crystals: number;
}

export const STREAK_DAILY_REWARDS: StreakDayReward[] = [
  { day: 1, gold: 30, crystals: 1 },
  { day: 2, gold: 40, crystals: 1 },
  { day: 3, gold: 50, crystals: 2 },
  { day: 4, gold: 65, crystals: 2 },
  { day: 5, gold: 80, crystals: 3 },
  { day: 6, gold: 100, crystals: 3 },
  { day: 7, gold: 150, crystals: 5 }
];

export function getTodayStreakMilestoneInfo(streakCount: number): {
  dayInCycle: number;
  gold: number;
  crystals: number;
  alreadyClaimedToday: boolean;
} {
  const activeCycleStep = streakCount === 0 ? 1 : ((streakCount - 1) % 7) + 1;
  const reward = STREAK_DAILY_REWARDS.find(r => r.day === activeCycleStep) || STREAK_DAILY_REWARDS[0];
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const claimedDate = localStorage.getItem('sudoku_streak_milestone_claimed_date');
  const alreadyClaimedToday = claimedDate === todayStr;

  return {
    dayInCycle: activeCycleStep,
    gold: reward.gold,
    crystals: reward.crystals,
    alreadyClaimedToday
  };
}

export async function claimTodayStreakMilestone(streakCount: number): Promise<{
  success: boolean;
  message?: string;
  gold?: number;
  crystals?: number;
  dayInCycle?: number;
}> {
  const info = getTodayStreakMilestoneInfo(streakCount);
  if (info.alreadyClaimedToday) {
    return { success: false, message: 'already_claimed' };
  }

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  localStorage.setItem('sudoku_streak_milestone_claimed_date', todayStr);

  await UserManager.updateProgress(UserManager.getCurrentLevel(), UserManager.getGold() + info.gold);
  if (info.crystals > 0) {
    await UserManager.addCrystals(info.crystals);
  }

  return {
    success: true,
    gold: info.gold,
    crystals: info.crystals,
    dayInCycle: info.dayInCycle
  };
}
