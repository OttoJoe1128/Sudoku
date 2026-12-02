import { Icons } from '../../design/icons';

export const customModeTemplate = `
<div id="view-custom" class="hidden flex-1 flex flex-col p-3 sm:p-4 gap-2.5 sm:gap-3 relative text-[var(--text-primary)] overflow-y-auto hidden-scrollbar z-10">
    <!-- 3 Katmanlı Sinematik Üst HUD Başlık Kartı (3 Sütunlu Simetrik Mimari) -->
    <div class="w-full spatial-glass-card rounded-2xl p-3 flex justify-between items-center mb-0.5 shrink-0 relative overflow-hidden">
        <img src="/assets/menu/bg_new_game.png" alt="Free Mode Background" class="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none" onerror="this.src='/assets/menu/bg_new_game.svg'">
        <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-app)]/90 via-[var(--bg-app)]/75 to-transparent pointer-events-none"></div>

        <button id="btn-back-custom" class="min-h-[44px] px-3.5 py-2 bg-[var(--surface-pill)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-xl font-black text-xs active:scale-95 transition-all flex items-center gap-1 shadow-sm z-10 cursor-pointer">
            <svg class="w-4 h-4 text-[var(--accent-gold)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"></path></svg>
            <span data-i18n="btn_menu">Menü</span>
        </button>

        <h2 class="text-base font-black text-[var(--accent-gold-text)] tracking-wide drop-shadow z-10" data-i18n="menu_custom_mode_tag">SERBEST MOD</h2>

        <button id="btn-custom-info" title="Puan & Ödül Bilgisi" data-i18n-title="tooltip_info_rewards" class="min-h-[44px] min-w-[44px] bg-[var(--surface-pill)] text-[var(--accent-gold-text)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] p-2 rounded-xl text-xs font-black transition-transform active:scale-95 cursor-pointer flex items-center justify-center z-10 shadow-sm">
            ${Icons.info}
        </button>
    </div>

    <!-- 5 Sudoku Disiplini Stil Seçici Bar (Spatial Glass) -->
    <div class="w-full spatial-glass-card rounded-2xl p-3">
        <p class="text-xs font-black text-[var(--text-secondary)] uppercase tracking-widest text-left mb-2 flex justify-between items-center">
            <span data-i18n="select_discipline">Oyun Disiplini Seç</span>
            <span id="custom-variant-multiplier-badge" class="bg-[var(--surface-pill)] text-[var(--accent-gold-text)] border border-[var(--border-strong)] px-2.5 py-0.5 rounded-full font-mono font-black text-xs">1.0x Pts</span>
        </p>
        <div class="grid grid-cols-5 gap-1.5 spatial-pill-group p-1.5 rounded-2xl mb-2.5 relative z-10">
            <button id="btn-variant-classic" data-variant="classic" class="custom-variant-btn min-h-[52px] p-2 rounded-xl bg-[var(--surface-pill-active)] text-[var(--text-on-pill-active)] border border-[var(--accent-gold)] shadow-md flex flex-col items-center justify-center gap-1 transition-all cursor-pointer" title="Klasik Sudoku" data-i18n-title="var_classic_full">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>
                <span class="relative z-10 text-xs font-black leading-none" data-i18n="var_classic">Klasik</span>
            </button>
            <button id="btn-variant-irregular" data-variant="irregular" class="custom-variant-btn min-h-[52px] p-2 rounded-xl bg-[var(--surface-pill)] text-[var(--text-secondary)] border border-transparent hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer" title="Parçalı Sudoku" data-i18n-title="var_irregular_full">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h6v6H4zM10 10h6v6h-6zM14 4h6v6H4z"/></svg>
                <span class="relative z-10 text-xs font-bold leading-none" data-i18n="var_irregular">Parçalı</span>
            </button>
            <button id="btn-variant-killer" data-variant="killer" class="custom-variant-btn min-h-[52px] p-2 rounded-xl bg-[var(--surface-pill)] text-[var(--text-secondary)] border border-transparent hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer" title="Hesap Sudoku" data-i18n-title="var_killer_full">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path stroke-dasharray="2 2" d="M3 3h18v18H3z"/><path d="M7 7h10L10 12l7 5H7"/></svg>
                <span class="relative z-10 text-xs font-bold leading-none" data-i18n="var_killer">Hesap</span>
            </button>
            <button id="btn-variant-wordoku" data-variant="wordoku" class="custom-variant-btn min-h-[52px] p-2 rounded-xl bg-[var(--surface-pill)] text-[var(--text-secondary)] border border-transparent hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer" title="Harfli Sudoku" data-i18n-title="var_wordoku_full">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7l-4 10h8M9 13h6"/></svg>
                <span class="relative z-10 text-xs font-bold leading-none" data-i18n="var_wordoku">Harfli</span>
            </button>
            <button id="btn-variant-samurai" data-variant="samurai" class="custom-variant-btn min-h-[52px] p-2 rounded-xl bg-[var(--surface-pill)] text-[var(--text-secondary)] border border-transparent hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer" title="Samurai 5-Grid" data-i18n-title="var_samurai_full">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="8" height="8" rx="1"/><rect x="2" y="2" width="6" height="6" rx="1"/><rect x="16" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/></svg>
                <span class="relative z-10 text-xs font-bold leading-none" data-i18n="var_samurai">Samurai</span>
            </button>
        </div>
        <!-- Sade Kural Açıklama Kutusu -->
        <div id="custom-variant-rule-desc" class="bg-[var(--surface-pill)] border border-[var(--border-subtle)] rounded-xl p-3 text-left text-xs font-medium text-[var(--text-primary)] leading-relaxed shadow-inner" data-i18n="rule_classic">
            Her satır, sütun ve 3x3 karede 1-9 rakamları birer kez yer almalıdır.
        </div>
    </div>

    <!-- Süre Modu Seçici Bar -->
    <div class="w-full spatial-glass-card rounded-2xl p-3">
        <p class="text-xs font-black text-[var(--text-secondary)] uppercase tracking-widest text-left mb-2" data-i18n="select_time_mode">Süre Modu Seç</p>
        <div class="flex gap-1.5 p-1.5 spatial-pill-group rounded-2xl">
            <button id="btn-custom-time-no-limit" data-time="0" class="custom-time-btn flex-1 min-h-[44px] py-2 rounded-xl font-black text-xs bg-[var(--surface-pill-active)] text-[var(--text-on-pill-active)] border border-[var(--accent-gold)] shadow-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer">
                <span>${Icons.infinity}</span>
                <span data-i18n="time_unlimited">Süresiz</span>
            </button>
            <button id="btn-custom-time-7m" data-time="420" class="custom-time-btn flex-1 min-h-[44px] py-2 rounded-xl font-bold text-xs bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent flex items-center justify-center gap-1.5 transition-all cursor-pointer">
                <span>${Icons.timer}</span>
                <span data-i18n="time_7m">7 Dk</span>
            </button>
            <button id="btn-custom-time-3m" data-time="180" class="custom-time-btn flex-1 min-h-[44px] py-2 rounded-xl font-bold text-xs bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent flex items-center justify-center gap-1.5 transition-all cursor-pointer">
                <span>${Icons.zap}</span>
                <span data-i18n="time_3m_bonus">3 Dk (+%50)</span>
            </button>
        </div>
    </div>

    <!-- Bento Cam Zorluk Kartları (Ana Menü Bento Dili) -->
    <div class="flex flex-col gap-2.5 w-full pb-4">
        <!-- Basit -->
        <button id="btn-custom-basit" class="w-full min-h-[56px] bg-[var(--diff-easy-bg)] border-2 border-[var(--diff-easy-border)] hover:border-emerald-400 rounded-2xl p-3.5 text-left panel-tactile shadow-lg group relative overflow-hidden cursor-pointer flex items-center justify-between gap-3">
            <div class="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-emerald-500/15 blur-xl pointer-events-none group-hover:bg-emerald-500/25 transition-all"></div>
            <div class="flex items-center gap-3 z-10 min-w-0 flex-1">
                <div class="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform">
                    <span class="w-3 h-3 rounded-full bg-emerald-400 shadow inline-block"></span>
                </div>
                <div class="flex flex-col justify-center min-w-0">
                    <span class="text-sm font-black text-[var(--diff-easy-text)] tracking-wide leading-tight mb-0.5" data-i18n="diff_basit">Basit</span>
                    <p class="text-xs text-[var(--diff-easy-sub)] font-medium truncate" data-i18n="diff_basit_desc">Yeni başlayanlar için rahat ve dinlendirici bir bulmaca.</p>
                </div>
            </div>
            <div class="flex items-center gap-2 z-10 shrink-0">
                <span id="badge-custom-basit-reward" class="bg-[var(--surface-pill)] text-[var(--diff-easy-text)] border border-[var(--diff-easy-border)] text-xs font-mono font-black px-2.5 py-1 rounded-xl shadow-sm">
                    +10 Gold
                </span>
                <span class="text-[var(--diff-easy-text)] font-black text-sm group-hover:translate-x-0.5 transition-transform">➔</span>
            </div>
        </button>

        <!-- Orta -->
        <button id="btn-custom-orta" class="w-full min-h-[56px] bg-[var(--diff-med-bg)] border-2 border-[var(--diff-med-border)] hover:border-amber-400 rounded-2xl p-3.5 text-left panel-tactile shadow-lg group relative overflow-hidden cursor-pointer flex items-center justify-between gap-3">
            <div class="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-amber-500/15 blur-xl pointer-events-none group-hover:bg-amber-500/25 transition-all"></div>
            <div class="flex items-center gap-3 z-10 min-w-0 flex-1">
                <div class="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform">
                    <span class="w-3 h-3 rounded-full bg-amber-400 shadow inline-block"></span>
                </div>
                <div class="flex flex-col justify-center min-w-0">
                    <span class="text-sm font-black text-[var(--diff-med-text)] tracking-wide leading-tight mb-0.5" data-i18n="diff_orta">Orta</span>
                    <p class="text-xs text-[var(--diff-med-sub)] font-medium truncate" data-i18n="diff_orta_desc">Biraz dikkat ve mantık yürütme gerektiren dengeli bir zorluk.</p>
                </div>
            </div>
            <div class="flex items-center gap-2 z-10 shrink-0">
                <span id="badge-custom-orta-reward" class="bg-[var(--surface-pill)] text-[var(--diff-med-text)] border border-[var(--diff-med-border)] text-xs font-mono font-black px-2.5 py-1 rounded-xl shadow-sm">
                    +20 Gold
                </span>
                <span class="text-[var(--diff-med-text)] font-black text-sm group-hover:translate-x-0.5 transition-transform">➔</span>
            </div>
        </button>

        <!-- Zor -->
        <button id="btn-custom-zor" class="w-full min-h-[56px] bg-[var(--diff-hard-bg)] border-2 border-[var(--diff-hard-border)] hover:border-rose-400 rounded-2xl p-3.5 text-left panel-tactile shadow-lg group relative overflow-hidden cursor-pointer flex items-center justify-between gap-3">
            <div class="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-rose-500/15 blur-xl pointer-events-none group-hover:bg-rose-500/25 transition-all"></div>
            <div class="flex items-center gap-3 z-10 min-w-0 flex-1">
                <div class="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform">
                    <span class="w-3 h-3 rounded-full bg-rose-400 shadow inline-block"></span>
                </div>
                <div class="flex flex-col justify-center min-w-0">
                    <span class="text-sm font-black text-[var(--diff-hard-text)] tracking-wide leading-tight mb-0.5" data-i18n="diff_zor">Zor</span>
                    <p class="text-xs text-[var(--diff-hard-sub)] font-medium truncate" data-i18n="diff_zor_desc">Sudoku ustaları için derin eleme ve kombinasyon mücadelesi.</p>
                </div>
            </div>
            <div class="flex items-center gap-2 z-10 shrink-0">
                <span id="badge-custom-zor-reward" class="bg-[var(--surface-pill)] text-[var(--diff-hard-text)] border border-[var(--diff-hard-border)] text-xs font-mono font-black px-2.5 py-1 rounded-xl shadow-sm">
                    +35 Gold
                </span>
                <span class="text-[var(--diff-hard-text)] font-black text-sm group-hover:translate-x-0.5 transition-transform">➔</span>
            </div>
        </button>
    </div>
</div>
`;
