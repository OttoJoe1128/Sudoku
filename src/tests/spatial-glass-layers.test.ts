// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { UIManager } from '../ui';
import { UserManager } from '../store/userState';
import { AchievementManager } from '../engine/achievements';

describe('Spatial Glass & Sinematik Bento Arayüzü — Tüm Katmanlar Entegrasyon Testi', () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.innerHTML = '<div id="app"></div>';
    UIManager.mountUI();
    UserManager.initUser();
  });

  it('1. Global Üst Kontrol Çubuğu (#global-utility-bar) tüm ekranlarda görünür ve Spatial Glass HUD olmalı', () => {
    const globalBar = document.getElementById('global-utility-bar');
    expect(globalBar).not.toBeNull();
    expect(globalBar?.classList.contains('hidden')).toBe(false);
    expect(globalBar?.className).toContain('spatial-hud-bar');

    ['menu', 'map', 'custom', 'game'].forEach((view) => {
      UIManager.navigate(view as 'menu' | 'map' | 'custom' | 'game');
      expect(globalBar?.classList.contains('hidden')).toBe(false);
    });
  });

  it('2. Harita (#view-map), Serbest Mod (#view-custom) ve Oyun (#game-view) katmanları 3 katmanlı sinematik görsellere ve Spatial Glass HUD yapısına sahip olmalı', () => {
    const mapTargetCard = document.getElementById('map-target-card');
    expect(mapTargetCard?.className).toContain('spatial-glass-card');
    expect(mapTargetCard?.querySelector('img')?.getAttribute('src')).toBe('/assets/menu/bg_map.png');
    expect(document.getElementById('btn-map-start-current')?.className).toContain('btn-3d-gold');

    const customView = document.getElementById('view-custom');
    expect(customView?.querySelector('img')?.getAttribute('src')).toBe('/assets/menu/bg_new_game.png');
    expect(customView?.querySelectorAll('.spatial-glass-card').length).toBeGreaterThanOrEqual(3);

    const matchHeaderBar = document.getElementById('match-header-bar');
    expect(matchHeaderBar?.className).toContain('spatial-glass-card');
    expect(matchHeaderBar?.querySelector('img')?.getAttribute('src')).toBe('/assets/menu/bg_arena.png');

    const hintBtn = document.getElementById('btn-hint');
    const notesBtn = document.getElementById('btn-toggle-notes');
    const undoBtn = document.getElementById('btn-undo');
    expect(hintBtn?.className).toContain('btn-3d-gold');
    expect(notesBtn?.className).toContain('spatial-glass-card');
    expect(undoBtn?.className).toContain('spatial-glass-card');
  });

  it('3. Tüm statik modallar Spatial Glass Backdrop ve Modal Shell mimarisini kullanmalı', () => {
    const modalIds = [
      'match-search-modal',
      'duel-exit-modal',
      'match-result-modal',
      'clan-modal',
      'postcard-modal',
      'league-modal',
      'level-prep-modal',
      'placement-modal',
      'placement-result-modal',
      'view-leaderboard',
      'view-achievements',
      'academy-modal',
      'abilities-modal',
      'ability-detail-modal',
      'view-shop',
      'view-profile',
      'avatar-gallery-modal',
      'auth-modal',
      'username-modal',
      'view-inbox',
      'view-saved-games',
      'streak-modal',
      'crystal-repair-modal',
      'second-chance-modal',
      'onboarding-modal'
    ];

    modalIds.forEach((id) => {
      const modalEl = document.getElementById(id);
      expect(modalEl, `${id} DOM içinde bulunmalı`).not.toBeNull();
      expect(modalEl?.className, `${id} spatial-modal-backdrop kullanmalı`).toContain('spatial-modal-backdrop');
      expect(modalEl?.querySelector('.spatial-modal-shell'), `${id} içinde .spatial-modal-shell bulunmalı`).not.toBeNull();
    });
  });

  it('4. Dinamik render edilen kartlar ve modallar Spatial Glass sınıflarıyla üretilmeli', () => {
    UIManager.renderNumpad(() => {}, new Map([[1, 5], [2, 0]]), false, 3);
    const num1 = document.querySelector('[data-numpad-num="1"]');
    const num2 = document.querySelector('[data-numpad-num="2"]');
    expect(num1?.className).toContain('spatial-glass-card');
    expect(num2?.className).toContain('opacity-30');

    UIManager.renderShop(() => {});
    expect(document.querySelector('#shop-list .spatial-glass-card')).not.toBeNull();

    const badges = AchievementManager.getAllBadgesWithStatus(5, 200, 10);
    UIManager.renderAchievements(badges, () => {});
    expect(document.querySelector('#achievements-list .spatial-glass-card')).not.toBeNull();

    UIManager.showRulesAndScoringModal('arena');
    const rulesModal = document.getElementById('rules-scoring-modal');
    expect(rulesModal?.className).toContain('spatial-modal-backdrop');
    expect(rulesModal?.querySelector('.spatial-modal-shell')).not.toBeNull();
    rulesModal?.remove();

    UIManager.renderBotFallbackPromptModal(() => {}, () => {});
    const botPrompt = document.getElementById('bot-prompt-modal');
    expect(botPrompt?.className).toContain('spatial-modal-backdrop');
    expect(botPrompt?.querySelector('.spatial-modal-shell')).not.toBeNull();
    botPrompt?.remove();
  });
});
