import { Icons } from '../../design/icons';

export const savedGamesModalTemplate = `
<div id="view-saved-games" class="absolute inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[75] p-4">
    <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto panel-parchment text-white drop-shadow-md rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col h-[75vh] relative overflow-hidden">
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-rose-500/20 blur-xl pointer-events-none"></div>
        <div class="flex justify-between items-center mb-3 pb-2 border-b border-[var(--border-subtle)] shrink-0 relative z-10 gap-2">
            <h3 class="text-lg font-black text-[var(--accent-gold-bright)] flex items-center gap-2 drop-shadow">
                <span>${Icons.target}</span>
                <span data-i18n="saved_games_modal_title">Aktif Oyunlarım</span>
            </h3>
            <button id="close-saved-games" class="spatial-close-btn rounded-full w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">
                ✕
            </button>
        </div>

        <!-- 3'lü Kategori Sekme Barı: Yolculuk, Serbest Mod, Düello -->
        <div class="grid grid-cols-3 gap-1 p-1 spatial-pill-group rounded-2xl mb-3 shrink-0 relative z-10">
            <button id="tab-saved-journey" data-saved-tab="journey" class="saved-tab-btn min-h-[48px] py-1.5 rounded-xl font-black text-xs bg-[var(--bg-card)] text-[var(--accent-gold)] border border-[var(--border-strong)] shadow-sm transition-all cursor-pointer flex items-center justify-center" data-i18n="saved_tab_journey">Yolculuk</button>
            <button id="tab-saved-custom" data-saved-tab="custom" class="saved-tab-btn min-h-[48px] py-1.5 rounded-xl font-bold text-xs text-amber-100/80 drop-shadow hover:text-white drop-shadow-md border border-transparent transition-all cursor-pointer flex items-center justify-center" data-i18n="saved_tab_custom">Serbest Mod</button>
            <button id="tab-saved-duel" data-saved-tab="duel" class="saved-tab-btn min-h-[48px] py-1.5 rounded-xl font-bold text-xs text-amber-100/80 drop-shadow hover:text-white drop-shadow-md border border-transparent transition-all cursor-pointer flex items-center justify-center" data-i18n="saved_tab_duel">Düello</button>
        </div>

        <div id="saved-games-list" class="flex-1 overflow-y-auto space-y-2 pr-0.5 hidden-scrollbar relative z-10">
            <div class="text-center text-amber-100/80 drop-shadow py-10 font-bold text-xs" data-i18n="no_active_games">Kayıtlı aktif oyununuz yok.</div>
        </div>
    </div>
</div>
`;
