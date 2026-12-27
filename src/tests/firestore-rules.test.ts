// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest';
import rules from '../../firestore.rules?raw';
import firebaseConfig from '../../firebase.json';

describe('Firestore Rules & firebase.json Yapılandırma ve Güvenlik Denetimi', () => {
  it('1. firebase.json firestore.rules yapılandırmasını içermeli', () => {
    expect(firebaseConfig).toBeDefined();
    expect(firebaseConfig.firestore).toBeDefined();
    expect(firebaseConfig.firestore.rules).toBe('firestore.rules');
    expect(firebaseConfig.firestore.indexes).toBe('firestore.indexes.json');
  });

  it('2. firestore.rules dosyası clans ve clan_invites koleksiyonlarını tanımlamalı', () => {
    expect(typeof rules).toBe('string');
    expect(rules).toContain('match /clans/{clanId}');
    expect(rules).toContain('match /clan_invites/{inviteId}');
    expect(rules).toContain('match /leaderboard/{uid}');
    expect(rules).toContain('match /users/{uid}');
    expect(rules).toContain('match /{document=**}');
  });

  it('3. Sıradan klan üyeleri leaderUid ve klan kimlik alanlarını değiştirememeli ve klanı silememeli', () => {
    // Üye güncellemesinde kimlik ve liderlik alanları engellenmeli
    expect(rules).toContain("!request.resource.data.diff(resource.data).affectedKeys().hasAny(['id', 'leaderUid', 'name', 'tag', 'maxMembers', 'createdAtMs'])");
    // Sadece lider silebilir
    expect(rules).toContain('allow delete: if isClanLeader();');
    // Token name yerine leaderboard username veya toUid kullanılmalı
    expect(rules).not.toContain('request.auth.token.name');
  });

  it('4. clan_invites silme kuralı güvenli doğrulanmalı (fromUid veya isRecipient)', () => {
    expect(rules).toContain('resource.data.fromUid == request.auth.uid || isRecipient()');
    expect(rules).toContain('get(/databases/$(database)/documents/leaderboard/$(request.auth.uid)).data.username == resource.data.toUsername');
  });

  it('5. clan_invites oluşturma kuralı üye olmayanın sahte davet atmasını engellemeli', () => {
    expect(rules).toContain('request.resource.data.clanId is string');
    expect(rules).toContain('exists(/databases/$(database)/documents/clans/$(request.resource.data.clanId))');
    expect(rules).toContain('request.auth.uid in get(/databases/$(database)/documents/clans/$(request.resource.data.clanId)).data.memberUids');
  });

  it('6. Sıkılaştırılmış kural mantığı: klan lideri devri ve sıradan üye yetki kısıtı', () => {
    interface ClanData {
      id: string;
      name: string;
      tag: string;
      leaderUid: string;
      memberUids: string[];
      memberCount: number;
      maxMembers: number;
      createdAtMs: number;
      pendingRequests: unknown[];
      members: unknown[];
    }

    const protectedKeys = new Set(['id', 'leaderUid', 'name', 'tag', 'maxMembers', 'createdAtMs']);

    function canUpdateClan(
      authUid: string,
      existing: ClanData,
      incoming: ClanData,
      affectedKeys: string[]
    ): boolean {
      const isLeader = existing.leaderUid === authUid;
      const isMember = existing.memberUids.includes(authUid);

      // 1. Lider güncelliyor
      if (isLeader && (incoming.leaderUid === existing.leaderUid || existing.memberUids.includes(incoming.leaderUid))) {
        return true;
      }
      // 2. Sıradan üye güncelliyor: korumalı kimlik/liderlik alanları asla değişemez
      if (isMember && !affectedKeys.some(k => protectedKeys.has(k))) {
        return true;
      }
      // 3. Dışarıdan başvuru: sadece pendingRequests etkilenebilir
      if (affectedKeys.length === 1 && affectedKeys[0] === 'pendingRequests' && incoming.leaderUid === existing.leaderUid) {
        return true;
      }
      // 4. Davet kabul (katılma): sadece members, memberUids, memberCount etkilenebilir; mevcut üyeler silinemez
      const joinKeysOnly = affectedKeys.every(k => ['members', 'memberUids', 'memberCount'].includes(k));
      const hasAllExisting = existing.memberUids.every(u => incoming.memberUids.includes(u));
      if (
        joinKeysOnly &&
        incoming.memberUids.includes(authUid) &&
        !existing.memberUids.includes(authUid) &&
        hasAllExisting &&
        incoming.memberUids.length === existing.memberUids.length + 1 &&
        incoming.memberCount === existing.memberCount + 1 &&
        incoming.memberCount <= existing.maxMembers &&
        incoming.leaderUid === existing.leaderUid
      ) {
        return true;
      }
      return false;
    }

    const clan: ClanData = {
      id: 'clan_123',
      name: 'Ejder',
      tag: 'EJDR',
      leaderUid: 'leader_1',
      memberUids: ['leader_1', 'member_2'],
      memberCount: 2,
      maxMembers: 30,
      createdAtMs: 100000,
      pendingRequests: [],
      members: [{ uid: 'leader_1' }, { uid: 'member_2' }]
    };

    // Senaryo A: Sıradan üye (member_2) klan liderliğini çalmaya çalışıyor -> RED
    const maliciousAttempt: ClanData = { ...clan, leaderUid: 'member_2' };
    expect(canUpdateClan('member_2', clan, maliciousAttempt, ['leaderUid'])).toBe(false);

    // Senaryo B: Sıradan üye (member_2) klan adını veya etiketini değiştirmeye çalışıyor -> RED
    expect(canUpdateClan('member_2', clan, { ...clan, name: 'Hacked' }, ['name'])).toBe(false);
    expect(canUpdateClan('member_2', clan, { ...clan, tag: 'HCK' }, ['tag'])).toBe(false);

    // Senaryo C: Sıradan üye (member_2) katkı / sandık güncelliyor -> KABUL
    expect(canUpdateClan('member_2', clan, clan, ['runeDustBank'])).toBe(true);

    // Senaryo D: Lider başka üyeye devredebiliyor -> KABUL
    const leadershipTransfer: ClanData = { ...clan, leaderUid: 'member_2' };
    expect(canUpdateClan('leader_1', clan, leadershipTransfer, ['leaderUid'])).toBe(true);

    // Senaryo E: Dışarıdan katılırken klan adını/üyelerini değiştirme girişimi -> RED
    const maliciousJoin = {
      ...clan,
      name: 'Çalınan Klan',
      memberUids: ['leader_1', 'hacker_3'], // member_2 silinmiş!
      members: [{ uid: 'leader_1' }, { uid: 'hacker_3' }],
      memberCount: 2
    };
    expect(canUpdateClan('hacker_3', clan, maliciousJoin, ['name', 'memberUids', 'members'])).toBe(false);

    // Senaryo F: Dışarıdan kurala uygun meşru katılma -> KABUL
    const legitJoin = {
      ...clan,
      memberUids: [...clan.memberUids, 'user_3'],
      members: [...clan.members, { uid: 'user_3' }],
      memberCount: 3
    };
    expect(canUpdateClan('user_3', clan, legitJoin, ['members', 'memberUids', 'memberCount'])).toBe(true);
  });

  it('7. Kural mantığı: klan üyesi olmayan yabancı klan adına sahte davet oluşturamaz', () => {
    function canCreateInvite(authUid: string, invite: { fromUid: string; clanId: string }, clanMemberUids: string[]): boolean {
      if (invite.fromUid !== authUid) return false;
      if (!clanMemberUids.includes(authUid)) return false;
      return true;
    }

    const clanMemberUids = ['leader_1', 'member_2'];

    // Meşru klan üyesi davet atabilir -> KABUL
    expect(canCreateInvite('member_2', { fromUid: 'member_2', clanId: 'clan_123' }, clanMemberUids)).toBe(true);

    // Klan dışındaki yabancı sahte davet atmaya çalışıyor -> RED
    expect(canCreateInvite('stranger_9', { fromUid: 'stranger_9', clanId: 'clan_123' }, clanMemberUids)).toBe(false);

    // Başkasının adına davet atmaya çalışıyor -> RED
    expect(canCreateInvite('stranger_9', { fromUid: 'member_2', clanId: 'clan_123' }, clanMemberUids)).toBe(false);
  });
});
