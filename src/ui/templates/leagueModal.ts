import { Icons } from '../../design/icons';

export const leagueModalTemplate = `
<div id="league-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[89] p-4 font-sans">
    <div class="spatial-modal-shell max-h-[90vh] overflow-y-auto panel-obsidian text-white drop-shadow-md rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col relative max-h-[90vh] overflow-y-auto hidden-scrollbar">
        <div class="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-16 bg-amber-400/25 blur-2xl pointer-events-none"></div>
        <button id="btn-close-league" class="absolute top-3.5 right-3.5 spatial-close-btn rounded-full w-8 h-8 flex items-center justify-center text-xs font-bold cursor-pointer z-30">✕</button>

        <!-- Lig Arması -->
        <div class="text-center mb-3 relative z-10">
            <div id="league-modal-icon" class="w-16 h-16 bg-amber-500/20 backdrop-blur-md border-2 border-amber-400 text-amber-300 rounded-3xl flex items-center justify-center text-3xl mx-auto mb-2 shadow-xl animate-pulse">
                🥇
            </div>
            <h3 id="league-modal-name" class="text-xl font-black text-[var(--accent-gold-bright)] drop-shadow mb-0.5" data-i18n="league_gold">Gold League</h3>
            <div class="flex items-center justify-center gap-2 mt-0.5">
                <span id="league-modal-rating" class="text-xs font-mono text-[var(--accent-gold)] font-bold">1500 MMR</span>
                <span class="text-slate-500">•</span>
                <span id="league-season-days-label" class="text-[10px] text-amber-300 font-bold">6 Days Left</span>
            </div>
        </div>

        <!-- İlerleme Çubuğu -->
        <div class="w-full spatial-inner-panel panel-obsidian rounded-2xl p-3.5 text-center my-2 relative z-10">
            <div class="flex justify-between items-center mb-1">
                <span class="text-[10px] font-black uppercase text-amber-100/80 drop-shadow tracking-wider" data-i18n="league_next_tier_title">Next Tier</span>
                <span id="league-next-name-label" class="text-[10px] font-bold text-cyan-400">Platinum</span>
            </div>
            <div class="w-full bg-[#070D19]/40 h-2.5 rounded-full overflow-hidden flex border border-[var(--border-subtle)] shadow-inner">
                <div id="league-progress-bar" class="bg-gradient-to-r from-amber-400 to-cyan-400 h-full transition-all duration-300 rounded-full" style="width: 50%"></div>
            </div>
            <p id="league-mmr-remaining-label" class="text-[10px] font-mono text-amber-100/80 drop-shadow font-medium mt-1.5">
                300 MMR remaining
            </p>
        </div>

        <!-- Sezon Sonu Sandık Ödülü -->
        <div class="w-full spatial-inner-panel panel-obsidian rounded-2xl p-3 text-center my-2 relative z-10">
            <span class="text-[10px] font-black uppercase text-[var(--accent-gold-bright)] tracking-wider block mb-1" data-i18n="league_chest_title">End of Season Tier Chest</span>
            <div class="flex items-center justify-center gap-4 text-xs font-mono font-bold text-white drop-shadow-md">
                <span id="league-reward-gold" class="flex items-center gap-1 text-[var(--accent-gold)]">${Icons.coin} +200 🪙</span>
                <span id="league-reward-crystals" class="flex items-center gap-1 text-[var(--accent-cyan)]">💎 +20</span>
            </div>
        </div>

        <!-- Ödül Alma Butonu -->
        <button id="btn-claim-league-reward" class="w-full btn-3d-gold font-black py-3 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer mt-1 relative z-10">
            <span>🏆</span>
            <span data-i18n="league_chest_btn">Open League Chest</span>
        </button>
    </div>
</div>
`;
