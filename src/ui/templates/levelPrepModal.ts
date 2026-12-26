import { Icons } from '../../design/icons';

export const levelPrepModalTemplate = `
<div id="level-prep-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[87] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell text-[var(--text-primary)] drop-shadow-md rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col relative overflow-hidden animate-slide-up">
        <!-- 3 Katmanlı Sinematik Bölüm Hazırlık Başlığı (Fixed Header) -->
        <div class="modal-fixed-header relative -mx-4 -mt-4 sm:-mx-5 sm:-mt-5 px-4 sm:px-5 pt-3.5 pb-2.5 mb-2 overflow-hidden rounded-t-3xl border-b border-[var(--border-subtle)] w-[calc(100%+2rem)] sm:w-[calc(100%+2.5rem)] shrink-0 box-border">
            <img src="/assets/menu/bg_hero.png" alt="Level Prep Background" class="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none" onerror="this.src='/assets/menu/bg_hero.svg'">
            <div class="absolute inset-0 spatial-vignette-vertical pointer-events-none"></div>

            <div class="relative z-10 flex items-center justify-between w-full gap-2">
                <div class="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
                    <h3 id="prep-level-title" class="text-xs sm:text-sm font-black text-[var(--accent-gold-text)] leading-tight whitespace-nowrap shrink-0"></h3>
                    <div id="prep-crystal-progress" class="text-[10px] font-mono font-black text-[var(--accent-cyan)] tracking-wider shrink-0 bg-[var(--bg-card)]/90 px-2 py-0.5 rounded-full border border-[var(--border-subtle)]"></div>
                </div>
                <button id="btn-close-level-prep" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0 z-20">✕</button>
            </div>
        </div>

        <div class="modal-fixed-body justify-between gap-2">
            <!-- Üst Enerji ve Modifikatör Bloğu -->
            <div class="flex flex-col gap-1.5 w-full shrink-0 text-center">
                <div class="flex items-center justify-between gap-2">
                    <div id="prep-energy-badge" class="inline-flex items-center gap-1.5 bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-[var(--accent-gold)] text-[11px] font-black px-2.5 py-0.5 rounded-full shadow-sm cursor-pointer hover:brightness-110 active:scale-95 transition-all shrink-0"></div>
                    <div id="prep-modifiers-summary" class="spatial-inner-panel p-1.5 rounded-xl text-[10px] font-bold text-[var(--text-primary)] flex items-center gap-1 shrink-0"></div>
                </div>
                <p id="prep-energy-desc" class="text-[10px] sm:text-[11px] text-[var(--text-secondary)] font-medium leading-tight text-left px-0.5"></p>

                <div id="prep-info-popover" class="hidden w-full spatial-inner-panel border border-[var(--accent-gold)]/50 text-[var(--text-primary)] rounded-xl px-2.5 py-1.5 text-[11px] text-left font-medium leading-snug"></div>

                <!-- Geçmiş Seviye Tekrar İkaz Bannerı -->
                <div id="prep-replay-banner" class="hidden w-full bg-amber-500/15 border border-amber-500/40 rounded-xl p-2 text-left">
                    <div class="flex items-center gap-1.5 text-[11px] font-black text-amber-400 mb-0.5">
                        <span>🔁</span>
                        <span data-i18n="prep_replay_title">Geçmiş Bölüm Tekrarı</span>
                    </div>
                    <p id="prep-replay-desc" class="text-[10px] text-[var(--text-secondary)] font-medium leading-tight" data-i18n="prep_replay_desc">
                        Bu bölümü daha önce tamamladınız. Harita ilerlemeniz değişmez; yalnızca eksik kristalleri toplayabilir ve rekor sürenizi geliştirebilirsiniz.
                    </p>
                </div>
            </div>

            <!-- 2'li Yetenek Donanım Paneli (Loadout) & Kalıntılar -->
            <div class="w-full spatial-inner-panel rounded-2xl p-2.5 text-left shrink-0">
                <div class="flex justify-between items-center mb-0.5">
                    <span id="prep-loadout-count" class="text-[11px] font-black text-[var(--accent-gold-text)] tracking-wide"></span>
                    <span class="text-[9px] text-[var(--text-secondary)] font-medium" data-i18n="prep_loadout_hint">Max 2 yetenek</span>
                </div>

                <!-- 2 Yuva -->
                <div class="grid grid-cols-2 gap-2 mb-2 w-full">
                    <div id="prep-slot-0" class="h-9 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)]/80 flex items-center justify-center p-1"></div>
                    <div id="prep-slot-1" class="h-9 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)]/80 flex items-center justify-center p-1"></div>
                </div>

                <!-- 5 Yetenek Izgarası -->
                <div id="prep-abilities-grid" class="grid grid-cols-5 gap-1.5 w-full"></div>

                <!-- Yol Ayrımı Seçimi (Yalnızca dallanan seviyelerde görünür) -->
                <div id="prep-branch-container" class="hidden w-full mt-2 mb-1 spatial-inner-panel border-[var(--border-strong)] rounded-xl p-2">
                    <div class="flex justify-between items-center mb-1">
                        <span class="text-[10px] font-black uppercase text-[var(--accent-gold-text)] tracking-wider" data-i18n="map_branch_title">Yol Ayrımı Seçimi</span>
                        <span id="prep-branch-badge" class="text-[9px] font-mono font-bold text-[var(--accent-gold)] bg-[var(--accent-gold)]/15 px-2 py-0.5 rounded-full border border-[var(--accent-gold)]/30"></span>
                    </div>
                    <p id="prep-branch-desc" class="text-[9px] text-[var(--text-secondary)] font-medium mb-1.5 text-left" data-i18n="map_branch_desc">Rotanı seç: Zorlu mühürler mi, hızlı kombo akışı mı?</p>
                    <div class="grid grid-cols-2 gap-1.5 w-full">
                        <button id="btn-branch-speed" class="min-h-[38px] p-1.5 rounded-xl border text-[10px] font-black flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer">
                            <span data-i18n="map_branch_speed">⚡ Kıvılcım Vadisi</span>
                        </button>
                        <button id="btn-branch-risk" class="min-h-[38px] p-1.5 rounded-xl border text-[10px] font-black flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer">
                            <span data-i18n="map_branch_risk">🗝️ Mühürlü Patika</span>
                        </button>
                    </div>
                </div>

                <!-- Pasif Kalıntı (Relic) Donanımı -->
                <div class="w-full mt-2 pt-2 border-t border-[var(--border-subtle)]">
                    <div class="flex justify-between items-center mb-1">
                        <span class="text-[10px] font-black uppercase text-[var(--accent-gold-text)] tracking-wider" data-i18n="relics_slot_title">Pasif Kalıntı (1 Yuva)</span>
                        <span id="prep-relic-status" class="text-[9px] font-bold text-[var(--text-secondary)]"></span>
                    </div>
                    <div id="prep-relics-row" class="grid grid-cols-5 gap-1.5 w-full"></div>
                </div>
            </div>

            <!-- Alt Düğmeler (Fixed Footer) -->
            <div class="modal-fixed-footer flex gap-2 w-full pt-1.5 border-t border-[var(--border-subtle)]">
                <button id="btn-prep-open-abilities" class="flex-1 min-h-[44px] spatial-inner-panel hover:border-[var(--border-strong)] text-[var(--text-primary)] font-bold py-2.5 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
                    <span data-i18n="prep_btn_manage_abilities">⚡ Yetenekleri Yönet</span>
                </button>
                <button id="btn-prep-start-game" class="flex-1 min-h-[44px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
                    <span data-i18n="prep_btn_start">Bölüme Gir ➔</span>
                </button>
            </div>
        </div>
    </div>
</div>
`;