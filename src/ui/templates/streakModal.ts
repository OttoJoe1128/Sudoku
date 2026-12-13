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

            <!-- 7 Günlük Görsel Takvim -->
            <div id="streak-calendar-grid" class="grid grid-cols-7 gap-1 w-full spatial-inner-panel p-2 rounded-2xl shrink-0"></div>

            <!-- 7 Günlük Büyük Ödül Rozet Kartı -->
            <div id="streak-reward-banner" class="w-full bg-gradient-to-r from-amber-500/15 via-purple-500/15 to-cyan-500/15 border border-amber-400/50 p-2.5 rounded-2xl text-xs font-bold text-[var(--accent-gold)] flex items-center justify-between shadow-inner shrink-0">
                <div class="flex items-center gap-2 text-left min-w-0">
                    <span class="text-lg shrink-0">🎁</span>
                    <div class="min-w-0 flex-1">
                        <span class="block text-xs font-black text-[var(--text-primary)] truncate" data-i18n="streak_reward_title">7 Günlük Seri Hediyesi</span>
                        <span id="streak-reward-desc" class="block text-[10px] text-[var(--text-secondary)] font-medium truncate" data-i18n="streak_reward_desc">24 Saatlik Geçici Rastgele Yetenek</span>
                    </div>
                </div>
                <span id="streak-reward-badge" class="bg-amber-400/20 text-amber-300 border border-amber-400/50 text-[10px] font-black px-2 py-1 rounded-lg shrink-0">🎁 24Sa</span>
            </div>

            <!-- Aksiyon Butonları -->
            <div class="flex flex-col gap-2 w-full shrink-0 mt-auto">
                <button id="btn-streak-repair-ad" class="w-full min-h-[46px] bg-gradient-to-b from-emerald-500 to-emerald-700 hover:brightness-110 text-white font-black py-2.5 rounded-2xl shadow-lg active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                    <span>🎬</span>
                    <span data-i18n="streak_btn_repair_ad">Reklam İzle & Seriyi Koru</span>
                </button>
            </div>
        </div>
    </div>
</div>
`;