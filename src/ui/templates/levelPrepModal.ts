export const levelPrepModalTemplate = `
<div id="level-prep-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[87] p-4 font-sans">
    <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto text-[var(--text-primary)] drop-shadow-md rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col relative hidden-scrollbar">
        <!-- 3 Katmanlı Sinematik Bölüm Hazırlık Başlığı -->
        <div class="relative -mx-5 -mt-5 px-5 pt-5 pb-3 mb-2 overflow-hidden rounded-t-3xl border-b border-[var(--border-subtle)] pr-12">
            <img src="/assets/menu/bg_hero.png" alt="Level Prep Background" class="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none" onerror="this.src='/assets/menu/bg_hero.svg'">
            <div class="absolute inset-0 spatial-vignette-vertical pointer-events-none"></div>
            <button id="btn-close-level-prep" class="absolute top-3.5 right-3.5 spatial-close-btn rounded-full w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sm font-bold cursor-pointer z-20">✕</button>

            <div class="text-center relative z-10">
                <h3 id="prep-level-title" class="text-lg font-black text-[var(--accent-gold-text)] drop-shadow mb-1"></h3>
                <div id="prep-energy-badge" class="inline-flex items-center gap-1.5 spatial-inner-panel border-[var(--border-strong)] text-[var(--accent-gold)] text-xs font-black px-3 py-1 rounded-full shadow-sm mb-1"></div>
                <p id="prep-energy-desc" class="text-xs text-[var(--text-secondary)] drop-shadow font-medium mb-2 leading-snug"></p>

                <!-- Özel Hücre Özeti -->
                <div id="prep-modifiers-summary" class="w-full spatial-inner-panel p-2 rounded-2xl mb-2 text-xs font-bold text-[var(--text-primary)] drop-shadow-md flex justify-around items-center gap-1"></div>
                <div id="prep-info-popover" class="hidden w-full spatial-inner-panel border border-[var(--accent-gold)]/50 text-[var(--text-primary)] rounded-xl px-3 py-2 text-xs text-left drop-shadow-md font-medium leading-snug mb-2"></div>

                <!-- Kristal İlerlemesi -->
                <div id="prep-crystal-progress" class="text-xs font-mono font-black text-[var(--accent-cyan)] tracking-wide"></div>

                <!-- Geçmiş Seviye Tekrar İkaz Bannerı -->
                <div id="prep-replay-banner" class="hidden w-full bg-amber-500/15 border border-amber-500/40 rounded-2xl p-2.5 mt-2 text-left">
                    <div class="flex items-center gap-1.5 text-xs font-black text-amber-400 mb-0.5">
                        <span>🔁</span>
                        <span data-i18n="prep_replay_title">Geçmiş Bölüm Tekrarı</span>
                    </div>
                    <p id="prep-replay-desc" class="text-xs text-[var(--text-secondary)] drop-shadow font-medium leading-snug" data-i18n="prep_replay_desc">
                        Bu bölümü daha önce tamamladınız. Harita ilerlemeniz değişmez; yalnızca eksik kristalleri toplayabilir ve rekor sürenizi geliştirebilirsiniz.
                    </p>
                </div>
            </div>
        </div>

        <!-- 2'li Yetenek Donanım Paneli (Loadout) -->
        <div class="w-full spatial-inner-panel rounded-2xl p-3 mb-4 text-left">
            <div class="flex justify-between items-center mb-1">
                <span id="prep-loadout-count" class="text-xs font-black text-[var(--accent-gold-text)] tracking-wide"></span>
            </div>
            <span class="text-xs text-[var(--text-secondary)] drop-shadow font-medium mb-2 block" data-i18n="prep_loadout_hint">
                Hazır yeteneklerinden en fazla 2 tane seçebilir veya yeteneksiz başlayabilirsin.
            </span>

            <!-- 2 Yuva -->
            <div class="grid grid-cols-2 gap-2 mb-3 w-full">
                <div id="prep-slot-0" class="h-12 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)]/80 flex items-center justify-center p-2"></div>
                <div id="prep-slot-1" class="h-12 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)]/80 flex items-center justify-center p-2"></div>
            </div>

            <!-- 5 Yetenek Izgarası -->
            <div id="prep-abilities-grid" class="grid grid-cols-5 gap-1.5 w-full"></div>

            <!-- Yol Ayrımı Seçimi (Yalnızca dallanan seviyelerde görünür) -->
            <div id="prep-branch-container" class="hidden w-full mt-3 mb-3 spatial-inner-panel border-[var(--border-strong)] rounded-2xl p-2.5">
                <div class="flex justify-between items-center mb-1.5">
                    <span class="text-xs font-black uppercase text-[var(--accent-gold-text)] tracking-wider" data-i18n="map_branch_title">Yol Ayrımı Seçimi</span>
                    <span id="prep-branch-badge" class="text-xs font-mono font-bold text-[var(--accent-gold)] bg-[var(--accent-gold)]/15 px-2 py-0.5 rounded-full border border-[var(--accent-gold)]/30"></span>
                </div>
                <p id="prep-branch-desc" class="text-xs text-[var(--text-secondary)] drop-shadow font-medium mb-2 text-left" data-i18n="map_branch_desc">Rotanı seç: Zorlu mühürler mi, hızlı kombo akışı mı?</p>
                <div class="grid grid-cols-2 gap-1.5 w-full">
                    <button id="btn-branch-speed" class="min-h-[48px] p-2 rounded-xl border text-xs font-black flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer">
                        <span data-i18n="map_branch_speed">⚡ Kıvılcım Vadisi</span>
                    </button>
                    <button id="btn-branch-risk" class="min-h-[48px] p-2 rounded-xl border text-xs font-black flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer">
                        <span data-i18n="map_branch_risk">🗝️ Mühürlü Patika</span>
                    </button>
                </div>
            </div>

            <!-- Pasif Kalıntı (Relic) Donanımı -->
            <div class="w-full mt-3 pt-2.5 border-t border-[var(--border-subtle)]">
                <div class="flex justify-between items-center mb-1.5">
                    <span class="text-xs font-black uppercase text-[var(--accent-gold-text)] tracking-wider" data-i18n="relics_slot_title">Pasif Kalıntı (1 Yuva)</span>
                    <span id="prep-relic-status" class="text-xs font-bold text-[var(--text-secondary)] drop-shadow"></span>
                </div>
                <div id="prep-relics-row" class="grid grid-cols-5 gap-1.5 w-full"></div>
            </div>
        </div>

        <!-- Alt Düğmeler -->
        <div class="flex gap-2 w-full pt-1 border-t border-[var(--border-subtle)]">
            <button id="btn-prep-open-abilities" class="flex-1 min-h-[48px] spatial-inner-panel hover:border-[var(--border-strong)] text-[var(--text-primary)] drop-shadow-md font-bold py-3 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
                <span data-i18n="prep_btn_manage_abilities">⚡ Yetenekleri Yönet</span>
            </button>
            <button id="btn-prep-start-game" class="flex-1 min-h-[48px] btn-3d-gold font-black py-3 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
                <span data-i18n="prep_btn_start">Bölüme Gir ➔</span>
            </button>
        </div>
    </div>
</div>
`;