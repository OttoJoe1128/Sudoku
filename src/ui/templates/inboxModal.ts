import { Icons } from '../../design/icons';

export const inboxModalTemplate = `
<div id="view-inbox" class="absolute inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[75] p-4">
    <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto panel-obsidian text-white drop-shadow-md rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col h-[70vh] relative overflow-hidden">
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-[var(--accent-gold)]/20 blur-xl pointer-events-none"></div>
        <div class="flex justify-between items-center mb-3 pb-2 border-b border-[var(--border-subtle)] relative z-10 gap-2 shrink-0">
            <h3 class="text-lg font-black text-[var(--accent-gold-bright)] flex items-center gap-2 drop-shadow">
                <span>${Icons.inbox}</span>
                <span data-i18n="inbox_title">Düello Gelen Kutusu</span>
            </h3>
            <button id="close-inbox" class="spatial-close-btn rounded-full w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">
                ✕
            </button>
        </div>

        <div id="inbox-list" class="flex-1 overflow-y-auto space-y-2 pr-1 hidden-scrollbar relative z-10">
            <div class="text-center text-amber-100/80 drop-shadow py-10 font-bold text-xs" data-i18n="inbox_empty">Gelen davet bulunmuyor.</div>
        </div>
    </div>
</div>
`;
