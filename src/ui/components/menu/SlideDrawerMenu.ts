import { Icons } from '../../../design/icons';

export function renderSlideDrawerMenu(): string {
  return `
    <!-- YANDAN AÇILIR ÇEKMECE MENÜ (Slide Drawer Menu) -->
    <div id="slide-drawer-menu" class="fixed inset-y-0 left-0 w-64 bg-[#0E1729]/96 border-r border-[var(--border-strong)] shadow-2xl z-50 transform -translate-x-full transition-transform duration-300 ease-out flex flex-col hidden overflow-hidden" style="padding-top: max(env(safe-area-inset-top, 0px), 16px); padding-bottom: max(env(safe-area-inset-bottom, 0px), 16px);">
        <!-- Tematik Arka Plan Katmanı -->
        <img src="/assets/menu/bg_drawer.png" alt="Drawer Background" class="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none" onerror="this.src='/assets/menu/bg_drawer.svg'">
        <div class="absolute inset-0 bg-gradient-to-b from-[#0E1729]/90 via-[#0E1729]/80 to-[#0E1729]/95 pointer-events-none"></div>

        <!-- Çekmece Üst Başlık (Header) -->
        <div class="flex items-center justify-between p-4 border-b border-[var(--border-subtle)] z-10">
            <div class="flex items-center gap-2">
                <img src="/logo.png" alt="Logo" class="w-8 h-8 rounded-lg shadow-sm" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'32\\' height=\\'32\\'><rect width=\\'100%\\' height=\\'100%\\' fill=\\'#C89B3C\\'/><text x=\\'50%\\' y=\\'50%\\' font-size=\\'16\\' text-anchor=\\'middle\\' dy=\\'.3em\\'>S</text></svg>'">
                <span class="font-black text-lg text-[var(--accent-gold-bright)] tracking-wider drop-shadow-md">SudokuMap</span>
            </div>
            <button id="btn-close-drawer" class="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors p-1 text-xl cursor-pointer min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl">✕</button>
        </div>

        <!-- Çekmece Navigasyon Öğeleri (Yüksek Kontrast & SudokuMap Gold Teması) -->
        <div class="flex-1 overflow-y-auto p-4 flex flex-col gap-2.5 z-10">
            <button id="btn-leaderboard" class="w-full min-h-[48px] flex items-center gap-3.5 p-3.5 border-0 hover:border-[var(--accent-gold)]/60 active:scale-[0.98] transition-all cursor-pointer group text-left shadow-md relative overflow-hidden rounded-xl">
                <img src="/assets/menu/bg_drawer_btn.png" alt="Btn Background" class="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none group-hover:opacity-50 transition-opacity" onerror="this.src='/assets/menu/bg_drawer_btn.svg'">
                <div class="absolute inset-0 bg-gradient-to-r from-[#131F37]/95 via-[#131F37]/80 to-[#131F37]/40 pointer-events-none"></div>

                <div class="w-9 h-9 rounded-xl bg-[var(--accent-gold)]/10 border border-[var(--accent-gold)]/20 flex items-center justify-center shrink-0 z-10 group-hover:scale-110 transition-transform">
                    <span class="text-lg text-[var(--accent-gold-bright)]">${Icons.trophy}</span>
                </div>
                <span class="font-black text-sm text-[var(--accent-gold-bright)] tracking-wide z-10 drop-shadow-md" data-i18n="nav_rank">Sıralama</span>
            </button>

            <button id="btn-achievements" class="w-full min-h-[48px] flex items-center gap-3.5 p-3.5 border-0 hover:border-[var(--accent-gold)]/60 active:scale-[0.98] transition-all cursor-pointer group text-left shadow-md relative overflow-hidden rounded-xl">
                <img src="/assets/menu/bg_drawer_btn.png" alt="Btn Background" class="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none group-hover:opacity-50 transition-opacity" onerror="this.src='/assets/menu/bg_drawer_btn.svg'">
                <div class="absolute inset-0 bg-gradient-to-r from-[#131F37]/95 via-[#131F37]/80 to-[#131F37]/40 pointer-events-none"></div>

                <div class="w-9 h-9 rounded-xl bg-[var(--accent-gold)]/10 border border-[var(--accent-gold)]/20 flex items-center justify-center shrink-0 z-10 group-hover:scale-110 transition-transform">
                    <span class="text-lg text-[var(--accent-gold-bright)]">${Icons.crown}</span>
                </div>
                <span class="font-black text-sm text-[var(--accent-gold-bright)] tracking-wide z-10 drop-shadow-md" data-i18n="menu_badges">Rozetler</span>
                <span id="badge-notify-dot" class="hidden absolute top-3.5 right-4 w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse shadow-md border border-white/20 z-10"></span>
            </button>

            <button id="btn-menu-open-academy" class="w-full min-h-[48px] flex items-center gap-3.5 p-3.5 border-0 hover:border-[var(--accent-gold)]/60 active:scale-[0.98] transition-all cursor-pointer group text-left shadow-md relative overflow-hidden rounded-xl">
                <img src="/assets/menu/bg_drawer_btn.png" alt="Btn Background" class="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none group-hover:opacity-50 transition-opacity" onerror="this.src='/assets/menu/bg_drawer_btn.svg'">
                <div class="absolute inset-0 bg-gradient-to-r from-[#131F37]/95 via-[#131F37]/80 to-[#131F37]/40 pointer-events-none"></div>

                <div class="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0 z-10 group-hover:scale-110 transition-transform">
                    <span class="text-lg text-[var(--accent-cyan)]">🎓</span>
                </div>
                <span class="font-black text-sm text-[var(--accent-gold-bright)] tracking-wide z-10 drop-shadow-md" data-i18n="menu_academy_card_title">Akademi</span>
            </button>

            <button id="btn-menu-open-abilities" class="w-full min-h-[48px] flex items-center gap-3.5 p-3.5 border-0 hover:border-[var(--accent-gold)]/60 active:scale-[0.98] transition-all cursor-pointer group text-left shadow-md relative overflow-hidden rounded-xl">
                <img src="/assets/menu/bg_drawer_btn.png" alt="Btn Background" class="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none group-hover:opacity-50 transition-opacity" onerror="this.src='/assets/menu/bg_drawer_btn.svg'">
                <div class="absolute inset-0 bg-gradient-to-r from-[#131F37]/95 via-[#131F37]/80 to-[#131F37]/40 pointer-events-none"></div>

                <div class="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0 z-10 group-hover:scale-110 transition-transform">
                    <span class="text-lg text-purple-400">🎒</span>
                </div>
                <span class="font-black text-sm text-[var(--accent-gold-bright)] tracking-wide z-10 drop-shadow-md" data-i18n="menu_abilities_card_title">Yetenekler</span>
            </button>

            <button id="btn-shop" class="w-full min-h-[48px] flex items-center gap-3.5 p-3.5 border-0 hover:border-[var(--accent-gold)]/60 active:scale-[0.98] transition-all cursor-pointer group text-left shadow-md relative overflow-hidden rounded-xl">
                <img src="/assets/menu/bg_drawer_btn.png" alt="Btn Background" class="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none group-hover:opacity-50 transition-opacity" onerror="this.src='/assets/menu/bg_drawer_btn.svg'">
                <div class="absolute inset-0 bg-gradient-to-r from-[#131F37]/95 via-[#131F37]/80 to-[#131F37]/40 pointer-events-none"></div>

                <div class="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0 z-10 group-hover:scale-110 transition-transform">
                    <span class="text-lg text-[var(--accent-cyan)]">${Icons.dice}</span>
                </div>
                <span class="font-black text-sm text-[var(--accent-gold-bright)] tracking-wide z-10 drop-shadow-md" data-i18n="menu_shop">Mağaza & Temalar</span>
            </button>

            <div class="h-px w-full bg-[var(--border-subtle)]/80 my-1"></div>

            <button id="btn-drawer-saved-games" class="w-full min-h-[48px] flex items-center gap-3.5 p-3.5 rounded-xl bg-[#131F37]/90 hover:bg-[#1C2C4E] border border-rose-500/40 hover:border-rose-400 active:scale-[0.98] transition-all cursor-pointer group text-left shadow-md hidden">
                <span class="text-xl text-rose-400 group-hover:scale-110 transition-transform">${Icons.target}</span>
                <span id="drawer-saved-games-count-label" class="font-black text-sm text-rose-300 tracking-wide" data-i18n="menu_active_games_title">Kayıtlı Oyunlarım</span>
            </button>

            <!-- Hızlı Ayarlar (Dil, Ses ve Gece/Gündüz Tema Seçimi) -->
            <div class="mt-auto flex gap-2 pt-4 border-t border-[var(--border-subtle)] z-10">
                <!-- Dil Seçici -->
                <button id="btn-drawer-lang-toggle" title="Dil / Language" data-i18n-title="tooltip_lang_toggle" class="flex-1 min-h-[48px] bg-[#131F37] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] p-2.5 rounded-xl text-xs font-mono font-black flex items-center justify-center gap-1 active:scale-95 transition-all shadow-sm cursor-pointer">
                    <span id="drawer-lang-opt-tr" class="text-[var(--accent-gold-bright)]">TR</span>
                    <span class="text-[var(--text-secondary)]">|</span>
                    <span id="drawer-lang-opt-en" class="text-[var(--text-secondary)]">EN</span>
                </button>
                <!-- Ses Aç / Kapa -->
                <button id="btn-drawer-sound-toggle" title="Ses Aç/Kapat" class="bg-[#131F37] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] p-2.5 rounded-xl flex items-center justify-center active:scale-95 transition-all text-[var(--accent-gold)] shadow-sm cursor-pointer min-w-[48px] min-h-[48px]">
                    <span id="drawer-sound-icon">${Icons.volumeOn}</span>
                </button>
                <!-- Gece / Gündüz Tema Seçici -->
                <button id="btn-drawer-theme-toggle" title="Gündüz / Gece Teması" data-i18n-title="tooltip_theme_toggle" class="bg-[#131F37] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] px-2.5 py-2 rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-all text-xs shadow-sm cursor-pointer min-h-[48px]">
                    <span id="drawer-theme-opt-day" class="text-[var(--accent-gold)] flex items-center">${Icons.sun}</span>
                    <span class="text-[var(--text-secondary)] text-xs">|</span>
                    <span id="drawer-theme-opt-night" class="text-[var(--text-secondary)] flex items-center">${Icons.moon}</span>
                </button>
            </div>
        </div>
    </div>
    <!-- Çekmece Arkaplan Karartması (Overlay) -->
    <div id="drawer-overlay" class="fixed inset-0 bg-black/75 z-40 hidden transition-opacity opacity-0"></div>
  `;
}
