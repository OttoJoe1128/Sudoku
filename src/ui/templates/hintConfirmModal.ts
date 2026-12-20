export const hintConfirmModalTemplate = `
<div id="hint-confirm-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[90] p-3 sm:p-4 font-sans">
  <div class="spatial-modal-shell modal-fixed-shell text-[var(--text-primary)] rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col relative overflow-hidden">
    <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-3 flex justify-between items-center">
      <h3 id="hint-confirm-title" class="text-base sm:text-lg font-black text-[var(--accent-gold-text)] flex items-center gap-2 truncate">
        <span>💡</span>
        <span data-i18n="hint_confirm_title">İpucu Kullanılsın mı?</span>
      </h3>
      <button id="btn-close-hint-confirm" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">
        ✕
      </button>
    </div>

    <div class="modal-fixed-body flex flex-col items-center justify-center gap-3 text-center my-auto py-2">
      <div class="w-12 h-12 rounded-2xl bg-[var(--accent-gold)]/15 border border-[var(--accent-gold)]/40 flex items-center justify-center text-2xl text-[var(--accent-gold-bright)] shadow-inner">
        💡
      </div>
      <p id="hint-confirm-desc" class="text-xs text-[var(--text-secondary)] font-medium leading-relaxed px-1" data-i18n="hint_confirm_desc">
        Doğru rakam tahtadaki boş hücreye otomatik yerleştirilecektir.
      </p>
      <div id="hint-confirm-meta" class="spatial-inner-panel border border-[var(--border-strong)] text-[var(--accent-gold-text)] text-xs font-black px-3 py-1.5 rounded-xl shadow-inner">
        Kalan Hak: 0/5 • Maliyet: 10 🪙
      </div>
    </div>

    <div class="modal-fixed-footer w-full pt-2 border-t border-[var(--border-subtle)] mt-2 flex flex-col gap-2">
      <button id="btn-accept-hint-confirm" class="w-full min-h-[44px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
        <span data-i18n="hint_confirm_btn">Onayla & Yerleştir (-10 🪙)</span>
      </button>
      <button id="btn-hint-watch-ad" class="w-full min-h-[44px] btn-3d-cyan font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center gap-1.5">
        <span data-i18n="hint_confirm_btn_ad">🎬 Reklam İzle & Yerleştir (Ücretsiz)</span>
      </button>
      <button id="btn-cancel-hint-confirm" class="w-full min-h-[40px] spatial-inner-panel hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-bold py-2 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
        <span data-i18n="btn_cancel">Vazgeç</span>
      </button>
    </div>
  </div>
</div>
`;
