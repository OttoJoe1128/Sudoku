import { Icons } from '../../design/icons';

export const leaderboardTemplate = `
<div id="view-leaderboard" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[60] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell h-[82dvh] text-[var(--text-primary)] drop-shadow-md rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col relative overflow-hidden animate-slide-up">
        <!-- Modal Üst Başlık (Fixed Header) -->
        <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-2 w-full">
            <div class="flex items-center gap-2 min-w-0 flex-1 text-left">
                <span class="text-xl text-[var(--accent-gold-bright)] shrink-0">${Icons.trophy}</span>
                <div class="min-w-0 flex-1">
                    <h3 class="text-base sm:text-lg font-black text-[var(--accent-gold-text)] truncate" data-i18n="leaderboard_title">Sıralama</h3>
                    <p class="text-[10px] text-[var(--text-secondary)] font-medium truncate" data-i18n="leaderboard_sub">Küresel Oyuncu Sıralaması</p>
                </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
                <button id="refresh-leaderboard" title="Yenile" data-i18n-title="tooltip_refresh" class="spatial-close-btn rounded-full w-9 h-9 min-w-[36px] min-h-[36px] flex items-center justify-center text-xs font-bold cursor-pointer shrink-0">
                    ↻
                </button>
                <button id="close-leaderboard" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">
                    ✕
                </button>
            </div>
        </div>

        <div class="modal-fixed-body flex flex-col w-full">
            <!-- Sekmeler: Genel Sıralama / En Hızlı Çözenler -->
            <div class="flex gap-1.5 p-1 spatial-pill-group rounded-xl mb-2 shrink-0">
                <button id="btn-tab-gold" class="flex-1 min-h-[36px] py-1 px-2 rounded-lg font-black text-xs transition-all bg-[var(--bg-card)] text-[var(--accent-gold-text)] border border-[var(--border-strong)] shadow-sm cursor-pointer flex items-center justify-center" data-i18n="tab_general_rank">
                    Genel Sıralama
                </button>
                <button id="btn-tab-speed" class="flex-1 min-h-[36px] py-1 px-2 rounded-lg font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer flex items-center justify-center" data-i18n="tab_fastest_time">
                    En Hızlılar
                </button>
            </div>

            <!-- Genel Sıralama Filtreleri: Seviye, Altın, PvP MMR, YZ Puanı -->
            <div id="general-sort-filters" class="grid grid-cols-4 gap-1 mb-2 shrink-0">
                <button id="btn-sort-level" class="min-h-[36px] py-1 text-[10px] font-black rounded-xl bg-[var(--accent-gold)] text-[var(--text-on-gold)] shadow-sm flex items-center justify-center gap-1 cursor-pointer">
                    <span>${Icons.target}</span> <span data-i18n="lb_tab_level">Seviye</span>
                </button>
                <button id="btn-sort-gold" class="min-h-[36px] py-1 text-[10px] font-bold rounded-xl spatial-inner-panel text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center gap-1 cursor-pointer">
                    <span>${Icons.coin}</span> <span data-i18n="lb_tab_gold">Altın</span>
                </button>
                <button id="btn-sort-pvp-mmr" class="min-h-[36px] py-1 text-[10px] font-bold rounded-xl spatial-inner-panel text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center gap-1 cursor-pointer">
                    <span>${Icons.sword}</span> <span data-i18n="lb_tab_pvp">PvP</span>
                </button>
                <button id="btn-sort-bot-mmr" class="min-h-[36px] py-1 text-[10px] font-bold rounded-xl spatial-inner-panel text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center gap-1 cursor-pointer">
                    <span>${Icons.bot}</span> <span data-i18n="lb_tab_bot">YZ</span>
                </button>
            </div>

            <!-- En Hızlılar İçin Zorluk Filtresi -->
            <div id="speed-diff-filters" class="hidden gap-1 mb-2 shrink-0">
                <button data-diff="all" class="speed-filter-btn flex-1 min-h-[36px] py-1 text-xs font-black rounded-lg bg-[var(--accent-gold)] text-[var(--text-on-gold)] shadow-sm cursor-pointer flex items-center justify-center" data-i18n="label_all">Tümü</button>
                <button data-diff="basit" class="speed-filter-btn flex-1 min-h-[36px] py-1 text-xs font-bold rounded-lg spatial-inner-panel text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer flex items-center justify-center" data-i18n="diff_basit">Basit</button>
                <button data-diff="orta" class="speed-filter-btn flex-1 min-h-[36px] py-1 text-xs font-bold rounded-lg spatial-inner-panel text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer flex items-center justify-center" data-i18n="diff_orta">Orta</button>
                <button data-diff="zor" class="speed-filter-btn flex-1 min-h-[36px] py-1 text-xs font-bold rounded-lg spatial-inner-panel text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer flex items-center justify-center" data-i18n="diff_zor">Zor</button>
            </div>

            <div id="leaderboard-header-bar" class="text-[var(--text-secondary)] text-[10px] font-bold uppercase tracking-wider px-2 py-1 border-b border-[var(--border-subtle)] mb-1.5 flex justify-between items-center shrink-0">
                <span id="lb-header-left" data-i18n="lb_header_player">Sıra & Oyuncu</span>
                <span id="lb-header-right" data-i18n="lb_tab_level">Seviye</span>
            </div>

            <!-- Liste (Fixed Body / Scroll List) -->
            <div id="leaderboard-list" class="modal-scroll-list flex-1 min-h-0 space-y-2 pr-0.5">
                <div class="text-center text-[var(--text-secondary)] py-10 font-bold animate-pulse text-xs" data-i18n="lb_loading">Liderler yükleniyor...</div>
            </div>
        </div>
    </div>
</div>
`;