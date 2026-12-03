// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { ClanManager, getActorUid } from '../engine/clanSystem';
import { UserManager } from '../store/userState';
import { updateSavedGamesCountUI } from '../controllers/saveController';
import { initClanController, openClanModal, renderClanModalUI } from '../controllers/clanController';
import { UIManager } from '../ui';
import { TRANSLATIONS } from '../i18n/translations';

describe('Faz 15 — MMORPG Klan Motoru ve Gerçek Davranış Testleri', () => {
  beforeEach(() => {
    localStorage.clear();
    UserManager.initUser();
  });

  it('1. Sahte Klan Yok: Başlangıçta klan listesi ve kullanıcı klanı boş olmalı', () => {
    expect(ClanManager.getPublicClans().length).toBe(0);
    expect(ClanManager.getUserClan()).toBeNull();
  });

  it('2. Seviye 100 + 500 Altın + 50 Kristal Kilidi Kontrolü', async () => {
    // 1. Seviye 99 + 600 Altın + 60 Kristal → level_too_low
    await UserManager.updateVariantLevel('classic', 99);
    await UserManager.updateProgress(99, 600);
    localStorage.setItem('sudoku_crystals', '60');

    let res = await ClanManager.createClan('Ejder Klanı', 'EJDR', 'Açıklama');
    expect(res.success).toBe(false);
    expect(res.error).toBe('level_too_low');

    // 2. Seviye 100 + 499 Altın + 60 Kristal → insufficient_gold
    await UserManager.updateVariantLevel('classic', 100);
    await UserManager.updateProgress(100, 499);
    localStorage.setItem('sudoku_crystals', '60');

    res = await ClanManager.createClan('Ejder Klanı', 'EJDR', 'Açıklama');
    expect(res.success).toBe(false);
    expect(res.error).toBe('insufficient_gold');

    // 3. Seviye 100 + 500 Altın + 49 Kristal → insufficient_crystals
    await UserManager.updateProgress(100, 500);
    localStorage.setItem('sudoku_crystals', '49');

    res = await ClanManager.createClan('Ejder Klanı', 'EJDR', 'Açıklama');
    expect(res.success).toBe(false);
    expect(res.error).toBe('insufficient_crystals');

    // 4. Seviye 100 + 600 Altın + 60 Kristal → Başarılı!
    await UserManager.updateProgress(100, 600);
    localStorage.setItem('sudoku_crystals', '60');

    res = await ClanManager.createClan('Ejder Klanı', 'EJDR', 'Efsanevi Klan');
    expect(res.success).toBe(true);
    expect(res.clan).toBeDefined();

    const createdClan = res.clan!;
    expect(createdClan.name).toBe('Ejder Klanı');
    expect(createdClan.tag).toBe('EJDR');
    expect(createdClan.members[0].role).toBe('leader');

    // Kalan ekonomi kontrolü: 600 - 500 = 100 Altın, 60 - 50 = 10 Kristal
    expect(UserManager.getGold()).toBe(100);
    expect(UserManager.getCrystals()).toBe(10);
  });

  it('3. Başvuru & Subay Yetkisi Hiyerarşisi', async () => {
    // Lider olarak klan kur
    await UserManager.updateVariantLevel('classic', 100);
    await UserManager.updateProgress(100, 1000);
    localStorage.setItem('sudoku_crystals', '100');

    const createRes = await ClanManager.createClan('Gölge Loncası', 'GLGE', 'Gizli Klan');
    expect(createRes.success).toBe(true);
    const clanId = createRes.clan!.id;
    const leaderUid = getActorUid();

    // uid_2 başvuru göndersin
    const reqRes2 = await ClanManager.requestToJoinClan(clanId, 'uid_2');
    expect(reqRes2.success).toBe(true);

    let clan = ClanManager.getUserClan()!;
    expect(clan.pendingRequests.length).toBe(1);
    expect(clan.pendingRequests[0].uid).toBe('uid_2');

    // Lider uid_2 başvurusunu onaylasın
    const appRes = await ClanManager.approveJoinRequest(clanId, 'uid_2', leaderUid);
    expect(appRes.success).toBe(true);

    clan = ClanManager.getUserClan()!;
    expect(clan.pendingRequests.length).toBe(0);
    const member2 = clan.members.find(m => m.uid === 'uid_2');
    expect(member2).toBeDefined();
    expect(member2?.role).toBe('member');

    // uid_3 başvuru göndersin
    const reqRes3 = await ClanManager.requestToJoinClan(clanId, 'uid_3');
    expect(reqRes3.success).toBe(true);

    // Normal member (uid_2) uid_3 başvurusunu onaylamaya çalışsın → unauthorized
    const unauthApprove = await ClanManager.approveJoinRequest(clanId, 'uid_3', 'uid_2');
    expect(unauthApprove.success).toBe(false);
    expect(unauthApprove.error).toBe('unauthorized');

    // Lider (leaderUid) uid_2'yi 'officer' yapsın
    const setRoleRes = await ClanManager.setMemberRole(clanId, 'uid_2', 'officer', leaderUid);
    expect(setRoleRes.success).toBe(true);

    clan = ClanManager.getUserClan()!;
    expect(clan.members.find(m => m.uid === 'uid_2')?.role).toBe('officer');

    // Artık Subay (uid_2) uid_3 başvurusunu onaylayabilmeli!
    const officerApprove = await ClanManager.approveJoinRequest(clanId, 'uid_3', 'uid_2');
    expect(officerApprove.success).toBe(true);

    clan = ClanManager.getUserClan()!;
    expect(clan.members.find(m => m.uid === 'uid_3')).toBeDefined();
  });

  it('4. Rün Tozu → Boss Hasarı → Gerçek Ödül & Çifte Talep Engeli', async () => {
    await UserManager.updateVariantLevel('classic', 100);
    await UserManager.updateProgress(100, 600);
    localStorage.setItem('sudoku_crystals', '60');

    await ClanManager.createClan('Zindan Avcıları', 'ZNDN', 'Samuray Zindanı');

    for (let i = 0; i < 4; i++) {
      const contrib = await ClanManager.recordPuzzleContribution('zor', 'samurai', true);
      expect(contrib.contributed).toBe(true);
      expect(contrib.dungeonUnlockedNow).toBe(false);
    }

    const lastDustContrib = await ClanManager.recordPuzzleContribution('zor', 'samurai', true);
    expect(lastDustContrib.contributed).toBe(true);
    expect(lastDustContrib.dungeonUnlockedNow).toBe(true);

    let clan = ClanManager.getUserClan()!;
    expect(clan.runeDustBank).toBe(500);
    expect(clan.isDungeonUnlocked).toBe(true);
    expect(clan.isBossDefeated).toBe(false);

    await ClanManager.recordPuzzleContribution('zor', 'samurai', true);
    await ClanManager.recordPuzzleContribution('zor', 'samurai', true);

    const bossKillContrib = await ClanManager.recordPuzzleContribution('zor', 'samurai', true);
    expect(bossKillContrib.bossDefeatedNow).toBe(true);

    clan = ClanManager.getUserClan()!;
    expect(clan.weeklyBossCurrentHealth).toBe(0);
    expect(clan.isBossDefeated).toBe(true);

    const claim1 = await ClanManager.claimWeeklyClanChest();
    expect(claim1.success).toBe(true);
    expect(claim1.rewardGold).toBe(300);
    expect(claim1.rewardCrystals).toBe(15);
    expect(claim1.isMvp).toBe(true);

    expect(UserManager.getGold()).toBe(400);
    expect(UserManager.getCrystals()).toBe(25);

    const claim2 = await ClanManager.claimWeeklyClanChest();
    expect(claim2.success).toBe(false);
    expect(claim2.error).toBe('already_claimed');
  });

  it('5. Çift Dilli Bütünlük: clan_* anahtarları TR ve EN içinde birebir tanımlı olmalı', () => {
    const clanKeys = [
      'clan_title',
      'clan_samurai_dungeon',
      'clan_donate_dust',
      'clan_dungeon_unlocked',
      'clan_boss_defeated',
      'clan_toast_donated',
      'clan_toast_dust_earned',
      'clan_toast_boss_damage',
      'clan_invite_title',
      'clan_invite_from',
      'clan_invite_accepted',
      'clan_invite_declined',
      'clan_tab_dungeon',
      'clan_tab_members',
      'clan_tab_manage',
      'clan_tab_browse',
      'clan_tab_create',
      'clan_role_leader',
      'clan_role_officer',
      'clan_role_member',
      'clan_btn_request_join',
      'clan_btn_requested',
      'clan_btn_create',
      'clan_create_req',
      'clan_btn_claim_chest',
      'clan_chest_claimed',
      'clan_btn_leave',
      'clan_btn_send_invite',
      'clan_empty_list',
      'clan_pending_requests',
      'clan_no_requests',
      'clan_invite_placeholder',
      'clan_status_join_or_create'
    ];

    clanKeys.forEach(k => {
      expect(TRANSLATIONS.tr[k as keyof typeof TRANSLATIONS.tr]).toBeDefined();
      expect(TRANSLATIONS.en[k as keyof typeof TRANSLATIONS.en]).toBeDefined();
    });
  });

  it('6. Klan Daveti Gönder & Kabul Et Akışı', async () => {
    localStorage.clear();
    await UserManager.updateVariantLevel('classic', 100);
    await UserManager.updateProgress(100, 600);
    localStorage.setItem('sudoku_crystals', '60');

    const createRes = await ClanManager.createClan('Davet Loncası', 'DVT', 'Davet Testi');
    expect(createRes.success).toBe(true);
    const clanId = createRes.clan!.id;

    const sendRes = await ClanManager.sendClanInvite(clanId, 'YeniUye');
    expect(sendRes.success).toBe(true);

    localStorage.setItem('sudoku_username', 'YeniUye');
    localStorage.setItem('sudoku_local_uid', 'uid_invited');

    const invites = await ClanManager.fetchIncomingInvites();
    expect(invites.length).toBe(1);
    expect(invites[0].clanId).toBe(clanId);
    expect(invites[0].toUsername).toBe('YeniUye');

    const acceptRes = await ClanManager.acceptClanInvite(invites[0].id);
    expect(acceptRes.success).toBe(true);

    const userClan = ClanManager.getUserClan();
    expect(userClan?.id).toBe(clanId);
    const member = userClan?.members.find(m => m.uid === 'uid_invited');
    expect(member).toBeDefined();
    expect(member?.role).toBe('member');

    const remainingInvites = await ClanManager.fetchIncomingInvites();
    expect(remainingInvites.length).toBe(0);
  });

  it('7. Ana Menü Kartı Yalıtımı: Klanı olmayan oyuncuda #menu-clan-dust-count "Katıl / Kur" olmalı', () => {
    document.body.innerHTML = '<div id="app"></div>';
    UIManager.mountUI();
    updateSavedGamesCountUI();

    const countEl = document.getElementById('menu-clan-dust-count');
    expect(countEl?.innerText).toBe(TRANSLATIONS.tr.clan_status_join_or_create);
    expect(countEl?.innerText).not.toBe('350/500');
  });

  it('8. Klan Merkezi Modal UI Geçişi (Klan Yok → Klan Var Lider Görünümü)', async () => {
    document.body.innerHTML = '<div id="app"></div>';
    UIManager.mountUI();
    initClanController();

    // 1. Klanı yokken açınca #clan-no-clan-view görünür olmalı, #clan-member-view gizli olmalı
    openClanModal();
    const noClanView = document.getElementById('clan-no-clan-view');
    const memberView = document.getElementById('clan-member-view');

    expect(noClanView?.classList.contains('hidden')).toBe(false);
    expect(memberView?.classList.contains('hidden')).toBe(true);

    // 2. Klan kuralım
    await UserManager.updateVariantLevel('classic', 100);
    await UserManager.updateProgress(100, 600);
    localStorage.setItem('sudoku_crystals', '60');
    const createRes = await ClanManager.createClan('Arayüz Klanı', 'ARYZ', 'Test');
    expect(createRes.success).toBe(true);

    // 3. UI tekrar render edildiğinde #clan-member-view görünür, #clan-tab-manage görünür olmalı
    renderClanModalUI();

    expect(noClanView?.classList.contains('hidden')).toBe(true);
    expect(memberView?.classList.contains('hidden')).toBe(false);

    const manageTab = document.getElementById('clan-tab-manage');
    expect(manageTab?.classList.contains('hidden')).toBe(false);
  });
});
