import { Icons } from '../../design/icons';

export const shopTemplate = `
<div id="view-shop" class="absolute inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[60] p-4">
    <div class="spatial-modal-shell max-h-[90vh] overflow-y-auto panel-crystal text-white drop-shadow-md rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col h-[80vh] relative overflow-hidden">
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-cyan-400/20 blur-xl pointer-events-none"></div>
        <div class="flex justify-between items-center mb-4 relative z-10">
            <h3 class="text-xl font-black text-[var(--accent-gold-bright)] flex items-center gap-2 drop-shadow">
                <span>${Icons.dice}</span>
                <span data-i18n="shop_modal_title">Mağaza & Temalar</span>
            </h3>
            <button id="close-shop" class="spatial-close-btn rounded-full w-8 h-8 flex items-center justify-center text-xs font-bold cursor-pointer">✕</button>
        </div>
        <div id="shop-list" class="flex-1 overflow-y-auto space-y-3 hidden-scrollbar pr-0.5 relative z-10">
            <!-- Temalar Render Edilecek -->
        </div>
    </div>
</div>
`;
