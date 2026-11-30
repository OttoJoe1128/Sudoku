import { Icons } from '../../design/icons';

export const clanModalTemplate = `
<div id="clan-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[89] p-4 font-sans">
    <div class="spatial-modal-shell max-h-[90vh] overflow-y-auto panel-obsidian border-rose-500/50 text-white drop-shadow-md rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col relative max-h-[90vh] overflow-y-auto hidden-scrollbar">
        <!-- 3 Katmanlı Sinematik Klan Zindanı Üst Bannerı -->
        <div class="relative -mx-5 -mt-5 px-5 pt-5 pb-3.5 mb-2 overflow-hidden rounded-t-3xl border-b border-rose-500/30">
            <img src="/assets/menu/bg_clan.png" alt="Clan Background" class="absolute inset-0 w-full h-full object-cover opacity-40 pointer-events-none" onerror="this.src='/assets/menu/bg_clan.svg'">
            <div class="absolute inset-0 spatial-vignette-vertical pointer-events-none"></div>
            <button id="btn-close-clan" class="absolute top-3.5 right-3.5 spatial-close-btn rounded-full w-8 h-8 flex items-center justify-center text-xs font-bold cursor-pointer z-30">✕</button>

            <div class="text-center relative z-10">
                <div id="clan-modal-icon" class="w-14 h-14 bg-rose-500/20 backdrop-blur-md border border-rose-400/60 text-rose-400 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-2 shadow-xl animate-pulse">
                    <img src="/assets/clan/clan_boss_shogun.svg" class="w-9 h-9 object-contain drop-shadow" alt="Shogun Boss" onerror="this.outerHTML='⛩️'">
                </div>
                <h3 id="clan-modal-name" class="text-lg font-black text-rose-400 drop-shadow mb-0.5" data-i18n="menu_clan_title">Clan Dungeon</h3>
                <p id="clan-modal-desc" class="text-xs text-amber-100/80 drop-shadow font-medium" data-i18n="menu_clan_sub">Weekly Samurai Dungeon & Clan Rune Vault</p>
            </div>
        </div>

        <!-- Haftalık Canavar Durumu -->
        <div class="w-full spatial-inner-panel panel-obsidian border-rose-500/30 rounded-2xl p-3.5 text-center my-1.5">
            <div class="flex justify-between items-center mb-1.5">
                <span class="text-[10px] font-black uppercase text-rose-400 tracking-wider" data-i18n="clan_boss_title">Weekly Dungeon Boss</span>
                <span id="clan-boss-hp-label" class="text-[10px] font-mono font-black text-[var(--accent-gold-bright)]">10000 / 10000 HP</span>
            </div>
            <div class="w-full bg-[#070D19]/50 h-2.5 rounded-full overflow-hidden flex border border-rose-950/50 shadow-inner">
                <div id="clan-boss-hp-bar" class="bg-gradient-to-r from-rose-500 to-amber-500 h-full transition-all duration-300 rounded-full" style="width: 100%"></div>
            </div>
        </div>

        <!-- Rün Tozu Kapısı İlerlemesi -->
        <div class="w-full spatial-inner-panel panel-obsidian rounded-2xl p-3.5 text-center my-1.5">
            <div class="flex justify-between items-center mb-1.5">
                <span class="text-[10px] font-black uppercase text-[var(--accent-cyan)] tracking-wider" data-i18n="clan_gate_title">Dungeon Rune Gate</span>
                <span id="clan-dust-progress-label" class="text-[10px] font-mono font-black text-[var(--accent-cyan)]">350 / 500 ✨</span>
            </div>
            <div class="w-full bg-[#070D19]/50 h-2 rounded-full overflow-hidden flex border border-[var(--border-subtle)] shadow-inner">
                <div id="clan-dust-progress-bar" class="bg-gradient-to-r from-cyan-400 to-emerald-400 h-full transition-all duration-300 rounded-full" style="width: 70%"></div>
            </div>
            <p class="text-[10px] text-amber-100/80 drop-shadow font-medium mt-2" data-i18n="clan_gate_info">
                Reach 500 Rune Dust to unlock the 5-Grid Samurai Dungeon!
            </p>
        </div>

        <!-- Bağış Butonu -->
        <button id="btn-clan-donate-dust" class="w-full btn-3d-cyan font-black py-3 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer mt-2">
            <span>✨</span>
            <span data-i18n="clan_donate_btn">Donate Rune Dust (5 💎 ➔ 50 ✨)</span>
        </button>
    </div>
</div>
`;
