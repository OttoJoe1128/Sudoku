export const restartGameModalTemplate = `
<div id="restart-game-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[90] p-3 sm:p-4 font-sans">
  <div class="spatial-modal-shell modal-fixed-shell text-[var(--text-primary)] rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col relative overflow-hidden">
    <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-3 flex justify-between items-center">
      <h3 id="restart-modal-title" class="text-base sm:text-lg font-black text-[var(--accent-gold-text)] flex items-center gap-2 truncate">
        <span>↻</span>
        <span data-i18n="restart_modal_title">Oyuna Baştan Başla</span>
      </h3>
      <button id="btn-close-restart-modal" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">
        ✕
      </button>
    </div>

    <div class="modal-fixed-body flex flex-col items-center justify-center gap-3 text-center my-auto py-2">
      <div class="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center text-2xl text-rose-400 shadow-inner">
        ↻
      </div>
      <p id="restart-modal-desc" class="text-xs text-[var(--text-secondary)] font-medium leading-relaxed px-1">
        Mevcut bölüm ilerlemeniz ve kayıtlı oyununuz sıfırlanacaktır.
      </p>
    </div>

    <div class="modal-fixed-footer w-full pt-2 border-t border-[var(--border-subtle)] mt-2 flex flex-col gap-2">
      <button id="btn-confirm-restart-game" class="w-full min-h-[44px] bg-rose-600 hover:bg-rose-500 text-white font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center gap-1 shadow-md">
        <span data-i18n="restart_btn_confirm">Sıfırla & Baştan Başla</span>
      </button>
      <button id="btn-cancel-restart-game" class="w-full min-h-[40px] spatial-inner-panel hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-bold py-2 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
        <span data-i18n="restart_btn_cancel">Oynamaya Devam Et</span>
      </button>
    </div>
  </div>
</div>
`;
