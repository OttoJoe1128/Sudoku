export const streakModalTemplate = `
<div id="streak-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[92] p-4 font-sans">
    <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto text-[var(--text-primary)] drop-shadow-md rounded-t-3xl sm:rounded-3xl p-6 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col items-center text-center relative overflow-hidden">
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-amber-500/25 blur-xl pointer-events-none"></div>
        <button id="btn-close-streak" class="absolute top-3.5 right-3.5 spatial-close-btn rounded-full w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sm font-bold cursor-pointer z-20">✕</button>

        <div class="w-16 h-16 bg-amber-500/30 border border-amber-400/60 rounded-2xl flex items-center justify-center text-3xl shadow-xl mb-3 animate-pulse relative z-10">
            🔥
        </div>

        <h3 class="text-xl font-black text-[var(--accent-gold-text)] drop-shadow mb-1 relative z-10 pr-12" data-i18n="streak_modal_title">
            Günlük Seri & Koruma
        </h3>
        <p id="streak-modal-subtitle" class="text-xs text-[var(--text-secondary)] drop-shadow font-medium mb-4 leading-relaxed relative z-10"></p>

        <!-- 7 Günlük Görsel Takvim -->
        <div id="streak-calendar-grid" class="grid grid-cols-7 gap-1.5 w-full mb-3 spatial-inner-panel p-2 rounded-2xl relative z-10"></div>

        <!-- 7 Günlük Büyük Ödül Rozet Kartı -->
        <div id="streak-reward-banner" class="w-full bg-gradient-to-r from-amber-500/15 via-purple-500/15 to-cyan-500/15 border border-amber-400/50 p-2.5 rounded-2xl mb-4 text-xs font-bold text-[var(--accent-gold)] flex items-center justify-between shadow-inner relative z-10">
            <div class="flex items-center gap-2 text-left">
                <span class="text-xl shrink-0">🎁</span>
                <div class="min-w-0">
                    <span class="block text-xs font-black text-[var(--text-primary)] drop-shadow-md truncate" data-i18n="streak_reward_title">7 Günlük Seri Hediyesi</span>
                    <span id="streak-reward-desc" class="block text-xs text-[var(--text-secondary)] drop-shadow font-medium truncate" data-i18n="streak_reward_desc">24 Saatlik Geçici Rastgele Yetenek</span>
                </div>
            </div>
            <span id="streak-reward-badge" class="bg-amber-400/20 text-amber-300 border border-amber-400/50 text-xs font-black px-2 py-1 rounded-lg shrink-0">🎁 24Sa</span>
        </div>

        <!-- Aksiyon Butonları -->
        <div class="flex flex-col gap-2 w-full relative z-10">
            <button id="btn-streak-repair-gold" class="w-full min-h-[48px] btn-3d-gold font-black py-3 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                <span>🪙</span>
                <span data-i18n="streak_btn_repair_gold">Seriyi Koru (-50 Altın)</span>
            </button>

            <button id="btn-streak-repair-ad" class="w-full min-h-[48px] bg-gradient-to-b from-emerald-500 to-emerald-700 hover:brightness-110 text-white font-black py-3 rounded-2xl shadow-lg active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                <span>🎬</span>
                <span data-i18n="streak_btn_repair_ad">Reklam İzle & Seriyi Koru</span>
            </button>
        </div>
    </div>
</div>
`;