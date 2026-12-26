export const streakModalTemplate = `
<div id="streak-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[92] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell text-[var(--text-primary)] rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col items-center text-center relative overflow-hidden">
        <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-2.5 w-full">
            <div class="flex items-center gap-2 min-w-0">
                <div class="w-8 h-8 bg-amber-500/20 border border-amber-400/50 rounded-xl flex items-center justify-center text-base shrink-0 shadow-inner">
                    🔥
                </div>
                <h3 class="text-base sm:text-lg font-black text-[var(--accent-gold-text)] truncate" data-i18n="streak_modal_title">
                    Günlük Seri & Koruma
                </h3>
            </div>
            <button id="btn-close-streak" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">✕</button>
        </div>

        <div class="modal-fixed-body items-center justify-between gap-2.5 w-full">
            <p id="streak-modal-subtitle" class="text-xs text-[var(--text-secondary)] font-medium leading-snug shrink-0"></p>

            <!-- 7 Günlük Görsel Takvim (Eşit ve Sabit Hücre Izgarası) -->
            <div id="streak-calendar-grid" class="grid grid-cols-7 gap-1 sm:gap-1.5 w-full spatial-inner-panel p-2 sm:p-2.5 rounded-2xl shrink-0 box-border items-stretch"></div>

            <!-- 7 Günlük Büyük Ödül Rozet Kartı -->
            <div id="streak-reward-banner" class="w-full spatial-inner-panel border border-[var(--border-strong)] p-3 rounded-2xl text-xs font-bold text-[var(--accent-gold-text)] flex items-center justify-between shadow-lg shrink-0 relative overflow-hidden">
                <div class="flex items-center gap-2.5 text-left min-w-0 flex-1 pr-2">
                    <span class="text-2xl shrink-0 drop-shadow">🎁</span>
                    <div class="min-w-0 flex-1">
                        <span class="block text-xs font-black text-[var(--text-primary)] leading-tight" data-i18n="streak_reward_title">7 Günlük Seri Hediyesi</span>
                        <span id="streak-reward-desc" class="block text-[11px] text-[var(--text-secondary)] font-semibold leading-tight mt-0.5" data-i18n="streak_reward_desc">24 Saatlik Geçici Rastgele Yetenek</span>
                    </div>
                </div>
                <span id="streak-reward-badge" class="bg-[var(--accent-gold)]/20 text-[var(--accent-gold-text)] border border-[var(--border-strong)] text-[10px] font-black px-2.5 py-1.5 rounded-xl shrink-0 shadow-sm whitespace-nowrap">🎁 24Sa</span>
            </div>

            <!-- Aksiyon Butonları -->
            <div class="flex flex-col gap-2 w-full shrink-0 mt-auto">
                <button id="btn-streak-claim-today" class="w-full min-h-[46px] btn-3d-gold font-black py-2.5 rounded-2xl shadow-lg active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                    <span data-i18n="streak_claim_btn">🎁 Bugünün Seri Ödülünü Al</span>
                </button>
                <!-- Yetenek & Macera Haritası Eylem Köprüsü -->
                <div id="streak-post-claim-cta" class="w-full flex gap-2 shrink-0">
                    <button id="btn-streak-open-abilities" class="flex-1 min-h-[42px] bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-400/50 font-black py-2 px-1.5 rounded-xl text-[11px] active:scale-95 transition-all flex items-center justify-center gap-1 cursor-pointer truncate">
                        <span>⚡</span>
                        <span data-i18n="streak_btn_goto_abilities">Yetenekler Tapınağı</span>
                    </button>
                    <button id="btn-streak-open-map" class="flex-1 min-h-[42px] bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/50 font-black py-2 px-1.5 rounded-xl text-[11px] active:scale-95 transition-all flex items-center justify-center gap-1 cursor-pointer truncate">
                        <span>🗺️</span>
                        <span data-i18n="streak_btn_goto_map">Macera Haritası</span>
                    </button>
                </div>
                <button id="btn-streak-repair-ad" class="w-full min-h-[42px] bg-gradient-to-b from-emerald-500 to-emerald-700 hover:brightness-110 text-white font-black py-2 rounded-2xl shadow-lg active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                    <span>🎬</span>
                    <span data-i18n="streak_btn_repair_ad">Reklam İzle & Seriyi Koru</span>
                </button>
            </div>
        </div>
    </div>
</div>

<!-- 7 Günlük Seri Ödül Kazanıldı Pop-Up Modal -->
<div id="streak-reward-popup-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[100] p-4 font-sans">
    <div class="spatial-modal-shell text-[var(--text-primary)] rounded-3xl p-5 w-full max-w-sm flex flex-col items-center text-center relative overflow-hidden shadow-2xl border-2 border-amber-400/70 animate-in fade-in zoom-in-95 duration-200">
        <div class="absolute -top-12 -left-12 w-32 h-32 bg-amber-500/20 rounded-full blur-2xl pointer-events-none"></div>
        <div class="absolute -bottom-12 -right-12 w-32 h-32 bg-purple-500/20 rounded-full blur-2xl pointer-events-none"></div>

        <div id="streak-popup-icon-container" class="w-20 h-20 bg-gradient-to-br from-amber-400/30 to-amber-600/30 border-2 border-amber-400/80 rounded-3xl flex items-center justify-center p-3 mb-3 shadow-lg relative group">
            <div id="streak-popup-icon-box" class="w-full h-full flex items-center justify-center text-3xl">🎁</div>
            <div class="absolute inset-0 rounded-3xl bg-amber-400/20 blur-md -z-10 animate-pulse"></div>
        </div>

        <h3 class="text-lg font-black text-[var(--accent-gold-text)] tracking-tight mb-1" data-i18n="streak_reward_popup_title">
            🎉 Ödül Kazanıldı!
        </h3>
        <p class="text-xs text-[var(--text-secondary)] font-medium mb-3" data-i18n="streak_reward_popup_sub">
            7 Günlük Seri Hediyen Hazır!
        </p>

        <div class="w-full bg-[var(--bg-card)] border border-[var(--border-strong)] rounded-2xl p-3 mb-4 flex flex-col items-center text-center">
            <h4 id="streak-popup-ability-name" class="text-sm font-black text-[var(--accent-gold)] mb-1"></h4>
            <p id="streak-popup-ability-desc" class="text-xs text-[var(--text-secondary)] font-medium leading-relaxed mb-2"></p>
            <span id="streak-popup-duration-badge" class="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 text-[10px] font-black px-2.5 py-1 rounded-lg">
                ⏳ 24 Saat Geçici Kullanım
            </span>
        </div>

        <div class="flex flex-col gap-2 w-full">
            <button id="btn-streak-popup-goto-abilities" class="w-full min-h-[46px] bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-slate-950 font-black py-2.5 rounded-2xl shadow-lg active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                <span data-i18n="streak_reward_popup_goto">Yeteneklerime Git ⚡</span>
            </button>
            <button id="btn-streak-popup-close" class="w-full min-h-[40px] bg-[var(--bg-elevated)] hover:bg-[var(--bg-card-hover)] text-[var(--text-primary)] font-bold py-2 rounded-xl text-xs active:scale-95 transition-all cursor-pointer">
                <span data-i18n="streak_reward_popup_btn">Harika!</span>
            </button>
        </div>
    </div>
</div>
`;