export const abilityDetailModalTemplate = `
<div id="ability-detail-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[91] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell h-[82dvh] text-[var(--text-primary)] drop-shadow-md rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col relative overflow-hidden animate-slide-up">
        <!-- Header -->
        <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-2 w-full">
            <div class="flex items-center gap-2 min-w-0 flex-1 text-left">
                <div id="ability-detail-icon-box" class="w-10 h-10 spatial-inner-panel border-[var(--border-strong)] rounded-xl flex items-center justify-center text-lg shrink-0 shadow-sm overflow-hidden p-1">
                    <!-- Icon Injected by JS -->
                </div>
                <h3 id="ability-detail-name" class="text-base sm:text-lg font-black text-[var(--accent-gold-text)] truncate"></h3>
            </div>
            <button id="btn-close-ability-detail" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">✕</button>
        </div>

        <p id="ability-detail-desc" class="text-[11px] text-[var(--text-secondary)] font-medium leading-snug mb-2 px-1 text-center shrink-0"></p>

        <!-- Bakiye Göstergesi -->
        <div class="flex justify-center items-center gap-3 spatial-inner-panel py-1.5 px-3 rounded-full mb-2 shrink-0">
            <div class="flex items-center gap-1 text-xs font-mono font-black text-[var(--accent-cyan)]">
                <span>💎</span>
                <span id="ability-detail-crystal-balance">0</span>
            </div>
            <div class="w-px h-3 bg-[var(--border-subtle)]"></div>
            <div class="flex items-center gap-1 text-xs font-mono font-black text-[var(--accent-gold-text)]">
                <span>🪙</span>
                <span id="ability-detail-gold-balance">0</span>
            </div>
        </div>

        <!-- 5 Seviyelik Yol Haritası Kart Listesi -->
        <div id="ability-detail-tiers-list" class="modal-scroll-list flex-1 min-h-0 flex flex-col gap-2 pr-0.5">
            <!-- abilitiesController tarafından dinamik doldurulur -->
        </div>
    </div>
</div>
`;