import { Icons } from '../../design/icons';

export const clanModalTemplate = `
<div id="clan-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[89] p-4 font-sans">
    <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto panel-obsidian border-rose-500/50 text-white drop-shadow-md rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col relative hidden-scrollbar">
        <!-- 1. Üst Sinematik Header -->
        <div class="relative -mx-5 -mt-5 px-5 pt-5 pb-3.5 mb-3 overflow-hidden rounded-t-3xl border-b border-rose-500/30 pr-12">
            <img src="/assets/menu/bg_clan.png" alt="Clan Background" class="absolute inset-0 w-full h-full object-cover opacity-40 pointer-events-none" onerror="this.src='/assets/menu/bg_clan.svg'">
            <div class="absolute inset-0 spatial-vignette-vertical pointer-events-none"></div>
            <button id="btn-close-clan" class="absolute top-3.5 right-3.5 spatial-close-btn rounded-full w-10 h-10 min-w-[40px] min-h-[40px] flex items-center justify-center text-sm font-bold cursor-pointer z-30">✕</button>

            <div class="text-center relative z-10">
                <div id="clan-modal-icon" class="w-12 h-12 bg-rose-500/30 border border-rose-400/60 text-rose-400 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-1.5 shadow-xl animate-pulse">
                    ⛩️
                </div>
                <h3 id="clan-modal-name" class="text-lg font-black text-rose-400 drop-shadow mb-0.5" data-i18n="menu_clan_title">Clan Dungeon</h3>
                <p id="clan-modal-desc" class="text-xs text-amber-100/80 drop-shadow font-medium" data-i18n="menu_clan_sub">Weekly Samurai Dungeon & Clan Rune Vault</p>
            </div>
        </div>

        <!-- 2. GÖRÜNÜM 1: KULLANICI KLANDA DEĞİLSE (#clan-no-clan-view) -->
        <div id="clan-no-clan-view" class="w-full flex flex-col gap-3">
            <!-- 2-Sekmeli Geçiş Barı -->
            <div class="flex p-1 bg-[var(--bg-elevated)] rounded-2xl border border-[var(--border-subtle)] gap-1">
                <button id="clan-tab-browse" class="flex-1 py-2 rounded-xl text-xs font-black transition-all bg-[var(--accent-gold)] text-[var(--text-on-gold)] shadow-sm cursor-pointer" data-i18n="clan_tab_browse">Klanlar</button>
                <button id="clan-tab-create" class="flex-1 py-2 rounded-xl text-xs font-bold transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer" data-i18n="clan_tab_create">Klan Kur</button>
            </div>

            <!-- Klanlar Listesi Paneli (#clan-browse-panel) -->
            <div id="clan-browse-panel" class="w-full flex flex-col gap-2">
                <div id="clan-public-list" class="w-full flex flex-col gap-2 max-h-[42vh] overflow-y-auto pr-0.5 hidden-scrollbar">
                    <!-- Dinamik klan kartları basılacak -->
                </div>
            </div>

            <!-- Klan Kur Paneli (#clan-create-panel) -->
            <div id="clan-create-panel" class="w-full flex flex-col gap-3 hidden">
                <div id="clan-create-requirements" class="flex items-center justify-between text-[11px] font-bold p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                    <!-- Canlı Seviye/Altın/Kristal rozetleri basılacak -->
                </div>

                <div class="flex flex-col gap-2">
                    <div class="flex gap-2">
                        <input id="clan-create-name" type="text" placeholder="Klan Adı (Min 3 Harf)" class="flex-1 px-3 py-2.5 text-xs bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-xl text-[var(--text-primary)] focus:border-[var(--accent-gold)] outline-none" />
                        <input id="clan-create-tag" type="text" maxlength="4" placeholder="TAG" class="w-20 px-3 py-2.5 text-xs font-mono font-black uppercase text-center bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-xl text-[var(--accent-gold)] focus:border-[var(--accent-gold)] outline-none" />
                    </div>
                    <input id="clan-create-desc" type="text" placeholder="Klan Açıklaması (İsteğe bağlı)" class="w-full px-3 py-2.5 text-xs bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-xl text-[var(--text-primary)] focus:border-[var(--accent-gold)] outline-none" />

                    <!-- İkon Seçici -->
                    <div class="flex items-center justify-between gap-1 mt-1 p-2 bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-subtle)]">
                        <span class="text-[11px] font-bold text-[var(--text-secondary)]">Simge:</span>
                        <div class="flex gap-1.5">
                            <button data-clan-icon="⛩️" class="clan-icon-opt-btn w-8 h-8 rounded-lg text-base border-2 border-[var(--accent-gold)] bg-[var(--accent-gold)]/20 flex items-center justify-center cursor-pointer">⛩️</button>
                            <button data-clan-icon="🐉" class="clan-icon-opt-btn w-8 h-8 rounded-lg text-base border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] flex items-center justify-center cursor-pointer">🐉</button>
                            <button data-clan-icon="⚔️" class="clan-icon-opt-btn w-8 h-8 rounded-lg text-base border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] flex items-center justify-center cursor-pointer">⚔️</button>
                            <button data-clan-icon="🛡️" class="clan-icon-opt-btn w-8 h-8 rounded-lg text-base border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] flex items-center justify-center cursor-pointer">🛡️</button>
                            <button data-clan-icon="🔥" class="clan-icon-opt-btn w-8 h-8 rounded-lg text-base border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] flex items-center justify-center cursor-pointer">🔥</button>
                            <button data-clan-icon="💎" class="clan-icon-opt-btn w-8 h-8 rounded-lg text-base border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] flex items-center justify-center cursor-pointer">💎</button>
                        </div>
                    </div>
                </div>

                <button id="btn-clan-create-submit" class="w-full min-h-[48px] btn-3d-gold font-black py-3 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer mt-1" data-i18n="clan_btn_create">
                    Klanı Kur (500 🪙 + 50 💎)
                </button>
            </div>
        </div>

        <!-- 3. GÖRÜNÜM 2: KULLANICI KLANDAYSA (#clan-member-view) -->
        <div id="clan-member-view" class="w-full flex flex-col gap-3 hidden">
            <!-- 3-Sekmeli Geçiş Barı -->
            <div class="flex p-1 bg-[var(--bg-elevated)] rounded-2xl border border-[var(--border-subtle)] gap-1">
                <button id="clan-tab-dungeon" class="flex-1 py-2 rounded-xl text-xs font-black transition-all bg-[var(--accent-gold)] text-[var(--text-on-gold)] shadow-sm cursor-pointer" data-i18n="clan_tab_dungeon">Zindan</button>
                <button id="clan-tab-members" class="flex-1 py-2 rounded-xl text-xs font-bold transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer" data-i18n="clan_tab_members">Üyeler</button>
                <button id="clan-tab-manage" class="flex-1 py-2 rounded-xl text-xs font-bold transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer relative hidden flex items-center justify-center gap-1">
                    <span data-i18n="clan_tab_manage">Yönet</span>
                    <span id="clan-req-badge" class="hidden bg-rose-500 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">0</span>
                </button>
            </div>

            <!-- Zindan Paneli (#clan-dungeon-panel) -->
            <div id="clan-dungeon-panel" class="w-full flex flex-col gap-2">
                <!-- Rün Tozu Kapısı İlerlemesi -->
                <div class="w-full spatial-inner-panel panel-obsidian rounded-2xl p-3 text-center">
                    <div class="flex justify-between items-center mb-1">
                        <span class="text-xs font-black uppercase text-[var(--accent-cyan)] tracking-wider" data-i18n="clan_gate_title">Dungeon Rune Gate</span>
                        <span id="clan-dust-progress-label" class="text-xs font-mono font-black text-[var(--accent-cyan)]">0 / 500 ✨</span>
                    </div>
                    <div class="w-full bg-[#070D19]/50 h-2 rounded-full overflow-hidden flex border border-[var(--border-subtle)] shadow-inner">
                        <div id="clan-dust-progress-bar" class="bg-gradient-to-r from-cyan-400 to-emerald-400 h-full transition-all duration-300 rounded-full" style="width: 0%"></div>
                    </div>
                </div>

                <!-- Haftalık Canavar Durumu -->
                <div class="w-full spatial-inner-panel panel-obsidian border-rose-500/30 rounded-2xl p-3 text-center">
                    <div class="flex justify-between items-center mb-1">
                        <span class="text-xs font-black uppercase text-rose-400 tracking-wider" data-i18n="clan_boss_title">Weekly Dungeon Boss</span>
                        <span id="clan-boss-hp-label" class="text-xs font-mono font-black text-[var(--accent-gold-bright)]">5000 / 5000 HP</span>
                    </div>
                    <div class="w-full bg-[#070D19]/50 h-2.5 rounded-full overflow-hidden flex border border-rose-950/50 shadow-inner">
                        <div id="clan-boss-hp-bar" class="bg-gradient-to-r from-rose-500 to-amber-500 h-full transition-all duration-300 rounded-full" style="width: 100%"></div>
                    </div>
                </div>

                <!-- Bağış Butonu -->
                <button id="btn-clan-donate-dust" class="w-full min-h-[48px] btn-3d-cyan font-black py-3 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer mt-1">
                    <span>✨</span>
                    <span data-i18n="clan_donate_btn">Donate Rune Dust (5 💎 ➔ 50 ✨)</span>
                </button>

                <!-- Klan Sandığı Ödül Butonu -->
                <button id="btn-clan-claim-chest" class="w-full min-h-[48px] btn-3d-gold font-black py-3 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer mt-1 hidden" data-i18n="clan_btn_claim_chest">
                    🎁 Klan Sandığını Aç (+200 🪙 +15 💎)
                </button>
            </div>

            <!-- Üyeler Paneli (#clan-members-panel) -->
            <div id="clan-members-panel" class="w-full flex flex-col gap-2.5 hidden">
                <div id="clan-members-list" class="w-full flex flex-col gap-2 max-h-[38vh] overflow-y-auto pr-0.5 hidden-scrollbar">
                    <!-- Dinamik üye listesi basılacak -->
                </div>
                <button id="btn-clan-leave" class="w-full min-h-[44px] spatial-inner-panel hover:border-rose-500/50 text-rose-400 font-bold py-2.5 rounded-xl text-xs active:scale-95 transition-all cursor-pointer mt-1" data-i18n="clan_btn_leave">
                    Klandan Ayrıl
                </button>
            </div>

            <!-- Yönet Paneli (#clan-manage-panel) -->
            <div id="clan-manage-panel" class="w-full flex flex-col gap-3 hidden">
                <!-- Davet Gönder Satırı -->
                <div class="flex gap-2">
                    <input id="clan-invite-username-input" type="text" placeholder="Oyuncu kullanıcı adı..." class="flex-1 px-3 py-2.5 text-xs bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-xl text-[var(--text-primary)] focus:border-[var(--accent-gold)] outline-none" />
                    <button id="btn-clan-send-invite" class="btn-3d-gold font-black px-4 py-2.5 rounded-xl text-xs whitespace-nowrap cursor-pointer" data-i18n="clan_btn_send_invite">Davet Gönder</button>
                </div>

                <!-- Bekleyen Başvurular -->
                <div class="flex flex-col gap-2">
                    <h4 class="text-xs font-black uppercase tracking-wider text-[var(--accent-gold)]" data-i18n="clan_pending_requests">Bekleyen Başvurular</h4>
                    <div id="clan-requests-list" class="w-full flex flex-col gap-2 max-h-[30vh] overflow-y-auto pr-0.5 hidden-scrollbar">
                        <!-- Dinamik başvuru listesi basılacak -->
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
`;
