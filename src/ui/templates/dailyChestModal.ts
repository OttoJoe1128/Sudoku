import { t } from '../../i18n/translations';

export const dailyChestModalTemplate = `
<!-- Günlük Hazine Sandığı Modalı -->
<div id="daily-chest-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[105] p-3 sm:p-4 font-sans">
  <div class="spatial-modal-shell modal-fixed-shell text-[var(--text-primary)] rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col items-center text-center relative overflow-hidden">
    <!-- Fixed Header -->
    <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-3 w-full flex items-center justify-between">
      <div class="flex items-center gap-2 text-left min-w-0 flex-1">
        <div class="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-lg shrink-0 shadow-inner">
          🎁
        </div>
        <div class="min-w-0 flex-1">
          <h3 class="text-[var(--text-primary)] font-black text-base truncate leading-tight" data-i18n="daily_chest_modal_title">Günlük Hazine Sandığı</h3>
          <p class="text-[10px] text-[var(--text-secondary)] font-medium truncate mt-0.5" data-i18n="daily_chest_modal_sub">Her gün 3 aşamalı sandıkları açarak hediye kazan!</p>
        </div>
      </div>
      <button id="btn-close-daily-chest" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">✕</button>
    </div>

    <!-- Fixed Body / 3 Stage Cards Container -->
    <div class="modal-fixed-body flex flex-col gap-2.5 w-full my-auto py-1">
      <div id="daily-chest-stages-container" class="w-full flex flex-col gap-2">
        <!-- Rendered by controller -->
      </div>
    </div>

    <!-- Fixed Footer / Dynamic Action Button -->
    <div class="modal-fixed-footer w-full pt-2 border-t border-[var(--border-subtle)] mt-3 flex flex-col gap-2 shrink-0">
      <button id="btn-daily-chest-claim" class="w-full min-h-[46px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-1.5 shadow-lg">
        <span data-i18n="daily_chest_btn_free">🎁 Ücretsiz Al (+50 🪙)</span>
      </button>
    </div>
  </div>
</div>
`;
