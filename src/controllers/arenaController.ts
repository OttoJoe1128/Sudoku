import { SudokuVariant, SudokuGen } from '../engine/sudoku';
import { UIManager } from '../ui';
import { UserManager } from '../store/userState';
import { isTestRuntime } from '../store/userTypes';
import { MatchEngine, MatchState, ChallengeRequest } from '../engine/matchEngine';
import { t, getLang } from '../i18n/translations';
import { BotCharacters, BotCharacter } from '../engine/botData';
import { Player, Leaderboard } from '../engine/leaderboard';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../api/firebase';
import { getGameRuntimeState, startColyseusDuelMatch, cancelColyseusDuel, getMatchProgressSnapshot } from './gameController';
import { duelSocketClient, PresenceUser, DuelInvite, DuelTimeLimitSec } from '../services/duelSocketClient';
import { consumePendingInviteId, onDuelInviteTap } from '../services/pushNotifications';

const ONLINE_THRESHOLD_MS = 180_000;
const inFlightInvites = new Set<string>();
let selectedArenaVariant: SudokuVariant = 'classic';
let currentArenaDiff: 'basit' | 'orta' | 'zor' | 'uzman' = 'basit';
let selectedMatchTimeSec = 180;
let arenaUnsubLobby: (() => void) | null = null;
let arenaUnsubOutgoingPending: (() => void) | null = null;
let colyseusPresenceUnsub: (() => void) | null = null;
let colyseusInviteUnsubs: Array<() => void> = [];
let activeInviteId: string | null = null;
let latestColyseusUsers: PresenceUser[] = [];
let pendingOutgoingMap = new Map<string, string>();
let cachedLobbyPlayers: Player[] = [];
let lastLobbyRenderKey = '';
let activeQuickMatchTimer: ReturnType<typeof setInterval> | null = null;
let quickMatchFallbackTimeout: ReturnType<typeof setTimeout> | null = null;
let isQuickMatching = false;
let quickMatchUnsubFound: (() => void) | null = null;

export function cancelQuickMatchmaking(): void {
  if (activeQuickMatchTimer) {
    clearInterval(activeQuickMatchTimer);
    activeQuickMatchTimer = null;
  }
  if (quickMatchFallbackTimeout) {
    clearTimeout(quickMatchFallbackTimeout);
    quickMatchFallbackTimeout = null;
  }
  if (quickMatchUnsubFound) {
    quickMatchUnsubFound();
    quickMatchUnsubFound = null;
  }

  if (isQuickMatching) {
    isQuickMatching = false;
    duelSocketClient.leaveMatchmaking();
    const box = document.getElementById('match-search-status-box');
    if (box) box.classList.add('hidden');
  }
}

function mergeColyseusUsersIntoLobby(): void {
  if (latestColyseusUsers.length === 0) return;
  const myUid = auth.currentUser?.uid || '';
  const myUsername = (UserManager.getUsername() || '').toLowerCase();

  const presenceMap = new Map<string, 'available' | 'in_duel' | 'offline'>();
  latestColyseusUsers.forEach(u => {
    const st: 'available' | 'in_duel' | 'offline' = u.status === 'online' ? 'available' : u.status === 'in_duel' ? 'in_duel' : 'offline';
    presenceMap.set(u.uid, st);
    if (u.displayName) presenceMap.set(u.displayName.toLowerCase(), st);
  });

  cachedLobbyPlayers = cachedLobbyPlayers.map(p => {
    const pUid = p.uid || p.username;
    const colStatus = presenceMap.get(pUid) || (p.username ? presenceMap.get(p.username.toLowerCase()) : undefined);
    return {
      ...p,
      onlineStatus: colStatus || p.onlineStatus || 'offline'
    };
  });

  const existingKeys = new Set<string>();
  cachedLobbyPlayers.forEach(p => {
    if (p.uid) existingKeys.add(p.uid);
    if (p.username) existingKeys.add(p.username.toLowerCase());
  });

  latestColyseusUsers.forEach(u => {
    if (u.uid === myUid) return;
    const uName = (u.displayName || '').trim();
    if (uName.toLowerCase() === myUsername || uName === 'Guest' || uName === 'Misafir') return;

    if (!existingKeys.has(u.uid) && !existingKeys.has(uName.toLowerCase())) {
      const st: 'available' | 'in_duel' | 'offline' = u.status === 'online' ? 'available' : u.status === 'in_duel' ? 'in_duel' : 'offline';
      cachedLobbyPlayers.push({
        uid: u.uid,
        username: uName || 'Oyuncu',
        gold: 100,
        level: 1,
        avatar: 'av_prism',
        title: 'Çırak',
        duel_wins: 0,
        duel_mmr: 1000,
        total_completed: 0,
        onlineStatus: st,
        lastSeenMs: Date.now(),
        isSimulated: false
      });
      existingKeys.add(u.uid);
      if (uName) existingKeys.add(uName.toLowerCase());
    }
  });
}

export function getSelectedArenaVariant(): SudokuVariant {
  return selectedArenaVariant;
}

export function getSelectedMatchTimeSec(): number {
  return selectedMatchTimeSec;
}

export function cleanupArenaLobby(): void {
  cancelQuickMatchmaking();
  if (arenaUnsubLobby) {
    arenaUnsubLobby();
    arenaUnsubLobby = null;
  }
  if (arenaUnsubOutgoingPending) {
    arenaUnsubOutgoingPending();
    arenaUnsubOutgoingPending = null;
  }
  if (colyseusPresenceUnsub) {
    colyseusPresenceUnsub();
    colyseusPresenceUnsub = null;
  }
  pendingOutgoingMap.clear();
  lastLobbyRenderKey = '';
}

export function startBotMatch(
  bot: BotCharacter,
  onStartMatchGame: (level: number, diff: 'basit' | 'orta' | 'zor' | 'uzman', matchData: MatchState, variant: SudokuVariant) => void,
  onBotMatchProgress: (botProgress: number, enemyName: string) => Promise<void>
) {
  cleanupArenaLobby();
  UIManager.closeAllModals();

  const currentUsername = UserManager.getUsername() || 'Oyuncu';
  const currentUid = auth.currentUser ? auth.currentUser.uid : `user_${Date.now()}`;
  const generated = SudokuGen.generateVariant(bot.difficulty, selectedArenaVariant);

  const matchData: MatchState = {
    matchId: `match_${Date.now()}`,
    difficulty: bot.difficulty,
    variant: selectedArenaVariant,
    durationSec: selectedMatchTimeSec,
    puzzle: generated.puzzle,
    solution: generated.solution,
    regionMap: generated.regionMap,
    cages: generated.cages,
    status: 'in_progress',
    player1: {
      uid: currentUid,
      username: currentUsername,
      isBot: false,
      progress: 0,
      errors: 0
    },
    player2: {
      uid: bot.id,
      username: `${bot.avatar} ${bot.name} (${bot.title})`,
      isBot: true,
      progress: 0,
      errors: 0
    }
  };

  onStartMatchGame(bot.level, bot.difficulty, matchData, selectedArenaVariant);

  const enemyName = `${bot.avatar} ${bot.name}`;
  const adaptiveOpts = {
    getPlayerFilled: () => getMatchProgressSnapshot().userFilled,
    getTotalEmpty: () => getMatchProgressSnapshot().totalEmpty
  };
  MatchEngine.startBotAI(bot.difficulty, async (botProgress) => {
    await onBotMatchProgress(botProgress, enemyName);
  }, undefined, adaptiveOpts);
}

export function triggerExpertBotMatch(
  onStartMatchGame: (level: number, diff: 'basit' | 'orta' | 'zor' | 'uzman', matchData: MatchState, variant: SudokuVariant) => void,
  onBotMatchProgress: (botProgress: number, enemyName: string) => Promise<void>
): void {
  const expertBot = BotCharacters.find(b => b.level === 300) || BotCharacters[0];
  startBotMatch(expertBot, onStartMatchGame, onBotMatchProgress);
}

export function startSimulatedMatch(
  targetPlayer: Player,
  onStartMatchGame: (level: number, diff: 'basit' | 'orta' | 'zor' | 'uzman', matchData: MatchState, variant: SudokuVariant) => void,
  onBotMatchProgress: (botProgress: number, enemyName: string) => Promise<void>
) {
  cleanupArenaLobby();
  UIManager.closeAllModals();

  const currentUsername = UserManager.getUsername() || 'Oyuncu';
  const currentUid = auth.currentUser ? auth.currentUser.uid : `user_${Date.now()}`;
  const generated = SudokuGen.generateVariant(currentArenaDiff, selectedArenaVariant);

  const matchData: MatchState = {
    matchId: `match_${Date.now()}`,
    difficulty: currentArenaDiff,
    variant: selectedArenaVariant,
    durationSec: selectedMatchTimeSec,
    puzzle: generated.puzzle,
    solution: generated.solution,
    regionMap: generated.regionMap,
    cages: generated.cages,
    status: 'in_progress',
    player1: {
      uid: currentUid,
      username: currentUsername,
      isBot: false,
      progress: 0,
      errors: 0
    },
    player2: {
      uid: targetPlayer.uid || `sim_${targetPlayer.username}`,
      username: `${targetPlayer.avatar || '🎮'} ${targetPlayer.username} (${targetPlayer.title || 'Çırak'})`,
      isBot: true,
      progress: 0,
      errors: 0
    }
  };

  onStartMatchGame(targetPlayer.level || 1, currentArenaDiff, matchData, selectedArenaVariant);

  const enemyName = `${targetPlayer.avatar || '🎮'} ${targetPlayer.username}`;
  const adaptiveOpts = {
    getPlayerFilled: () => getMatchProgressSnapshot().userFilled,
    getTotalEmpty: () => getMatchProgressSnapshot().totalEmpty
  };

  MatchEngine.startBotAI(currentArenaDiff, async (botProgress) => {
    await onBotMatchProgress(botProgress, enemyName);
  }, undefined, adaptiveOpts);
}

export function renderFilteredLobbyPlayers() {
  const searchInput = document.getElementById('arena-lobby-search') as HTMLInputElement | null;
  const queryText = (searchInput?.value || '').trim().toLowerCase();

  const getStatusPriority = (status?: string) => {
    if (status === 'available') return 1;
    if (status === 'in_game') return 2;
    if (status === 'in_duel') return 3;
    return 4; // offline
  };

  let filtered: Player[] = [];

  if (!queryText) {
    filtered = cachedLobbyPlayers.filter(p => p.onlineStatus !== 'offline');
    filtered.sort((a, b) => getStatusPriority(a.onlineStatus) - getStatusPriority(b.onlineStatus));
  } else {
    filtered = cachedLobbyPlayers.filter(p => (p.username || '').toLowerCase().includes(queryText));
    filtered.sort((a, b) => {
      const aOffline = a.onlineStatus === 'offline' ? 1 : 0;
      const bOffline = b.onlineStatus === 'offline' ? 1 : 0;
      if (aOffline !== bOffline) return aOffline - bOffline;
      return getStatusPriority(a.onlineStatus) - getStatusPriority(b.onlineStatus);
    });
  }

  const renderKey = filtered.map(p => `${p.uid}:${p.onlineStatus}:${(p.uid && pendingOutgoingMap.has(p.uid)) || (p.username && pendingOutgoingMap.has(p.username)) ? '1' : '0'}`).join('|');
  if (renderKey === lastLobbyRenderKey && renderKey !== '') {
    return;
  }
  lastLobbyRenderKey = renderKey;

  UIManager.renderLobbyPlayers(
    filtered,
    async (targetPlayer) => {
      if (targetPlayer.onlineStatus === 'offline') {
        UIManager.showToast(t('status_offline'), 'info');
        return;
      }

      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        UIManager.showToast(t('toast_offline_duel'), 'error');
        return;
      }

      const targetKey = targetPlayer.uid || targetPlayer.username;
      if (inFlightInvites.has(targetKey)) return;

      if (!UserManager.getNotificationsEnabled()) {
        await UIManager.promptNotificationPermission('duel');
      }

      inFlightInvites.add(targetKey);

      if (!isTestRuntime()) {
        const targetUid = targetPlayer.uid || targetPlayer.username;
        duelSocketClient.sendInvite(targetUid, currentArenaDiff, selectedMatchTimeSec as DuelTimeLimitSec);
        pendingOutgoingMap.set(targetKey, `colyseus_inv_${Date.now()}`);
        renderFilteredLobbyPlayers();
        const isEn = getLang() === 'en';
        const modeText = selectedMatchTimeSec > 0 ? (isEn ? `${Math.floor(selectedMatchTimeSec / 60)} Min` : `${Math.floor(selectedMatchTimeSec / 60)} Dk`) : t('time_unlimited');
        UIManager.showToast(t('toast_challenge_sent', { username: targetPlayer.username, mode: modeText }), 'success');
        inFlightInvites.delete(targetKey);
        return;
      }

      try {
        let timeoutId: ReturnType<typeof setTimeout>;
        const sendPromise = MatchEngine.sendDirectChallenge(
          targetPlayer.uid || targetPlayer.username,
          targetPlayer.username,
          currentArenaDiff,
          selectedMatchTimeSec,
          selectedArenaVariant
        ).catch((e) => { throw e; });

        const timeoutPromise = new Promise((_, reject) => {
          timeoutId = setTimeout(() => reject(new Error('TIMEOUT')), 12000);
        });

        let res: { challengeId: string } | undefined;
        try {
          res = (await Promise.race([sendPromise, timeoutPromise])) as { challengeId: string };
        } finally {
          clearTimeout(timeoutId!);
        }

        if (res?.challengeId) {
          pendingOutgoingMap.set(targetKey, res.challengeId);
          renderFilteredLobbyPlayers();
        }

        const isEn = getLang() === 'en';
        const modeText = selectedMatchTimeSec > 0 ? (isEn ? `${Math.floor(selectedMatchTimeSec / 60)} Min` : `${Math.floor(selectedMatchTimeSec / 60)} Dk`) : t('time_unlimited');
        UIManager.showToast(t('toast_challenge_sent', { username: targetPlayer.username, mode: modeText }), 'success');
      } catch (err: any) {
        console.warn('Düello daveti gönderilemedi:', err);
        if (err.message === 'PENDING_EXISTS') {
          UIManager.showToast(t('toast_pending_exists'), 'info');
        } else if (err.message === 'TIMEOUT') {
          UIManager.showToast(t('toast_timeout_slow'), 'error');
        } else {
          UIManager.showToast(t('toast_challenge_failed'), 'error');
        }
      } finally {
        inFlightInvites.delete(targetKey);
      }
    },
    pendingOutgoingMap,
    async (targetPlayer, chalId) => {
      const targetKey = targetPlayer.uid || targetPlayer.username;
      if (!isTestRuntime()) {
        duelSocketClient.cancelInvite(chalId);
      } else {
        try {
          await MatchEngine.cancelChallenge(chalId);
        } catch (e) {
          console.warn('Davet iptal edilirken hata:', e);
        }
      }
      pendingOutgoingMap.delete(targetKey);
      renderFilteredLobbyPlayers();
      UIManager.showToast(t('toast_challenge_cancelled'), 'info');
    }
  );
}

export function loadArenaLobbyPlayers(
  onStartMatchGame: (level: number, diff: 'basit' | 'orta' | 'zor' | 'uzman', matchData: MatchState, variant: SudokuVariant) => void,
  onBotMatchProgress: (botProgress: number, enemyName: string) => Promise<void>
) {
  cleanupArenaLobby();

  if (isTestRuntime()) {
    const list = Leaderboard.getCachedPlayers('level');
    cachedLobbyPlayers = list.map(p => ({
      ...p,
      onlineStatus: (p.onlineStatus as any) || 'available'
    }));
    renderFilteredLobbyPlayers();
    return;
  }

  duelSocketClient.getOnlineUsers();
  if (!colyseusPresenceUnsub) {
    colyseusPresenceUnsub = duelSocketClient.onPresenceUpdate((users) => {
      latestColyseusUsers = users;
      const presenceMap = new Map<string, 'available' | 'in_duel' | 'offline'>();
      users.forEach(u => {
        const st: 'available' | 'in_duel' | 'offline' = u.status === 'online' ? 'available' : u.status === 'in_duel' ? 'in_duel' : 'offline';
        presenceMap.set(u.uid, st);
        if (u.displayName) presenceMap.set(u.displayName, st);
      });

      cachedLobbyPlayers = cachedLobbyPlayers.map(p => {
        const pUid = p.uid || p.username;
        const colStatus = presenceMap.get(pUid) || presenceMap.get(p.username);
        return {
          ...p,
          onlineStatus: colStatus || p.onlineStatus || 'offline'
        };
      });
      mergeColyseusUsersIntoLobby();
      renderFilteredLobbyPlayers();
    });
  }

  if (isTestRuntime()) {
    arenaUnsubOutgoingPending = MatchEngine.listenMyPendingOutgoingChallenges((map) => {
      pendingOutgoingMap = map;
      renderFilteredLobbyPlayers();
    });
  }

  try {
    const q = query(
      collection(db, 'leaderboard'),
      orderBy('lastSeenMs', 'desc'),
      limit(50)
    );
    arenaUnsubLobby = onSnapshot(q, (snap) => {
      const seenNames = new Map<string, Player>();
      const myUsername = UserManager.getUsername();
      const myUid = auth.currentUser?.uid || '';
      const now = Date.now();

      snap.docs.forEach((docSnap) => {
        const d = docSnap.data();
        const rawName = (d.username || '').trim();
        const docUid = d.uid || docSnap.id;

        if (rawName && rawName !== 'Guest' && rawName !== 'Misafir' && rawName !== myUsername && docUid !== myUid) {
          const level = typeof d.level === 'number' ? d.level : 1;
          const wins = typeof d.duel_wins === 'number' ? d.duel_wins : 0;
          const mmr = typeof d.duel_mmr === 'number' ? d.duel_mmr : 1000;
          const completed = typeof d.total_completed === 'number' ? d.total_completed : 0;
          const title = UserManager.calculatePlayerTitle(level, wins, mmr, completed);

          let resolvedStatus: 'available' | 'in_game' | 'in_duel' | 'offline' = 'offline';
          if (typeof d.lastSeenMs === 'number' && (now - d.lastSeenMs) <= ONLINE_THRESHOLD_MS && d.onlineStatus !== 'offline') {
            resolvedStatus = (d.onlineStatus as any) || 'available';
          }

          const playerItem: Player = {
            uid: docUid,
            username: rawName,
            gold: d.gold || 100,
            level,
            avatar: d.avatar || 'av_prism',
            title,
            duel_wins: wins,
            duel_mmr: mmr,
            total_completed: completed,
            onlineStatus: resolvedStatus,
            lastSeenMs: d.lastSeenMs || 0,
            isSimulated: false
          };

          const key = rawName.toLowerCase();
          const existing = seenNames.get(key);
          if (!existing) {
            seenNames.set(key, playerItem);
          } else {
            const newSeen = playerItem.lastSeenMs || 0;
            const exSeen = existing.lastSeenMs || 0;
            if (newSeen > exSeen) {
              seenNames.set(key, playerItem);
            }
          }
        }
      });

      cachedLobbyPlayers = Array.from(seenNames.values());
      mergeColyseusUsersIntoLobby();
      renderFilteredLobbyPlayers();
    }, (err) => console.warn('Lobi dinleme hatası:', err));
  } catch (e) {
    console.warn("Lobi oyuncuları dinlenemedi:", e);
  }
}

export function loadBotCharactersUI(
  diff: 'basit' | 'orta' | 'zor' | 'uzman',
  onStartMatchGame: (level: number, diff: 'basit' | 'orta' | 'zor' | 'uzman', matchData: MatchState, variant: SudokuVariant) => void,
  onBotMatchProgress: (botProgress: number, enemyName: string) => Promise<void>
) {
  currentArenaDiff = diff;
  const filtered = BotCharacters.filter(b => b.difficulty === diff);

  ['basit', 'orta', 'zor'].forEach(d => {
    const btn = document.getElementById(`btn-diff-${d}`);
    if (btn) {
      if (d === diff) {
        let bgClass = "bg-emerald-600";
        if (d === 'orta') bgClass = "bg-amber-600";
        if (d === 'zor') bgClass = "bg-rose-600";
        btn.className = `arena-diff-btn flex-1 min-h-[34px] py-1 rounded-lg font-black text-xs transition-all ${bgClass} text-white shadow-sm cursor-pointer flex items-center justify-center`;
      } else {
        btn.className = "arena-diff-btn flex-1 min-h-[34px] py-1 rounded-lg font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent bg-transparent cursor-pointer flex items-center justify-center";
      }
    }
  });

  UIManager.renderBotCharacters(filtered, (selectedBot) => startBotMatch(selectedBot, onStartMatchGame, onBotMatchProgress));
}

export function setupMatchTimeButtons(): void {
  const btn3m = document.getElementById('btn-match-time-3m');
  const btn7m = document.getElementById('btn-match-time-7m');
  const btnNoLimit = document.getElementById('btn-match-time-no-limit');

  const updateTimeBtns = (activeSec: number) => {
    selectedMatchTimeSec = activeSec;
    [btn3m, btn7m, btnNoLimit].forEach(btn => {
      if (!btn) return;
      const sec = parseInt(btn.getAttribute('data-time') || '0');
      if (sec === activeSec) {
        btn.className = "match-time-btn flex-1 min-h-[34px] py-1 rounded-lg font-black text-xs transition-all bg-[var(--bg-card)] text-[var(--accent-gold-text)] border border-[var(--border-strong)] shadow-sm flex items-center justify-center gap-1 cursor-pointer";
      } else {
        btn.className = "match-time-btn flex-1 min-h-[34px] py-1 rounded-lg font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent bg-transparent flex items-center justify-center gap-1 cursor-pointer";
      }
    });
  };

  btn3m?.addEventListener('click', () => updateTimeBtns(180));
  btn7m?.addEventListener('click', () => updateTimeBtns(420));
  btnNoLimit?.addEventListener('click', () => updateTimeBtns(0));
}

export function startMatchWithDiff(
  diff: 'basit' | 'orta' | 'zor' | 'uzman',
  onStartMatchGame: (level: number, diff: 'basit' | 'orta' | 'zor' | 'uzman', matchData: MatchState, variant: SudokuVariant) => void,
  onBotMatchProgress?: (botProgress: number, enemyName: string) => Promise<void>
) {
  cancelQuickMatchmaking();

  const box = document.getElementById('match-search-status-box');
  const textEl = document.getElementById('match-search-status-text');

  if (box) box.classList.remove('hidden');
  isQuickMatching = true;

  let remainingSec = 8;
  const updateStatusText = (sec: number) => {
    if (textEl) {
      const isEn = getLang() === 'en';
      textEl.innerText = isEn
        ? `Searching online opponent... (${sec}s)`
        : `Online Rakip Aranıyor... (${sec} sn)`;
    }
  };

  updateStatusText(remainingSec);

  activeQuickMatchTimer = setInterval(() => {
    remainingSec -= 1;
    if (remainingSec >= 0) {
      updateStatusText(remainingSec);
    }
  }, 1000);

  const executeBotFallback = (reason?: string) => {
    cancelQuickMatchmaking();
    if (box) box.classList.add('hidden');
    UIManager.showToast(
      reason || t('toast_bot_match_started') || 'Rakip bulunamadı. Yapay Zekâ (Bot) ile maç başlatılıyor!',
      'info'
    );
    const expertBot = BotCharacters.find(b => b.difficulty === diff) || BotCharacters[0];
    startBotMatch(expertBot, onStartMatchGame, onBotMatchProgress || (async () => {}));
  };

  if (isTestRuntime() || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    quickMatchFallbackTimeout = setTimeout(() => {
      executeBotFallback();
    }, 1500);
    return;
  }

  try {
    const searchTimer = activeQuickMatchTimer;
    void duelSocketClient.connectLobby(UserManager.getUsername() || undefined).then(() => {
      if (isQuickMatching && searchTimer === activeQuickMatchTimer) {
        duelSocketClient.joinMatchmaking(diff, selectedMatchTimeSec as DuelTimeLimitSec);
      }
    }).catch(() => {
      if (isQuickMatching && searchTimer === activeQuickMatchTimer) executeBotFallback();
    });

    quickMatchUnsubFound = duelSocketClient.onMatchmakingMatchFound(async (readyData) => {
      cancelQuickMatchmaking();
      if (box) box.classList.add('hidden');
      UIManager.toggleModal('match-search-modal', false);
      cleanupArenaLobby();

      startColyseusDuelMatch(readyData);
      const room = await duelSocketClient.joinDuelRoom(readyData.roomId, UserManager.getUsername() || undefined);
      if (room) {
        duelSocketClient.sendDuelReady();
      } else {
        UIManager.showToast(t('toast_challenge_failed') || 'Düello odasına katılanamadı', 'error');
        cancelColyseusDuel();
      }
    });

    quickMatchFallbackTimeout = setTimeout(() => {
      if (isQuickMatching) {
        executeBotFallback();
      }
    }, 8500);
  } catch (err) {
    console.warn('[QuickMatchmaking] Soket hatası, bota geçiliyor:', err);
    executeBotFallback();
  }
}

export function handleIncomingChallenge(
  challenge: ChallengeRequest,
  onStartMatchGame: (level: number, diff: 'basit' | 'orta' | 'zor' | 'uzman', matchData: MatchState, variant: SudokuVariant) => void
) {
  if (getGameRuntimeState().isMatchMode) return;

  UIManager.renderIncomingChallengePopup(
    challenge,
    async () => {
      const match = await MatchEngine.respondToChallenge(challenge.challengeId, true, challenge);
      if (match) {
        if (getGameRuntimeState().isMatchMode) return;
        UIManager.toggleModal('match-search-modal', false);
        UIManager.toggleModal('multiplayer-hub-modal', false);
        UIManager.toggleModal('view-inbox', false);
        cleanupArenaLobby();
        UIManager.showToast(t('toast_match_started'), 'success');
        onStartMatchGame(1, challenge.difficulty, match, challenge.variant || 'classic');
      }
    },
    async () => {
      await MatchEngine.respondToChallenge(challenge.challengeId, false, challenge);
      UIManager.showToast(t('toast_challenge_declined'), 'info');
    }
  );
}

export function loadInboxData(
  onStartMatchGame: (level: number, diff: 'basit' | 'orta' | 'zor' | 'uzman', matchData: MatchState, variant: SudokuVariant) => void
) {
  MatchEngine.fetchPendingChallenges().then((challenges) => {
    UIManager.renderInbox(
      challenges,
      async (challenge) => {
        const match = await MatchEngine.respondToChallenge(challenge.challengeId, true, challenge);
        if (match) {
          if (getGameRuntimeState().isMatchMode) return;
          UIManager.toggleModal('match-search-modal', false);
          UIManager.toggleModal('multiplayer-hub-modal', false);
          UIManager.toggleModal('view-inbox', false);
          cleanupArenaLobby();
          UIManager.showToast(t('toast_challenge_accepted_with', { username: challenge.fromUsername }), 'success');
          onStartMatchGame(1, challenge.difficulty, match, challenge.variant || 'classic');
        }
      },
      async (challenge) => {
        await MatchEngine.respondToChallenge(challenge.challengeId, false, challenge);
        UIManager.showToast(t('toast_challenge_declined'), 'info');
        loadInboxData(onStartMatchGame);
      },
      () => loadInboxData(onStartMatchGame)
    );
  });
}

export function setupColyseusInviteListeners(): void {
  if (isTestRuntime()) return;
  colyseusInviteUnsubs.forEach(fn => fn());
  colyseusInviteUnsubs = [];

  const coldStartInviteId = consumePendingInviteId();
  if (coldStartInviteId) {
    UIManager.toggleModal('match-search-modal', true);
    duelSocketClient.getOnlineUsers();
  }

  const handleShowInvite = (invite: DuelInvite) => {
    if (activeInviteId || getGameRuntimeState().isMatchMode) {
      if (activeInviteId !== invite.inviteId) {
        duelSocketClient.respondInvite(invite.inviteId, false);
      }
      return;
    }

    activeInviteId = invite.inviteId;

    const challengeReq: ChallengeRequest = {
      challengeId: invite.inviteId,
      fromUid: invite.fromUid,
      fromUsername: invite.fromName,
      targetUid: invite.targetUid,
      targetUsername: UserManager.getUsername() || '',
      difficulty: invite.difficulty,
      durationSec: invite.timeLimitSec,
      variant: selectedArenaVariant,
      status: 'pending'
    };

    UIManager.renderIncomingChallengePopup(
      challengeReq,
      () => {
        duelSocketClient.respondInvite(invite.inviteId, true);
        activeInviteId = null;
      },
      () => {
        duelSocketClient.respondInvite(invite.inviteId, false);
        activeInviteId = null;
      }
    );
  };

  colyseusInviteUnsubs.push(
    duelSocketClient.onInviteReceived((invite) => handleShowInvite(invite))
  );

  colyseusInviteUnsubs.push(
    duelSocketClient.onInviteSent((invite) => {
      pendingOutgoingMap.set(invite.targetUid, invite.inviteId);
      renderFilteredLobbyPlayers();
    })
  );

  colyseusInviteUnsubs.push(
    duelSocketClient.onPendingInvites((invites) => {
      if (invites.length > 0 && !activeInviteId && !getGameRuntimeState().isMatchMode) {
        handleShowInvite(invites[0]);
      }
    })
  );

  colyseusInviteUnsubs.push(
    duelSocketClient.onInviteAccepted(async (readyData) => {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem('duel_active_ready_data', JSON.stringify(readyData));
      }
      UIManager.closeAllModals();
      cleanupArenaLobby();

      startColyseusDuelMatch(readyData);
      const room = await duelSocketClient.joinDuelRoom(readyData.roomId, UserManager.getUsername() || undefined);
      if (room) {
        duelSocketClient.sendDuelReady();
      } else {
        UIManager.showToast(t('toast_challenge_failed') || 'Düello odasına katılanamadı', 'error');
        cancelColyseusDuel();
      }
    })
  );

  colyseusInviteUnsubs.push(
    duelSocketClient.onInviteCancelled((payload) => {
      if (activeInviteId === payload.inviteId) {
        document.getElementById('challenge-popup')?.remove();
        activeInviteId = null;
        UIManager.showToast(t('toast_challenge_cancelled') || "Davet iptal edildi", "info");
      }
      let deletedAny = false;
      pendingOutgoingMap.forEach((v, k) => {
        if (v === payload.inviteId || v.includes(payload.inviteId)) {
          pendingOutgoingMap.delete(k);
          deletedAny = true;
        }
      });
      if (!deletedAny && pendingOutgoingMap.size > 0) {
        pendingOutgoingMap.clear();
      }
      renderFilteredLobbyPlayers();
    })
  );

  colyseusInviteUnsubs.push(
    duelSocketClient.onInviteDeclined((payload) => {
      if (activeInviteId === payload.inviteId) {
        document.getElementById('challenge-popup')?.remove();
        activeInviteId = null;
      }
      if (payload.byUid) pendingOutgoingMap.delete(payload.byUid);
      if (payload.byName) pendingOutgoingMap.delete(payload.byName);
      let deletedAny = false;
      pendingOutgoingMap.forEach((v, k) => {
        if (v === payload.inviteId || v.includes(payload.inviteId)) {
          pendingOutgoingMap.delete(k);
          deletedAny = true;
        }
      });
      if (!deletedAny && pendingOutgoingMap.size > 0 && !payload.byUid && !payload.byName) {
        pendingOutgoingMap.clear();
      }
      renderFilteredLobbyPlayers();
      UIManager.showToast(t('toast_challenge_declined') || `${payload.byName || 'Rakip'} daveti reddetti`, "info");
    })
  );

  colyseusInviteUnsubs.push(
    duelSocketClient.onInviteExpired((payload) => {
      if (activeInviteId === payload.inviteId) {
        document.getElementById('challenge-popup')?.remove();
        activeInviteId = null;
      }
      let deletedAny = false;
      pendingOutgoingMap.forEach((v, k) => {
        if (v === payload.inviteId || v.includes(payload.inviteId)) {
          pendingOutgoingMap.delete(k);
          deletedAny = true;
        }
      });
      if (!deletedAny && pendingOutgoingMap.size > 0) {
        pendingOutgoingMap.clear();
      }
      renderFilteredLobbyPlayers();
      UIManager.showToast(t('toast_invite_expired') || "Davet süresi doldu", "info");
    })
  );

  colyseusInviteUnsubs.push(
    duelSocketClient.onInviteError((payload) => {
      document.getElementById('challenge-popup')?.remove();
      activeInviteId = null;
      pendingOutgoingMap.clear();
      renderFilteredLobbyPlayers();
      UIManager.showToast(payload.message || "Davet hatası", "error");
    })
  );

  onDuelInviteTap((_inviteId) => {
    UIManager.toggleModal('match-search-modal', true);
    duelSocketClient.getOnlineUsers();
  });
}

export function initArenaController(callbacks: {
  onStartMatchGame: (level: number, diff: 'basit' | 'orta' | 'zor' | 'uzman', matchData: MatchState, variant: SudokuVariant) => void;
  onBotMatchProgress: (botProgress: number, enemyName: string) => Promise<void>;
  getRuleDescription: (variant: SudokuVariant) => string;
}): void {
  const { onStartMatchGame, onBotMatchProgress, getRuleDescription } = callbacks;
  setupColyseusInviteListeners();

  (['classic', 'irregular', 'killer', 'wordoku', 'samurai'] as SudokuVariant[]).forEach(v => {
    document.getElementById(`arena-variant-${v}`)?.addEventListener('click', () => {
      selectedArenaVariant = v;
      (['classic', 'irregular', 'killer', 'wordoku', 'samurai'] as SudokuVariant[]).forEach(other => {
        const btn = document.getElementById(`arena-variant-${other}`);
        if (btn) {
          if (other === v) {
            btn.className = "arena-variant-btn min-h-[36px] p-1 rounded-lg bg-[var(--bg-card)] text-[var(--accent-gold-text)] border border-[var(--border-strong)] shadow-sm flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform cursor-pointer";
          } else {
            btn.className = "arena-variant-btn min-h-[36px] p-1 rounded-lg bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/50 flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform cursor-pointer";
          }
        }
      });

      const badge = document.getElementById('arena-variant-multiplier-badge');
      const descEl = document.getElementById('arena-variant-rule-desc');
      const mults: Record<SudokuVariant, string> = { classic: '1.0x', wordoku: '1.2x', irregular: '1.5x', killer: '1.8x', samurai: '2.5x' };
      if (badge) badge.innerText = t('pts_multiplier', { mult: mults[v] || '1.0x' });
      if (descEl) descEl.innerText = getRuleDescription(v);
    });
  });

  let searchDebounceTimeout: ReturnType<typeof setTimeout> | null = null;
  const searchInput = document.getElementById('arena-lobby-search') as HTMLInputElement | null;
  searchInput?.addEventListener('input', () => {
    renderFilteredLobbyPlayers();

    if (searchDebounceTimeout) {
      clearTimeout(searchDebounceTimeout);
      searchDebounceTimeout = null;
    }

    const rawQuery = (searchInput.value || '').trim();
    if (rawQuery.length >= 2) {
      searchDebounceTimeout = setTimeout(async () => {
        const queryLower = rawQuery.toLowerCase();
        const hasMatch = cachedLobbyPlayers.some(p => (p.username || '').toLowerCase().includes(queryLower));
        if (!hasMatch) {
          const found = await UserManager.findUserByName(rawQuery);
          if (found && found.username) {
            const myUsername = UserManager.getUsername();
            const myUid = auth.currentUser?.uid || '';
            const foundUid = found.uid || found.username;

            if (found.username !== myUsername && foundUid !== myUid && found.username !== 'Guest' && found.username !== 'Misafir') {
              const alreadyAdded = cachedLobbyPlayers.some(p => p.username === found.username || p.uid === foundUid);
              if (!alreadyAdded) {
                cachedLobbyPlayers.push({
                  ...found,
                  onlineStatus: found.onlineStatus || 'offline'
                } as any);
                lastLobbyRenderKey = '';
                renderFilteredLobbyPlayers();
              }
            }
          }
        }
      }, 350);
    }
  });

  document.getElementById('tab-arena-lobby')?.addEventListener('click', () => {
    document.getElementById('section-arena-lobby')?.classList.remove('hidden');
    document.getElementById('section-arena-lobby')?.classList.add('flex');
    document.getElementById('section-arena-bots')?.classList.add('hidden');
    document.getElementById('section-arena-bots')?.classList.remove('flex');

    const searchEl = document.getElementById('arena-lobby-search') as HTMLInputElement | null;
    if (searchEl) searchEl.value = '';

    const tabLobby = document.getElementById('tab-arena-lobby');
    const tabBots = document.getElementById('tab-arena-bots');
    if (tabLobby) tabLobby.className = "flex-1 min-h-[36px] py-1 rounded-xl font-black text-xs transition-all bg-[var(--bg-card)] text-[var(--accent-gold-text)] border border-[var(--border-strong)] shadow-sm flex items-center justify-center gap-1.5 cursor-pointer";
    if (tabBots) tabBots.className = "flex-1 min-h-[36px] py-1 rounded-xl font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent flex items-center justify-center gap-1.5 cursor-pointer";
    loadArenaLobbyPlayers(onStartMatchGame, onBotMatchProgress);
  });

  document.getElementById('tab-arena-bots')?.addEventListener('click', () => {
    cleanupArenaLobby();
    document.getElementById('section-arena-bots')?.classList.remove('hidden');
    document.getElementById('section-arena-bots')?.classList.add('flex');
    document.getElementById('section-arena-lobby')?.classList.add('hidden');
    document.getElementById('section-arena-lobby')?.classList.remove('flex');

    const tabLobby = document.getElementById('tab-arena-lobby');
    const tabBots = document.getElementById('tab-arena-bots');
    if (tabBots) tabBots.className = "flex-1 min-h-[36px] py-1 rounded-xl font-black text-xs transition-all bg-[var(--bg-card)] text-[var(--accent-gold-text)] border border-[var(--border-strong)] shadow-sm flex items-center justify-center gap-1.5 cursor-pointer";
    if (tabLobby) tabLobby.className = "flex-1 min-h-[36px] py-1 rounded-xl font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent flex items-center justify-center gap-1.5 cursor-pointer";
    loadBotCharactersUI(currentArenaDiff, onStartMatchGame, onBotMatchProgress);
  });

  document.getElementById('btn-diff-basit')?.addEventListener('click', () => loadBotCharactersUI('basit', onStartMatchGame, onBotMatchProgress));
  document.getElementById('btn-diff-orta')?.addEventListener('click', () => loadBotCharactersUI('orta', onStartMatchGame, onBotMatchProgress));
  document.getElementById('btn-diff-zor')?.addEventListener('click', () => loadBotCharactersUI('zor', onStartMatchGame, onBotMatchProgress));

  document.getElementById('btn-open-match')?.addEventListener('click', (e) => {
    e.stopPropagation();
    UserManager.setPresence('available');
    UIManager.toggleModal('multiplayer-hub-modal', false);
    const searchEl = document.getElementById('arena-lobby-search') as HTMLInputElement | null;
    if (searchEl) searchEl.value = '';
    UIManager.toggleModal('match-search-modal', true);
    lastLobbyRenderKey = '';
    requestAnimationFrame(() => {
      try {
        loadArenaLobbyPlayers(onStartMatchGame, onBotMatchProgress);
        loadBotCharactersUI(currentArenaDiff, onStartMatchGame, onBotMatchProgress);
      } catch (err) {
        console.warn('Arena init err:', err);
      }
    });
  });

  document.getElementById('close-match-search')?.addEventListener('click', () => {
    cancelQuickMatchmaking();
    cleanupArenaLobby();
    MatchEngine.clearActiveMatch();
    const box = document.getElementById('match-search-status-box');
    if (box) box.classList.add('hidden');
    UIManager.toggleModal('match-search-modal', false);
  });

  document.getElementById('btn-cancel-match-search')?.addEventListener('click', () => {
    cancelQuickMatchmaking();
  });

  document.getElementById('btn-quick-online-match')?.addEventListener('click', () => {
    startMatchWithDiff(currentArenaDiff, onStartMatchGame, onBotMatchProgress);
  });

  setupMatchTimeButtons();

  document.getElementById('btn-open-inbox')?.addEventListener('click', () => {
    UIManager.toggleModal('view-inbox', true);
    loadInboxData(onStartMatchGame);
  });

  document.getElementById('close-inbox')?.addEventListener('click', () => {
    UIManager.toggleModal('view-inbox', false);
  });
}
