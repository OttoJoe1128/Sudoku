import { Icons } from '../../design/icons';

export const leaderboardTemplate = `
<div id="view-leaderboard" class="absolute inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[60] p-4">
    <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto panel-parchment text-[var(--text-primary)] drop-shadow-md rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col h-[82vh] relative overflow-hidden">
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-[var(--accent-gold)]/20 blur-xl pointer-events-none"></div>
        <div class="flex justify-between items-center mb-3 relative z-10 gap-2 shrink-0">
            <div>
                <h3 class="text-xl font-black text-[var(--accent-gold-text)] flex items-center gap-2 drop-shadow">
                    <span>${Icons.trophy}</span>
                    <span data-i18n="leaderboard_title">Sıralama</span>
                </h3>
                <p class="text-xs text-[var(--text-secondary)] drop-shadow font-bold mt-0.5" data-i18n="leaderboard_sub">
                    Küresel Oyuncu Sıralaması
                </p>
            </div>
            <div class="flex items-center gap-2 shrink-0">
                <button id="refresh-leaderboard" title="Yenile" data-i18n-title="tooltip_refresh" class="spatial-close-btn rounded-full w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">
                    ↻
                </button>
                <button id="close-leaderboard" class="spatial-close-btn rounded-full w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">
                    ✕
                </button>
            </div>
        </div>

        <!-- Sekmeler: Genel Sıralama / En Hızlı Çözenler -->
        <div class="flex gap-1.5 p-1 spatial-pill-group rounded-xl mb-2.5 relative z-10 shrink-0">
            <button id="btn-tab-gold" class="flex-1 min-h-[48px] py-1.5 px-2 rounded-lg font-black text-xs transition-all bg-[var(--bg-card)] text-[var(--accent-gold-text)] border border-[var(--border-strong)] shadow-sm cursor-pointer flex items-center justify-center" data-i18n="tab_general_rank">
                Genel Sıralama
            </button>
            <button id="btn-tab-speed" class="flex-1 min-h-[48px] py-1.5 px-2 rounded-lg font-bold text-xs transition-all text-[var(--text-secondary)] drop-shadow hover:text-[var(--text-primary)] cursor-pointer flex items-center justify-center" data-i18n="tab_fastest_time">
                En Hızlılar
            </button>
        </div>

        <!-- Genel Sıralama Filtreleri: Seviye, Altın, PvP MMR, YZ Puanı -->
        <div id="general-sort-filters" class="grid grid-cols-4 gap-1 mb-2.5 relative z-10 shrink-0">
            <button id="btn-sort-level" class="min-h-[48px] py-1.5 text-xs font-black rounded-xl bg-[var(--accent-gold)] text-[var(--text-on-gold)] shadow-sm flex items-center justify-center gap-1 cursor-pointer">
                <span>${Icons.target}</span> <span data-i18n="lb_tab_level">Seviye</span>
            </button>
            <button id="btn-sort-gold" class="min-h-[48px] py-1.5 text-xs font-bold rounded-xl spatial-inner-panel text-[var(--text-secondary)] drop-shadow hover:text-[var(--text-primary)] flex items-center justify-center gap-1 cursor-pointer">
                <span>${Icons.coin}</span> <span data-i18n="lb_tab_gold">Altın</span>
            </button>
            <button id="btn-sort-pvp-mmr" class="min-h-[48px] py-1.5 text-xs font-bold rounded-xl spatial-inner-panel text-[var(--text-secondary)] drop-shadow hover:text-[var(--text-primary)] flex items-center justify-center gap-1 cursor-pointer">
                <span>${Icons.sword}</span> <span data-i18n="lb_tab_pvp">PvP</span>
            </button>
            <button id="btn-sort-bot-mmr" class="min-h-[48px] py-1.5 text-xs font-bold rounded-xl spatial-inner-panel text-[var(--text-secondary)] drop-shadow hover:text-[var(--text-primary)] flex items-center justify-center gap-1 cursor-pointer">
                <span>${Icons.bot}</span> <span data-i18n="lb_tab_bot">YZ</span>
            </button>
        </div>

        <!-- En Hızlılar İçin Zorluk Filtresi -->
        <div id="speed-diff-filters" class="hidden gap-1.5 mb-2.5 relative z-10 shrink-0">
            <button data-diff="all" class="speed-filter-btn flex-1 min-h-[48px] py-1 text-xs font-black rounded-lg bg-[var(--accent-gold)] text-[var(--text-on-gold)] shadow-sm cursor-pointer flex items-center justify-center" data-i18n="label_all">Tümü</button>
            <button data-diff="basit" class="speed-filter-btn flex-1 min-h-[48px] py-1 text-xs font-bold rounded-lg spatial-inner-panel text-[var(--text-secondary)] drop-shadow hover:text-[var(--text-primary)] cursor-pointer flex items-center justify-center" data-i18n="diff_basit">Basit</button>
            <button data-diff="orta" class="speed-filter-btn flex-1 min-h-[48px] py-1 text-xs font-bold rounded-lg spatial-inner-panel text-[var(--text-secondary)] drop-shadow hover:text-[var(--text-primary)] cursor-pointer flex items-center justify-center" data-i18n="diff_orta">Orta</button>
            <button data-diff="zor" class="speed-filter-btn flex-1 min-h-[48px] py-1 text-xs font-bold rounded-lg spatial-inner-panel text-[var(--text-secondary)] drop-shadow hover:text-[var(--text-primary)] cursor-pointer flex items-center justify-center" data-i18n="diff_zor">Zor</button>
        </div>

        <div id="leaderboard-header-bar" class="text-[var(--text-secondary)] drop-shadow text-xs font-bold uppercase tracking-wider px-3 py-1.5 border-b border-[var(--border-subtle)] mb-2 flex justify-between items-center relative z-10 shrink-0">
            <span id="lb-header-left" data-i18n="lb_header_player">Sıra & Oyuncu</span>
            <span id="lb-header-right" data-i18n="lb_tab_level">Seviye</span>
        </div>
        <div id="leaderboard-list" class="flex-1 overflow-y-auto space-y-2 pr-1 hidden-scrollbar relative z-10">
            <div class="text-center text-[var(--text-secondary)] drop-shadow py-10 font-bold animate-pulse text-xs" data-i18n="lb_loading">Liderler yükleniyor...</div>
        </div>
    </div>
</div>
`;