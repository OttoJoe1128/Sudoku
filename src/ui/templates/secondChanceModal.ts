import { t } from '../../i18n/translations';

export const secondChanceModalTemplate = `
<div id="second-chance-modal" class="fixed inset-0 spatial-modal-backdrop z-50 flex items-center justify-center p-3 sm:p-4 hidden font-sans">
  <div class="spatial-modal-shell modal-fixed-shell text-[var(--text-primary)] rounded-3xl p-4 sm:p-5 w-full max-w-sm text-center flex flex-col items-center relative overflow-hidden">
    <div class="w-12 h-12 rounded-full bg-rose-500/20 border border-rose-500/50 flex items-center justify-center text-2xl text-rose-400 shadow-inner mb-2 shrink-0">
      💔
    </div>

    <div class="shrink-0 mb-3">
      <h3 id="sc-modal-title" class="text-lg sm:text-xl font-black text-[var(--text-primary)]" data-i18n="sc_title">
        3 Hata Doldu!
      </h3>
      <p id="sc-modal-subtitle" class="text-xs text-[var(--text-secondary)] font-medium mt-1 leading-snug" data-i18n="sc_subtitle">
        İlerlemeni kaybetmeden +1 canla kaldığın yerden devam edebilirsin.
      </p>
    </div>

    <div class="w-full flex flex-col gap-2 shrink-0">
      <button id="btn-revive-gold" class="w-full min-h-[46px] spatial-inner-panel hover:border-[var(--accent-gold)] border-2 border-[var(--accent-gold)] text-[var(--text-primary)] font-black py-2 px-3 rounded-2xl active:scale-95 transition-all text-xs flex flex-col items-center justify-center cursor-pointer">
        <span data-i18n="sc_btn_gold">🪙 50 Altın ile Devam Et</span>
        <span id="revive-gold-balance" class="text-[10px] text-[var(--accent-gold-text)] font-bold mt-0.5 opacity-90">🪙 100</span>
      </button>

      <button id="btn-revive-ad" class="w-full min-h-[46px] btn-3d-gold font-black py-2.5 px-3 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer">
        <span data-i18n="sc_btn_ad">🎬 Reklam İzle & Devam Et (Ücretsiz)</span>
      </button>

      <button id="btn-revive-giveup" class="w-full min-h-[40px] bg-transparent hover:bg-[var(--bg-elevated)]/60 text-[var(--text-secondary)] font-bold py-2 px-3 rounded-2xl transition-colors text-xs cursor-pointer flex items-center justify-center" data-i18n="sc_btn_giveup">
        Oyunu Bitir
      </button>
    </div>
  </div>
</div>
`;