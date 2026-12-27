import { AnalyticsService as metrics } from '../services/analyticsService';
import { UIManager } from '../ui';
import { SoundManager } from '../engine/soundManager';
import { ClanManager, ClanDef, getActorUid, getMaxPlayerLevel } from '../engine/clanSystem';
import { UserManager } from '../store/userState';
import { updateSavedGamesCountUI } from './saveController';
import { updateCrystalDisplays } from './abilitiesController';
import { t, getLang, applyStaticTranslations } from '../i18n/translations';
import { escapeHTML } from '../utils/sanitize';

let activeNoClanTab: 'browse' | 'create' = 'browse';
let activeMemberTab: 'dungeon' | 'members' | 'manage' = 'dungeon';
let selectedClanIcon: string = '⛩️';

export function openClanModal(): void {
  UIManager.toggleModal('clan-modal', true);
  applyStaticTranslations();
  renderClanModalUI();

  Promise.all([ClanManager.fetchUserClan(), ClanManager.fetchAllClans()])
    .then(() => {
      renderClanModalUI();
      updateSavedGamesCountUI();
    })
    .catch(() => {});
}

export function closeClanModal(): void {
  SoundManager.playTap();
  UIManager.toggleModal('clan-modal', false);
}

export function renderClanModalUI(): void {
  const userClan = ClanManager.getUserClan();
  const noClanView = document.getElementById('clan-no-clan-view');
  const memberView = document.getElementById('clan-member-view');

  if (!userClan) {
    if (noClanView) {
      noClanView.classList.remove('hidden');
      noClanView.classList.add('flex');
    }
    if (memberView) {
      memberView.classList.add('hidden');
      memberView.classList.remove('flex');
    }
    renderNoClanViewUI();
  } else {
    if (noClanView) {
      noClanView.classList.add('hidden');
      noClanView.classList.remove('flex');
    }
    if (memberView) {
      memberView.classList.remove('hidden');
      memberView.classList.add('flex');
    }
    renderMemberViewUI(userClan);
  }
}

function renderNoClanViewUI(): void {
  const iconEl = document.getElementById('clan-modal-icon');
  const nameEl = document.getElementById('clan-modal-name');
  const descEl = document.getElementById('clan-modal-desc');

  if (iconEl) iconEl.innerText = '⛩️';
  if (nameEl) nameEl.innerText = t('menu_clan_title');
  if (descEl) descEl.innerText = t('menu_clan_sub');

  const tabBrowse = document.getElementById('clan-tab-browse');
  const tabCreate = document.getElementById('clan-tab-create');
  const panelBrowse = document.getElementById('clan-browse-panel');
  const panelCreate = document.getElementById('clan-create-panel');

  if (activeNoClanTab === 'browse') {
    if (tabBrowse) tabBrowse.className = 'flex-1 py-2 rounded-xl text-xs font-black transition-all bg-[var(--accent-gold)] text-[var(--text-on-gold)] shadow-sm cursor-pointer';
    if (tabCreate) tabCreate.className = 'flex-1 py-2 rounded-xl text-xs font-bold transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer';
    if (panelBrowse) {
      panelBrowse.classList.remove('hidden');
      panelBrowse.classList.add('flex');
    }
    if (panelCreate) {
      panelCreate.classList.add('hidden');
      panelCreate.classList.remove('flex');
    }
    renderPublicClansList();
  } else {
    if (tabCreate) tabCreate.className = 'flex-1 py-2 rounded-xl text-xs font-black transition-all bg-[var(--accent-gold)] text-[var(--text-on-gold)] shadow-sm cursor-pointer';
    if (tabBrowse) tabBrowse.className = 'flex-1 py-2 rounded-xl text-xs font-bold transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer';
    if (panelCreate) {
      panelCreate.classList.remove('hidden');
      panelCreate.classList.add('flex');
    }
    if (panelBrowse) {
      panelBrowse.classList.add('hidden');
      panelBrowse.classList.remove('flex');
    }
    renderCreateClanRequirements();
  }
}

function renderPublicClansList(): void {
  const publicListEl = document.getElementById('clan-public-list');
  if (!publicListEl) return;

  const clans = ClanManager.getPublicClans();
  const actorUid = getActorUid();

  if (clans.length === 0) {
    publicListEl.innerHTML = `<div class="p-4 text-center text-xs font-bold text-[var(--text-secondary)] leading-relaxed">${t('clan_empty_list')}</div>`;
    return;
  }

  publicListEl.innerHTML = clans.map(c => {
    const isRequested = c.pendingRequests?.some(r => r.uid === actorUid);
    const isFull = c.memberCount >= c.maxMembers;

    let actionBtnHTML = '';
    if (isRequested) {
      actionBtnHTML = `<button class="px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--bg-elevated)] text-[var(--text-secondary)] cursor-not-allowed" disabled>${t('clan_btn_requested')}</button>`;
    } else if (isFull) {
      actionBtnHTML = `<button class="px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--bg-elevated)] text-[var(--text-secondary)] cursor-not-allowed" disabled>Dolu</button>`;
    } else {
      actionBtnHTML = `<button data-clan-id="${c.id}" class="btn-request-join-clan btn-3d-gold font-black px-3 py-1.5 rounded-xl text-xs active:scale-95 transition-transform cursor-pointer">${t('clan_btn_request_join')}</button>`;
    }

    return `
      <div class="p-3 spatial-glass-card rounded-2xl flex justify-between items-center gap-2">
        <div class="flex items-center gap-2.5 min-w-0 flex-1">
          <span class="text-2xl shrink-0">${c.icon || '⛩️'}</span>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5">
              <span class="font-black text-xs text-[var(--accent-gold)]">[${escapeHTML(c.tag)}]</span>
              <span class="font-bold text-xs text-[var(--text-primary)] truncate">${escapeHTML(c.name)}</span>
            </div>
            <p class="text-[10px] text-[var(--text-secondary)] truncate mt-0.5">${escapeHTML(c.description || 'Aktif Sudoku Klanı')}</p>
          </div>
        </div>
        <div class="flex flex-col items-end gap-1 shrink-0">
          <span class="text-[10px] font-mono font-bold text-[var(--text-secondary)]">${c.memberCount}/${c.maxMembers}</span>
          ${actionBtnHTML}
        </div>
      </div>
    `;
  }).join('');

  publicListEl.querySelectorAll('.btn-request-join-clan').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const clanId = (e.currentTarget as HTMLElement).getAttribute('data-clan-id');
      if (!clanId) return;
      SoundManager.playTap();
      const res = await ClanManager.requestToJoinClan(clanId);
      if (res.success) metrics.trackEvent('clan_action',{action:'requestToJoinClan'});
      if (res.success) {
        UIManager.showToast('Başvuru gönderildi!', 'success');
        renderClanModalUI();
      } else {
        const msg = res.error === 'already_requested' ? 'Zaten başvurdunuz!' : 'Başvuru gönderilemedi!';
        UIManager.showToast(msg, 'error');
      }
    });
  });
}

function renderCreateClanRequirements(): void {
  const reqEl = document.getElementById('clan-create-requirements');
  if (!reqEl) return;

  const maxLevel = getMaxPlayerLevel();
  const gold = UserManager.getGold();
  const crystals = UserManager.getCrystals();

  const lvlOk = maxLevel >= 100;
  const goldOk = gold >= 500;
  const crysOk = crystals >= 50;

  reqEl.innerHTML = `
    <span class="${lvlOk ? 'text-emerald-400' : 'text-rose-400'}">Sv. ${maxLevel}/100</span>
    <span class="${goldOk ? 'text-emerald-400' : 'text-rose-400'}">${gold}/500 🪙</span>
    <span class="${crysOk ? 'text-emerald-400' : 'text-rose-400'}">${crystals}/50 💎</span>
  `;
}

function renderMemberViewUI(clan: ClanDef): void {
  const iconEl = document.getElementById('clan-modal-icon');
  const nameEl = document.getElementById('clan-modal-name');
  const descEl = document.getElementById('clan-modal-desc');

  if (iconEl) iconEl.innerText = clan.icon || '⛩️';
  if (nameEl) nameEl.innerText = `[${clan.tag}] ${clan.name}`;
  if (descEl) descEl.innerText = clan.description || 'Haftalık Lonca Mücadelesi & Lonca Kasası';

  const actorUid = getActorUid();
  const actorMember = clan.members?.find(m => m.uid === actorUid);
  const isLeaderOrOfficer = actorMember?.role === 'leader' || actorMember?.role === 'officer';

  const tabDungeon = document.getElementById('clan-tab-dungeon');
  const tabMembers = document.getElementById('clan-tab-members');
  const tabManage = document.getElementById('clan-tab-manage');
  const reqBadge = document.getElementById('clan-req-badge');

  if (tabManage) {
    if (isLeaderOrOfficer) {
      tabManage.classList.remove('hidden');
      tabManage.classList.add('flex');
      const reqCount = clan.pendingRequests?.length || 0;
      if (reqBadge) {
        if (reqCount > 0) {
          reqBadge.innerText = reqCount.toString();
          reqBadge.classList.remove('hidden');
        } else {
          reqBadge.classList.add('hidden');
        }
      }
    } else {
      tabManage.classList.add('hidden');
      tabManage.classList.remove('flex');
      if (activeMemberTab === 'manage') activeMemberTab = 'dungeon';
    }
  }

  const panelDungeon = document.getElementById('clan-dungeon-panel');
  const panelMembers = document.getElementById('clan-members-panel');
  const panelManage = document.getElementById('clan-manage-panel');

  if (activeMemberTab === 'dungeon') {
    if (tabDungeon) tabDungeon.className = 'flex-1 py-2 rounded-xl text-xs font-black transition-all bg-[var(--accent-gold)] text-[var(--text-on-gold)] shadow-sm cursor-pointer';
    if (tabMembers) tabMembers.className = 'flex-1 py-2 rounded-xl text-xs font-bold transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer';
    if (tabManage) tabManage.className = 'flex-1 py-2 rounded-xl text-xs font-bold transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer relative flex items-center justify-center gap-1';

    if (panelDungeon) {
      panelDungeon.classList.remove('hidden');
      panelDungeon.classList.add('flex');
    }
    if (panelMembers) {
      panelMembers.classList.add('hidden');
      panelMembers.classList.remove('flex');
    }
    if (panelManage) {
      panelManage.classList.add('hidden');
      panelManage.classList.remove('flex');
    }
    renderDungeonPanelUI(clan, actorUid);
  } else if (activeMemberTab === 'members') {
    if (tabMembers) tabMembers.className = 'flex-1 py-2 rounded-xl text-xs font-black transition-all bg-[var(--accent-gold)] text-[var(--text-on-gold)] shadow-sm cursor-pointer';
    if (tabDungeon) tabDungeon.className = 'flex-1 py-2 rounded-xl text-xs font-bold transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer';
    if (tabManage) tabManage.className = 'flex-1 py-2 rounded-xl text-xs font-bold transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer relative flex items-center justify-center gap-1';

    if (panelMembers) {
      panelMembers.classList.remove('hidden');
      panelMembers.classList.add('flex');
    }
    if (panelDungeon) {
      panelDungeon.classList.add('hidden');
      panelDungeon.classList.remove('flex');
    }
    if (panelManage) {
      panelManage.classList.add('hidden');
      panelManage.classList.remove('flex');
    }
    renderMembersPanelUI(clan, actorMember?.role || 'member');
  } else {
    if (tabManage) tabManage.className = 'flex-1 py-2 rounded-xl text-xs font-black transition-all bg-[var(--accent-gold)] text-[var(--text-on-gold)] shadow-sm cursor-pointer relative flex items-center justify-center gap-1';
    if (tabDungeon) tabDungeon.className = 'flex-1 py-2 rounded-xl text-xs font-bold transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer';
    if (tabMembers) tabMembers.className = 'flex-1 py-2 rounded-xl text-xs font-bold transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer';

    if (panelManage) {
      panelManage.classList.remove('hidden');
      panelManage.classList.add('flex');
    }
    if (panelDungeon) {
      panelDungeon.classList.add('hidden');
      panelDungeon.classList.remove('flex');
    }
    if (panelMembers) {
      panelMembers.classList.add('hidden');
      panelMembers.classList.remove('flex');
    }
    renderManagePanelUI(clan);
  }
}

function renderDungeonPanelUI(clan: ClanDef, actorUid: string): void {
  const dustLabel = document.getElementById('clan-dust-progress-label');
  const dustBar = document.getElementById('clan-dust-progress-bar');
  const bossLabel = document.getElementById('clan-boss-hp-label');
  const bossBar = document.getElementById('clan-boss-hp-bar');
  const donateBtn = document.getElementById('btn-clan-donate-dust') as HTMLButtonElement | null;
  const claimBtn = document.getElementById('btn-clan-claim-chest') as HTMLButtonElement | null;

  if (dustLabel) dustLabel.innerText = `${clan.runeDustBank} / ${clan.runeDustGoal} ✨`;
  if (dustBar) {
    const dustPct = Math.min(100, Math.round((clan.runeDustBank / clan.runeDustGoal) * 100));
    dustBar.style.width = `${dustPct}%`;
  }

  if (bossLabel) bossLabel.innerText = `${clan.weeklyBossCurrentHealth} / ${clan.weeklyBossMaxHealth} HP`;
  if (bossBar) {
    const hpPct = Math.round((clan.weeklyBossCurrentHealth / clan.weeklyBossMaxHealth) * 100);
    bossBar.style.width = `${hpPct}%`;
  }

  if (donateBtn) {
    if (clan.isDungeonUnlocked) {
      donateBtn.classList.add('hidden');
    } else {
      donateBtn.classList.remove('hidden');
      donateBtn.onclick = async () => {
        SoundManager.playNumber();
        const res = await ClanManager.donateRuneDust(5);
        if (res.success) metrics.trackEvent('clan_action',{action:'donateRuneDust'});
        if (res.success) {
          UIManager.showToast(t('clan_toast_donated', { amount: res.donatedDust }), 'success');
          if (res.dungeonUnlockedNow) {
            UIManager.showToast(t('clan_dungeon_unlocked'), 'success');
          }
          updateCrystalDisplays();
          updateSavedGamesCountUI();
          renderClanModalUI();
        } else {
          UIManager.showToast(t('ability_toast_no_crystals'), 'error');
        }
      };
    }
  }

  if (claimBtn) {
    if (clan.isBossDefeated) {
      claimBtn.classList.remove('hidden');
      const isClaimed = clan.claimedRewardUids?.includes(actorUid);
      if (isClaimed) {
        claimBtn.innerText = t('clan_chest_claimed');
        claimBtn.disabled = true;
        claimBtn.className = 'w-full min-h-[48px] spatial-inner-panel opacity-60 text-emerald-400 font-bold py-3 rounded-2xl text-xs cursor-not-allowed mt-1';
        claimBtn.onclick = null;
      } else {
        claimBtn.innerText = t('clan_btn_claim_chest');
        claimBtn.disabled = false;
        claimBtn.className = 'w-full min-h-[48px] btn-3d-gold font-black py-3 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer mt-1';
        claimBtn.onclick = async () => {
          SoundManager.playNumber();
          const res = await ClanManager.claimWeeklyClanChest();
          if (res.success) metrics.trackEvent('clan_action',{action:'claimWeeklyClanChest'});
          if (res.success) {
            UIManager.showToast(`🎁 +${res.rewardGold} 🪙 +${res.rewardCrystals} 💎`, 'success');
            UIManager.updateHeaderGold(UserManager.getGold());
            updateCrystalDisplays();
            updateSavedGamesCountUI();
            renderClanModalUI();
          } else {
            const err = res.error === 'already_claimed' ? t('clan_chest_claimed') : 'Ödül alınamadı!';
            UIManager.showToast(err, 'error');
          }
        };
      }
    } else {
      claimBtn.classList.add('hidden');
    }
  }
}

function renderMembersPanelUI(clan: ClanDef, actorRole: 'leader' | 'officer' | 'member'): void {
  const membersListEl = document.getElementById('clan-members-list');
  const leaveBtn = document.getElementById('btn-clan-leave');

  if (membersListEl) {
    const sorted = [...(clan.members || [])].sort((a, b) => {
      const contribA = (a.weeklyDamage || 0) + (a.weeklyDust || 0);
      const contribB = (b.weeklyDamage || 0) + (b.weeklyDust || 0);
      return contribB - contribA;
    });

    const actorUid = getActorUid();

    membersListEl.innerHTML = sorted.map(m => {
      let roleLabel = t('clan_role_member');
      let roleBadgeClass = 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]';

      if (m.role === 'leader') {
        roleLabel = t('clan_role_leader');
        roleBadgeClass = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      } else if (m.role === 'officer') {
        roleLabel = t('clan_role_officer');
        roleBadgeClass = 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
      }

      let actionsHTML = '';
      if (actorRole === 'leader' && m.uid !== actorUid) {
        const toggleRoleBtn = m.role === 'member'
          ? `<button data-uid="${m.uid}" class="btn-clan-promote text-[10px] font-bold px-2 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:brightness-110 cursor-pointer">Subay Yap</button>`
          : `<button data-uid="${m.uid}" class="btn-clan-demote text-[10px] font-bold px-2 py-1 rounded-lg bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:brightness-110 cursor-pointer">Üye Yap</button>`;

        actionsHTML = `
          <div class="flex items-center gap-1">
            ${toggleRoleBtn}
            <button data-uid="${m.uid}" class="btn-clan-kick text-[10px] font-bold px-2 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:brightness-110 cursor-pointer">Çıkar</button>
          </div>
        `;
      } else if (actorRole === 'officer' && m.role === 'member' && m.uid !== actorUid) {
        actionsHTML = `
          <button data-uid="${m.uid}" class="btn-clan-kick text-[10px] font-bold px-2 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:brightness-110 cursor-pointer">Çıkar</button>
        `;
      }

      return `
        <div class="p-2.5 spatial-glass-card rounded-2xl flex justify-between items-center gap-2">
          <div class="flex items-center gap-2 min-w-0 flex-1">
            <span class="text-xs font-black border px-1.5 py-0.5 rounded-md text-[10px] shrink-0 ${roleBadgeClass}">${roleLabel}</span>
            <span class="font-bold text-xs text-[var(--text-primary)] truncate">${escapeHTML(m.username)}</span>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <div class="text-right text-[10px] font-mono">
              <span class="text-[var(--accent-cyan)]">✨ ${m.weeklyDust || 0}</span>
              <span class="text-rose-400 ml-1.5">⚔️ ${m.weeklyDamage || 0}</span>
            </div>
            ${actionsHTML}
          </div>
        </div>
      `;
    }).join('');

    membersListEl.querySelectorAll('.btn-clan-promote').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const uid = (e.currentTarget as HTMLElement).getAttribute('data-uid');
        if (!uid) return;
        SoundManager.playTap();
        await ClanManager.setMemberRole(clan.id, uid, 'officer');
        renderClanModalUI();
      });
    });

    membersListEl.querySelectorAll('.btn-clan-demote').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const uid = (e.currentTarget as HTMLElement).getAttribute('data-uid');
        if (!uid) return;
        SoundManager.playTap();
        await ClanManager.setMemberRole(clan.id, uid, 'member');
        renderClanModalUI();
      });
    });

    membersListEl.querySelectorAll('.btn-clan-kick').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const uid = (e.currentTarget as HTMLElement).getAttribute('data-uid');
        if (!uid) return;
        SoundManager.playTap();
        await ClanManager.kickMember(clan.id, uid);
        renderClanModalUI();
      });
    });
  }

  if (leaveBtn) {
    leaveBtn.onclick = async () => {
      SoundManager.playTap();
      await ClanManager.leaveClan();
      updateSavedGamesCountUI();
      renderClanModalUI();
    };
  }
}

function renderManagePanelUI(clan: ClanDef): void {
  const inviteBtn = document.getElementById('btn-clan-send-invite');
  const inviteInput = document.getElementById('clan-invite-username-input') as HTMLInputElement | null;
  const requestsListEl = document.getElementById('clan-requests-list');

  if (inviteBtn && inviteInput) {
    inviteBtn.onclick = async () => {
      const targetName = inviteInput.value.trim();
      if (!targetName) return;
      SoundManager.playTap();
      const res = await ClanManager.sendClanInvite(clan.id, targetName);
      if (res.success) metrics.trackEvent('clan_action',{action:'sendClanInvite'});
      if (res.success) {
        UIManager.showToast('Davet gönderildi!', 'success');
        inviteInput.value = '';
      } else {
        UIManager.showToast('Davet gönderilemedi!', 'error');
      }
    };
  }

  if (requestsListEl) {
    const reqs = clan.pendingRequests || [];
    if (reqs.length === 0) {
      requestsListEl.innerHTML = `<p class="text-xs text-[var(--text-secondary)] font-medium p-2 text-center" data-i18n="clan_no_requests">${t('clan_no_requests')}</p>`;
      return;
    }

    requestsListEl.innerHTML = reqs.map(r => `
      <div class="p-2.5 spatial-glass-card rounded-2xl flex justify-between items-center gap-2">
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <span class="font-bold text-xs text-[var(--text-primary)] truncate">${escapeHTML(r.username)}</span>
          <span class="text-[10px] font-bold text-[var(--accent-gold)]">Sv. ${r.level}</span>
        </div>
        <div class="flex gap-1 shrink-0">
          <button data-uid="${r.uid}" class="btn-clan-approve-req btn-3d-gold font-black px-2.5 py-1 rounded-xl text-xs active:scale-95 transition-transform cursor-pointer">Onayla</button>
          <button data-uid="${r.uid}" class="btn-clan-reject-req spatial-inner-panel text-[var(--text-secondary)] hover:text-rose-400 font-bold px-2 py-1 rounded-xl text-xs active:scale-95 transition-transform cursor-pointer">Reddet</button>
        </div>
      </div>
    `).join('');

    requestsListEl.querySelectorAll('.btn-clan-approve-req').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const uid = (e.currentTarget as HTMLElement).getAttribute('data-uid');
        if (!uid) return;
        SoundManager.playTap();
        const res = await ClanManager.approveJoinRequest(clan.id, uid);
        if (res.success) metrics.trackEvent('clan_action',{action:'approveJoinRequest'});
        if (res.success) {
          UIManager.showToast('Başvuru onaylandı!', 'success');
        } else {
          UIManager.showToast('Başvuru onaylanamadı!', 'error');
        }
        renderClanModalUI();
      });
    });

    requestsListEl.querySelectorAll('.btn-clan-reject-req').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const uid = (e.currentTarget as HTMLElement).getAttribute('data-uid');
        if (!uid) return;
        SoundManager.playTap();
        await ClanManager.rejectJoinRequest(clan.id, uid);
        renderClanModalUI();
      });
    });
  }
}

export function initClanController(): void {
  // Çok Oyunculu Merkezi Modalı Olay Dinleyicileri
  document.getElementById('btn-open-multiplayer')?.addEventListener('click', () => {
    SoundManager.playTap();
    UIManager.toggleModal('multiplayer-hub-modal', true);
    applyStaticTranslations();
  });

  document.getElementById('btn-close-multiplayer')?.addEventListener('click', () => {
    SoundManager.playTap();
    UIManager.toggleModal('multiplayer-hub-modal', false);
  });

  document.getElementById('multiplayer-hub-modal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      SoundManager.playTap();
      UIManager.toggleModal('multiplayer-hub-modal', false);
    }
  });

  document.getElementById('btn-open-clan')?.addEventListener('click', () => {
    SoundManager.playTap();
    UIManager.toggleModal('multiplayer-hub-modal', false);
    openClanModal();
  });

  document.getElementById('btn-multiplayer-open-leagues')?.addEventListener('click', () => {
    SoundManager.playTap();
    UIManager.toggleModal('multiplayer-hub-modal', false);
    document.getElementById('btn-leaderboard')?.click();
  });

  document.getElementById('btn-close-clan')?.addEventListener('click', () => {
    closeClanModal();
  });

  document.getElementById('clan-modal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      closeClanModal();
    }
  });

  // Tab Listeners
  document.getElementById('clan-tab-browse')?.addEventListener('click', () => {
    SoundManager.playTap();
    activeNoClanTab = 'browse';
    renderClanModalUI();
  });

  document.getElementById('clan-tab-create')?.addEventListener('click', () => {
    SoundManager.playTap();
    activeNoClanTab = 'create';
    renderClanModalUI();
  });

  document.getElementById('clan-tab-dungeon')?.addEventListener('click', () => {
    SoundManager.playTap();
    activeMemberTab = 'dungeon';
    renderClanModalUI();
  });

  document.getElementById('clan-tab-members')?.addEventListener('click', () => {
    SoundManager.playTap();
    activeMemberTab = 'members';
    renderClanModalUI();
  });

  document.getElementById('clan-tab-manage')?.addEventListener('click', () => {
    SoundManager.playTap();
    activeMemberTab = 'manage';
    renderClanModalUI();
  });

  // Icon Selector Listeners
  document.querySelectorAll('.clan-icon-opt-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const icon = (e.currentTarget as HTMLElement).getAttribute('data-clan-icon');
      if (icon) {
        selectedClanIcon = icon;
        document.querySelectorAll('.clan-icon-opt-btn').forEach(b => {
          if (b === e.currentTarget) {
            b.className = 'clan-icon-opt-btn w-8 h-8 rounded-lg text-base border-2 border-[var(--accent-gold)] bg-[var(--accent-gold)]/20 flex items-center justify-center cursor-pointer';
          } else {
            b.className = 'clan-icon-opt-btn w-8 h-8 rounded-lg text-base border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] flex items-center justify-center cursor-pointer';
          }
        });
      }
    });
  });

  // Create Clan Submission
  document.getElementById('btn-clan-create-submit')?.addEventListener('click', async () => {
    const nameInput = document.getElementById('clan-create-name') as HTMLInputElement | null;
    const tagInput = document.getElementById('clan-create-tag') as HTMLInputElement | null;
    const descInput = document.getElementById('clan-create-desc') as HTMLInputElement | null;

    const name = nameInput?.value || '';
    const tag = tagInput?.value || '';
    const desc = descInput?.value || '';

    SoundManager.playTap();
    const res = await ClanManager.createClan(name, tag, desc, selectedClanIcon);

    if (res.success) {
      UIManager.showToast('⛩️ Klan oluşturuldu!', 'success');
      UIManager.updateHeaderGold(UserManager.getGold());
      updateCrystalDisplays();
      updateSavedGamesCountUI();
      renderClanModalUI();
    } else {
      let errText = 'Klan kurulamadı!';
      if (res.error === 'invalid_name') errText = 'Klan adı en az 3 karakter olmalıdır!';
      else if (res.error === 'invalid_tag') errText = 'TAG 2-4 büyük harf olmalıdır!';
      else if (res.error === 'level_too_low') errText = 'En az Seviye 100 olmalısınız!';
      else if (res.error === 'insufficient_gold') errText = 'Yetersiz Altın (500 gerekiyor)!';
      else if (res.error === 'insufficient_crystals') errText = 'Yetersiz Kristal (50 gerekiyor)!';
      UIManager.showToast(errText, 'error');
    }
  });
}
