// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UIManager } from '../ui';
import { UserManager } from '../store/userState';
import { MatchEngine, MatchState, ChallengeRequest } from '../engine/matchEngine';
import { initGameController, startGame, getGameRuntimeState } from '../controllers/gameController';
import { handleIncomingChallenge } from '../controllers/arenaController';
import { Player } from '../engine/leaderboard';
import { setLang, t } from '../i18n/translations';
import { auth } from '../api/firebase';

describe('FAZ 34 — Gerçek 2 Oyunculu Arena PvP E2E Test Paketi', () => {
  let mockMatchData: MatchState;
  let mockMatchData2Empty: MatchState;

  const getCellEl = (r: number, c: number): HTMLElement | null => {
    const cells = document.querySelectorAll('#sudoku-grid > div');
    return (cells[r * 9 + c] as HTMLElement) || null;
  };

  const clickNumpadDigit = (digit: number) => {
    const btn = document.querySelector(`[data-numpad-num="${digit}"]`) as HTMLElement;
    if (btn) {
      btn.click();
    } else {
      const numpadGrid = document.getElementById('numpad-grid');
      const numBtns = numpadGrid?.querySelectorAll('button');
      if (numBtns && numBtns[digit - 1]) {
        (numBtns[digit - 1] as HTMLElement).click();
      }
    }
  };

  const enterDigitAtCell = (r: number, c: number, digit: number) => {
    const cellEl = getCellEl(r, c);
    if (cellEl) {
      cellEl.click();
      clickNumpadDigit(digit);
    }
  };

  beforeEach(() => {
    localStorage.clear();
    setLang('tr');

    vi.spyOn(MatchEngine, 'listenMatchUpdates').mockImplementation(() => {});
    vi.spyOn(MatchEngine, 'updateProgress').mockImplementation(() => Promise.resolve());
    vi.spyOn(MatchEngine, 'notifyMatchForfeit').mockImplementation(() => Promise.resolve());

    if (auth) {
      (auth as any).currentUser = {
        uid: 'user_p1_uid',
        getIdToken: () => Promise.resolve('mock_token'),
        stsTokenManager: { accessToken: 'mock_token' }
      };
    }

    document.body.innerHTML = '<div id="app"></div>';
    UIManager.mountUI();

    initGameController({
      onUpdateGoldDisplay: () => {
        const goldEl = document.getElementById('menu-gold');
        if (goldEl) goldEl.innerText = UserManager.getGold().toString();
      }
    });

    const currentTestMatchId = 'test_match_' + Math.random().toString(36).substring(2, 9);
    mockMatchData = {
      matchId: currentTestMatchId,
      difficulty: 'basit',
      durationSec: 180,
      variant: 'classic',
      puzzle: [
        [0, 2, 3, 4, 5, 6, 7, 8, 9],
        [4, 5, 6, 7, 8, 9, 1, 2, 3],
        [7, 8, 9, 1, 2, 3, 4, 5, 6],
        [2, 3, 4, 5, 6, 7, 8, 9, 1],
        [5, 6, 7, 8, 9, 1, 2, 3, 4],
        [8, 9, 1, 2, 3, 4, 5, 6, 7],
        [3, 4, 5, 6, 7, 8, 9, 1, 2],
        [6, 7, 8, 9, 1, 2, 3, 4, 5],
        [9, 1, 2, 3, 4, 5, 6, 7, 8]
      ],
      solution: [
        [1, 2, 3, 4, 5, 6, 7, 8, 9],
        [4, 5, 6, 7, 8, 9, 1, 2, 3],
        [7, 8, 9, 1, 2, 3, 4, 5, 6],
        [2, 3, 4, 5, 6, 7, 8, 9, 1],
        [5, 6, 7, 8, 9, 1, 2, 3, 4],
        [8, 9, 1, 2, 3, 4, 5, 6, 7],
        [3, 4, 5, 6, 7, 8, 9, 1, 2],
        [6, 7, 8, 9, 1, 2, 3, 4, 5],
        [9, 1, 2, 3, 4, 5, 6, 7, 8]
      ],
      status: 'in_progress',
      player1: {
        uid: 'user_p1_uid',
        username: 'Ahmet (P1)',
        isBot: false,
        progress: 0,
        errors: 0
      },
      player2: {
        uid: 'user_p2_uid',
        username: 'Mehmet (P2)',
        isBot: false,
        progress: 0,
        errors: 0
      }
    };

    mockMatchData2Empty = {
      ...mockMatchData,
      puzzle: [
        [0, 0, 3, 4, 5, 6, 7, 8, 9],
        [4, 5, 6, 7, 8, 9, 1, 2, 3],
        [7, 8, 9, 1, 2, 3, 4, 5, 6],
        [2, 3, 4, 5, 6, 7, 8, 9, 1],
        [5, 6, 7, 8, 9, 1, 2, 3, 4],
        [8, 9, 1, 2, 3, 4, 5, 6, 7],
        [3, 4, 5, 6, 7, 8, 9, 1, 2],
        [6, 7, 8, 9, 1, 2, 3, 4, 5],
        [9, 1, 2, 3, 4, 5, 6, 7, 8]
      ]
    };
  });

  it('1. PvP İpucu Yasağı: Arena maçında #btn-hint gizli olmalı ve tıklanınca işlem yapmamalı', () => {
    const initialGold = UserManager.getGold();
    startGame(1, 'basit', mockMatchData, 'classic');

    const hintBtn = document.getElementById('btn-hint');
    expect(hintBtn).not.toBeNull();
    expect(hintBtn?.classList.contains('hidden')).toBe(true);

    if (hintBtn) {
      hintBtn.click();
    }

    expect(UserManager.getGold()).toBe(initialGold);
    const state = getGameRuntimeState();
    expect(state.userBoard[0][0]).toBe(0);
  });

  it('2. Player 2 Rakip Adı: P2 olarak girildiğinde rakip adı P1\'in adı görünmeli', () => {
    if (auth) {
      (auth as any).currentUser = { uid: 'user_p2_uid' };
    }

    startGame(1, 'basit', mockMatchData, 'classic');

    const enemyNameEl = document.getElementById('match-enemy-name');
    expect(enemyNameEl?.innerText).toContain('Ahmet (P1)');
    expect(enemyNameEl?.innerText).not.toContain('Mehmet (P2)');
  });

  it('3. Canlı Hamle Senkronu & Zafer: 2 boş hücreli tahtada ilk hamlede modal açılmamalı, son hamlede Zafer açılmalı', async () => {
    startGame(1, 'basit', mockMatchData2Empty, 'classic');

    enterDigitAtCell(0, 0, 1);
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(MatchEngine.updateProgress).toHaveBeenCalledWith(mockMatchData2Empty.matchId, true, 1, 0);

    const matchResultModal = document.getElementById('match-result-modal');
    expect(matchResultModal?.classList.contains('hidden')).toBe(true);

    enterDigitAtCell(0, 1, 2);
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(matchResultModal?.classList.contains('hidden')).toBe(false);
    const titleEl = document.getElementById('match-result-title');
    expect(titleEl?.innerText).toContain(t('match_result_win'));
  });

  it('3B. Rakip %100 Tamamlayınca Oyuncuda Yenilgi: listenMatchUpdates rakip progress = 2 bildirince Kaybettin açılmalı', async () => {
    let matchUpdateCallback: ((updated: MatchState) => void) | null = null;
    vi.mocked(MatchEngine.listenMatchUpdates).mockImplementation((matchId, cb) => {
      matchUpdateCallback = cb;
    });

    startGame(1, 'basit', mockMatchData2Empty, 'classic');

    expect(matchUpdateCallback).not.toBeNull();

    if (matchUpdateCallback) {
      await (matchUpdateCallback as any)({
        ...mockMatchData2Empty,
        player2: {
          uid: 'user_p2_uid',
          username: 'Mehmet (P2)',
          isBot: false,
          progress: 2,
          errors: 0
        }
      });
    }

    const matchResultModal = document.getElementById('match-result-modal');
    expect(matchResultModal?.classList.contains('hidden')).toBe(false);

    const titleEl = document.getElementById('match-result-title');
    expect(titleEl?.innerText).toContain(t('match_result_loss'));
  });

  it('4. 3 Hata → İkinci Şans Yok & Rakibe Bildirim: 3 hatada notifyMatchForfeit çağrılmalı ve Kaybettin açılmalı', async () => {
    startGame(1, 'basit', mockMatchData, 'classic');

    enterDigitAtCell(0, 0, 9); // Error 1
    enterDigitAtCell(0, 0, 8); // Error 2
    enterDigitAtCell(0, 0, 7); // Error 3
    await new Promise((resolve) => setTimeout(resolve, 50));

    const secondChanceModal = document.getElementById('second-chance-modal');
    expect(secondChanceModal?.classList.contains('hidden') !== false).toBe(true);

    expect(MatchEngine.notifyMatchForfeit).toHaveBeenCalledWith(mockMatchData.matchId, 'user_p1_uid', 'user_p2_uid');

    const matchResultModal = document.getElementById('match-result-modal');
    expect(matchResultModal?.classList.contains('hidden')).toBe(false);

    const titleEl = document.getElementById('match-result-title');
    expect(titleEl?.innerText).toContain(t('match_result_loss'));
  });

  it('5. Rakip Terki / Elenmesi → Anında Zafer: listenMatchUpdates forfeit bildirince zafer açılmalı', async () => {
    let matchUpdateCallback: ((updated: MatchState) => void) | null = null;
    vi.mocked(MatchEngine.listenMatchUpdates).mockImplementation((matchId, cb) => {
      matchUpdateCallback = cb;
    });

    startGame(1, 'basit', mockMatchData, 'classic');

    expect(matchUpdateCallback).not.toBeNull();

    if (matchUpdateCallback) {
      await (matchUpdateCallback as any)({
        ...mockMatchData,
        status: 'completed',
        forfeitBy: 'user_p2_uid',
        winnerUid: 'user_p1_uid'
      });
    }

    const matchResultModal = document.getElementById('match-result-modal');
    expect(matchResultModal?.classList.contains('hidden')).toBe(false);

    const titleEl = document.getElementById('match-result-title');
    expect(titleEl?.innerText).toContain(t('match_result_win'));
  });

  it('6. Süre Bitimi (durationSec): Oyuncu 1 daha fazla hücre doldurduğunda Zafer, rakip fazla doldurduğunda Yenilgi', async () => {
    // 6A: Oyuncu 1 = 1 hücre, Rakip = 0 hücre -> Zafer
    const matchData6A: MatchState = {
      ...mockMatchData2Empty,
      matchId: 'test_match_6a_' + Math.random().toString(36).substring(2, 9)
    };
    vi.useFakeTimers();
    try {
      startGame(1, 'basit', matchData6A, 'classic');

      enterDigitAtCell(0, 0, 1);
      await Promise.resolve();

      const matchResultModal = document.getElementById('match-result-modal');
      expect(matchResultModal?.classList.contains('hidden')).toBe(true);

      await vi.advanceTimersByTimeAsync(181000);

      expect(matchResultModal?.classList.contains('hidden')).toBe(false);
      const titleEl = document.getElementById('match-result-title');
      expect(titleEl?.innerText).toContain(t('match_result_win'));
    } finally {
      vi.useRealTimers();
    }

    // 6B: Oyuncu 1 = 0 hücre, Rakip = 1 hücre -> Yenilgi
    const matchData6B: MatchState = {
      ...mockMatchData2Empty,
      matchId: 'test_match_6b_' + Math.random().toString(36).substring(2, 9)
    };
    vi.useFakeTimers();
    try {
      let matchUpdateCallback: ((updated: MatchState) => void) | null = null;
      vi.mocked(MatchEngine.listenMatchUpdates).mockImplementation((matchId, cb) => {
        matchUpdateCallback = cb;
      });

      document.body.innerHTML = '<div id="app"></div>';
      UIManager.mountUI();

      startGame(1, 'basit', matchData6B, 'classic');

      if (matchUpdateCallback) {
        (matchUpdateCallback as any)({
          ...matchData6B,
          player2: {
            uid: 'user_p2_uid',
            username: 'Mehmet (P2)',
            isBot: false,
            progress: 1,
            errors: 0
          }
        });
      }

      const matchResultModal = document.getElementById('match-result-modal');
      expect(matchResultModal?.classList.contains('hidden')).toBe(true);

      await vi.advanceTimersByTimeAsync(181000);

      expect(matchResultModal?.classList.contains('hidden')).toBe(false);
      const titleEl = document.getElementById('match-result-title');
      expect(titleEl?.innerText).toContain(t('match_result_loss'));
    } finally {
      vi.useRealTimers();
    }
  });

  it('7. İki Kez Forfeit Bildirimi Gelse Bile recordDuelResult Yalnızca 1 Kez Çağrılmalı', async () => {
    const recordDuelSpy = vi.spyOn(UserManager, 'recordDuelResult');
    let matchUpdateCallback: ((updated: MatchState) => void) | null = null;
    vi.mocked(MatchEngine.listenMatchUpdates).mockImplementation((matchId, cb) => {
      matchUpdateCallback = cb;
    });

    startGame(1, 'basit', mockMatchData, 'classic');

    expect(matchUpdateCallback).not.toBeNull();

    if (matchUpdateCallback) {
      const forfeitUpdate: MatchState = {
        ...mockMatchData,
        status: 'completed',
        forfeitBy: 'user_p2_uid',
        winnerUid: 'user_p1_uid'
      };

      await (matchUpdateCallback as any)(forfeitUpdate);
      await (matchUpdateCallback as any)(forfeitUpdate);
    }

    expect(recordDuelSpy).toHaveBeenCalledTimes(1);
  });

  it('8. FAZ 47: Gelen Davet Popup Z-Index (z-[130]) Doğrulaması', () => {
    const dummyChallenge: ChallengeRequest = {
      challengeId: 'chal_test_zindex',
      fromUid: 'user_p2_uid',
      fromUsername: 'Mehmet',
      targetUid: 'user_p1_uid',
      targetUsername: 'Ahmet',
      difficulty: 'basit',
      durationSec: 180,
      variant: 'classic',
      status: 'pending'
    };

    UIManager.renderIncomingChallengePopup(dummyChallenge, () => {}, () => {});
    const popup = document.getElementById('challenge-popup');
    expect(popup).not.toBeNull();
    expect(popup?.classList.contains('z-[130]')).toBe(true);
  });

  it('8B. FAZ 47: Arena Açıkken Bildirim İzni Modalı Z-Index (z-[10000]) ve DOM Katman Doğrulaması', async () => {
    UIManager.toggleModal('match-search-modal', true);
    const arenaModal = document.getElementById('match-search-modal');
    expect(arenaModal).not.toBeNull();
    expect(arenaModal?.classList.contains('hidden')).toBe(false);

    const promptPromise = UIManager.promptNotificationPermission('duel');
    const notifyModal = document.getElementById('notify-permission-modal');

    expect(notifyModal).not.toBeNull();
    expect(notifyModal?.parentElement).toBe(document.body);
    expect(notifyModal?.classList.contains('z-[10000]')).toBe(true);

    document.getElementById('btn-notify-cancel')?.click();
    await promptPromise;
  });

  it('9. FAZ 47: Aktif PvP Maçında Gelen Davet Popup Açılmamalı ve Maç Kesilmemeli', () => {
    startGame(1, 'basit', mockMatchData, 'classic');
    expect(getGameRuntimeState().isMatchMode).toBe(true);

    const dummyChallenge: ChallengeRequest = {
      challengeId: 'chal_test_active_lock',
      fromUid: 'user_p2_uid',
      fromUsername: 'Mehmet',
      targetUid: 'user_p1_uid',
      targetUsername: 'Ahmet',
      difficulty: 'basit',
      durationSec: 180,
      variant: 'classic',
      status: 'pending'
    };

    const mockStartMatchGame = vi.fn();
    handleIncomingChallenge(dummyChallenge, mockStartMatchGame);

    const popup = document.getElementById('challenge-popup');
    expect(popup).toBeNull();
    expect(mockStartMatchGame).not.toHaveBeenCalled();
    expect(getGameRuntimeState().isMatchMode).toBe(true);
  });

  it('10. FAZ 48: Lobide Bekleyen Davette Buton "Bekleniyor ✕" Göstermeli ve İptal Callback\'i Çağrılmalı', () => {
    const mockPlayers: Player[] = [
      {
        uid: 'user_target_1',
        username: 'Zeynep',
        level: 5,
        onlineStatus: 'available',
        gold: 100
      }
    ];

    const pendingMap = new Map<string, string>();
    pendingMap.set('user_target_1', 'chal_12345');

    const onInviteClickSpy = vi.fn();
    const onCancelInviteClickSpy = vi.fn();

    document.body.innerHTML = '<div id="lobby-players-list"></div>';

    UIManager.renderLobbyPlayers(
      mockPlayers,
      onInviteClickSpy,
      pendingMap,
      onCancelInviteClickSpy
    );

    const btn = document.querySelector('.lobby-invite-btn') as HTMLButtonElement | null;
    expect(btn).not.toBeNull();
    expect(btn?.innerText).toContain(t('btn_cancel_invite'));
    expect(btn?.classList.contains('bg-rose-500/20')).toBe(true);

    btn?.click();

    expect(onInviteClickSpy).not.toHaveBeenCalled();
    expect(onCancelInviteClickSpy).toHaveBeenCalledWith(mockPlayers[0], 'chal_12345');
  });
});
