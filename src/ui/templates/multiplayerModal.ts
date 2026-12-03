export const multiplayerModalTemplate = `
  <!-- BİRLEŞİK ÇOK OYUNCULU (MULTIPLAYER) MERKEZİ MODALI -->
  <div id="multiplayer-hub-modal" class="hidden absolute inset-0 spatial-modal-backdrop flex flex-col items-center justify-center z-[100] p-4 transition-opacity duration-300">
    <div class="spatial-modal-shell rounded-3xl p-5 w-full max-w-sm flex flex-col items-center text-center relative overflow-hidden max-h-[90vh] overflow-y-auto">
      <!-- Glow Arka Plan Vurgusu -->
      <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-12 bg-rose-500/20 blur-xl pointer-events-none z-0"></div>

      <!-- Modal Üst Başlık & Kapat Butonu -->
      <div class="w-full flex justify-between items-center mb-4 z-10">
        <div class="flex items-center gap-2.5 text-left">
          <div class="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-xl shrink-0 shadow-inner">
            ⚔️
          </div>
          <div>
            <h3 class="text-[var(--text-primary)] font-black text-base leading-tight" data-i18n="multiplayer_hub_title">Çok Oyunculu</h3>
            <p class="text-[var(--text-secondary)] text-[11px] font-medium leading-tight mt-0.5" data-i18n="multiplayer_hub_sub">Düello yap, klana katıl ve liglerde yüksel</p>
          </div>
        </div>
        <button id="btn-close-multiplayer" class="spatial-close-btn rounded-full min-w-[48px] min-h-[48px] w-12 h-12 flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">✕</button>
      </div>

      <!-- 3 Adet Dokunmatik Bento Mod Kartı -->
      <div class="w-full flex flex-col gap-3 z-10">
        <!-- 1. 1v1 Arena Kartı -->
        <button id="btn-open-match" class="w-full min-h-[68px] spatial-glass-card hover:border-[var(--accent-gold)] p-3.5 flex items-center justify-between text-left cursor-pointer group relative overflow-hidden rounded-2xl transition-all border border-[var(--border-subtle)]">
          <img src="/assets/menu/bg_arena.png" alt="Arena Background" class="absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-40 transition-opacity pointer-events-none" onerror="this.src='/assets/menu/bg_arena.svg'">
          <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-app)]/90 via-[var(--bg-app)]/75 to-transparent pointer-events-none"></div>

          <div class="flex items-center gap-3 z-10 min-w-0 flex-1">
            <div class="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform">
              <svg class="w-5 h-5 text-[var(--accent-gold-bright)] drop-shadow" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
            </div>
            <div class="min-w-0 flex-1">
              <span class="text-sm font-black text-[var(--accent-gold-bright)] tracking-wide block drop-shadow-md truncate" data-i18n="menu_arena_card_title">Arena</span>
              <span class="text-[11px] font-medium text-[var(--text-secondary)] block truncate mt-0.5" data-i18n="multiplayer_arena_desc">1v1 hız düellosu ve arkadaşa meydan okuma</span>
            </div>
          </div>
          <div class="z-10 w-7 h-7 rounded-xl bg-[var(--accent-gold)]/20 text-[var(--accent-gold-bright)] flex items-center justify-center text-xs font-black shrink-0 border-0 group-hover:translate-x-0.5 transition-transform ml-2">
            ➔
          </div>
        </button>

        <!-- 2. Klanlar Kartı -->
        <button id="btn-open-clan" class="w-full min-h-[68px] spatial-glass-card hover:border-rose-400 p-3.5 flex items-center justify-between text-left cursor-pointer group relative overflow-hidden rounded-2xl transition-all border border-[var(--border-subtle)]">
          <img src="/assets/menu/bg_clan.png" alt="Clan Background" class="absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-40 transition-opacity pointer-events-none" onerror="this.src='/assets/menu/bg_clan.svg'">
          <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-app)]/90 via-[var(--bg-app)]/75 to-transparent pointer-events-none"></div>

          <div class="flex items-center gap-3 z-10 min-w-0 flex-1">
            <div class="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform">
              <span class="text-xl">⛩️</span>
            </div>
            <div class="min-w-0 flex-1">
              <span id="menu-clan-pill-text" class="text-sm font-black text-rose-400 tracking-wide block drop-shadow-md truncate" data-i18n="menu_clan_title">Klan Zindanı</span>
              <span class="text-[11px] font-medium text-[var(--text-secondary)] block truncate mt-0.5" data-i18n="multiplayer_clan_desc">Lonca kur, Rün Kapısı aç ve haftalık bossu devir</span>
            </div>
          </div>
          <div class="z-10 bg-[var(--surface-pill)] border border-[var(--border-subtle)] px-2.5 py-1 rounded-xl text-center shadow-inner shrink-0 ml-2">
            <span id="menu-clan-dust-count" class="text-xs font-mono font-black text-rose-400 drop-shadow">—</span>
          </div>
        </button>

        <!-- 3. Ligler & Sıralama Kartı -->
        <button id="btn-multiplayer-open-leagues" class="w-full min-h-[68px] spatial-glass-card hover:border-amber-400 p-3.5 flex items-center justify-between text-left cursor-pointer group relative overflow-hidden rounded-2xl transition-all border border-[var(--border-subtle)]">
          <img src="/assets/ui/backgrounds/bg_main_lobby.webp" alt="Leagues Background" class="absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-40 transition-opacity pointer-events-none" onerror="this.style.display='none'">
          <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-app)]/90 via-[var(--bg-app)]/75 to-transparent pointer-events-none"></div>

          <div class="flex items-center gap-3 z-10 min-w-0 flex-1">
            <div class="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform">
              <span class="text-xl">🏆</span>
            </div>
            <div class="min-w-0 flex-1">
              <span class="text-sm font-black text-amber-400 tracking-wide block drop-shadow-md truncate" data-i18n="multiplayer_leagues_title">Ligler & Sıralama</span>
              <span class="text-[11px] font-medium text-[var(--text-secondary)] block truncate mt-0.5" data-i18n="multiplayer_leagues_desc">Haftalık lig tabloları ve küresel ustalık puanı</span>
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
