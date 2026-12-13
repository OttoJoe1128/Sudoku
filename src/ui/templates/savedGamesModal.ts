import { Icons } from '../../design/icons';

export const savedGamesModalTemplate = `
<div id="view-saved-games" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[75] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell h-[82dvh] text-[var(--text-primary)] drop-shadow-md rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col relative overflow-hidden animate-slide-up">
        <!-- Modal Üst Başlık (Fixed Header) -->
        <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-2.5 w-full">
            <div class="flex items-center gap-2 min-w-0 flex-1 text-left">
                <span class="text-xl text-[var(--accent-gold-bright)] shrink-0">${Icons.target}</span>
                <h3 class="text-base sm:text-lg font-black text-[var(--accent-gold-bright)] drop-shadow truncate" data-i18n="saved_games_modal_title">Aktif Oyunlarım</h3>
            </div>
            <button id="close-saved-games" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">
                ✕
            </button>
        </div>

        <div class="modal-fixed-body flex flex-col w-full">
            <!-- 3'lü Kategori Sekme Barı: Yolculuk, Serbest Mod, Düello -->
            <div class="grid grid-cols-3 gap-1 p-1 spatial-pill-group rounded-2xl mb-2.5 shrink-0">
                <button id="tab-saved-journey" data-saved-tab="journey" class="saved-tab-btn min-h-[38px] py-1.5 rounded-xl font-black text-xs bg-[var(--bg-card)] text-[var(--accent-gold)] border border-[var(--border-strong)] shadow-sm transition-all cursor-pointer flex items-center justify-center" data-i18n="saved_tab_journey">Yolculuk</button>
                <button id="tab-saved-custom" data-saved-tab="custom" class="saved-tab-btn min-h-[38px] py-1.5 rounded-xl font-bold text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent transition-all cursor-pointer flex items-center justify-center" data-i18n="saved_tab_custom">Serbest Mod</button>
                <button id="tab-saved-duel" data-saved-tab="duel" class="saved-tab-btn min-h-[38px] py-1.5 rounded-xl font-bold text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent transition-all cursor-pointer flex items-center justify-center" data-i18n="saved_tab_duel">Düello</button>
            </div>

            <!-- Liste (Fixed Body / Scroll List) -->
            <div id="saved-games-list" class="modal-scroll-list flex-1 min-h-0 space-y-2 pr-0.5">
                <div class="text-center text-[var(--text-secondary)] py-10 font-bold text-xs" data-i18n="no_active_games">Kayıtlı aktif oyununuz yok.</div>
            </div>
        </div>
    </div>
</div>
`;