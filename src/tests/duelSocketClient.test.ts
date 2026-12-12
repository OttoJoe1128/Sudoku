// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import {
  duelSocketClient,
  DuelSocketClient,
  DEFAULT_DUEL_SERVER_URL,
  PresenceUser,
  DuelInvite,
  DuelMatchReady,
  BoardSyncPayload,
  CellResultPayload,
  DuelFinishedPayload,
  DuelSnapshot
} from '../services/duelSocketClient';

describe('Faz 4.3 Colyseus Socket İstemcisi Test Paketi', () => {
  beforeEach(() => {
    duelSocketClient.disconnectLobby();
    duelSocketClient.leaveDuel();
  });

  it('1. Sunucu URL varsayılanı wss://sudokumap-duel.duckdns.org olarak tanımlı olmalı', () => {
    expect(DEFAULT_DUEL_SERVER_URL).toBe('wss://sudokumap-duel.duckdns.org');
    expect(duelSocketClient.getServerUrl()).toContain('sudokumap-duel.duckdns.org');
  });

  it('2. Test ortamında (isTestRuntime) connectLobby ve joinDuelRoom güvenli şekilde tamamlanmalı', async () => {
    await expect(duelSocketClient.connectLobby('TestUser')).resolves.toBeUndefined();
    expect(duelSocketClient.getLobbyRoom()).toBeNull();

    const duelRoom = await duelSocketClient.joinDuelRoom('room-123', 'TestUser');
    expect(duelRoom).toBeNull();
    expect(duelSocketClient.getDuelRoom()).toBeNull();
  });

  it('3. Lobi ve Düello odaları bağlı değilken metotlar güvenli şekilde (hata vermeden) çalışmalı', () => {
    expect(() => {
      duelSocketClient.setLobbyStatus('online');
      duelSocketClient.setLobbyStatus('away');
      duelSocketClient.setLobbyStatus('in_duel');
      duelSocketClient.getOnlineUsers();
      duelSocketClient.sendInvite('target-uid-1', 'orta', 180);
      duelSocketClient.cancelInvite('inv-123');
      duelSocketClient.respondInvite('inv-123', true);
      duelSocketClient.sendDuelReady();
      duelSocketClient.submitDuelCell(0, 0, 5);
      duelSocketClient.forfeitDuel();
      duelSocketClient.leaveDuel();
      duelSocketClient.disconnectLobby();
    }).not.toThrow();
  });

  it('4. Tüm event abonelikleri unsubscribe fonksiyonu döndürmeli ve dinleyicileri temizlemeli', () => {
    let callCount = 0;
    const dummyFn = () => { callCount++; };

    const unsubs = [
      duelSocketClient.onPresenceUpdate(dummyFn),
      duelSocketClient.onInviteReceived(dummyFn),
      duelSocketClient.onPendingInvites(dummyFn),
      duelSocketClient.onInviteAccepted(dummyFn),
      duelSocketClient.onInviteCancelled(dummyFn),
      duelSocketClient.onInviteDeclined(dummyFn),
      duelSocketClient.onInviteExpired(dummyFn),
      duelSocketClient.onInviteError(dummyFn),
      duelSocketClient.onDuelStateChange(dummyFn),
      duelSocketClient.onBoardSync(dummyFn),
      duelSocketClient.onCellResult(dummyFn),
      duelSocketClient.onDuelStarted(dummyFn),
      duelSocketClient.onDuelFinished(dummyFn),
      duelSocketClient.onConnectionChange(dummyFn),
    ];

    expect(unsubs).toHaveLength(14);
    unsubs.forEach((unsub) => {
      expect(typeof unsub).toBe('function');
      expect(() => unsub()).not.toThrow();
    });

    expect(callCount).toBe(0);
  });

  it('5. Özel sunucu adresi ile yeni DuelSocketClient örneği oluşturulabilmeli', () => {
    const customClient = new DuelSocketClient('wss://test-server.example.com');
    expect(customClient).toBeInstanceOf(DuelSocketClient);
    expect(customClient.getServerUrl()).toContain('test-server.example.com');
  });

  it('6. Tip tanımları ve veri modelleri doğru yapılandırılmış olmalı', () => {
    const user: PresenceUser = { uid: 'u1', displayName: 'Ali', status: 'online' };
    expect(user.status).toBe('online');

    const invite: DuelInvite = {
      inviteId: 'inv_1',
      fromUid: 'u1',
      fromName: 'Ali',
      targetUid: 'u2',
      difficulty: 'orta',
      timeLimitSec: 180,
      createdAtMs: 1000,
      expiresAtMs: 46000,
      serverNowMs: 1000
    };
    expect(invite.difficulty).toBe('orta');

    const matchReady: DuelMatchReady = {
      inviteId: 'inv_1',
      matchId: 'm1',
      roomId: 'r1',
      difficulty: 'zor',
      timeLimitSec: 420,
      players: [
        { uid: 'u1', displayName: 'Ali' },
        { uid: 'u2', displayName: 'Veli' }
      ]
    };
    expect(matchReady.players).toHaveLength(2);

    const boardSync: BoardSyncPayload = {
      board: Array(9).fill(Array(9).fill(0)),
      initialPuzzle: Array(9).fill(Array(9).fill(0)),
      serverNowMs: 1000
    };
    expect(boardSync.board).toHaveLength(9);

    const cellResult: CellResultPayload = {
      row: 0,
      col: 0,
      value: 5,
      correct: true,
      score: 100,
      progressPercent: 10
    };
    expect(cellResult.correct).toBe(true);

    const finished: DuelFinishedPayload = {
      matchId: 'm1',
      winnerUid: 'u1',
      finishReason: 'SOLVED',
      players: []
    };
    expect(finished.finishReason).toBe('SOLVED');

    const snapshot: DuelSnapshot = {
      phase: 'PLAYING',
      difficulty: 'orta',
      maxMistakes: 3,
      isUntimed: false,
      durationMs: 180000,
      remainingMs: 120000,
      elapsedMs: 60000,
      countdownSec: 0,
      puzzleFlat: '0'.repeat(81),
      winnerUid: '',
      finishReason: '',
      players: new Map()
    };
    expect(snapshot.phase).toBe('PLAYING');
  });
});
