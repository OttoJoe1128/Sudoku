import { t } from '../../i18n/translations';

export const secondChanceModalTemplate = `
<div id="second-chance-modal" class="fixed inset-0 spatial-modal-backdrop z-50 flex items-center justify-center p-4 hidden">
  <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto text-[var(--text-primary)] rounded-t-3xl sm:rounded-3xl p-6 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up text-center flex flex-col items-center gap-4 relative overflow-hidden">
    <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-rose-500/20 blur-xl pointer-events-none"></div>
    <div class="w-16 h-16 rounded-full bg-rose-500/20 border border-rose-500/50 flex items-center justify-center text-3xl text-rose-400 shadow-inner relative z-10">
      💔
    </div>

    <div class="relative z-10">
      <h3 id="sc-modal-title" class="text-xl font-black text-[var(--text-primary)] drop-shadow-md" data-i18n="sc_title">
        3 Hata Doldu!
      </h3>
      <p id="sc-modal-subtitle" class="text-xs text-[var(--text-secondary)] drop-shadow font-medium mt-1" data-i18n="sc_subtitle">
        İlerlemeni kaybetmeden +1 canla kaldığın yerden devam edebilirsin.
      </p>
    </div>

    <div class="w-full flex flex-col gap-2.5 mt-1 relative z-10">
      <button id="btn-revive-gold" class="w-full min-h-[48px] spatial-inner-panel hover:border-[var(--accent-gold)] border-2 border-[var(--accent-gold)] text-[var(--text-primary)] drop-shadow-md font-black py-3 px-4 rounded-2xl active:scale-95 transition-all text-xs flex flex-col items-center justify-center cursor-pointer">
        <span data-i18n="sc_btn_gold">🪙 50 Altın ile Devam Et</span>
        <span id="revive-gold-balance" class="text-xs text-[var(--accent-gold-text)] font-bold mt-0.5 opacity-90">🪙 100</span>
      </button>

      <button id="btn-revive-ad" class="w-full min-h-[48px] btn-3d-gold font-black py-3.5 px-4 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-2 cursor-pointer">
        <span data-i18n="sc_btn_ad">🎬 Reklam İzle & Devam Et (Ücretsiz)</span>
      </button>

      <button id="btn-revive-giveup" class="w-full min-h-[48px] bg-transparent hover:bg-[var(--bg-elevated)]/60 text-[var(--text-secondary)] drop-shadow font-bold py-2.5 px-4 rounded-2xl transition-colors text-xs mt-1 cursor-pointer flex items-center justify-center" data-i18n="sc_btn_giveup">
        Oyunu Bitir
      </button>
    </div>
  </div>
</div>
`;