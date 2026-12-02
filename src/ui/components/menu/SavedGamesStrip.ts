import { Icons } from '../../../design/icons';

export function renderSavedGamesStrip(): string {
  return `
    <!-- Koşullu Kayıtlı Oyunlar Şeridi (Yarım kalan oyun varsa görünür) -->
    <button id="btn-open-saved-games" class="hidden w-full min-h-[52px] bg-[var(--bg-card)] border-2 border-[var(--accent-cyan)]/45 hover:border-[var(--accent-cyan)] text-[var(--text-primary)] rounded-2xl px-3.5 py-2.5 justify-between items-center shadow-md transition-all active:scale-[0.98] shrink-0 relative overflow-hidden cursor-pointer mb-2 mt-1">
        <div class="flex items-center gap-2.5 shrink-0 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-[var(--accent-cyan)]/15 border border-[var(--accent-cyan)]/35 text-[var(--accent-cyan)] flex items-center justify-center shrink-0">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <span id="saved-games-count-label" data-i18n="menu_active_games_title" class="text-sm font-black text-[var(--text-primary)] tracking-tight truncate">Aktif Oyunlarım</span>
        </div>
        <div class="w-8 h-8 rounded-xl bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)] flex items-center justify-center font-black text-sm shrink-0">
            ➔
        </div>
    </button>
  `;
}
