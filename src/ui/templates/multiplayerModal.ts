export const multiplayerModalTemplate = `
  <!-- BİRLEŞİK ÇOK OYUNCULU (MULTIPLAYER) MERKEZİ MODALI -->
  <div id="multiplayer-hub-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[100] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell text-[var(--text-primary)] drop-shadow-md rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col items-center text-center relative overflow-hidden animate-slide-up">
      <!-- Modal Üst Başlık & Kapat Butonu (Fixed Header) -->
      <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-2.5 w-full">
        <div class="flex items-center gap-2 min-w-0 flex-1 text-left">
          <div class="flex items-center justify-center shrink-0 drop-shadow-md">
            <svg class="w-7 h-7 text-[var(--accent-gold-bright)] drop-shadow-md" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.2L4.2 5.4v5.7c0 5.1 3.3 9.7 7.8 11.1 4.5-1.4 7.8-6 7.8-11.1V5.4L12 2.2zm0 2.3l5.6 2.3v4.3c0 3.9-2.4 7.5-5.6 8.8-3.2-1.3-5.6-4.9-5.6-8.8V6.8L12 4.5z"/><path d="M12 6.6L8.2 8.2v2.9c0 2.7 1.6 5.2 3.8 6.2 2.2-1 3.8-3.5 3.8-6.2V8.2L12 6.6z" opacity="0.35"/></svg>
          </div>
          <div class="min-w-0 flex-1">
            <h3 class="text-[var(--text-primary)] font-black text-base sm:text-lg truncate" data-i18n="multiplayer_hub_title">Çok Oyunculu</h3>
            <p class="text-[var(--text-secondary)] text-[10px] font-medium truncate" data-i18n="multiplayer_hub_sub">Düello yap, klana katıl ve liglerde yüksel</p>
          </div>
        </div>
        <button id="btn-close-multiplayer" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0 z-30">✕</button>
      </div>

      <!-- 3 Adet Dokunmatik Bento Mod Kartı (Fixed Body) -->
      <div class="modal-fixed-body justify-between gap-2.5 w-full">
        <!-- 1. 1v1 Arena Kartı -->
        <button id="btn-open-match" class="w-full min-h-[64px] spatial-glass-card hover:border-[var(--accent-gold)] p-3 flex items-center justify-between text-left cursor-pointer group relative overflow-hidden rounded-2xl transition-all border border-[var(--border-subtle)] shrink-0">
          <img src="/assets/menu/bg_arena.png" alt="Arena Background" class="absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-40 transition-opacity pointer-events-none" onerror="this.src='/assets/menu/bg_arena.svg'">
          <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-app)]/90 via-[var(--bg-app)]/75 to-transparent pointer-events-none"></div>

          <div class="flex items-center gap-2.5 z-10 min-w-0 flex-1">
            <div class="flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <img src="/logo.png" alt="Arena" class="w-8 h-8 rounded-xl object-contain drop-shadow-md">
            </div>
            <div class="min-w-0 flex-1">
              <span class="text-xs sm:text-sm font-black text-[var(--accent-gold-bright)] tracking-wide block drop-shadow-md truncate" data-i18n="menu_arena_card_title">Arena</span>
              <span class="text-[10px] font-medium text-[var(--text-secondary)] block truncate mt-0.5" data-i18n="multiplayer_arena_desc">1v1 hız düellosu ve arkadaşa meydan okuma</span>
            </div>
          </div>
          <div class="z-10 w-7 h-7 rounded-xl bg-[var(--accent-gold)]/20 text-[var(--accent-gold-bright)] flex items-center justify-center text-xs font-black shrink-0 border-0 group-hover:translate-x-0.5 transition-transform ml-2">
            ➔
          </div>
        </button>

        <!-- 2. Klanlar Kartı -->
        <button id="btn-open-clan" class="w-full min-h-[64px] spatial-glass-card hover:border-rose-400 p-3 flex items-center justify-between text-left cursor-pointer group relative overflow-hidden rounded-2xl transition-all border border-[var(--border-subtle)] shrink-0">
          <img src="/assets/menu/bg_clan.png" alt="Clan Background" class="absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-40 transition-opacity pointer-events-none" onerror="this.src='/assets/menu/bg_clan.svg'">
          <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-app)]/90 via-[var(--bg-app)]/75 to-transparent pointer-events-none"></div>

          <div class="flex items-center gap-2.5 z-10 min-w-0 flex-1">
            <div class="flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <img src="/assets/ui/icons/icon_clan.webp" alt="Guild" class="w-8 h-8 object-contain drop-shadow-md">
            </div>
            <div class="min-w-0 flex-1">
              <span id="menu-clan-pill-text" class="text-xs sm:text-sm font-black text-rose-400 tracking-wide block drop-shadow-md truncate" data-i18n="menu_clan_title">Lonca</span>
              <span class="text-[10px] font-medium text-[var(--text-secondary)] block truncate mt-0.5" data-i18n="multiplayer_clan_desc">Lonca kur, Rün Kapısı aç ve haftalık bossu devir</span>
            </div>
          </div>
          <div class="z-10 bg-[var(--surface-pill)] border border-[var(--border-subtle)] px-2 py-0.5 rounded-xl text-center shadow-inner shrink-0 ml-2">
            <span id="menu-clan-dust-count" class="text-[10px] font-mono font-black text-rose-400 drop-shadow">—</span>
          </div>
        </button>

        <!-- 3. Ligler & Sıralama Kartı -->
        <button id="btn-multiplayer-open-leagues" class="w-full min-h-[64px] spatial-glass-card hover:border-amber-400 p-3 flex items-center justify-between text-left cursor-pointer group relative overflow-hidden rounded-2xl transition-all border border-[var(--border-subtle)] shrink-0">
          <img src="/assets/ui/backgrounds/bg_main_lobby.webp" alt="Leagues Background" class="absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-40 transition-opacity pointer-events-none" onerror="this.style.display='none'">
          <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-app)]/90 via-[var(--bg-app)]/75 to-transparent pointer-events-none"></div>

          <div class="flex items-center gap-2.5 z-10 min-w-0 flex-1">
            <div class="flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <img src="/assets/ui/icons/icon_leaderboard.webp" alt="Leagues" class="w-8 h-8 object-contain drop-shadow-md">
            </div>
            <div class="min-w-0 flex-1">
              <span class="text-xs sm:text-sm font-black text-amber-400 tracking-wide block drop-shadow-md truncate" data-i18n="multiplayer_leagues_title">Ligler & Sıralama</span>
              <span class="text-[10px] font-medium text-[var(--text-secondary)] block truncate mt-0.5" data-i18n="multiplayer_leagues_desc">Haftalık lig tabloları ve küresel ustalık puanı</span>
            </div>
          </div>
          <div class="z-10 w-7 h-7 rounded-xl bg-[var(--accent-gold)]/20 text-[var(--accent-gold-bright)] flex items-center justify-center text-xs font-black shrink-0 border-0 group-hover:translate-x-0.5 transition-transform ml-2">
            ➔
          </div>
        </button>
      </div>
    </div>
  </div>
`;