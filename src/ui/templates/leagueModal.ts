import { Icons } from '../../design/icons';

export const leagueModalTemplate = `
<div id="league-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[89] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell text-[var(--text-primary)] drop-shadow-md rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col relative overflow-hidden animate-slide-up">
        <!-- Modal Üst Başlık (Fixed Header) -->
        <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-2 w-full">
            <div class="flex items-center gap-2 min-w-0 flex-1 text-left">
                <div id="league-modal-icon" class="w-12 h-12 bg-amber-500/30 border-2 border-amber-400 text-amber-300 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-lg animate-pulse">
                    🥇
                </div>
                <div class="min-w-0 flex-1">
                    <h3 id="league-modal-name" class="text-base sm:text-lg font-black text-[var(--accent-gold-text)] truncate" data-i18n="league_gold">Gold League</h3>
                    <div class="flex items-center gap-1.5 mt-0.5">
                        <span id="league-modal-rating" class="text-xs font-mono text-[var(--accent-gold)] font-bold">1500 MMR</span>
                        <span class="text-[var(--text-secondary)] text-[10px]">•</span>
                        <span id="league-season-days-label" class="text-[10px] text-amber-300 font-bold">6 Days Left</span>
                    </div>
                </div>
            </div>
            <button id="btn-close-league" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0 z-30">✕</button>
        </div>

        <div class="modal-fixed-body justify-between gap-2">
            <!-- İlerleme Çubuğu -->
            <div class="w-full spatial-inner-panel rounded-2xl p-3 text-center shrink-0">
                <div class="flex justify-between items-center mb-1">
                    <span class="text-[10px] font-black uppercase text-[var(--text-secondary)] tracking-wider" data-i18n="league_next_tier_title">Next Tier</span>
                    <span id="league-next-name-label" class="text-xs font-bold text-cyan-400">Platinum</span>
                </div>
                <div class="w-full bg-[var(--bg-elevated)]/60 h-2.5 rounded-full overflow-hidden flex border border-[var(--border-subtle)] shadow-inner">
                    <div id="league-progress-bar" class="bg-gradient-to-r from-amber-400 to-cyan-400 h-full transition-all duration-300 rounded-full" style="width: 50%"></div>
                </div>
                <p id="league-mmr-remaining-label" class="text-[11px] font-mono text-[var(--text-secondary)] font-medium mt-1">
                    300 MMR remaining
                </p>
            </div>

            <!-- Sezon Sonu Sandık Ödülü -->
            <div class="w-full spatial-inner-panel rounded-2xl p-3 text-center shrink-0">
                <span class="text-xs font-black uppercase text-[var(--accent-gold-text)] tracking-wider block mb-1" data-i18n="league_chest_title">End of Season Tier Chest</span>
                <div class="flex items-center justify-center gap-4 text-xs font-mono font-bold text-[var(--text-primary)]">
                    <span id="league-reward-gold" class="flex items-center gap-1 text-[var(--accent-gold)]">${Icons.coin} +200 🪙</span>
                    <span id="league-reward-crystals" class="flex items-center gap-1 text-[var(--accent-cyan)]">💎 +20</span>
                </div>
            </div>

            <!-- Ödül Alma Butonu (Fixed Footer) -->
            <div class="modal-fixed-footer w-full pt-1">
                <button id="btn-claim-league-reward" class="w-full min-h-[46px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                    <span>🏆</span>
                    <span data-i18n="league_chest_btn">Open League Chest</span>
                </button>
            </div>
        </div>
    </div>
</div>
`;