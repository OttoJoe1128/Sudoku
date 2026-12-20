// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { UIManager } from '../ui';
import { UserManager } from '../store/userState';

describe('Evrensel Sabit Tek-Ekran Modal Mimarisi Regresyon Test Paketi', () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.innerHTML = '<div id="app"></div>';
    UIManager.mountUI();
    UserManager.initUser();
  });

  const STATIC_MODAL_IDS = [
    'auth-modal',
    'username-modal',
    'crystal-repair-modal',
    'second-chance-modal',
    'duel-exit-modal',
    'past-level-exit-modal',
    'match-result-modal',
    'view-profile',
    'avatar-gallery-modal',
    'postcard-modal',
    'streak-modal',
    'view-achievements',
    'crystal-vault-modal',
    'academy-modal',
    'abilities-modal',
    'ability-detail-modal',
    'level-prep-modal',
    'onboarding-modal',
    'match-search-modal',
    'clan-modal',
    'league-modal',
    'multiplayer-hub-modal',
    'view-shop',
    'view-leaderboard',
    'view-inbox',
    'view-saved-games',
    'hint-confirm-modal',
    'restart-game-modal',
    'single-victory-modal',
    'daily-chest-modal'
  ];

  it('1. Tüm 28 statik modal .spatial-modal-shell .modal-fixed-shell taşımalı ve dış kabukta overflow-y-auto taşımamalı', () => {
    STATIC_MODAL_IDS.forEach((modalId) => {
      const modal = document.getElementById(modalId);
      expect(modal, `${modalId} DOM içinde bulunmalı`).not.toBeNull();

      const shell = modal?.querySelector('.spatial-modal-shell');
      expect(shell, `${modalId} içinde .spatial-modal-shell bulunmalı`).not.toBeNull();
      expect(shell?.classList.contains('modal-fixed-shell'), `${modalId} kabuğu .modal-fixed-shell taşımalı`).toBe(true);
      expect(shell?.classList.contains('overflow-y-auto'), `${modalId} kabuğunda dış overflow-y-auto bulunmamalı`).toBe(false);

      const closeBtn = modal?.querySelector('.spatial-close-btn, .modal-close-btn');
      if (closeBtn) {
        const header = shell?.querySelector('.modal-fixed-header');
        expect(header, `${modalId} kapatma butonu içerdiği için .modal-fixed-header bulunmalı`).not.toBeNull();
        expect(header?.contains(closeBtn), `${modalId} kapatma butonu .modal-fixed-header içinde olmalı`).toBe(true);
      }
    });
  });

  it('2. Tüm dinamik modallar .spatial-modal-shell.modal-fixed-shell taşımalı ve dış overflow-y-auto taşımamalı', () => {
    // 1. Rules & Scoring Modal
    UIManager.showRulesAndScoringModal('arena');
    const rulesModal = document.getElementById('rules-scoring-modal');
    expect(rulesModal).not.toBeNull();
    const rulesShell = rulesModal?.querySelector('.spatial-modal-shell');
    expect(rulesShell?.classList.contains('modal-fixed-shell')).toBe(true);
    expect(rulesShell?.classList.contains('overflow-y-auto')).toBe(false);
    rulesModal?.remove();

    // 2. Gold Reward Ad Modal
    UIManager.showGoldRewardAdModal();
    const goldAdModal = document.getElementById('gold-reward-ad-modal');
    expect(goldAdModal).not.toBeNull();
    const goldAdShell = goldAdModal?.querySelector('.spatial-modal-shell');
    expect(goldAdShell?.classList.contains('modal-fixed-shell')).toBe(true);
    expect(goldAdShell?.classList.contains('overflow-y-auto')).toBe(false);
    goldAdModal?.remove();

    // 3. Bot Fallback Prompt Modal
    UIManager.renderBotFallbackPromptModal(() => {}, () => {});
    const botPromptModal = document.getElementById('bot-prompt-modal');
    expect(botPromptModal).not.toBeNull();
    const botPromptShell = botPromptModal?.querySelector('.spatial-modal-shell');
    expect(botPromptShell?.classList.contains('modal-fixed-shell')).toBe(true);
    expect(botPromptShell?.classList.contains('overflow-y-auto')).toBe(false);
    botPromptModal?.remove();

    // 4. Challenge Duration Select Modal
    UIManager.renderChallengeDurationSelectModal('TestUser', () => {});
    const durationModal = document.getElementById('challenge-duration-modal');
    expect(durationModal).not.toBeNull();
    const durationShell = durationModal?.querySelector('.spatial-modal-shell');
    expect(durationShell?.classList.contains('modal-fixed-shell')).toBe(true);
    expect(durationShell?.classList.contains('overflow-y-auto')).toBe(false);
    durationModal?.remove();
  });
});
