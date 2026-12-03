export const crystalRepairModalTemplate = `
<div id="crystal-repair-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[89] p-4 font-sans">
    <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto text-[var(--text-primary)] drop-shadow-md rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col relative text-center overflow-hidden">
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-44 h-12 bg-rose-500/20 blur-xl pointer-events-none"></div>
        <button id="btn-close-crystal-repair" class="absolute top-3.5 right-3.5 spatial-close-btn rounded-full w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sm font-bold cursor-pointer z-20">✕</button>

        <div class="w-12 h-12 bg-rose-950/50 border border-rose-500/50 text-rose-400 rounded-2xl flex items-center justify-center text-xl mx-auto mb-2 shadow-inner relative z-10">
            💔
        </div>
        <h3 class="text-lg font-black text-[var(--accent-gold-text)] drop-shadow mb-1 relative z-10 pr-12" data-i18n="repair_modal_title">Repair Cracked Crystal</h3>
        <p class="text-xs text-[var(--text-secondary)] drop-shadow font-medium mb-4 leading-snug relative z-10" data-i18n="repair_modal_desc">
            Restore the cracked Rune Crystal so you can collect it again.
        </p>

        <div class="flex flex-col gap-2 w-full relative z-10">
            <button id="btn-repair-crystal-gold" class="w-full min-h-[48px] btn-3d-gold font-black py-3 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
                <span data-i18n="repair_btn_gold">Repair (-15 🪙)</span>
            </button>
            <button id="btn-repair-crystal-ad" class="w-full min-h-[48px] bg-gradient-to-b from-emerald-500 to-emerald-700 hover:brightness-110 text-white font-black py-3 rounded-2xl shadow-lg active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
                <span data-i18n="repair_btn_ad">🎬 Ad Repair</span>
            </button>
        </div>
    </div>
</div>
`;