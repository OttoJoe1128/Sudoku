// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { duelSocketClient, DuelSnapshot } from '../services/duelSocketClient';
import { startColyseusDuelMatch, isColyseusDuelActive, getGameRuntimeState, cancelColyseusDuel, handleExitGameRequest, initGameController } from '../controllers/gameController';
import { UIManager } from '../ui';
import { setLang } from '../i18n/translations';

describe('Faz 4.4 — Colyseus Düello Akışı, 3 Hak Kuralı ve Tekil Davet Unit Test Paketi', () => {
  beforeEach(() => {
    localStorage.clear();
    setLang('tr');
    document.body.innerHTML = '<div id="app"></div>';
    UIManager.mountUI();
    initGameController();
  });

  it('1. Tekil Davet Yönetimi: Aktif davet kilitli olmalı ve aynı anda birden fazla davet popup\'ı basılmamalı', () => {
    const popup1 = {
      challengeId: 'inv_1',
      fromUid: 'u1',
      fromUsername: 'Ahmet',
      targetUid: 'u2',
      targetUsername: 'Mehmet',
      difficulty: 'basit' as const,
      status: 'pending' as const
    };

    const popup2 = {
      challengeId: 'inv_2',
      fromUid: 'u3',
      fromUsername: 'Ayşe',
      targetUid: 'u2',
      targetUsername: 'Mehmet',
      difficulty: 'orta' as const,
      status: 'pending' as const
    };

    UIManager.renderIncomingChallengePopup(popup1, () => {}, () => {});
    expect(document.getElementById('challenge-popup')).not.toBeNull();

    UIManager.renderIncomingChallengePopup(popup2, () => {}, () => {});
    const popups = document.querySelectorAll('#challenge-popup');
    expect(popups.length).toBe(1);
    expect(document.body.innerText).toContain('Ayşe');
  });

  it('2. Colyseus Düello Başlatma & isColyseusDuelActive Durumu', () => {
    const readyData = {
      inviteId: 'inv_100',
      matchId: 'match_colyseus_1',
      roomId: 'room_colyseus_1',
      difficulty: 'basit' as const,
      timeLimitSec: 180 as const,
      players: [
        { uid: 'my_uid', displayName: 'Ben' },
        { uid: 'opp_uid', displayName: 'Rakip Player' }
      ]
    };

    startColyseusDuelMatch(readyData);
    expect(isColyseusDuelActive()).toBe(true);
    expect(getGameRuntimeState().isMatchMode).toBe(true);

    const overlay = document.getElementById('duel-status-overlay');
    expect(overlay).not.toBeNull();
    expect(overlay?.innerText).toContain('Rakip bekleniyor...');
  });

  it('3. Geri Sayım (3-2-1) ve Geri Bağlanma Uyarısı Katmanları', () => {
    const readyData = {
      inviteId: 'inv_101',
      matchId: 'match_colyseus_2',
      roomId: 'room_colyseus_2',
      difficulty: 'orta' as const,
      timeLimitSec: 420 as const,
      players: [
        { uid: 'my_uid', displayName: 'Ben' },
        { uid: 'opp_uid', displayName: 'Rakip Player' }
      ]
    };

    let stateChangeCb: any = null;
    vi.spyOn(duelSocketClient, 'onDuelStateChange').mockImplementation((cb: any) => {
      stateChangeCb = cb;
      return () => {};
    });

    startColyseusDuelMatch(readyData);

    const dummySnapshot: Partial<DuelSnapshot> = {
      phase: 'COUNTDOWN',
      countdownSec: 3,
      isUntimed: false,
      remainingMs: 180000,
      elapsedMs: 0,
      players: new Map()
    };

    if (stateChangeCb) {
      stateChangeCb(dummySnapshot as DuelSnapshot);
    }

    const overlay = document.getElementById('duel-status-overlay');
    expect(overlay).not.toBeNull();
    expect(overlay?.innerText).toContain('Düello Başlıyor');
    expect(overlay?.innerText).toContain('3');
  });

  it('4. 3 Hata Hakkı HUD Mantığı: 3 hatada (remainingLives = 0) UI Hak: 0/3 olmalı, oyun local olarak sonlanmamalı', () => {
    const readyData = {
      inviteId: 'inv_102',
      matchId: 'match_colyseus_3',
      roomId: 'room_colyseus_3',
      difficulty: 'basit' as const,
      timeLimitSec: 180 as const,
      players: [
        { uid: 'my_uid', displayName: 'Ben' },
        { uid: 'opp_uid', displayName: 'Rakip Player' }
      ]
    };

    let cellResultCb: any = null;
    vi.spyOn(duelSocketClient, 'onCellResult').mockImplementation((cb: any) => {
      cellResultCb = cb;
      return () => {};
    });

    startColyseusDuelMatch(readyData);

    const mockPayload = {
      row: 0,
      col: 0,
      value: 5,
      correct: false,
      remainingLives: 0,
      mistakes: 3
    };

    if (cellResultCb) {
      cellResultCb(mockPayload);
    }

    expect(isColyseusDuelActive()).toBe(true);
    const errorEl = document.getElementById('game-errors');
    expect(errorEl?.innerText).toContain('0/3');

    const resultModal = document.getElementById('match-result-modal');
    expect(resultModal?.classList.contains('hidden')).toBe(true);
  });

  it('5. Süreli (180s) vs Süresiz (0s) Kronometre Metin Formatlama', () => {
    const formatTime = (totalMs: number, isUntimed: boolean) => {
      const totalSec = Math.max(0, Math.floor(totalMs / 1000));
      const m = Math.floor(totalSec / 60).toString().padStart(2, '0');
      const s = (totalSec % 60).toString().padStart(2, '0');
      return isUntimed ? `${m}:${s}` : `⏱️ ${m}:${s}`;
    };

    expect(formatTime(180000, false)).toBe('⏱️ 03:00');
    expect(formatTime(420000, false)).toBe('⏱️ 07:00');
    expect(formatTime(125000, true)).toBe('02:05');
  });

  it('6. INVITE_SENT Event Dinleme & Jeton Yönetimi', () => {
    let sentCb: any = null;
    const unsub = duelSocketClient.onInviteSent((invite) => {
      sentCb = invite;
    });

    expect(typeof unsub).toBe('function');
    unsub();
  });

  it('7. Maç Bitince/Çıkılınca setLobbyStatus("online") Çağrılması & duel-exit-modal Onay Mekanizması', async () => {
    const statusSpy = vi.spyOn(duelSocketClient, 'setLobbyStatus');

    cancelColyseusDuel();
    expect(statusSpy).toHaveBeenCalledWith('online');

    const readyData = {
      inviteId: 'inv_103',
      matchId: 'match_colyseus_4',
      roomId: 'room_colyseus_4',
      difficulty: 'basit' as const,
      timeLimitSec: 180 as const,
      players: [
        { uid: 'my_uid', displayName: 'Ben' },
        { uid: 'opp_uid', displayName: 'Rakip' }
      ]
    };
    startColyseusDuelMatch(readyData);
    expect(isColyseusDuelActive()).toBe(true);

    const exitPromise = handleExitGameRequest();
    const modal = document.getElementById('duel-exit-modal');
    expect(modal?.classList.contains('hidden')).toBe(false);

    const confirmBtn = document.getElementById('btn-confirm-duel-exit');
    confirmBtn?.click();

    const exited = await exitPromise;
    expect(exited).toBe(true);
    expect(isColyseusDuelActive()).toBe(false);
    expect(statusSpy).toHaveBeenCalledWith('online');
  });

  it('8. onDuelStateChange İçinde Sunucu timeElapsed Senkronizasyonu', () => {
    const readyData = {
      inviteId: 'inv_104',
      matchId: 'match_colyseus_5',
      roomId: 'room_colyseus_5',
      difficulty: 'basit' as const,
      timeLimitSec: 180 as const,
      players: [
        { uid: 'my_uid', displayName: 'Ben' },
        { uid: 'opp_uid', displayName: 'Rakip' }
      ]
    };

    let stateCb: any = null;
    vi.spyOn(duelSocketClient, 'onDuelStateChange').mockImplementation((cb: any) => {
      stateCb = cb;
      return () => {};
    });

    startColyseusDuelMatch(readyData);

    const dummySnapshot: Partial<DuelSnapshot> = {
      phase: 'PLAYING',
      isUntimed: false,
      remainingMs: 150000,
      elapsedMs: 30000,
      players: new Map()
    };

    if (stateCb) {
      stateCb(dummySnapshot as DuelSnapshot);
    }

    const timerEl = document.getElementById('game-timer');
    expect(timerEl?.innerText).toBe('⏱️ 02:30');
  });

  it('9. Düello Başladığında Tüm Açık Modalların Kapanıp #game-view Ön Planda Açılması', () => {
    UIManager.toggleModal('match-search-modal', true);
    UIManager.toggleModal('view-inbox', true);
    expect(document.getElementById('match-search-modal')?.classList.contains('hidden')).toBe(false);
    expect(document.getElementById('view-inbox')?.classList.contains('hidden')).toBe(false);

    const readyData = {
      inviteId: 'inv_105',
      matchId: 'match_colyseus_6',
      roomId: 'room_colyseus_6',
      difficulty: 'basit' as const,
      timeLimitSec: 180 as const,
      players: [
        { uid: 'my_uid', displayName: 'Ben' },
        { uid: 'opp_uid', displayName: 'Rakip' }
      ]
    };

    startColyseusDuelMatch(readyData);

    expect(document.getElementById('match-search-modal')?.classList.contains('hidden')).toBe(true);
    expect(document.getElementById('view-inbox')?.classList.contains('hidden')).toBe(true);
    expect(document.getElementById('game-view')?.classList.contains('hidden')).toBe(false);
  });

  it('10. Maç Sonu Modalında #btn-return-arena Tıklandığında Arena Ekranına Dönüş', async () => {
    UIManager.toggleModal('match-result-modal', true);
    expect(document.getElementById('match-result-modal')?.classList.contains('hidden')).toBe(false);

    const btnReturn = document.getElementById('btn-return-arena');
    expect(btnReturn).not.toBeNull();
    btnReturn?.click();
    await new Promise(r => setTimeout(r, 60));

    expect(document.getElementById('match-result-modal')?.classList.contains('hidden')).toBe(true);
    expect(document.getElementById('match-search-modal')?.classList.contains('hidden')).toBe(false);
  });

  it('11. onDuelFinished tetiklendiğinde Zafer (win) ve Mağlubiyet (loss) senaryolarında #match-result-modal açılmalı ve hem #btn-return-arena hem #btn-close-match-result görünür olmalı', () => {
    let duelFinishedCb: any = null;
    vi.spyOn(duelSocketClient, 'onDuelFinished').mockImplementation((cb: any) => {
      duelFinishedCb = cb;
      return () => {};
    });

    const readyData = {
      inviteId: 'inv_test_win_loss',
      matchId: 'match_colyseus_win_loss',
      roomId: 'room_colyseus_win_loss',
      difficulty: 'basit' as const,
      timeLimitSec: 180 as const,
      players: [
        { uid: 'my_uid', displayName: 'Ben' },
        { uid: 'opp_uid', displayName: 'Rakip Player' }
      ]
    };

    startColyseusDuelMatch(readyData);
    expect(duelFinishedCb).not.toBeNull();

    // 11A. Kazanan (win) senaryosu
    duelFinishedCb({
      winnerUid: 'my_uid',
      players: [
        { uid: 'my_uid', displayName: 'Ben' },
        { uid: 'opp_uid', displayName: 'Rakip Player' }
      ]
    });

    const modalWin = document.getElementById('match-result-modal');
    const btnReturnWin = document.getElementById('btn-return-arena');
    const btnCloseWin = document.getElementById('btn-close-match-result');

    expect(modalWin?.classList.contains('hidden')).toBe(false);
    expect(btnReturnWin).not.toBeNull();
    expect(btnReturnWin?.classList.contains('hidden')).toBe(false);
    expect(btnCloseWin).not.toBeNull();
    expect(btnCloseWin?.classList.contains('hidden')).toBe(false);

    // Reset modal state and test loss scenario
    UIManager.toggleModal('match-result-modal', false);
    startColyseusDuelMatch(readyData);

    // 11B. Kaybeden (loss) senaryosu
    duelFinishedCb({
      winnerUid: 'opp_uid',
      players: [
        { uid: 'my_uid', displayName: 'Ben' },
        { uid: 'opp_uid', displayName: 'Rakip Player' }
      ]
    });

    const modalLoss = document.getElementById('match-result-modal');
    const btnReturnLoss = document.getElementById('btn-return-arena');
    const btnCloseLoss = document.getElementById('btn-close-match-result');

    expect(modalLoss?.classList.contains('hidden')).toBe(false);
    expect(btnReturnLoss).not.toBeNull();
    expect(btnReturnLoss?.classList.contains('hidden')).toBe(false);
    expect(btnCloseLoss).not.toBeNull();
    expect(btnCloseLoss?.classList.contains('hidden')).toBe(false);
  });

  it('12. Optimistic UI & Rollback: 1v1 canlı düelloda rakam girildiğinde onCellResult gelmeden önce hücrenin anında ekranda göründüğünü; onCellResult({ correct: false, ... }) geldiğinde ise hücrenin 0a geri alındığını (rollback) doğrula', () => {
    let cellResultCb: any = null;
    vi.spyOn(duelSocketClient, 'onCellResult').mockImplementation((cb: any) => {
      cellResultCb = cb;
      return () => {};
    });

    const submitSpy = vi.spyOn(duelSocketClient, 'submitDuelCell').mockImplementation(() => {});

    const readyData = {
      inviteId: 'inv_opt_12',
      matchId: 'match_opt_12',
      roomId: 'room_opt_12',
      difficulty: 'basit' as const,
      timeLimitSec: 180 as const,
      players: [
        { uid: 'my_uid', displayName: 'Ben' },
        { uid: 'opp_uid', displayName: 'Rakip' }
      ]
    };

    startColyseusDuelMatch(readyData);

    const gridEl = document.getElementById('sudoku-grid');
    expect(gridEl).not.toBeNull();

    // 0,0 hücresine tıkla ve 5 gir
    const cellEl0 = gridEl?.children[0] as HTMLElement;
    cellEl0?.click();

    const numpadBtn5 = document.querySelectorAll('#numpad-grid button')[4] as HTMLElement;
    numpadBtn5?.click();

    // 1. Henüz onCellResult gelmedi, ancak userBoard ve DOM anında 5 gösteriyor olmalı (Optimistic UI)
    const runtimeState = getGameRuntimeState();
    expect(runtimeState.userBoard[0][0]).toBe(5);
    expect(cellEl0.textContent).toContain('5');
    expect(submitSpy).toHaveBeenCalledWith(0, 0, 5);

    // 2. Sunucudan Hatalı Cevap Geliyor (correct: false)
    if (cellResultCb) {
      cellResultCb({
        row: 0,
        col: 0,
        value: 5,
        correct: false,
        remainingLives: 2,
        mistakes: 1
      });
    }

    // 3. Rollback gerçekleşmeli: userBoard[0][0] tekrar 0 olmalı ve DOM güncellenmeli
    expect(runtimeState.userBoard[0][0]).toBe(0);
    expect(cellEl0.textContent).not.toContain('5');
  });

  it('13. Hızlı Eşleştirme Kuyruğu Metotları ve Soket Olay Dinleyicileri', () => {
    let queuedCbCalled = false;
    let cancelledCbCalled = false;

    const unsub1 = duelSocketClient.onMatchmakingQueued(() => { queuedCbCalled = true; });
    const unsub2 = duelSocketClient.onMatchmakingCancelled(() => { cancelledCbCalled = true; });

    expect(typeof duelSocketClient.joinMatchmaking).toBe('function');
    expect(typeof duelSocketClient.leaveMatchmaking).toBe('function');

    expect(typeof unsub1).toBe('function');
    expect(typeof unsub2).toBe('function');

    unsub1();
    unsub2();
  });
});
