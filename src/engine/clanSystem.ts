import type { Tier } from './tiers';
import { doc, collection, getDocs, setDoc, deleteDoc, query, where } from 'firebase/firestore';
import { auth, db } from '../api/firebase';
import { UserManager } from '../store/userState';
import { isTestRuntime } from '../store/userTypes';
import { SudokuVariant } from './sudoku';

export const CLAN_CREATE_MIN_LEVEL = 100;
export const CLAN_CREATE_COST_GOLD = 500;
export const CLAN_CREATE_COST_CRYSTALS = 50;
export const CLAN_MAX_MEMBERS = 30;
export const CLAN_GATE_GOAL = 500;
export const CLAN_WEEKLY_BOSS_HP = 5000;
export const CLAN_CHEST_REWARD_GOLD = 200;
export const CLAN_CHEST_REWARD_CRYSTALS = 15;
export const CLAN_MVP_BONUS_GOLD = 100;

export type ClanRole = 'leader' | 'officer' | 'member';

export interface ClanMember {
  uid: string;
  username: string;
  role: ClanRole;
  weeklyDust: number;
  weeklyDamage: number;
  joinedAtMs: number;
}

export interface ClanJoinRequest {
  uid: string;
  username: string;
  level: number;
  requestedAtMs: number;
}

export interface ClanInvite {
  id: string;
  clanId: string;
  clanName: string;
  clanTag: string;
  clanIcon: string;
  fromUid: string;
  fromUsername: string;
  toUsername: string;
  toUid?: string;
  createdAtMs: number;
}

export interface ClanDef {
  id: string;
  name: string;
  tag: string;
  description: string;
  icon: string;
  leaderUid: string;
  createdAtMs: number;
  weekKey: string;
  runeDustBank: number;
  runeDustGoal: number;
  isDungeonUnlocked: boolean;
  weeklyBossMaxHealth: number;
  weeklyBossCurrentHealth: number;
  isBossDefeated: boolean;
  claimedRewardUids: string[];
  memberCount: number;
  maxMembers: number;
  memberUids: string[];
  members: ClanMember[];
  pendingRequests: ClanJoinRequest[];
}

const STORAGE_KEY_CLANS = 'sudokumap_clans_store_v2';
const STORAGE_KEY_INVITES = 'sudokumap_clan_invites_v2';

let cachedUserClan: ClanDef | null = null;

export function getCurrentWeekKey(): string {
  const date = new Date();
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  const padWeek = String(weekNo).padStart(2, '0');
  return `${d.getUTCFullYear()}-W${padWeek}`;
}

export function getActorUid(): string {
  if (auth && auth.currentUser?.uid) {
    return auth.currentUser.uid;
  }
  let localUid = typeof localStorage !== 'undefined' ? localStorage.getItem('sudoku_local_uid') : null;
  if (!localUid) {
    localUid = 'local_user_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('sudoku_local_uid', localUid);
    }
  }
  return localUid;
}

export function getMaxPlayerLevel(): number {
  const variants: SudokuVariant[] = ['classic', 'irregular', 'killer', 'wordoku', 'samurai'];
  const levels = variants.map(v => UserManager.getVariantLevel(v));
  return Math.max(...levels, 1);
}

export function checkAndResetClanWeek(clan: ClanDef): boolean {
  const currentWeek = getCurrentWeekKey();
  if (clan.weekKey !== currentWeek) {
    clan.weekKey = currentWeek;
    clan.runeDustBank = 0;
    clan.isDungeonUnlocked = false;
    clan.weeklyBossCurrentHealth = clan.weeklyBossMaxHealth || CLAN_WEEKLY_BOSS_HP;
    clan.isBossDefeated = false;
    clan.claimedRewardUids = [];
    if (Array.isArray(clan.members)) {
      clan.members = clan.members.map(m => ({
        ...m,
        weeklyDust: 0,
        weeklyDamage: 0
      }));
    }
    return true;
  }
  return false;
}

function isLocalMode(): boolean {
  return isTestRuntime() || (typeof navigator !== 'undefined' && navigator.onLine === false);
}

function getLocalClans(): ClanDef[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CLANS);
    if (!raw) return [];
    const clans: ClanDef[] = JSON.parse(raw);
    let dirty = false;
    for (const c of clans) {
      if (checkAndResetClanWeek(c)) dirty = true;
    }
    if (dirty) {
      saveLocalClans(clans);
    }
    return clans;
  } catch {
    return [];
  }
}

function saveLocalClans(clans: ClanDef[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_CLANS, JSON.stringify(clans));
  } catch {
    // ignore
  }
}

function getLocalInvites(): ClanInvite[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_INVITES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalInvites(invites: ClanInvite[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_INVITES, JSON.stringify(invites));
  } catch {
    // ignore
  }
}

const secureClans = import.meta.env.VITE_CLAN_COMMANDS === '1' && !isTestRuntime();

// Never downgrade an authenticated command to a Firestore write after an error.
async function command(clanId: string, action: string, fields: Record<string, unknown> = {}) {
  const user = auth.currentUser;
  if (!user || isLocalMode()) return {success:false, error:'offline'};
  try {
    const url = new URL(import.meta.env.VITE_DUEL_SERVER_URL || 'wss://sudokumap-duel.duckdns.org');
    if (url.protocol === 'wss:') url.protocol = 'https:';
    if (url.protocol !== 'https:') throw new Error('HTTPS required');
    const token = await user.getIdToken();
    const response = await fetch(new URL('/clan/command', url), {
      method:'POST', redirect:'error', signal:AbortSignal.timeout(12000),
      headers:{'Content-Type':'application/json', Authorization:'Bearer '+token},
      body:JSON.stringify({...fields,clanId,action})
    });
    if (!response.ok || auth.currentUser?.uid !== user.uid) throw new Error('Clan request rejected');
    const result: {clan?:ClanDef|null} = await response.json();
    if (result.clan !== undefined) {
      const local = getLocalClans().filter(c=>c.id!==clanId);
      if (result.clan) local.push(result.clan);
      saveLocalClans(local);
      cachedUserClan = null;
    }
    return {success:true, clan:result.clan ?? undefined};
  } catch {
    return {success:false, error:'clan_sync_failed'};
  }
}

export const ClanManager = {
  getCachedUserClan(): ClanDef | null {
    const actorUid = getActorUid();
    const localClans = getLocalClans();
    if (cachedUserClan) {
      const stillExists = localClans.find(c => c.id === cachedUserClan!.id && (c.memberUids?.includes(actorUid) || c.members?.some(m => m.uid === actorUid)));
      if (!stillExists) {
        cachedUserClan = null;
      } else {
        cachedUserClan = stillExists;
        if (checkAndResetClanWeek(cachedUserClan)) {
          this.saveClan(cachedUserClan);
        }
        return cachedUserClan;
      }
    }
    const userClan = localClans.find(c => c.memberUids?.includes(actorUid) || c.members?.some(m => m.uid === actorUid));
    if (userClan) {
      if (checkAndResetClanWeek(userClan)) {
        this.saveClan(userClan);
      }
      cachedUserClan = userClan;
      return userClan;
    }
    cachedUserClan = null;
    return null;
  },

  getUserClan(): ClanDef | null {
    return this.getCachedUserClan();
  },

  async fetchUserClan(): Promise<ClanDef | null> {
    const actorUid = getActorUid();
    if (isLocalMode()) {
      return this.getUserClan();
    }
    try {
      const q = query(collection(db, 'clans'), where('memberUids', 'array-contains', actorUid));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const clan = snap.docs[0].data() as ClanDef;
        const wasReset = checkAndResetClanWeek(clan);
        if (wasReset && !secureClans) {
          await setDoc(doc(db, 'clans', clan.id), clan, { merge: true });
        }
        cachedUserClan = clan;
        const local = getLocalClans();
        const idx = local.findIndex(c => c.id === clan.id);
        if (idx !== -1) local[idx] = clan; else local.push(clan);
        saveLocalClans(local);
        return clan;
      }
    } catch (e) {
      console.warn('fetchUserClan error:', e);
    }
    cachedUserClan = null;
    return this.getUserClan();
  },

  async fetchAllClans(): Promise<ClanDef[]> {
    if (isLocalMode()) {
      return getLocalClans();
    }
    try {
      const snap = await getDocs(collection(db, 'clans'));
      const clans: ClanDef[] = [];
      snap.forEach(d => {
        const clan = d.data() as ClanDef;
        const wasReset = checkAndResetClanWeek(clan);
        if (wasReset && !secureClans) {
          setDoc(doc(db, 'clans', clan.id), clan, { merge: true }).catch(() => {});
        }
        clans.push(clan);
      });
      saveLocalClans(clans);
      return clans;
    } catch (e) {
      console.warn('fetchAllClans error:', e);
      return getLocalClans();
    }
  },

  getPublicClans(): ClanDef[] {
    return getLocalClans();
  },

  canCreateClan(): {
    ok: boolean;
    reason?: 'already_in_clan' | 'level_too_low' | 'insufficient_gold' | 'insufficient_crystals';
    maxLevel: number;
    gold: number;
    crystals: number;
  } {
    const userClan = this.getUserClan();
    const maxLevel = getMaxPlayerLevel();
    const gold = UserManager.getGold();
    const crystals = UserManager.getCrystals();

    if (userClan) {
      return { ok: false, reason: 'already_in_clan', maxLevel, gold, crystals };
    }
    if (maxLevel < CLAN_CREATE_MIN_LEVEL) {
      return { ok: false, reason: 'level_too_low', maxLevel, gold, crystals };
    }
    if (gold < CLAN_CREATE_COST_GOLD) {
      return { ok: false, reason: 'insufficient_gold', maxLevel, gold, crystals };
    }
    if (crystals < CLAN_CREATE_COST_CRYSTALS) {
      return { ok: false, reason: 'insufficient_crystals', maxLevel, gold, crystals };
    }
    return { ok: true, maxLevel, gold, crystals };
  },

  async createClan(
    name: string,
    tag: string,
    description: string,
    icon: string = '⛩️'
  ): Promise<{ success: boolean; clan?: ClanDef; error?: string }> {
    if (!name || name.trim().length < 3) {
      return { success: false, error: 'invalid_name' };
    }
    const cleanTag = tag.trim().toUpperCase();
    if (cleanTag.length < 2 || cleanTag.length > 4 || !/^[A-Z0-9]+$/.test(cleanTag)) {
      return { success: false, error: 'invalid_tag' };
    }
    const can = this.canCreateClan();
    if (!can.ok) {
      return { success: false, error: can.reason };
    }

    const actorUid = getActorUid();
    const username = UserManager.getUsername() || 'Oyuncu';

    if (secureClans) {
      const id = 'clan_' + crypto.randomUUID();
      const result = await command(id,'create',{name:name.trim(),tag:cleanTag,description:description.trim(),icon});
      if (result.success) {
        await UserManager.spendCrystals(CLAN_CREATE_COST_CRYSTALS);
        await UserManager.updateProgress(UserManager.getCurrentLevel(), UserManager.getGold()-CLAN_CREATE_COST_GOLD);
      }
      return result;
    }
    await UserManager.spendCrystals(CLAN_CREATE_COST_CRYSTALS);
    await UserManager.updateProgress(UserManager.getCurrentLevel(), UserManager.getGold() - CLAN_CREATE_COST_GOLD);

    const now = Date.now();
    const newClan: ClanDef = {
      id: `clan_${now}_${Math.random().toString(36).substring(2, 6)}`,
      name: name.trim(),
      tag: cleanTag,
      description: description.trim() || 'Aktif Sudoku Klanı',
      icon: icon || '⛩️',
      leaderUid: actorUid,
      createdAtMs: now,
      weekKey: getCurrentWeekKey(),
      runeDustBank: 0,
      runeDustGoal: CLAN_GATE_GOAL,
      isDungeonUnlocked: false,
      weeklyBossMaxHealth: CLAN_WEEKLY_BOSS_HP,
      weeklyBossCurrentHealth: CLAN_WEEKLY_BOSS_HP,
      isBossDefeated: false,
      claimedRewardUids: [],
      memberCount: 1,
      maxMembers: CLAN_MAX_MEMBERS,
      memberUids: [actorUid],
      members: [
        {
          uid: actorUid,
          username,
          role: 'leader',
          weeklyDust: 0,
          weeklyDamage: 0,
          joinedAtMs: now
        }
      ],
      pendingRequests: []
    };

    cachedUserClan = newClan;
    await this.saveClan(newClan);
    return { success: true, clan: newClan };
  },

  async requestToJoinClan(clanId: string, overrideActorUid?: string): Promise<{ success: boolean; error?: string }> {
    if (secureClans) return command(clanId,'request');
    const actorUid = overrideActorUid || getActorUid();
    if (this.getUserClan() && !overrideActorUid) {
      return { success: false, error: 'already_in_clan' };
    }

    const localClans = getLocalClans();
    const clan = localClans.find(c => c.id === clanId);
    if (!clan) {
      return { success: false, error: 'clan_not_found' };
    }
    if (clan.memberCount >= clan.maxMembers) {
      return { success: false, error: 'clan_full' };
    }
    if (clan.pendingRequests?.some(r => r.uid === actorUid)) {
      return { success: false, error: 'already_requested' };
    }

    const req: ClanJoinRequest = {
      uid: actorUid,
      username: actorUid === getActorUid() ? (UserManager.getUsername() || 'Oyuncu') : `User_${actorUid.slice(0, 5)}`,
      level: getMaxPlayerLevel(),
      requestedAtMs: Date.now()
    };
    if (!clan.pendingRequests) clan.pendingRequests = [];
    clan.pendingRequests.push(req);

    await this.saveClan(clan);
    return { success: true };
  },

  async approveJoinRequest(clanId: string, targetUid: string, overrideActorUid?: string): Promise<{ success: boolean; error?: string }> {
    if (secureClans) return command(clanId,'approve',{target:targetUid});
    const actorUid = overrideActorUid || getActorUid();
    const localClans = getLocalClans();
    const clan = localClans.find(c => c.id === clanId);
    if (!clan) {
      return { success: false, error: 'clan_not_found' };
    }

    const actorMember = clan.members?.find(m => m.uid === actorUid);
    if (!actorMember || (actorMember.role !== 'leader' && actorMember.role !== 'officer')) {
      return { success: false, error: 'unauthorized' };
    }

    const reqIdx = clan.pendingRequests?.findIndex(r => r.uid === targetUid) ?? -1;
    if (reqIdx === -1) {
      return { success: false, error: 'request_not_found' };
    }

    if (clan.memberCount >= clan.maxMembers) {
      return { success: false, error: 'clan_full' };
    }

    const [targetReq] = clan.pendingRequests.splice(reqIdx, 1);
    clan.members.push({
      uid: targetUid,
      username: targetReq.username,
      role: 'member',
      weeklyDust: 0,
      weeklyDamage: 0,
      joinedAtMs: Date.now()
    });
    if (!clan.memberUids.includes(targetUid)) {
      clan.memberUids.push(targetUid);
    }
    clan.memberCount = clan.members.length;

    await this.saveClan(clan);
    return { success: true };
  },

  async rejectJoinRequest(clanId: string, targetUid: string, overrideActorUid?: string): Promise<{ success: boolean; error?: string }> {
    if (secureClans) return command(clanId,'reject',{target:targetUid});
    const actorUid = overrideActorUid || getActorUid();
    const localClans = getLocalClans();
    const clan = localClans.find(c => c.id === clanId);
    if (!clan) return { success: false, error: 'clan_not_found' };

    const actorMember = clan.members?.find(m => m.uid === actorUid);
    if (!actorMember || (actorMember.role !== 'leader' && actorMember.role !== 'officer')) {
      return { success: false, error: 'unauthorized' };
    }

    const reqIdx = clan.pendingRequests?.findIndex(r => r.uid === targetUid) ?? -1;
    if (reqIdx !== -1) {
      clan.pendingRequests.splice(reqIdx, 1);
      await this.saveClan(clan);
    }
    return { success: true };
  },

  async setMemberRole(
    clanId: string,
    targetUid: string,
    newRole: 'officer' | 'member',
    overrideActorUid?: string
  ): Promise<{ success: boolean; error?: string }> {
    if (secureClans) return command(clanId,'role',{target:targetUid,role:newRole});
    const actorUid = overrideActorUid || getActorUid();
    const localClans = getLocalClans();
    const clan = localClans.find(c => c.id === clanId);
    if (!clan) return { success: false, error: 'clan_not_found' };

    if (clan.leaderUid !== actorUid) {
      return { success: false, error: 'unauthorized' };
    }

    if (targetUid === clan.leaderUid) {
      return { success: false, error: 'unauthorized' };
    }

    const targetMember = clan.members?.find(m => m.uid === targetUid);
    if (!targetMember) return { success: false, error: 'member_not_found' };

    targetMember.role = newRole;
    await this.saveClan(clan);
    return { success: true };
  },

  async kickMember(clanId: string, targetUid: string, overrideActorUid?: string): Promise<{ success: boolean; error?: string }> {
    if (secureClans) return command(clanId,'kick',{target:targetUid});
    const actorUid = overrideActorUid || getActorUid();
    const localClans = getLocalClans();
    const clan = localClans.find(c => c.id === clanId);
    if (!clan) return { success: false, error: 'clan_not_found' };

    if (targetUid === actorUid) {
      return { success: false, error: 'cannot_kick_self' };
    }

    const actorMember = clan.members?.find(m => m.uid === actorUid);
    const targetMember = clan.members?.find(m => m.uid === targetUid);

    if (!actorMember || !targetMember) return { success: false, error: 'not_found' };

    if (actorMember.role === 'leader') {
      // Leader can kick anyone except self
    } else if (actorMember.role === 'officer') {
      if (targetMember.role !== 'member') {
        return { success: false, error: 'unauthorized' };
      }
    } else {
      return { success: false, error: 'unauthorized' };
    }

    clan.members = clan.members.filter(m => m.uid !== targetUid);
    clan.memberUids = clan.memberUids.filter(id => id !== targetUid);
    clan.memberCount = clan.members.length;

    await this.saveClan(clan);
    return { success: true };
  },

  async leaveClan(overrideActorUid?: string): Promise<{ success: boolean; error?: string }> {
    const actorUid = overrideActorUid || getActorUid();
    const clans = getLocalClans();
    const clan = clans.find(c => c.memberUids?.includes(actorUid) || c.members?.some(m => m.uid === actorUid));
    if (!clan) return { success: false, error: 'not_in_clan' };

    if (secureClans) return command(clan.id,'leave');
    clan.members = clan.members.filter(m => m.uid !== actorUid);
    clan.memberUids = clan.memberUids.filter(id => id !== actorUid);

    if (clan.members.length === 0) {
      await this.deleteClan(clan.id);
      if (cachedUserClan?.id === clan.id) cachedUserClan = null;
      return { success: true };
    }

    if (clan.leaderUid === actorUid) {
      const nextLeader = clan.members.find(m => m.role === 'officer') || clan.members[0];
      if (nextLeader) {
        nextLeader.role = 'leader';
        clan.leaderUid = nextLeader.uid;
      }
    }

    clan.memberCount = clan.members.length;
    await this.saveClan(clan);

    if (cachedUserClan?.id === clan.id) cachedUserClan = null;
    return { success: true };
  },

  async sendClanInvite(clanId: string, targetUsername: string, overrideActorUid?: string): Promise<{ success: boolean; error?: string }> {
    if (secureClans) return command(clanId,'invite',{target:targetUsername});
    const actorUid = overrideActorUid || getActorUid();
    const localClans = getLocalClans();
    const clan = localClans.find(c => c.id === clanId);
    if (!clan) return { success: false, error: 'clan_not_found' };

    const actorMember = clan.members?.find(m => m.uid === actorUid);
    if (!actorMember || (actorMember.role !== 'leader' && actorMember.role !== 'officer')) {
      return { success: false, error: 'unauthorized' };
    }

    const invite: ClanInvite = {
      id: `invite_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      clanId: clan.id,
      clanName: clan.name,
      clanTag: clan.tag,
      clanIcon: clan.icon,
      fromUid: actorUid,
      fromUsername: UserManager.getUsername() || 'Oyuncu',
      toUsername: targetUsername,
      createdAtMs: Date.now()
    };

    const invites = getLocalInvites();
    invites.push(invite);
    saveLocalInvites(invites);

    if (!isLocalMode()) {
      try {
        await setDoc(doc(db, 'clan_invites', invite.id), invite);
      } catch (e) {
        console.warn('sendClanInvite error:', e);
      }
    }

    return { success: true };
  },

  async fetchIncomingInvites(): Promise<ClanInvite[]> {
    const username = UserManager.getUsername();
    if (!username || (secureClans && !auth.currentUser)) return [];

    if (isLocalMode()) {
      return getLocalInvites().filter(i => secureClans ? i.toUid === getActorUid() : i.toUsername === username);
    }
    try {
      const q = query(collection(db, 'clan_invites'), secureClans ? where('toUid', '==', getActorUid()) : where('toUsername', '==', username));
      const snap = await getDocs(q);
      const list: ClanInvite[] = [];
      snap.forEach(d => list.push(d.data() as ClanInvite));
      saveLocalInvites(list);
      return list;
    } catch (e) {
      console.warn('fetchIncomingInvites error:', e);
      return getLocalInvites().filter(i => secureClans ? i.toUid === getActorUid() : i.toUsername === username);
    }
  },

  async acceptClanInvite(inviteId: string): Promise<{ success: boolean; error?: string }> {
    if (this.getUserClan()) {
      return { success: false, error: 'already_in_clan' };
    }

    const invites = getLocalInvites();
    if (secureClans) {
      const item = invites.find(i=>i.id===inviteId && i.toUid===getActorUid());
      if (!item) return {success:false,error:'invite_not_found'};
      const result = await command(item.clanId,'accept',{inviteId});
      if (result.success) saveLocalInvites(invites.filter(i=>i.id!==inviteId));
      return result;
    }
    const inviteIdx = invites.findIndex(i => i.id === inviteId);
    if (inviteIdx === -1) return { success: false, error: 'invite_not_found' };

    const invite = invites[inviteIdx];
    const clans = getLocalClans();
    const clan = clans.find(c => c.id === invite.clanId);
    if (!clan) return { success: false, error: 'clan_not_found' };

    if (clan.memberCount >= clan.maxMembers) {
      return { success: false, error: 'clan_full' };
    }

    const actorUid = getActorUid();
    clan.members.push({
      uid: actorUid,
      username: UserManager.getUsername() || 'Oyuncu',
      role: 'member',
      weeklyDust: 0,
      weeklyDamage: 0,
      joinedAtMs: Date.now()
    });
    if (!clan.memberUids.includes(actorUid)) {
      clan.memberUids.push(actorUid);
    }
    clan.memberCount = clan.members.length;

    invites.splice(inviteIdx, 1);
    saveLocalInvites(invites);

    if (!isLocalMode()) {
      try {
        await deleteDoc(doc(db, 'clan_invites', inviteId));
      } catch (e) {
        console.warn('acceptClanInvite deleteDoc error:', e);
      }
    }

    cachedUserClan = clan;
    await this.saveClan(clan);
    return { success: true };
  },

  async declineClanInvite(inviteId: string): Promise<{ success: boolean; error?: string }> {
    const invites = getLocalInvites();
    if (secureClans) {
      const item = invites.find(i=>i.id===inviteId && i.toUid===getActorUid());
      if (!item) return {success:false,error:'invite_not_found'};
      const result = await command(item.clanId,'decline',{inviteId});
      if (result.success) saveLocalInvites(invites.filter(i=>i.id!==inviteId));
      return result;
    }
    const inviteIdx = invites.findIndex(i => i.id === inviteId);
    if (inviteIdx !== -1) {
      invites.splice(inviteIdx, 1);
      saveLocalInvites(invites);
    }

    if (!isLocalMode()) {
      try {
        await deleteDoc(doc(db, 'clan_invites', inviteId));
      } catch (e) {
        console.warn('declineClanInvite error:', e);
      }
    }
    return { success: true };
  },

  async recordPuzzleContribution(
    diff: Tier,
    variant: SudokuVariant = 'classic',
    isFlawless: boolean = false
  ): Promise<{
    contributed: boolean;
    dustGained?: number;
    damageDealt?: number;
    dungeonUnlockedNow?: boolean;
    bossDefeatedNow?: boolean;
  }> {
    const clan = this.getUserClan();
    if (!clan) return { contributed: false };

    const multiplier = variant === 'samurai' ? 2 : (variant === 'killer' || variant === 'irregular' ? 1.25 : 1);
    const actorUid = getActorUid();
    const member = clan.members?.find(m => m.uid === actorUid);

    if (!clan.isDungeonUnlocked) {
      const baseDust = diff === 'basit' ? 15 : (diff === 'orta' ? 30 : 50);
      const dustGained = Math.round(baseDust * multiplier);
      if (secureClans) {
        const result = await command(clan.id,'dust',{amount:dustGained});
        if (!result.clan) return {contributed:false};
        return {contributed:true,dustGained,dungeonUnlockedNow:result.clan.isDungeonUnlocked};
      }
      clan.runeDustBank += dustGained;
      if (member) member.weeklyDust = (member.weeklyDust || 0) + dustGained;

      let dungeonUnlockedNow = false;
      if (clan.runeDustBank >= clan.runeDustGoal) {
        clan.isDungeonUnlocked = true;
        dungeonUnlockedNow = true;
      }
      await this.saveClan(clan);
      return { contributed: true, dustGained, dungeonUnlockedNow };
    } else if (!clan.isBossDefeated) {
      const baseDamage = diff === 'basit' ? 150 : (diff === 'orta' ? 350 : 600);
      const damageDealt = Math.round(baseDamage * multiplier * (isFlawless ? 1.5 : 1));
      if (secureClans) {
        const result = await command(clan.id,'damage',{amount:damageDealt});
        if (!result.clan) return {contributed:false};
        return {contributed:true,damageDealt,bossDefeatedNow:result.clan.isBossDefeated};
      }
      clan.weeklyBossCurrentHealth = Math.max(0, clan.weeklyBossCurrentHealth - damageDealt);
      if (member) member.weeklyDamage = (member.weeklyDamage || 0) + damageDealt;

      let bossDefeatedNow = false;
      if (clan.weeklyBossCurrentHealth <= 0) {
        clan.weeklyBossCurrentHealth = 0;
        clan.isBossDefeated = true;
        bossDefeatedNow = true;
      }
      await this.saveClan(clan);
      return { contributed: true, damageDealt, bossDefeatedNow };
    } else {
      return { contributed: true };
    }
  },

  async donateRuneDust(
    amountCrystals: number
  ): Promise<{ success: boolean; error?: string; donatedDust: number; dungeonUnlockedNow: boolean }> {
    const clan = this.getUserClan();
    if (!clan || amountCrystals <= 0) {
      return { success: false, error: 'no_clan', donatedDust: 0, dungeonUnlockedNow: false };
    }
    if (clan.isDungeonUnlocked) {
      return { success: false, error: 'already_unlocked', donatedDust: 0, dungeonUnlockedNow: false };
    }

    if (secureClans) {
      const failed = {success:false,donatedDust:0,dungeonUnlockedNow:false};
      if (!Number.isSafeInteger(amountCrystals) || amountCrystals>UserManager.getCrystals()) return failed;
      const result = await command(clan.id,'dust',{amount:amountCrystals*10});
      if (!result.clan || !await UserManager.spendCrystals(amountCrystals)) return failed;
      return {success:true,donatedDust:amountCrystals*10,dungeonUnlockedNow:result.clan.isDungeonUnlocked};
    }
    const spent = await UserManager.spendCrystals(amountCrystals);
    if (!spent) {
      return { success: false, error: 'insufficient_crystals', donatedDust: 0, dungeonUnlockedNow: false };
    }

    const dustGain = amountCrystals * 10;
    clan.runeDustBank += dustGain;

    const actorUid = getActorUid();
    const member = clan.members?.find(m => m.uid === actorUid);
    if (member) member.weeklyDust = (member.weeklyDust || 0) + dustGain;

    let dungeonUnlockedNow = false;
    if (clan.runeDustBank >= clan.runeDustGoal) {
      clan.isDungeonUnlocked = true;
      dungeonUnlockedNow = true;
    }

    await this.saveClan(clan);
    return {
      success: true,
      donatedDust: dustGain,
      dungeonUnlockedNow
    };
  },

  async claimWeeklyClanChest(): Promise<{
    success: boolean;
    error?: string;
    rewardGold?: number;
    rewardCrystals?: number;
    isMvp?: boolean;
  }> {
    const clan = this.getUserClan();
    if (!clan) return { success: false, error: 'no_clan' };
    if (!clan.isBossDefeated) return { success: false, error: 'boss_not_defeated' };

    const actorUid = getActorUid();
    const member = clan.members?.find(m => m.uid === actorUid);
    const totalContrib = (member?.weeklyDamage || 0) + (member?.weeklyDust || 0);

    if (!member || totalContrib <= 0) {
      return { success: false, error: 'no_contribution' };
    }
    if (!clan.claimedRewardUids) clan.claimedRewardUids = [];
    if (clan.claimedRewardUids.includes(actorUid)) {
      return { success: false, error: 'already_claimed' };
    }

    if (secureClans) {
      const result = await command(clan.id,'claim');
      if (!result.clan) return {success:false,error:'clan_sync_failed'};
      clan.members = result.clan.members;
    }
    const sortedMembers = [...clan.members].sort((a, b) => {
      const dmgDiff = (b.weeklyDamage || 0) - (a.weeklyDamage || 0);
      if (dmgDiff !== 0) return dmgDiff;
      return (b.weeklyDust || 0) - (a.weeklyDust || 0);
    });

    const isMvp = sortedMembers[0]?.uid === actorUid;
    const rewardGold = CLAN_CHEST_REWARD_GOLD + (isMvp ? CLAN_MVP_BONUS_GOLD : 0);
    const rewardCrystals = CLAN_CHEST_REWARD_CRYSTALS;

    await UserManager.updateProgress(UserManager.getCurrentLevel(), UserManager.getGold() + rewardGold);
    await UserManager.addCrystals(rewardCrystals);

    if (!secureClans) {
      clan.claimedRewardUids.push(actorUid);
      await this.saveClan(clan);
    }

    return {
      success: true,
      rewardGold,
      rewardCrystals,
      isMvp
    };
  },

  async damageSamuraiBoss(damageHp: number): Promise<{ bossDefeated: boolean; remainingHp: number }> {
    const clan = this.getUserClan();
    if (!clan || !clan.isDungeonUnlocked || clan.isBossDefeated) {
      return { bossDefeated: clan?.isBossDefeated || false, remainingHp: clan?.weeklyBossCurrentHealth || 0 };
    }
    if (secureClans) {
      const result = await command(clan.id,'damage',{amount:damageHp});
      const current = result.clan || clan;
      return {bossDefeated:current.isBossDefeated,remainingHp:current.weeklyBossCurrentHealth};
    }
    clan.weeklyBossCurrentHealth = Math.max(0, clan.weeklyBossCurrentHealth - damageHp);
    if (clan.weeklyBossCurrentHealth === 0) {
      clan.isBossDefeated = true;
    }
    await this.saveClan(clan);
    return { bossDefeated: clan.isBossDefeated, remainingHp: clan.weeklyBossCurrentHealth };
  },

  async saveClan(clan: ClanDef): Promise<void> {
    const actorUid = getActorUid();
    if (clan.memberUids?.includes(actorUid) || clan.members?.some(m => m.uid === actorUid)) {
      cachedUserClan = clan;
    }
    const local = getLocalClans();
    const idx = local.findIndex(c => c.id === clan.id);
    if (idx !== -1) local[idx] = clan; else local.push(clan);
    saveLocalClans(local);

    if (!secureClans && !isLocalMode()) {
      try {
        await setDoc(doc(db, 'clans', clan.id), clan);
      } catch (e) {
        console.warn('saveClan error:', e);
      }
    }
  },

  async deleteClan(clanId: string): Promise<void> {
    const local = getLocalClans().filter(c => c.id !== clanId);
    saveLocalClans(local);

    if (cachedUserClan?.id === clanId) {
      cachedUserClan = null;
    }

    if (!secureClans && !isLocalMode()) {
      try {
        await deleteDoc(doc(db, 'clans', clanId));
      } catch (e) {
        console.warn('deleteClan error:', e);
      }
    }
  }
};
