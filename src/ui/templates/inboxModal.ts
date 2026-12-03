import { Icons } from '../../design/icons';

export const inboxModalTemplate = `
<div id="view-inbox" class="absolute inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[75] p-4">
    <div class="spatial-modal-shell max-h-[85dvh] text-[var(--text-primary)] drop-shadow-md rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col h-[70vh] relative overflow-hidden">
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-[var(--accent-gold)]/20 blur-xl pointer-events-none"></div>
        <div class="flex justify-between items-center mb-3 pb-2 border-b border-[var(--border-subtle)] relative z-10 gap-2 shrink-0">
            <h3 class="text-lg font-black text-[var(--accent-gold-bright)] flex items-center gap-2 drop-shadow">
                <img src="/assets/ui/icons/icon_inbox.webp" class="w-6 h-6 object-contain drop-shadow-md" alt="Inbox" />
                <span data-i18n="inbox_title">Gelen Kutusu</span>
            </h3>
            <button id="close-inbox" class="spatial-close-btn rounded-full w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">
                ✕
            </button>
        </div>

        <!-- 3'lü Sekme Çubuğu: Tümü | Düello | Klan -->
        <div class="flex gap-1 p-1 spatial-pill-group rounded-2xl mb-3 w-full shrink-0 relative z-10">
            <button id="inbox-tab-all" class="inbox-tab-btn flex-1 min-h-[38px] py-1.5 rounded-xl font-black text-xs transition-all bg-[var(--bg-card)] text-[var(--accent-gold-text)] border border-[var(--border-strong)] shadow-sm flex items-center justify-center gap-1 cursor-pointer">
                <span data-i18n="inbox_tab_all">Tümü</span>
            </button>
            <button id="inbox-tab-duels" class="inbox-tab-btn flex-1 min-h-[38px] py-1.5 rounded-xl font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent bg-transparent flex items-center justify-center gap-1 cursor-pointer">
                <span>⚔️</span>
                <span data-i18n="inbox_tab_duels">Düello</span>
                <span id="inbox-tab-duels-count" class="hidden font-mono text-[10px] bg-rose-500 text-white px-1.5 py-0.5 rounded-full font-black ml-0.5">0</span>
            </button>
            <button id="inbox-tab-clans" class="inbox-tab-btn flex-1 min-h-[38px] py-1.5 rounded-xl font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent bg-transparent flex items-center justify-center gap-1 cursor-pointer">
                <span>⛩️</span>
                <span data-i18n="inbox_tab_clans">Klan</span>
                <span id="inbox-tab-clans-count" class="hidden font-mono text-[10px] bg-amber-500 text-slate-950 px-1.5 py-0.5 rounded-full font-black ml-0.5">0</span>
            </button>
        </div>

        <div id="inbox-list" class="flex-1 overflow-y-auto space-y-2 pr-1 hidden-scrollbar relative z-10">
            <div class="text-center text-[var(--text-secondary)] py-10 font-bold text-xs" data-i18n="inbox_empty">Gelen davet bulunmuyor.</div>
        </div>
    </div>
</div>
`;
