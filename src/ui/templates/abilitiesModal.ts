export const abilitiesModalTemplate = `
<div id="abilities-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[89] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell h-[82dvh] text-[var(--text-primary)] drop-shadow-md rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col relative overflow-hidden animate-slide-up">
        <!-- Modal Üst Başlık (Fixed Header) -->
        <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-2.5 w-full">
            <div class="flex items-center gap-2 min-w-0 flex-1 text-left">
                <div class="w-8 h-8 spatial-inner-panel border-[var(--border-strong)] text-[var(--accent-gold-text)] rounded-xl flex items-center justify-center text-base shrink-0 shadow-sm">
                    ⚡
                </div>
                <div class="min-w-0 flex-1">
                    <h3 id="abilities-modal-title" class="text-base sm:text-lg font-black text-[var(--accent-gold-text)] truncate" data-i18n="abilities_title">Abilities</h3>
                    <p id="abilities-modal-subtitle" class="text-[10px] text-[var(--text-secondary)] font-medium truncate" data-i18n="abilities_subtitle">Enhance with Rune Crystals & Gold</p>
                </div>
            </div>
            <button id="btn-close-abilities" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">✕</button>
        </div>

        <!-- Çift Bakiye Göstergesi -->
        <div class="flex justify-center items-center gap-3 spatial-inner-panel py-1.5 px-3 rounded-full mb-2 shrink-0">
            <div class="flex items-center gap-1 text-xs font-mono font-black text-[var(--accent-cyan)]">
                <span>💎</span>
                <span id="abilities-crystal-balance">0</span>
            </div>
            <div class="w-px h-3 bg-[var(--border-subtle)]"></div>
            <div class="flex items-center gap-1 text-xs font-mono font-black text-[var(--accent-gold-text)]">
                <span>🪙</span>
                <span id="abilities-gold-balance">0</span>
            </div>
        </div>

        <!-- 5 Yetenek Listesi -->
        <div id="abilities-list" class="modal-scroll-list flex-1 min-h-0 flex flex-col gap-2 pr-0.5">
            <!-- abilitiesController tarafından doldurulur -->
        </div>
    </div>
</div>
`;