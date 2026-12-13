import { t } from '../../i18n/translations';

export const crystalVaultModalTemplate = `
  <!-- RÜN KRİSTALİ KASASI MODALI -->
  <div id="crystal-vault-modal" class="hidden absolute inset-0 spatial-modal-backdrop flex flex-col items-center justify-center z-[100] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell text-[var(--text-primary)] rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col items-center text-center relative overflow-hidden">
      <!-- Modal Üst Başlık & Kapat Butonu -->
      <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-3 w-full">
        <div class="flex items-center gap-2 text-left min-w-0 flex-1">
          <div class="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-lg shrink-0 shadow-inner">
            💎
          </div>
          <div class="min-w-0 flex-1">
            <h3 class="text-[var(--text-primary)] font-black text-base truncate leading-tight" data-i18n="crystal_vault_title">Rün Kristali Kasası</h3>
            <span id="crystal-vault-balance" class="text-xs font-mono font-black text-[var(--accent-cyan)] block mt-0.5 truncate">0 💎</span>
          </div>
        </div>
        <button id="btn-close-crystal-vault" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">✕</button>
      </div>

      <div class="modal-fixed-body items-center justify-between gap-3 w-full">
        <!-- Açıklama Kartı -->
        <div class="w-full spatial-glass-card rounded-2xl p-3 border border-[var(--border-subtle)] text-left shrink-0">
          <p class="text-[var(--text-secondary)] text-xs font-medium leading-relaxed" data-i18n="crystal_vault_desc">
            ${t('crystal_vault_desc')}
          </p>
        </div>

        <!-- Günlük Hak Bilgisi ve Aksiyon Butonları -->
        <div class="w-full flex flex-col gap-2.5 shrink-0 mt-auto">
          <div class="w-full flex justify-between items-center px-1">
            <span id="crystal-vault-daily-label" class="text-xs font-bold text-[var(--text-secondary)]" data-i18n="crystal_vault_daily_left">${t('crystal_vault_daily_left', { left: 5 })}</span>
          </div>

          <!-- Ana Reklam Butonu -->
          <button id="btn-crystal-vault-ad" class="w-full min-h-[46px] btn-3d-cyan font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs sm:text-sm cursor-pointer shadow-lg flex items-center justify-center gap-2">
            <span data-i18n="crystal_vault_watch_ad">${t('crystal_vault_watch_ad')}</span>
          </button>

          <!-- İkincil Yetenekler Modalı Butonu -->
          <button id="btn-crystal-vault-open-abilities" class="w-full min-h-[42px] spatial-inner-panel border border-[var(--border-strong)] text-[var(--accent-gold-text)] font-black py-2 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer shadow flex items-center justify-center gap-1.5">
            <span data-i18n="crystal_vault_open_abilities">${t('crystal_vault_open_abilities')}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
`;