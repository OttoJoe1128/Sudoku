export const singleVictoryModalTemplate = `
<!-- Tek Oyunculu Zafer Modalı -->
<div id="single-victory-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[115] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell text-[var(--text-primary)] rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col items-center text-center relative overflow-hidden">
        <div class="absolute inset-0 pointer-events-none z-0 overflow-hidden">
            <div class="confetti-piece left-[10%] bg-emerald-400" style="animation-delay: 0s;"></div>
            <div class="confetti-piece left-[30%] bg-amber-400" style="animation-delay: 0.2s;"></div>
            <div class="confetti-piece left-[50%] bg-rose-400" style="animation-delay: 0.4s;"></div>
            <div class="confetti-piece left-[70%] bg-cyan-400" style="animation-delay: 0.1s;"></div>
            <div class="confetti-piece left-[90%] bg-purple-400" style="animation-delay: 0.3s;"></div>
        </div>

        <div class="text-3xl sm:text-4xl mb-1 animate-pop-in text-[var(--accent-gold-text)] relative z-10 shrink-0">🎉</div>
        <h3 id="single-victory-title" class="text-xl sm:text-2xl font-black animate-pop-in text-[var(--accent-gold-text)] mb-0.5 relative z-10 shrink-0" data-i18n="single_victory_title">Bölüm Tamamlandı!</h3>
        <p id="single-victory-subtitle" class="text-xs font-bold text-[var(--text-secondary)] mb-3 relative z-10 shrink-0" data-i18n="single_victory_sub">Harika bir performans sergilediniz!</p>

        <div class="w-full spatial-inner-panel rounded-2xl p-3 flex justify-around items-center mb-3 relative z-10 shrink-0">
            <div>
                <p class="text-[10px] text-[var(--text-secondary)] font-bold uppercase" data-i18n="label_time">Süre</p>
                <p id="single-victory-time" class="text-xs sm:text-sm font-black text-[var(--text-primary)]">02:30</p>
            </div>
            <div class="w-[1px] h-6 bg-[var(--border-subtle)]"></div>
            <div>
                <p class="text-[10px] text-[var(--text-secondary)] font-bold uppercase" data-i18n="label_errors">Hata</p>
                <p id="single-victory-errors" class="text-xs sm:text-sm font-black text-[var(--text-primary)]">0 / 3</p>
            </div>
            <div class="w-[1px] h-6 bg-[var(--border-subtle)]"></div>
            <div>
                <p class="text-[10px] text-[var(--text-secondary)] font-bold uppercase" data-i18n="label_reward">Ödül</p>
                <p id="single-victory-reward" class="text-xs sm:text-sm font-black text-[var(--accent-gold-text)]">+20 🪙</p>
            </div>
        </div>

        <div class="flex flex-col gap-2 w-full relative z-10 shrink-0 mt-auto">
            <button id="btn-victory-double-reward" class="w-full min-h-[46px] btn-3d-cyan font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-1.5 shadow-lg">
                <span data-i18n="single_victory_btn_double">🎬 Reklam İzle • 2x Altın (+20 🪙)</span>
            </button>
            <button id="btn-victory-try-duel" class="hidden w-full min-h-[46px] bg-gradient-to-r from-indigo-500 to-purple-600 hover:brightness-110 text-white font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-1.5 shadow-lg border border-purple-400/30">
                <span data-i18n="single_victory_btn_try_duel">⚔️ İlk 1v1 Düellonu Dene! (+50 🪙)</span>
            </button>
            <button id="btn-victory-continue" class="w-full min-h-[44px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs sm:text-sm cursor-pointer flex items-center justify-center">
                <span data-i18n="single_victory_btn_continue">Devam Et ➔</span>
            </button>
        </div>
    </div>
</div>
`;
