import { Icons } from '../../../design/icons';
import { renderBadgeCapsule } from '../core/BadgeCapsule';

export function renderHeaderStatusMatrix(): string {
  const streakCapsule = renderBadgeCapsule({
    id: 'menu-streak-capsule',
    icon: Icons.fire,
    valueId: 'menu-streak-count',
    initialValue: '1',
    textColorClass: 'text-amber-400',
    borderColorClass: 'border-amber-500/50',
    title: 'Daily Streak',
    i18nTitleKey: 'menu_streak_title',
  });

  const crystalCapsule = renderBadgeCapsule({
    id: 'menu-crystal-capsule',
    icon: Icons.crystal,
    valueId: 'menu-crystal-count',
    initialValue: '0',
    textColorClass: 'text-[var(--accent-cyan)]',
    borderColorClass: 'border-cyan-400/50',
    title: 'Rune Crystals',
    i18nTitleKey: 'abilities_title',
    isButton: true,
  });

  const goldCapsule = renderBadgeCapsule({
    id: 'menu-gold-capsule',
    icon: Icons.coin,
    valueId: 'menu-gold',
    initialValue: '150',
    textColorClass: 'text-[var(--accent-gold)]',
    borderColorClass: 'border-[var(--border-strong)]',
  });

  return `
    <!-- KATMAN 1: CURVED FLOATING GLASS TOP HUD ARC (Logo + Hamburger Menu) -->
    <div class="w-full bg-[#0E1729]/95 border-b border-[var(--border-strong)] px-3 py-2 shadow-2xl flex justify-between items-center transition-all shrink-0 relative overflow-hidden z-20">
        <!-- Glow Highlight Arc Beam -->
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-10 bg-[var(--accent-gold)]/20 blur-xl pointer-events-none"></div>

        <!-- Sol Taraf: Hamburger Menü & Logo -->
        <div class="flex items-center gap-2 z-10 min-w-0">
            <button id="btn-open-drawer" class="min-w-[48px] min-h-[48px] flex items-center justify-center text-white drop-shadow-md hover:text-[var(--accent-gold)] rounded-lg hover:bg-[var(--bg-card)] active:scale-95 transition-all cursor-pointer shrink-0">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 6h16M4 12h16M4 18h16"></path></svg>
            </button>
            <div id="btn-open-profile" class="min-h-[48px] px-1 flex items-center gap-2 cursor-pointer active:scale-95 transition-transform min-w-0">
                <div id="menu-avatar-box" class="w-8 h-8 rounded-lg shadow-sm border border-[var(--accent-gold)] flex items-center justify-center bg-[var(--bg-elevated)] overflow-hidden shrink-0"></div>
                <div class="flex flex-col justify-center min-w-0">
                    <p id="menu-player-title" class="text-xs text-amber-300 font-black uppercase tracking-wider block truncate max-w-full leading-none drop-shadow-md" data-i18n="rank_apprentice">Çırak</p>
                    <p id="menu-player-name" class="font-black text-white text-sm tracking-wide truncate max-w-full drop-shadow-md leading-none mt-0.5" data-i18n="menu_guest">Misafir</p>
                </div>
            </div>
        </div>

        <!-- Sağ Taraf: İksir Tüpü Formatında Ekonomi Kapsülleri -->
        <div class="flex items-center gap-2 shrink-0 z-10">
            ${streakCapsule}
            ${crystalCapsule}
            ${goldCapsule}

            <!-- Bildirim Gelen Kutusu -->
            <button id="btn-open-inbox" title="Düello Gelen Kutusu" data-i18n-title="inbox_title" class="min-w-[48px] min-h-[48px] relative bg-[var(--bg-elevated)]/90 text-[var(--text-primary)] rounded-xl active:scale-95 transition-transform border border-[var(--border-subtle)] flex items-center justify-center text-xs cursor-pointer shadow-md">
                ${Icons.inbox}
                <span id="inbox-badge-count" class="hidden absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center animate-bounce shadow">0</span>
            </button>
        </div>
    </div>
  `;
}
