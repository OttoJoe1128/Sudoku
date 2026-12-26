import { Client, Room } from '@colyseus/sdk';
import { auth } from '../api/firebase';
import { isTestRuntime } from '../store/userTypes';

export const DEFAULT_DUEL_SERVER_URL =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_DUEL_SERVER_URL) ||
  'wss://sudokumap-duel.duckdns.org';

export type PresenceStatus = 'online' | 'in_duel' | 'away';
export type DuelDifficulty = 'basit' | 'orta' | 'zor' | 'uzman';
export type DuelTimeLimitSec = 180 | 420 | 0;

export interface PresenceUser {
  uid: string;
  displayName: string;
  status: PresenceStatus;
}

export interface DuelInvite {
  inviteId: string;
  fromUid: string;
  fromName: string;
  targetUid: string;
  difficulty: DuelDifficulty;
  timeLimitSec: number;
  createdAtMs: number;
  expiresAtMs: number;
  serverNowMs: number;
}

export interface DuelMatchReady {
  inviteId: string;
  matchId: string;
  roomId: string;
  difficulty: DuelDifficulty;
  timeLimitSec: number;
  players: Array<{ uid: string; displayName: string }>;
}

export interface DuelPlayerSnapshot {
  uid: string;
  displayName: string;
  ready: boolean;
  connected: boolean;
  mistakes: number;
  remainingLives: number;
  correctCount: number;
  totalEmpty: number;
  progressPercent: number;
  score: number;
  eliminated: boolean;
}

export interface DuelSnapshot {
  phase: string;
  difficulty: string;
  maxMistakes: number;
  isUntimed: boolean;
  durationMs: number;
  remainingMs: number;
  elapsedMs: number;
  countdownSec: number;
  puzzleFlat: string;
  winnerUid: string;
  finishReason: string;
  players: Map<string, DuelPlayerSnapshot>;
}

export interface CellResultPayload {
  row: number;
  col: number;
  value: number;
  correct: boolean;
  score?: number;
  progressPercent?: number;
  mistakes?: number;
  remainingLives?: number;
}

export interface BoardSyncPayload {
  board: number[][];
  initialPuzzle: number[][];
  serverNowMs: number;
}

export interface DuelFinishedPayload {
  matchId: string;
  winnerUid: string;
  finishReason: string;
  players: Array<{
    uid: string;
    displayName: string;
    score: number;
    mistakes: number;
    progressPercent: number;
    correctCount: number;
  }>;
}

export class DuelSocketClient {
  private client: Client;
  private serverUrl: string;
  private lobbyRoom: Room | null = null;
  private duelRoom: Room | null = null;
  private isConnectingLobby = false;
  private isExplicitlyDisconnected = false;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private currentDisplayName?: string;

  // Event Listeners Sets
  private presenceListeners = new Set<(users: PresenceUser[]) => void>();
  private inviteReceivedListeners = new Set<(invite: DuelInvite) => void>();
  private inviteSentListeners = new Set<(invite: DuelInvite) => void>();
  private pendingInvitesListeners = new Set<(invites: DuelInvite[]) => void>();
  private inviteAcceptedListeners = new Set<(readyData: DuelMatchReady) => void>();
  private inviteCancelledListeners = new Set<(payload: { inviteId: string }) => void>();
  private inviteDeclinedListeners = new Set<(payload: { inviteId: string; byUid: string; byName: string }) => void>();
  private inviteExpiredListeners = new Set<(payload: { inviteId: string }) => void>();
  private inviteErrorListeners = new Set<(payload: { code: string; message: string }) => void>();
  private matchmakingQueuedListeners = new Set<(payload: { difficulty: string; timeLimitSec: number }) => void>();
  private matchmakingMatchFoundListeners = new Set<(readyData: DuelMatchReady) => void>();
  private matchmakingCancelledListeners = new Set<() => void>();
  private duelStateChangeListeners = new Set<(snapshot: DuelSnapshot) => void>();
  private boardSyncListeners = new Set<(payload: BoardSyncPayload) => void>();
  private cellResultListeners = new Set<(payload: CellResultPayload) => void>();
  private duelStartedListeners = new Set<(payload: { serverNowMs: number }) => void>();
  private duelFinishedListeners = new Set<(payload: DuelFinishedPayload) => void>();
  private connectionChangeListeners = new Set<(connected: boolean) => void>();

  constructor(serverUrl: string = DEFAULT_DUEL_SERVER_URL) {
    this.serverUrl = serverUrl;
    this.client = new Client(serverUrl);
  }

  public getServerUrl(): string {
    return this.serverUrl;
  }

  public getLobbyRoom(): Room | null {
    return this.lobbyRoom;
  }

  public getDuelRoom(): Room | null {
    return this.duelRoom;
  }

  public async connectLobby(displayName?: string): Promise<void> {
    if (isTestRuntime()) return;
    if (!auth || !auth.currentUser) return;
    if (this.lobbyRoom || this.isConnectingLobby) return;

    this.isConnectingLobby = true;
    this.isExplicitlyDisconnected = false;
    this.currentDisplayName = displayName;

    try {
      const token = await auth.currentUser.getIdToken();
      const room = await this.client.joinOrCreate('lobby', { token, displayName });
      this.lobbyRoom = room;

      this.bindLobbyRoomEvents(room);
      this.notifyConnectionChange(true);
    } catch (err) {
      console.warn('[DuelSocketClient] Lobiye bağlanırken hata oluştu:', err);
      this.notifyConnectionChange(false);
      if (!this.isExplicitlyDisconnected) {
        this.scheduleLobbyReconnect();
      }
    } finally {
      this.isConnectingLobby = false;
    }
  }

  public disconnectLobby(): void {
    this.isExplicitlyDisconnected = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.lobbyRoom) {
      try {
        this.lobbyRoom.leave(true);
      } catch {
        // Safe tear down
      }
      this.lobbyRoom = null;
    }
    this.notifyConnectionChange(false);
  }

  public setLobbyStatus(status: PresenceStatus): void {
    if (this.lobbyRoom) {
      this.lobbyRoom.send('SET_STATUS', { status });
    }
  }

  public getOnlineUsers(): void {
    if (this.lobbyRoom) {
      this.lobbyRoom.send('GET_ONLINE_USERS');
    }
  }

  public sendInvite(targetUid: string, difficulty: DuelDifficulty = 'orta', timeLimitSec: DuelTimeLimitSec = 180): void {
    if (this.lobbyRoom) {
      this.lobbyRoom.send('SEND_INVITE', { targetUid, difficulty, timeLimitSec });
    }
  }

  public cancelInvite(inviteId: string): void {
    if (this.lobbyRoom) {
      this.lobbyRoom.send('CANCEL_INVITE', { inviteId });
    }
  }

  public respondInvite(inviteId: string, accept: boolean): void {
    if (this.lobbyRoom) {
      this.lobbyRoom.send('RESPOND_INVITE', { inviteId, accept });
    }
  }

  public joinMatchmaking(difficulty: DuelDifficulty = 'orta', timeLimitSec: DuelTimeLimitSec = 180): void {
    if (this.lobbyRoom) {
      this.lobbyRoom.send('JOIN_MATCHMAKING', { difficulty, timeLimitSec });
    }
  }

  public leaveMatchmaking(): void {
    if (this.lobbyRoom) {
      this.lobbyRoom.send('LEAVE_MATCHMAKING');
    }
  }

  public async joinDuelRoom(roomId: string, displayName?: string): Promise<Room | null> {
    if (isTestRuntime()) return null;
    if (!auth || !auth.currentUser) return null;

    try {
      const token = await auth.currentUser.getIdToken();
      const storedReconnectionToken = typeof sessionStorage !== 'undefined'
        ? sessionStorage.getItem('duel_reconnection_token')
        : null;

      let room: Room;
      let isReconnected = false;

      if (storedReconnectionToken) {
        if (storedReconnectionToken.startsWith(`${roomId}:`)) {
          try {
            room = await this.client.reconnect(storedReconnectionToken);
            isReconnected = true;
          } catch {
            if (typeof sessionStorage !== 'undefined') {
              sessionStorage.removeItem('duel_reconnection_token');
            }
            room = await this.client.joinById(roomId, { token, displayName });
          }
        } else {
          if (typeof sessionStorage !== 'undefined') {
            sessionStorage.removeItem('duel_reconnection_token');
          }
          room = await this.client.joinById(roomId, { token, displayName });
        }
      } else {
        room = await this.client.joinById(roomId, { token, displayName });
      }

      if (room.reconnectionToken && typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem('duel_reconnection_token', room.reconnectionToken);
      }

      this.duelRoom = room;
      this.bindDuelRoomEvents(room);
      if (isReconnected) {
        room.send('REQUEST_SYNC');
      }
      return room;
    } catch (err) {
      console.warn('[DuelSocketClient] Düello odasına katılırken hata oluştu:', err);
      return null;
    }
  }

  public sendDuelReady(): void {
    if (this.duelRoom) {
      this.duelRoom.send('CLIENT_READY');
    }
  }

  public submitDuelCell(row: number, col: number, value: number): void {
    if (this.duelRoom) {
      this.duelRoom.send('SUBMIT_CELL', { row, col, value });
    }
  }

  public forfeitDuel(): void {
    if (this.duelRoom) {
      this.duelRoom.send('FORFEIT');
    }
  }

  public leaveDuel(): void {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('duel_reconnection_token');
    }
    if (this.duelRoom) {
      try {
        this.duelRoom.leave(true);
      } catch {
        // Safe tear down
      }
      this.duelRoom = null;
    }
  }

  // Event Subscription Methods
  public onPresenceUpdate(cb: (users: PresenceUser[]) => void): () => void {
    this.presenceListeners.add(cb);
    return () => this.presenceListeners.delete(cb);
  }

  public onInviteReceived(cb: (invite: DuelInvite) => void): () => void {
    this.inviteReceivedListeners.add(cb);
    return () => this.inviteReceivedListeners.delete(cb);
  }

  public onInviteSent(cb: (invite: DuelInvite) => void): () => void {
    this.inviteSentListeners.add(cb);
    return () => this.inviteSentListeners.delete(cb);
  }

  public onPendingInvites(cb: (invites: DuelInvite[]) => void): () => void {
    this.pendingInvitesListeners.add(cb);
    return () => this.pendingInvitesListeners.delete(cb);
  }

  public onInviteAccepted(cb: (readyData: DuelMatchReady) => void): () => void {
    this.inviteAcceptedListeners.add(cb);
    return () => this.inviteAcceptedListeners.delete(cb);
  }

  public onInviteCancelled(cb: (payload: { inviteId: string }) => void): () => void {
    this.inviteCancelledListeners.add(cb);
    return () => this.inviteCancelledListeners.delete(cb);
  }

  public onInviteDeclined(cb: (payload: { inviteId: string; byUid: string; byName: string }) => void): () => void {
    this.inviteDeclinedListeners.add(cb);
    return () => this.inviteDeclinedListeners.delete(cb);
  }

  public onInviteExpired(cb: (payload: { inviteId: string }) => void): () => void {
    this.inviteExpiredListeners.add(cb);
    return () => this.inviteExpiredListeners.delete(cb);
  }

  public onInviteError(cb: (payload: { code: string; message: string }) => void): () => void {
    this.inviteErrorListeners.add(cb);
    return () => this.inviteErrorListeners.delete(cb);
  }

  public onMatchmakingQueued(cb: (payload: { difficulty: string; timeLimitSec: number }) => void): () => void {
    this.matchmakingQueuedListeners.add(cb);
    return () => this.matchmakingQueuedListeners.delete(cb);
  }

  public onMatchmakingMatchFound(cb: (readyData: DuelMatchReady) => void): () => void {
    this.matchmakingMatchFoundListeners.add(cb);
    return () => this.matchmakingMatchFoundListeners.delete(cb);
  }

  public onMatchmakingCancelled(cb: () => void): () => void {
    this.matchmakingCancelledListeners.add(cb);
    return () => this.matchmakingCancelledListeners.delete(cb);
  }

  public onDuelStateChange(cb: (snapshot: DuelSnapshot) => void): () => void {
    this.duelStateChangeListeners.add(cb);
    return () => this.duelStateChangeListeners.delete(cb);
  }

  public onBoardSync(cb: (payload: BoardSyncPayload) => void): () => void {
    this.boardSyncListeners.add(cb);
    return () => this.boardSyncListeners.delete(cb);
  }

  public onCellResult(cb: (payload: CellResultPayload) => void): () => void {
    this.cellResultListeners.add(cb);
    return () => this.cellResultListeners.delete(cb);
  }

  public onDuelStarted(cb: (payload: { serverNowMs: number }) => void): () => void {
    this.duelStartedListeners.add(cb);
    return () => this.duelStartedListeners.delete(cb);
  }

  public onDuelFinished(cb: (payload: DuelFinishedPayload) => void): () => void {
    this.duelFinishedListeners.add(cb);
    return () => this.duelFinishedListeners.delete(cb);
  }

  public onConnectionChange(cb: (connected: boolean) => void): () => void {
    this.connectionChangeListeners.add(cb);
    return () => this.connectionChangeListeners.delete(cb);
  }

  // Internal Helpers & Event Binders
  private scheduleLobbyReconnect(): void {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.isExplicitlyDisconnected || isTestRuntime()) return;

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      void this.connectLobby(this.currentDisplayName);
    }, 3000);
  }

  private bindLobbyRoomEvents(room: Room): void {
    room.onMessage('PRESENCE_SNAPSHOT', (users: PresenceUser[]) => {
      this.presenceListeners.forEach((fn) => fn(users));
    });
    room.onMessage('INVITE_RECEIVED', (invite: DuelInvite) => {
      this.inviteReceivedListeners.forEach((fn) => fn(invite));
    });
    room.onMessage('INVITE_SENT', (invite: DuelInvite) => {
      this.inviteSentListeners.forEach((fn) => fn(invite));
    });
    room.onMessage('PENDING_INVITES', (invites: DuelInvite[]) => {
      this.pendingInvitesListeners.forEach((fn) => fn(invites));
    });
    room.onMessage('INVITE_ACCEPTED', (readyData: DuelMatchReady) => {
      this.inviteAcceptedListeners.forEach((fn) => fn(readyData));
    });
    room.onMessage('INVITE_CANCELLED', (payload: { inviteId: string }) => {
      this.inviteCancelledListeners.forEach((fn) => fn(payload));
    });
    room.onMessage('INVITE_DECLINED', (payload: { inviteId: string; byUid: string; byName: string }) => {
      this.inviteDeclinedListeners.forEach((fn) => fn(payload));
    });
    room.onMessage('INVITE_EXPIRED', (payload: { inviteId: string }) => {
      this.inviteExpiredListeners.forEach((fn) => fn(payload));
    });
    room.onMessage('INVITE_ERROR', (payload: { code: string; message: string }) => {
      this.inviteErrorListeners.forEach((fn) => fn(payload));
    });
    room.onMessage('MATCHMAKING_QUEUED', (payload: { difficulty: string; timeLimitSec: number }) => {
      this.matchmakingQueuedListeners.forEach((fn) => fn(payload));
    });
    room.onMessage('MATCHMAKING_MATCH_FOUND', (readyData: DuelMatchReady) => {
      this.matchmakingMatchFoundListeners.forEach((fn) => fn(readyData));
    });
    room.onMessage('MATCHMAKING_CANCELLED', () => {
      this.matchmakingCancelledListeners.forEach((fn) => fn());
    });

    room.onLeave(() => {
      this.lobbyRoom = null;
      this.notifyConnectionChange(false);
      if (!this.isExplicitlyDisconnected) {
        this.scheduleLobbyReconnect();
      }
    });

    room.onError((_code, message) => {
      console.warn('[DuelSocketClient] Lobby oda hatası:', message);
    });
  }

  private bindDuelRoomEvents(room: Room): void {
    room.onStateChange((state) => {
      const snapshot = this.parseDuelState(state);
      this.duelStateChangeListeners.forEach((fn) => fn(snapshot));
    });

    room.onMessage('BOARD_SYNC', (payload: BoardSyncPayload) => {
      this.boardSyncListeners.forEach((fn) => fn(payload));
    });
    room.onMessage('CELL_RESULT', (payload: CellResultPayload) => {
      this.cellResultListeners.forEach((fn) => fn(payload));
    });
    room.onMessage('DUEL_STARTED', (payload: { serverNowMs: number }) => {
      this.duelStartedListeners.forEach((fn) => fn(payload));
    });
    room.onMessage('DUEL_FINISHED', (payload: DuelFinishedPayload) => {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem('duel_reconnection_token');
      }
      this.duelFinishedListeners.forEach((fn) => fn(payload));
    });

    room.onLeave(async (code) => {
      if (code !== 1000) {
        // Unexpected disconnection, attempt reconnection
        const storedReconnectionToken = typeof sessionStorage !== 'undefined'
          ? sessionStorage.getItem('duel_reconnection_token')
          : null;
        if (storedReconnectionToken) {
          try {
            const reconnectedRoom = await this.client.reconnect(storedReconnectionToken);
            if (reconnectedRoom.reconnectionToken && typeof sessionStorage !== 'undefined') {
              sessionStorage.setItem('duel_reconnection_token', reconnectedRoom.reconnectionToken);
            }
            this.duelRoom = reconnectedRoom;
            this.bindDuelRoomEvents(reconnectedRoom);
            reconnectedRoom.send('REQUEST_SYNC');
            return;
          } catch {
            if (typeof sessionStorage !== 'undefined') {
              sessionStorage.removeItem('duel_reconnection_token');
            }
          }
        }
      }
      this.duelRoom = null;
    });

    room.onError((_code, message) => {
      console.warn('[DuelSocketClient] Duel oda hatası:', message);
    });
  }

  private parseDuelState(state: any): DuelSnapshot {
    const playersMap = new Map<string, DuelPlayerSnapshot>();
    if (state?.players) {
      if (typeof state.players.forEach === 'function') {
        state.players.forEach((p: any, key: string) => {
          playersMap.set(key, {
            uid: p.uid || '',
            displayName: p.displayName || '',
            ready: Boolean(p.ready),
            connected: Boolean(p.connected),
            mistakes: Number(p.mistakes || 0),
            remainingLives: Number(p.remainingLives ?? 3),
            correctCount: Number(p.correctCount || 0),
            totalEmpty: Number(p.totalEmpty || 0),
            progressPercent: Number(p.progressPercent || 0),
            score: Number(p.score || 0),
            eliminated: Boolean(p.eliminated)
          });
        });
      } else if (typeof state.players === 'object') {
        for (const [key, p] of Object.entries(state.players as Record<string, any>)) {
          playersMap.set(key, {
            uid: p.uid || '',
            displayName: p.displayName || '',
            ready: Boolean(p.ready),
            connected: Boolean(p.connected),
            mistakes: Number(p.mistakes || 0),
            remainingLives: Number(p.remainingLives ?? 3),
            correctCount: Number(p.correctCount || 0),
            totalEmpty: Number(p.totalEmpty || 0),
            progressPercent: Number(p.progressPercent || 0),
            score: Number(p.score || 0),
            eliminated: Boolean(p.eliminated)
          });
        }
      }
    }

    return {
      phase: state?.phase || 'WAITING_READY',
      difficulty: state?.difficulty || 'orta',
      maxMistakes: Number(state?.maxMistakes ?? 3),
      isUntimed: Boolean(state?.isUntimed),
      durationMs: Number(state?.durationMs || 0),
      remainingMs: Number(state?.remainingMs || 0),
      elapsedMs: Number(state?.elapsedMs || 0),
      countdownSec: Number(state?.countdownSec ?? 3),
      puzzleFlat: state?.puzzleFlat || '',
      winnerUid: state?.winnerUid || '',
      finishReason: state?.finishReason || '',
      players: playersMap
    };
  }

  private notifyConnectionChange(connected: boolean): void {
    this.connectionChangeListeners.forEach((fn) => fn(connected));
  }
}

export const duelSocketClient = new DuelSocketClient();
