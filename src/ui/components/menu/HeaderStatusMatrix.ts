import { Icons } from '../../../design/icons';
import { renderBadgeCapsule } from '../core/BadgeCapsule';

export function renderHeaderStatusMatrix(): string {
  const streakCapsule = renderBadgeCapsule({
    id: 'menu-streak-capsule',
    icon: Icons.fire,
    valueId: 'menu-streak-count',
    initialValue: '1',
    textColorClass: 'text-amber-400',
    borderColorClass: 'border-amber-500/40',
    title: 'Daily Streak',
    i18nTitleKey: 'menu_streak_title',
  });

  const crystalCapsule = renderBadgeCapsule({
    id: 'menu-crystal-capsule',
    icon: Icons.crystal,
    valueId: 'menu-crystal-count',
    initialValue: '0',
    textColorClass: 'text-[var(--accent-cyan)]',
    borderColorClass: 'border-cyan-400/40',
    title: 'Rune Crystals',
    i18nTitleKey: 'abilities_title',
    isButton: true,
  });

  const goldCapsule = renderBadgeCapsule({
    id: 'menu-gold-capsule',
    icon: Icons.coin,
    valueId: 'menu-gold',
    initialValue: '150',
    textColorClass: 'text-[var(--accent-gold-text)]',
    borderColorClass: 'border-[var(--border-subtle)]',
  });

  return `
    <!-- KATMAN 1: CURVED FLOATING GLASS TOP HUD ARC (Logo + Hamburger Menu) -->
    <div class="w-full bg-[var(--glass-elevated)] border-b border-[var(--border-strong)] px-2.5 sm:px-3 py-2 shadow-2xl flex justify-between items-center transition-all shrink-0 relative overflow-hidden z-20">
        <!-- Glow Highlight Arc Beam -->
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-10 bg-[var(--accent-gold)]/15 blur-xl pointer-events-none"></div>

        <!-- Sol Taraf: Hamburger Menü & Logo -->
        <div class="flex items-center gap-1.5 sm:gap-2 z-10 min-w-0">
            <button id="btn-open-drawer" class="min-w-[40px] min-h-[40px] flex items-center justify-center text-[var(--text-primary)] drop-shadow-md hover:text-[var(--accent-gold)] rounded-xl hover:bg-[var(--surface-pill)] active:scale-95 transition-all cursor-pointer shrink-0">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 6h16M4 12h16M4 18h16"></path></svg>
            </button>
            <div id="btn-open-profile" class="min-h-[40px] px-1 flex items-center gap-2 cursor-pointer active:scale-95 transition-transform min-w-0">
                <div id="menu-avatar-box" class="w-8 h-8 rounded-lg shadow-sm border border-[var(--accent-gold)] flex items-center justify-center bg-[var(--bg-elevated)] overflow-hidden shrink-0"></div>
                <div class="flex flex-col justify-center min-w-0">
                    <p id="menu-player-title" class="text-xs text-[var(--accent-gold-text)] font-black uppercase tracking-wider block truncate max-w-full leading-none drop-shadow-md">Çırak</p>
                    <p id="menu-player-name" class="font-black text-[var(--text-primary)] text-xs sm:text-sm tracking-wide truncate max-w-full drop-shadow-md leading-none mt-0.5" data-i18n="menu_guest">Misafir</p>
                </div>
            </div>
        </div>

        <!-- Sağ Taraf: İksir Tüpü Formatında Ekonomi Kapsülleri (Tek Hizada Kapsüller) -->
        <div class="flex items-center gap-1.5 shrink-0 z-10">
            ${streakCapsule}
            ${crystalCapsule}
            ${goldCapsule}

            <!-- Bildirim Gelen Kutusu -->
            <button id="btn-open-inbox" title="Düello Gelen Kutusu" data-i18n-title="inbox_title" class="relative bg-transparent border-0 p-1 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl hover:scale-105 active:scale-95 transition-transform cursor-pointer shrink-0">
                <img src="/assets/ui/icons/icon_inbox.webp" class="w-7 h-7 sm:w-8 sm:h-8 object-contain drop-shadow-md" alt="Inbox" />
                <span id="inbox-badge-count" class="hidden absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center animate-bounce shadow">0</span>
            </button>
        </div>
    </div>
  `;
}
