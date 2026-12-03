export function renderBentoGridModes(): string {
  return `
    <!-- KATMAN 4: ASİMETRİK KİNETİK OYUN MODLARI MERKEZİ -->
    <div class="w-full flex flex-col gap-3 sm:gap-4 mt-1 z-10 mb-4">
        <!-- 1. 🗺️ Macera Haritası & 🌀 Yeni Oyun (Yan Yana Çift Bento Kartı) -->
        <div class="flex gap-3 sm:gap-4">
            <!-- Macera Haritası Kartı -->
            <button id="btn-open-map" class="flex-1 min-h-[56px] panel-tactile border-amber-500/40 hover:border-amber-400 p-4 flex items-center justify-between text-left cursor-pointer group min-w-0 relative overflow-hidden rounded-2xl">
                <!-- Tematik Arka Plan Katmanı -->
                <img src="/assets/menu/bg_map.png" alt="Map Background" class="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:opacity-50 transition-opacity pointer-events-none" onerror="this.src='/assets/menu/bg_map.svg'">
                <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-app)]/90 via-[var(--bg-app)]/75 to-transparent pointer-events-none"></div>

                <div class="flex items-center gap-3 z-10 min-w-0">
                    <div class="flex items-center justify-center shrink-0 z-10 group-hover:scale-110 transition-transform">
                        <span class="text-xl sm:text-2xl drop-shadow-md">🗺️</span>
                    </div>
                    <span class="text-sm font-black text-[var(--accent-gold-text)] tracking-wide drop-shadow-md truncate" data-i18n="menu_map_card_title">Macera Haritası</span>
                </div>
            </button>

            <!-- + Yeni Oyun Kartı -->
            <button id="btn-new-game" class="flex-1 min-h-[56px] panel-tactile border-emerald-500/40 hover:border-emerald-400 p-4 flex items-center justify-between text-left cursor-pointer group min-w-0 relative overflow-hidden rounded-2xl">
                <!-- Tematik Arka Plan Katmanı -->
                <img src="/assets/menu/bg_new_game.png" alt="New Game Background" class="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:opacity-50 transition-opacity pointer-events-none" onerror="this.src='/assets/menu/bg_new_game.svg'">
                <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-app)]/90 via-[var(--bg-app)]/75 to-transparent pointer-events-none"></div>

                <div class="flex items-center gap-3 z-10 min-w-0">
                    <div class="flex items-center justify-center shrink-0 z-10 group-hover:scale-110 transition-transform">
                        <svg class="w-7 h-7 text-emerald-400 drop-shadow-md" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.8" d="M12 4v16m8-8H4"/></svg>
                    </div>
                    <span class="text-sm font-black text-emerald-400 tracking-wide drop-shadow-md truncate" data-i18n="menu_new_game_title">+ Yeni Oyun</span>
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
                    <img src="/assets/ui/icons/ability_shield.webp" alt="Multiplayer" class="w-8 h-8 object-contain drop-shadow-md">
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
