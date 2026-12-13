import { Icons } from '../../design/icons';

export const achievementsTemplate = `
<div id="view-achievements" class="absolute inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[60] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell h-[82dvh] text-[var(--text-primary)] rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col relative overflow-hidden">
        <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-2.5">
            <div class="flex flex-col text-left min-w-0 flex-1">
                <h3 class="text-base sm:text-lg font-black text-[var(--accent-gold-text)] flex items-center gap-1.5 truncate">
                    <span>${Icons.crown}</span>
                    <span data-i18n="achievements_modal_title">Başarımlar & Rozetler</span>
                </h3>
                <p class="text-[10px] text-[var(--accent-cyan)] font-semibold truncate" data-i18n="achievements_sub">
                    Özel rozetleri aç, ekstra altın kazan!
                </p>
            </div>
            <button id="close-achievements" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">
                ✕
            </button>
        </div>

        <!-- Rozet İlerleme Özeti -->
        <div class="spatial-inner-panel rounded-2xl p-3 mb-2.5 flex items-center justify-between shrink-0">
            <div>
                <span class="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block" data-i18n="menu_badges">Kazanılan Rozetler</span>
                <span id="badges-unlocked-count" class="text-base font-black text-[var(--accent-gold-text)]">0 / 10</span>
            </div>
            <div class="w-28 sm:w-32 bg-[var(--bg-elevated)] h-2 rounded-full overflow-hidden border border-[var(--border-subtle)] shadow-inner">
                <div id="badges-progress-bar" class="bg-gradient-to-r from-[var(--accent-gold)] to-[var(--accent-gold-bright)] h-full rounded-full transition-all duration-500" style="width: 0%"></div>
            </div>
        </div>

        <div id="achievements-list" class="modal-scroll-list flex-1 min-h-0 space-y-2.5 pr-1 font-sans">
            <!-- Rozet kartları dinamik olarak render edilecek -->
        </div>
    </div>
</div>
`;