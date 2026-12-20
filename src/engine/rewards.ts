import { UserManager } from '../store/userState';
import { t } from '../i18n/translations';

export interface DailyChestStageDef {
  stage: 1 | 2 | 3;
  gold: number;
  crystals: number;
  requiresAd: boolean;
  titleKey: string;
}

export interface DailyChestState {
  claimedStage: number;
  nextStage: 1 | 2 | 3 | null;
  isAllClaimed: boolean;
  stages: DailyChestStageDef[];
}

export const DAILY_CHEST_STAGES: DailyChestStageDef[] = [
  { stage: 1, gold: 50, crystals: 0, requiresAd: false, titleKey: 'daily_chest_stage1_title' },
  { stage: 2, gold: 75, crystals: 2, requiresAd: true, titleKey: 'daily_chest_stage2_title' },
  { stage: 3, gold: 125, crystals: 5, requiresAd: true, titleKey: 'daily_chest_stage3_title' }
];

export const Rewards = {
  getTodayKey(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  },

  getDailyChestState(): DailyChestState {
    const today = this.getTodayKey();
    if (typeof localStorage === 'undefined') {
      return { claimedStage: 0, nextStage: 1, isAllClaimed: false, stages: DAILY_CHEST_STAGES };
    }

    const savedDate = localStorage.getItem('sudoku_daily_chest_date');
    if (savedDate !== today) {
      localStorage.setItem('sudoku_daily_chest_date', today);
      const lastRewardDate = localStorage.getItem('last_reward_date');
      const initialStage = lastRewardDate === today ? 1 : 0;
      localStorage.setItem('sudoku_daily_chest_stage', initialStage.toString());
    }

    let claimedStage = parseInt(localStorage.getItem('sudoku_daily_chest_stage') || '0', 10);
    if (claimedStage === 0 && localStorage.getItem('last_reward_date') === today) {
      claimedStage = 1;
      localStorage.setItem('sudoku_daily_chest_stage', '1');
    }

    const nextStage = claimedStage >= 3 ? null : ((claimedStage + 1) as 1 | 2 | 3);
    const isAllClaimed = claimedStage >= 3;

    return {
      claimedStage,
      nextStage,
      isAllClaimed,
      stages: DAILY_CHEST_STAGES
    };
  },

  isClaimedToday(): boolean {
    const state = this.getDailyChestState();
    return state.claimedStage >= 1;
  },

  async claimReward(): Promise<{ success: boolean; amount: number; message: string }> {
    const state = this.getDailyChestState();
    if (state.claimedStage >= 1) {
      return {
        success: false,
        amount: 0,
        message: t('daily_reward_already_claimed')
      };
    }

    const today = this.getTodayKey();
    localStorage.setItem('last_reward_date', today);
    localStorage.setItem('sudoku_daily_chest_date', today);
    localStorage.setItem('sudoku_daily_chest_stage', '1');

    const currentGold = UserManager.getGold();
    const newGold = currentGold + 50;
    await UserManager.updateProgress(UserManager.getCurrentLevel(), newGold);

    return {
      success: true,
      amount: 50,
      message: t('daily_reward_success', { gold: 50 })
    };
  },

  async claimAdStage(stage: 2 | 3): Promise<{ success: boolean; gold: number; crystals: number; message: string }> {
    const state = this.getDailyChestState();
    const expectedPrevStage = stage - 1;

    if (state.claimedStage < expectedPrevStage) {
      return {
        success: false,
        gold: 0,
        crystals: 0,
        message: t('daily_chest_err_order')
      };
    }

    if (state.claimedStage >= stage) {
      return {
        success: false,
        gold: 0,
        crystals: 0,
        message: t('daily_reward_already_claimed')
      };
    }

    const stageDef = DAILY_CHEST_STAGES.find(s => s.stage === stage);
    if (!stageDef) {
      return { success: false, gold: 0, crystals: 0, message: 'Invalid stage' };
    }

    const today = this.getTodayKey();
    localStorage.setItem('sudoku_daily_chest_date', today);
    localStorage.setItem('sudoku_daily_chest_stage', stage.toString());

    if (stageDef.gold > 0) {
      const currentGold = UserManager.getGold();
      await UserManager.updateProgress(UserManager.getCurrentLevel(), currentGold + stageDef.gold);
    }

    if (stageDef.crystals > 0) {
      await UserManager.addCrystals(stageDef.crystals);
    }

    return {
      success: true,
      gold: stageDef.gold,
      crystals: stageDef.crystals,
      message: t('daily_chest_toast_success', { gold: stageDef.gold, crystals: stageDef.crystals })
    };
  }
};
