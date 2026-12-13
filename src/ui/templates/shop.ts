import { Icons } from '../../design/icons';

export const shopTemplate = `
<div id="view-shop" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[60] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell h-[82dvh] text-[var(--text-primary)] drop-shadow-md rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col relative overflow-hidden animate-slide-up">
        <!-- Modal Üst Başlık (Fixed Header) -->
        <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-2.5 w-full">
            <div class="flex items-center gap-2 min-w-0 flex-1 text-left">
                <img src="/assets/ui/icons/icon_shop.webp" class="w-7 h-7 object-contain drop-shadow-md shrink-0" alt="Shop" />
                <h3 class="text-base sm:text-lg font-black text-[var(--accent-gold-text)] drop-shadow truncate" data-i18n="shop_modal_title">Mağaza & Temalar</h3>
            </div>
            <button id="close-shop" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">✕</button>
        </div>

        <!-- Mağaza Listesi (Fixed Body / Scroll List) -->
        <div id="shop-list" class="modal-scroll-list flex-1 min-h-0 space-y-3 pr-0.5">
            <!-- Temalar & Paketler Render Edilecek -->
        </div>
    </div>
</div>
`;