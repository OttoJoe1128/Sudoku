import { t } from '../../i18n/translations';

export const crystalVaultModalTemplate = `
  <!-- RÜN KRİSTALİ KASASI MODALI -->
  <div id="crystal-vault-modal" class="hidden absolute inset-0 spatial-modal-backdrop flex flex-col items-center justify-center z-[100] p-4 transition-opacity duration-300">
    <div class="spatial-modal-shell rounded-3xl p-5 w-full max-w-sm flex flex-col items-center text-center relative overflow-hidden max-h-[90vh] overflow-y-auto">
      <!-- Glow Arka Plan Vurgusu -->
      <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-12 bg-cyan-500/20 blur-xl pointer-events-none z-0"></div>

      <!-- Modal Üst Başlık & Kapat Butonu -->
      <div class="w-full flex justify-between items-center mb-4 z-10">
        <div class="flex items-center gap-2.5 text-left">
          <div class="w-10 h-10 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-xl shrink-0 shadow-inner">
            💎
          </div>
          <div>
            <h3 class="text-[var(--text-primary)] font-black text-base leading-tight" data-i18n="crystal_vault_title">Rün Kristali Kasası</h3>
            <span id="crystal-vault-balance" class="text-xs font-mono font-black text-[var(--accent-cyan)] drop-shadow block mt-0.5">0 💎</span>
          </div>
        </div>
        <button id="btn-close-crystal-vault" class="spatial-close-btn rounded-full min-w-[48px] min-h-[48px] w-12 h-12 flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">✕</button>
      </div>

      <!-- Açıklama Kartı -->
      <div class="w-full spatial-glass-card rounded-2xl p-3.5 mb-4 border border-[var(--border-subtle)] text-left z-10">
        <p class="text-[var(--text-secondary)] text-xs font-medium leading-relaxed" data-i18n="crystal_vault_desc">
          ${t('crystal_vault_desc')}
        </p>
      </div>

      <!-- Günlük Hak Bilgisi ve Aksiyon Butonları -->
      <div class="w-full flex flex-col gap-3 z-10">
        <div class="w-full flex justify-between items-center px-1">
          <span id="crystal-vault-daily-label" class="text-xs font-bold text-[var(--text-secondary)]" data-i18n="crystal_vault_daily_left">${t('crystal_vault_daily_left', { left: 5 })}</span>
        </div>

        <!-- Ana Reklam Butonu -->
        <button id="btn-crystal-vault-ad" class="w-full min-h-[48px] btn-3d-cyan font-black py-3 rounded-2xl active:scale-95 transition-all text-sm cursor-pointer shadow-lg flex items-center justify-center gap-2">
          <span data-i18n="crystal_vault_watch_ad">${t('crystal_vault_watch_ad')}</span>
        </button>

        <!-- İkincil Yetenekler Modalı Butonu -->
        <button id="btn-crystal-vault-open-abilities" class="w-full min-h-[44px] spatial-inner-panel border border-[var(--border-strong)] text-[var(--accent-gold-text)] font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer shadow flex items-center justify-center gap-1.5">
          <span data-i18n="crystal_vault_open_abilities">${t('crystal_vault_open_abilities')}</span>
        </button>
      </div>
    </div>
  </div>
`;
