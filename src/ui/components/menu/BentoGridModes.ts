export function renderBentoGridModes(): string {
  return `
    <!-- KATMAN 4: ASİMETRİK KİNETİK OYUN MODLARI MERKEZİ -->
    <div class="mode-links w-full flex flex-col shrink-0 z-10">
        <!-- 1. 🗺️ Macera Haritası & 🌀 Yeni Oyun (Yan Yana Çift Bento Kartı) -->
        <div class="flex gap-2">
            <!-- Macera Haritası Kartı -->
            <button id="btn-open-map" class="flex-1 min-h-[56px] panel-tactile border-amber-500/40 hover:border-amber-400 px-2.5 py-3 sm:p-4 flex items-center justify-between text-left cursor-pointer group min-w-0 relative overflow-hidden rounded-2xl">
                <!-- Tematik Arka Plan Katmanı -->
                <img src="/assets/menu/bg_map.png" alt="Map Background" class="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:opacity-50 transition-opacity pointer-events-none" onerror="this.src='/assets/menu/bg_map.svg'">
                <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-app)]/90 via-[var(--bg-app)]/75 to-transparent pointer-events-none"></div>

                <div class="flex items-center gap-1.5 sm:gap-3 z-10 min-w-0">
                    <div class="flex items-center justify-center shrink-0 z-10 group-hover:scale-110 transition-transform">
                        <span class="text-lg sm:text-2xl drop-shadow-md">🗺️</span>
                    </div>
                    <span class="text-xs sm:text-sm font-black text-[var(--accent-gold-text)] leading-tight tracking-tight drop-shadow-md" data-i18n="menu_map_card_title">Macera Haritası</span>
                </div>
            </button>

            <!-- + Yeni Oyun Kartı -->
            <button id="btn-new-game" class="flex-1 min-h-[56px] panel-tactile border-emerald-500/40 hover:border-emerald-400 px-2.5 py-3 sm:p-4 flex items-center justify-between text-left cursor-pointer group min-w-0 relative overflow-hidden rounded-2xl">
                <!-- Tematik Arka Plan Katmanı -->
                <img src="/assets/menu/bg_new_game.png" alt="New Game Background" class="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:opacity-50 transition-opacity pointer-events-none" onerror="this.src='/assets/menu/bg_new_game.svg'">
                <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-app)]/90 via-[var(--bg-app)]/75 to-transparent pointer-events-none"></div>

                <div class="flex items-center gap-1.5 sm:gap-3 z-10 min-w-0">
                    <div class="flex items-center justify-center shrink-0 z-10 group-hover:scale-110 transition-transform">
                        <svg class="w-5 h-5 sm:w-7 sm:h-7 text-[var(--text-primary)] drop-shadow-md" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.8" d="M12 4v16m8-8H4"/></svg>
                    </div>
                    <span class="text-xs sm:text-sm font-black text-[var(--text-primary)] leading-tight tracking-tight drop-shadow-md" data-i18n="menu_new_game_title">+ Yeni Oyun</span>
                </div>
            </button>
        </div>

        <!-- 2. ⚔️ Birleşik Çok Oyunculu Kartı (Tek Tam-Genişlik Bento Kartı) -->
        <button id="btn-open-multiplayer" class="w-full min-h-[60px] panel-tactile border-rose-500/40 hover:border-[var(--accent-gold)] p-4 flex items-center justify-between cursor-pointer relative overflow-hidden group text-left rounded-2xl">
            <!-- Tematik Arka Plan Katmanı -->
            <img src="/assets/menu/bg_arena.png" alt="Multiplayer Background" class="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:opacity-50 transition-opacity pointer-events-none" onerror="this.src='/assets/menu/bg_arena.svg'">
            <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-app)]/90 via-[var(--bg-app)]/75 to-transparent pointer-events-none"></div>

            <div class="flex items-center gap-3 z-10 min-w-0">
                <div class="flex items-center justify-center shrink-0 z-10 group-hover:scale-110 transition-transform">
                    <svg class="w-8 h-8 text-[var(--accent-gold-bright)] drop-shadow-md" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.2L4.2 5.4v5.7c0 5.1 3.3 9.7 7.8 11.1 4.5-1.4 7.8-6 7.8-11.1V5.4L12 2.2zm0 2.3l5.6 2.3v4.3c0 3.9-2.4 7.5-5.6 8.8-3.2-1.3-5.6-4.9-5.6-8.8V6.8L12 4.5z"/><path d="M12 6.6L8.2 8.2v2.9c0 2.7 1.6 5.2 3.8 6.2 2.2-1 3.8-3.5 3.8-6.2V8.2L12 6.6z" opacity="0.35"/></svg>
                </div>
                <div class="min-w-0 flex-1">
                    <span class="text-sm font-black text-rose-400 tracking-wide drop-shadow-md block truncate" data-i18n="menu_multiplayer_title">Çok Oyunculu</span>
                    <span class="text-[11px] font-medium text-[var(--text-secondary)] block truncate" data-i18n="menu_multiplayer_sub">Arena • Klanlar • Ligler</span>
                </div>
            </div>

            <div class="z-10 bg-[var(--surface-pill)] border border-[var(--border-subtle)] px-2.5 py-1 rounded-xl text-center shadow-inner shrink-0 ml-2">
                <span id="menu-multiplayer-badge" class="text-xs font-mono font-black text-[var(--accent-gold-text)] drop-shadow">➔</span>
            </div>
        </button>
    </div>
  `;
}
