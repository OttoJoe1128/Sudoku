import { Icons } from '../../design/icons';

export const shopTemplate = `
<div id="view-shop" class="absolute inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[60] p-4">
    <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto text-[var(--text-primary)] drop-shadow-md rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col h-[80vh] relative overflow-hidden">
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-cyan-400/20 blur-xl pointer-events-none"></div>
        <div class="flex justify-between items-center mb-4 relative z-10 gap-2 shrink-0">
            <h3 class="text-xl font-black text-[var(--accent-gold-text)] flex items-center gap-2 drop-shadow">
                <img src="/assets/ui/icons/icon_shop.webp" class="w-6 h-6 object-contain drop-shadow-md" alt="Shop" />
                <span data-i18n="shop_modal_title">Mağaza & Temalar</span>
            </h3>
            <button id="close-shop" class="spatial-close-btn rounded-full w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">✕</button>
        </div>
        <div id="shop-list" class="flex-1 overflow-y-auto space-y-3 hidden-scrollbar pr-0.5 relative z-10">
            <!-- Temalar Render Edilecek -->
        </div>
    </div>
</div>
`;
