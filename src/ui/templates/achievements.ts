import { Icons } from '../../design/icons';

export const achievementsTemplate = `
<div id="view-achievements" class="absolute inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[60] p-4">
    <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto panel-obsidian text-white drop-shadow-md rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col h-[82vh] relative overflow-hidden">
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-[var(--accent-gold)]/20 blur-xl pointer-events-none"></div>
        <div class="flex justify-between items-center mb-3 relative z-10 gap-2 shrink-0">
            <div>
                <h3 class="text-xl font-black text-[var(--accent-gold-bright)] flex items-center gap-2 drop-shadow">
                    <span>${Icons.crown}</span>
                    <span data-i18n="achievements_modal_title">Başarımlar & Rozetler</span>
                </h3>
                <p class="text-xs text-[var(--accent-cyan)] font-semibold flex items-center gap-1 mt-0.5" data-i18n="achievements_sub">
                    Özel rozetleri aç, ekstra altın kazan!
                </p>
            </div>
            <button id="close-achievements" class="spatial-close-btn rounded-full w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">
                ✕
            </button>
        </div>

        <!-- Rozet İlerleme Özeti -->
        <div class="spatial-inner-panel panel-obsidian rounded-2xl p-3.5 mb-3 flex items-center justify-between relative z-10">
            <div>
                <span class="text-xs font-bold text-amber-100/80 drop-shadow uppercase tracking-wider block" data-i18n="menu_badges">Kazanılan Rozetler</span>
                <span id="badges-unlocked-count" class="text-lg font-black text-[var(--accent-gold-bright)]">0 / 10</span>
            </div>
            <div class="w-32 bg-[#070D19]/40 h-2.5 rounded-full overflow-hidden border border-[var(--border-subtle)] shadow-inner">
                <div id="badges-progress-bar" class="bg-gradient-to-r from-[var(--accent-gold)] to-[var(--accent-gold-bright)] h-full rounded-full transition-all duration-500" style="width: 0%"></div>
            </div>
        </div>

        <div id="achievements-list" class="flex-1 overflow-y-auto space-y-2.5 pr-1 hidden-scrollbar relative z-10">
            <!-- Rozet kartları dinamik olarak render edilecek -->
        </div>
    </div>
</div>
`;
