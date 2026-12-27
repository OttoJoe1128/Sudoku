// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UIManager } from '../ui';
import { loadBotCharactersUI } from '../controllers/arenaController';
import { countMatchSpaces } from '../controllers/game/gameCalculations';
import { changeNotifications, syncNotificationControls } from '../services/notificationPreference';
import { UserManager } from '../store/userState';
import { openPlayerProfile, setupCustomTimeButtons } from '../controllers/modalsController';

describe('Mobil pencere akışları', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    document.body.innerHTML = '<div id="app"></div>';
    UIManager.mountUI();
  });

  it('bölüm ve festival eylemlerini kaydırılan içerikten ayırır', () => {
    for (const id of ['btn-prep-start-game','btn-claim-postcard-reward']) {
      const btn = document.getElementById(id)!;
      expect(btn.closest('.modal-fixed-footer')).toBeTruthy();
      expect(btn.closest('.modal-fixed-body')).toBeNull();
    }
    expect(document.querySelector('details #prep-relics-row')).toBeTruthy();
  });

  it('arena rehberini etkin temayla gövdeye ekler', () => {
    UIManager.applyTheme('theme-ivory');
    UIManager.showRulesAndScoringModal('arena');
    expect(document.querySelector('body.theme-ivory > #rules-scoring-modal')).toBeTruthy();
    UIManager.applyTheme('theme-obsidian');
    expect(document.body.classList.contains('theme-ivory')).toBe(false);
  });

  it('üst kademeleri bot listesi ve seçili düğmeye taşır', () => {
    const render = vi.spyOn(UIManager, 'renderBotCharacters');
    for (const tier of ['uzman','usta'] as const) {
      loadBotCharactersUI(tier, vi.fn(), vi.fn());
      const bots = render.mock.calls.at(-1)![0];
      expect(bots.length).toBeGreaterThan(0);
      expect(bots.every(bot => bot.difficulty === tier)).toBe(true);
      expect(document.querySelector('.arena-diff-btn[aria-pressed=true]')?.id).toBe('btn-diff-' + tier);
    }
  });

  it('ortak Samuray köşelerini çift saymaz', () => {
    const boards = Array.from({ length: 5 }, () => Array.from({ length: 9 }, () => Array(9).fill(0)));
    expect(countMatchSpaces(boards)).toBe(369);
    boards[0][0][0] = boards[1][6][6] = 1;
    expect(countMatchSpaces(boards)).toBe(368);
    expect(countMatchSpaces([boards[0]])).toBe(80);
  });

  it('reddedilen ilk soruyu tekrarlamaz ve çan ile profili eşler', async () => {
    const result = UIManager.promptNotificationPermission('startup');
    document.getElementById('btn-notify-cancel')!.click();
    expect(await result).toBe(false);
    document.getElementById('notify-permission-modal')?.remove();
    expect(await UIManager.promptNotificationPermission('startup')).toBe(false);
    expect(document.getElementById('notify-permission-modal')).toBeNull();
    UserManager.saveNotificationsEnabled(true);
    syncNotificationControls();
    expect(document.getElementById('btn-notification-toggle')?.getAttribute('aria-pressed')).toBe('true');
    await changeNotifications(false);
    expect(document.querySelector<HTMLInputElement>('#toggle-notifications')!.checked).toBe(false);
    expect(document.getElementById('btn-notification-toggle')?.getAttribute('aria-pressed')).toBe('false');
  });

  it('profil açılışında uzak yanıtı beklemez', async () => {
    const stats = await UserManager.getUserProfileStats(undefined, true);
    vi.spyOn(UserManager, 'getUserProfileStats').mockResolvedValueOnce(stats).mockReturnValueOnce(new Promise(() => {}));
    await openPlayerProfile();
    expect(document.querySelector('#view-profile.flex')).toBeTruthy();
    document.getElementById('profile-tab-settings')!.click();
    expect(document.querySelector('#profile-panel-settings.flex')).toBeTruthy();
  });

  it('süreyi aynı tıklamada değiştirir', () => {
    setupCustomTimeButtons();
    document.getElementById('btn-custom-time-3m')!.click();
    expect(document.querySelector('.custom-time-btn[aria-pressed=true]')?.id).toBe('btn-custom-time-3m');
    expect(document.getElementById('btn-custom-usta')!.style.display).toBe('none');
    document.getElementById('btn-custom-time-no-limit')!.click();
    expect(document.getElementById('btn-custom-usta')!.style.display).toBe('');
  });
});
