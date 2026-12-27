import { Icons } from '../../design/icons';

export const clanModalTemplate = `
<div id="clan-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[89] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell h-[84dvh] border-rose-500/40 text-[var(--text-primary)] drop-shadow-md rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col relative overflow-hidden animate-slide-up">
        <!-- 1. Üst Sinematik Header (Fixed Header) -->
        <div class="modal-fixed-header relative -mx-4 -mt-4 sm:-mx-5 sm:-mt-5 px-4 sm:px-5 py-3 mb-2.5 overflow-hidden rounded-t-3xl border-b border-rose-500/30 w-[calc(100%+2rem)] sm:w-[calc(100%+2.5rem)] shrink-0 box-border">
            <img src="/assets/menu/bg_clan.png" alt="Clan Background" class="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none" onerror="this.src='/assets/menu/bg_clan.svg'">
            <div class="absolute inset-0 bg-gradient-to-r from-[#070D19]/90 via-[#0E1729]/75 to-[#0E1729]/55 pointer-events-none"></div>

            <div class="relative z-10 flex items-center justify-between w-full gap-2">
                <div class="flex items-center gap-2 min-w-0 flex-1">
                    <div id="clan-modal-icon" class="w-9 h-9 bg-rose-500/30 border border-rose-400/60 text-rose-400 rounded-xl flex items-center justify-center text-xl shrink-0 shadow-lg">
                        ⛩️
                    </div>
                    <div class="min-w-0 flex-1">
                        <h3 id="clan-modal-name" class="text-base sm:text-lg font-black text-rose-300 truncate" data-i18n="menu_clan_title">Guild</h3>
                        <p id="clan-modal-desc" class="text-xs text-[var(--text-secondary)] font-medium leading-tight truncate mt-0.5" data-i18n="menu_clan_sub">Weekly Samurai Challenge & Guild Rune Vault</p>
                    </div>
                </div>
                <button id="btn-close-clan" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-xs font-bold cursor-pointer shrink-0 z-30">✕</button>
            </div>
        </div>

        <!-- 2. GÖRÜNÜM 1: KULLANICI KLANDA DEĞİLSE (#clan-no-clan-view) -->
        <div id="clan-no-clan-view" class="modal-fixed-body flex flex-col gap-2.5 w-full">
            <!-- 2-Sekmeli Geçiş Barı -->
            <div class="flex p-1 bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-subtle)] gap-1 shrink-0">
                <button id="clan-tab-browse" class="flex-1 py-1.5 rounded-lg text-xs font-black transition-all bg-[var(--accent-gold)] text-[var(--text-on-gold)] shadow-sm cursor-pointer" data-i18n="clan_tab_browse">Klanlar</button>
                <button id="clan-tab-create" class="flex-1 py-1.5 rounded-lg text-xs font-bold transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer" data-i18n="clan_tab_create">Klan Kur</button>
            </div>

            <!-- Klanlar Listesi Paneli (#clan-browse-panel) -->
            <div id="clan-browse-panel" class="w-full flex-1 min-h-0 flex flex-col gap-2">
                <div id="clan-public-list" class="modal-scroll-list flex-1 min-h-0 flex flex-col gap-2 pr-0.5">
                    <!-- Dinamik klan kartları basılacak -->
                </div>
            </div>

            <!-- Klan Kur Paneli (#clan-create-panel) -->
            <div id="clan-create-panel" class="w-full flex-1 min-h-0 hidden flex-col gap-2 justify-between">
                <div id="clan-create-requirements" class="flex items-center justify-between text-[11px] font-bold p-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] shrink-0">
                    <!-- Canlı Seviye/Altın/Kristal rozetleri basılacak -->
                </div>

                <div class="flex flex-col gap-1.5 shrink-0">
                    <div class="flex gap-1.5">
                        <input id="clan-create-name" type="text" placeholder="Klan Adı (Min 3 Harf)" class="flex-1 px-3 py-2 text-xs bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-xl text-[var(--text-primary)] focus:border-[var(--accent-gold)] outline-none" />
                        <input id="clan-create-tag" type="text" maxlength="4" placeholder="TAG" class="w-16 px-2 py-2 text-xs font-mono font-black uppercase text-center bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-xl text-[var(--accent-gold)] focus:border-[var(--accent-gold)] outline-none" />
                    </div>
                    <input id="clan-create-desc" type="text" placeholder="Klan Açıklaması (İsteğe bağlı)" class="w-full px-3 py-2 text-xs bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-xl text-[var(--text-primary)] focus:border-[var(--accent-gold)] outline-none" />

                    <!-- İkon Seçici -->
                    <div class="flex items-center justify-between gap-1 p-1.5 bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-subtle)]">
                        <span class="text-[10px] font-bold text-[var(--text-secondary)]">Simge:</span>
                        <div class="flex gap-1">
                            <button data-clan-icon="⛩️" class="clan-icon-opt-btn w-7 h-7 rounded-lg text-sm border-2 border-[var(--accent-gold)] bg-[var(--accent-gold)]/20 flex items-center justify-center cursor-pointer">⛩️</button>
                            <button data-clan-icon="🐉" class="clan-icon-opt-btn w-7 h-7 rounded-lg text-sm border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] flex items-center justify-center cursor-pointer">🐉</button>
                            <button data-clan-icon="⚔️" class="clan-icon-opt-btn w-7 h-7 rounded-lg text-sm border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] flex items-center justify-center cursor-pointer">⚔️</button>
                            <button data-clan-icon="🛡️" class="clan-icon-opt-btn w-7 h-7 rounded-lg text-sm border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] flex items-center justify-center cursor-pointer">🛡️</button>
                            <button data-clan-icon="🔥" class="clan-icon-opt-btn w-7 h-7 rounded-lg text-sm border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] flex items-center justify-center cursor-pointer">🔥</button>
                            <button data-clan-icon="💎" class="clan-icon-opt-btn w-7 h-7 rounded-lg text-sm border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] flex items-center justify-center cursor-pointer">💎</button>
                        </div>
                    </div>
                </div>

                <button id="btn-clan-create-submit" class="w-full min-h-[44px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0 mt-auto" data-i18n="clan_btn_create">
                    Klanı Kur (500 🪙 + 50 💎)
                </button>
            </div>
        </div>

        <!-- 3. GÖRÜNÜM 2: KULLANICI KLANDAYSA (#clan-member-view) -->
        <div id="clan-member-view" class="modal-fixed-body hidden flex-col gap-2.5 w-full">
            <!-- 3-Sekmeli Geçiş Barı -->
            <div class="flex p-1 bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-subtle)] gap-1 shrink-0">
                <button id="clan-tab-dungeon" class="flex-1 py-1.5 rounded-lg text-xs font-black transition-all bg-[var(--accent-gold)] text-[var(--text-on-gold)] shadow-sm cursor-pointer" data-i18n="clan_tab_dungeon">Lonca</button>
                <button id="clan-tab-members" class="flex-1 py-1.5 rounded-lg text-xs font-bold transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer" data-i18n="clan_tab_members">Üyeler</button>
                <button id="clan-tab-manage" class="flex-1 py-1.5 rounded-lg text-xs font-bold transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer relative hidden flex items-center justify-center gap-1">
                    <span data-i18n="clan_tab_manage">Yönet</span>
                    <span id="clan-req-badge" class="hidden bg-rose-500 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">0</span>
                </button>
            </div>

            <!-- Zindan Paneli (#clan-dungeon-panel) -->
            <div id="clan-dungeon-panel" class="w-full flex-1 min-h-0 flex flex-col gap-2 justify-between">
                <div class="flex flex-col gap-2 shrink-0">
                    <!-- Rün Tozu Kapısı İlerlemesi -->
                    <div class="w-full spatial-inner-panel rounded-xl p-2.5 text-center">
                        <div class="flex justify-between items-center mb-1">
                            <span class="text-[10px] font-black uppercase text-[var(--accent-cyan)] tracking-wider" data-i18n="clan_gate_title">Guild Rune Gate</span>
                            <span id="clan-dust-progress-label" class="text-[11px] font-mono font-black text-[var(--accent-cyan)]">0 / 500 ✨</span>
                        </div>
                        <div class="w-full bg-[#070D19]/50 h-2 rounded-full overflow-hidden flex border border-[var(--border-subtle)] shadow-inner">
                            <div id="clan-dust-progress-bar" class="bg-gradient-to-r from-cyan-400 to-emerald-400 h-full transition-all duration-300 rounded-full" style="width: 0%"></div>
                        </div>
                    </div>

                    <!-- Haftalık Canavar Durumu -->
                    <div class="w-full spatial-inner-panel border-rose-500/30 rounded-xl p-2.5 text-center">
                        <div class="flex justify-between items-center mb-1">
                            <span class="text-[10px] font-black uppercase text-rose-400 tracking-wider" data-i18n="clan_boss_title">Weekly Guild Goal</span>
                            <span id="clan-boss-hp-label" class="text-[11px] font-mono font-black text-[var(--accent-gold-text)]">5000 / 5000 HP</span>
                        </div>
                        <div class="w-full bg-[#070D19]/50 h-2 rounded-full overflow-hidden flex border border-rose-950/50 shadow-inner">
                            <div id="clan-boss-hp-bar" class="bg-gradient-to-r from-rose-500 to-amber-500 h-full transition-all duration-300 rounded-full" style="width: 100%"></div>
                        </div>
                    </div>
                </div>

                <div class="w-full shrink-0 mt-auto">
                    <!-- Bağış Butonu -->
                    <button id="btn-clan-donate-dust" class="w-full min-h-[44px] btn-3d-cyan font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                        <span>✨</span>
                        <span data-i18n="clan_donate_btn">Donate Rune Dust (5 💎 ➔ 50 ✨)</span>
                    </button>

                    <!-- Klan Sandığı Ödül Butonu -->
                    <button id="btn-clan-claim-chest" class="w-full min-h-[44px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer hidden" data-i18n="clan_btn_claim_chest">
                        🎁 Klan Sandığını Aç (+200 🪙 +15 💎)
                    </button>
                </div>
            </div>

            <!-- Üyeler Paneli (#clan-members-panel) -->
            <div id="clan-members-panel" class="w-full flex-1 min-h-0 hidden flex-col gap-2">
                <div id="clan-members-list" class="modal-scroll-list flex-1 min-h-0 flex flex-col gap-1.5 pr-0.5">
                    <!-- Dinamik üye listesi basılacak -->
                </div>
                <button id="btn-clan-leave" class="w-full min-h-[40px] spatial-inner-panel hover:border-rose-500/50 text-rose-400 font-bold py-2 rounded-xl text-xs active:scale-95 transition-all cursor-pointer shrink-0" data-i18n="clan_btn_leave">
                    Klandan Ayrıl
                </button>
            </div>

            <!-- Yönet Paneli (#clan-manage-panel) -->
            <div id="clan-manage-panel" class="w-full flex-1 min-h-0 hidden flex-col gap-2">
                <!-- Davet Gönder Satırı -->
                <div class="flex gap-2 shrink-0">
                    <input id="clan-invite-username-input" type="text" placeholder="Oyuncu kullanıcı adı..." class="flex-1 px-3 py-2 text-xs bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-xl text-[var(--text-primary)] focus:border-[var(--accent-gold)] outline-none" />
                    <button id="btn-clan-send-invite" class="btn-3d-gold font-black px-3 py-2 rounded-xl text-xs whitespace-nowrap cursor-pointer" data-i18n="clan_btn_send_invite">Davet Gönder</button>
                </div>

                <!-- Bekleyen Başvurular -->
                <div class="flex-1 min-h-0 flex flex-col gap-1.5">
                    <h4 class="text-[11px] font-black uppercase tracking-wider text-[var(--accent-gold)] shrink-0" data-i18n="clan_pending_requests">Bekleyen Başvurular</h4>
                    <div id="clan-requests-list" class="modal-scroll-list flex-1 min-h-0 flex flex-col gap-1.5 pr-0.5">
                        <!-- Dinamik başvuru listesi basılacak -->
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
`;