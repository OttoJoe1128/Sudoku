import { Icons } from '../../design/icons';

export const inboxModalTemplate = `
<div id="view-inbox" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[75] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell h-[76dvh] text-[var(--text-primary)] drop-shadow-md rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col relative overflow-hidden animate-slide-up">
        <!-- Modal Üst Başlık (Fixed Header) -->
        <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-2.5 w-full">
            <div class="flex items-center gap-2 min-w-0 flex-1 text-left">
                <img src="/assets/ui/icons/icon_inbox.webp" class="w-7 h-7 object-contain drop-shadow-md shrink-0" alt="Inbox" />
                <h3 class="text-base sm:text-lg font-black text-[var(--accent-gold-bright)] drop-shadow truncate" data-i18n="inbox_title">Gelen Kutusu</h3>
            </div>
            <button id="close-inbox" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">
                ✕
            </button>
        </div>

        <div class="modal-fixed-body flex flex-col w-full">
            <!-- 3'lü Sekme Çubuğu: Tümü | Düello | Klan -->
            <div class="flex gap-1 p-1 spatial-pill-group rounded-xl mb-2.5 w-full shrink-0">
                <button id="inbox-tab-all" class="inbox-tab-btn flex-1 min-h-[36px] py-1 rounded-xl font-black text-xs transition-all bg-[var(--bg-card)] text-[var(--accent-gold-text)] border border-[var(--border-strong)] shadow-sm flex items-center justify-center gap-1 cursor-pointer">
                    <span data-i18n="inbox_tab_all">Tümü</span>
                </button>
                <button id="inbox-tab-duels" class="inbox-tab-btn flex-1 min-h-[36px] py-1 rounded-xl font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent bg-transparent flex items-center justify-center gap-1 cursor-pointer">
                    <span>⚔️</span>
                    <span data-i18n="inbox_tab_duels">Düello</span>
                    <span id="inbox-tab-duels-count" class="hidden font-mono text-[9px] bg-rose-500 text-white px-1.5 py-0.5 rounded-full font-black ml-0.5">0</span>
                </button>
                <button id="inbox-tab-clans" class="inbox-tab-btn flex-1 min-h-[36px] py-1 rounded-xl font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent bg-transparent flex items-center justify-center gap-1 cursor-pointer">
                    <span>⛩️</span>
                    <span data-i18n="inbox_tab_clans">Klan</span>
                    <span id="inbox-tab-clans-count" class="hidden font-mono text-[9px] bg-amber-500 text-slate-950 px-1.5 py-0.5 rounded-full font-black ml-0.5">0</span>
                </button>
            </div>

            <!-- Liste (Fixed Body / Scroll List) -->
            <div id="inbox-list" class="modal-scroll-list flex-1 min-h-0 space-y-2 pr-0.5">
                <div class="text-center text-[var(--text-secondary)] py-10 font-bold text-xs" data-i18n="inbox_empty">Gelen davet bulunmuyor.</div>
            </div>
        </div>
    </div>
</div>
`;