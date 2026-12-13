export const crystalRepairModalTemplate = `
<div id="crystal-repair-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[89] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell text-[var(--text-primary)] rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col relative text-center overflow-hidden">
        <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-3">
            <div class="flex items-center gap-2 min-w-0">
                <div class="w-8 h-8 bg-rose-950/50 border border-rose-500/50 text-rose-400 rounded-xl flex items-center justify-center text-base shrink-0 shadow-inner">
                    💔
                </div>
                <h3 class="text-base sm:text-lg font-black text-[var(--accent-gold-text)] truncate" data-i18n="repair_modal_title">Repair Cracked Crystal</h3>
            </div>
            <button id="btn-close-crystal-repair" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">✕</button>
        </div>

        <div class="modal-fixed-body items-center justify-between gap-3">
            <p class="text-xs text-[var(--text-secondary)] font-medium leading-snug text-center shrink-0" data-i18n="repair_modal_desc">
                Restore the cracked Rune Crystal so you can collect it again.
            </p>

            <div class="flex flex-col gap-2.5 w-full shrink-0">
                <button id="btn-repair-crystal-gold" class="w-full min-h-[46px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
                    <span data-i18n="repair_btn_gold">Repair (-15 🪙)</span>
                </button>
                <button id="btn-repair-crystal-ad" class="w-full min-h-[46px] bg-gradient-to-b from-emerald-500 to-emerald-700 hover:brightness-110 text-white font-black py-2.5 rounded-2xl shadow-lg active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
                    <span data-i18n="repair_btn_ad">🎬 Ad Repair</span>
                </button>
            </div>
        </div>
    </div>
</div>
`;