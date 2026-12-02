import { Icons } from '../../design/icons';

export const customModeTemplate = `
<div id="view-custom" class="hidden flex-1 flex flex-col p-3 sm:p-4 gap-2.5 sm:gap-3 relative text-[var(--text-primary)] drop-shadow-md overflow-y-auto hidden-scrollbar z-10">
    <!-- 3 Katmanlı Sinematik Üst HUD Başlık Kartı -->
    <div class="w-full spatial-glass-card rounded-2xl p-3 flex justify-between items-center mb-0.5 shrink-0 relative overflow-hidden">
        <img src="/assets/menu/bg_new_game.png" alt="Free Mode Background" class="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none" onerror="this.src='/assets/menu/bg_new_game.svg'">
        <div class="absolute inset-0 spatial-vignette-overlay pointer-events-none"></div>
        <button id="btn-back-custom" class="min-h-[48px] spatial-inner-panel hover:border-[var(--border-strong)] px-4 py-2 rounded-xl font-black text-xs text-[var(--text-primary)] drop-shadow-md active:scale-95 transition-all flex items-center gap-1 shadow-sm z-10 cursor-pointer">
            <svg class="w-4 h-4 text-[var(--accent-gold)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"></path></svg>
            <span data-i18n="btn_menu">Menü</span>
        </button>
        <div class="flex items-center gap-2 z-10">
            <h2 class="text-base font-black text-[var(--accent-gold-bright)] tracking-wide drop-shadow" data-i18n="menu_custom_mode_tag">Serbest Mod</h2>
            <button id="btn-custom-info" title="Puan & Ödül Bilgisi" data-i18n-title="tooltip_info_rewards" class="min-h-[48px] min-w-[48px] text-[var(--accent-gold)] spatial-inner-panel border-[var(--border-strong)] p-2 rounded-xl text-xs font-black transition-transform active:scale-95 cursor-pointer flex items-center justify-center">
                ${Icons.info}
            </button>
        </div>
        <div class="w-10 z-10"></div>
    </div>

    <!-- 5 Sudoku Disiplini Stil Seçici Bar (Spatial Glass) -->
    <div class="w-full spatial-glass-card rounded-2xl p-3">
        <p class="text-xs font-black text-[var(--text-secondary)] drop-shadow uppercase tracking-widest text-left mb-1.5 flex justify-between items-center">
            <span data-i18n="select_discipline">Oyun Disiplini Seç</span>
            <span id="custom-variant-multiplier-badge" class="text-[var(--accent-gold-bright)] spatial-inner-panel px-2 py-0.5 rounded-full font-black border-[var(--border-strong)]">1.0x Pts</span>
        </p>
        <div class="grid grid-cols-5 gap-1.5 spatial-pill-group p-1.5 rounded-2xl mb-2 relative z-10">
            <button id="btn-variant-classic" data-variant="classic" class="custom-variant-btn min-h-[48px] p-2 rounded-xl spatial-inner-panel text-[var(--accent-gold)] flex flex-col items-center justify-center gap-0.5 border border-[var(--accent-gold)] shadow-md grayscale-0 opacity-100 shrink-0" title="Klasik Sudoku" data-i18n-title="var_classic_full">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="drop-shadow-md"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>
                <span class="relative z-10 text-xs font-black leading-none text-[var(--text-primary)] drop-shadow-md" data-i18n="var_classic">Klasik</span>
            </button>
            <button id="btn-variant-irregular" data-variant="irregular" class="custom-variant-btn min-h-[48px] p-2 rounded-xl spatial-inner-panel text-[var(--text-secondary)] grayscale opacity-60 hover:opacity-80 transition-all flex flex-col items-center justify-center gap-0.5 shrink-0" title="Parçalı Sudoku" data-i18n-title="var_irregular_full">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="drop-shadow-md"><path d="M4 4h6v6H4zM10 10h6v6h-6zM14 4h6v6H4z"/></svg>
                <span class="relative z-10 text-xs font-bold leading-none text-[var(--text-primary)] drop-shadow-md" data-i18n="var_irregular">Parçalı</span>
            </button>
            <button id="btn-variant-killer" data-variant="killer" class="custom-variant-btn min-h-[48px] p-2 rounded-xl spatial-inner-panel text-[var(--text-secondary)] grayscale opacity-60 hover:opacity-80 transition-all flex flex-col items-center justify-center gap-0.5 shrink-0" title="Hesap Sudoku" data-i18n-title="var_killer_full">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="drop-shadow-md"><path stroke-dasharray="2 2" d="M3 3h18v18H3z"/><path d="M7 7h10L10 12l7 5H7"/></svg>
                <span class="relative z-10 text-xs font-bold leading-none text-[var(--text-primary)] drop-shadow-md" data-i18n="var_killer">Hesap</span>
            </button>
            <button id="btn-variant-wordoku" data-variant="wordoku" class="custom-variant-btn min-h-[48px] p-2 rounded-xl spatial-inner-panel text-[var(--text-secondary)] grayscale opacity-60 hover:opacity-80 transition-all flex flex-col items-center justify-center gap-0.5 shrink-0" title="Harfli Sudoku" data-i18n-title="var_wordoku_full">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="drop-shadow-md"><circle cx="12" cy="12" r="9"/><path d="M12 7l-4 10h8M9 13h6"/></svg>
                <span class="relative z-10 text-xs font-bold leading-none text-[var(--text-primary)] drop-shadow-md" data-i18n="var_wordoku">Harfli</span>
            </button>
            <button id="btn-variant-samurai" data-variant="samurai" class="custom-variant-btn min-h-[48px] p-2 rounded-xl spatial-inner-panel text-[var(--text-secondary)] grayscale opacity-60 hover:opacity-80 transition-all flex flex-col items-center justify-center gap-0.5 shrink-0" title="Samurai 5-Grid" data-i18n-title="var_samurai_full">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="drop-shadow-md"><rect x="8" y="8" width="8" height="8" rx="1"/><rect x="2" y="2" width="6" height="6" rx="1"/><rect x="16" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/></svg>
                <span class="relative z-10 text-xs font-bold leading-none text-[var(--text-primary)] drop-shadow-md" data-i18n="var_samurai">Samurai</span>
            </button>
        </div>
        <!-- Sade Kural Açıklama Kutusu -->
        <div id="custom-variant-rule-desc" class="spatial-inner-panel rounded-xl p-2.5 text-left text-xs font-medium text-[var(--text-primary)] drop-shadow-md leading-snug" data-i18n="rule_classic">
            Her satır, sütun ve 3x3 karede 1-9 rakamları birer kez yer almalıdır.
        </div>
    </div>

    <!-- Süre Modu Seçici Bar -->
    <div class="w-full spatial-glass-card rounded-2xl p-2.5">
        <p class="text-xs font-black text-[var(--text-secondary)] drop-shadow uppercase tracking-widest text-left mb-1.5" data-i18n="select_time_mode">Süre Modu Seç</p>
        <div class="flex gap-1 p-1 spatial-pill-group rounded-xl">
            <button id="btn-custom-time-no-limit" data-time="0" class="custom-time-btn flex-1 min-h-[48px] py-1.5 rounded-xl font-black text-xs panel-tactile text-[var(--accent-gold)] flex items-center justify-center gap-1 cursor-pointer">
                <span>${Icons.infinity}</span>
                <span data-i18n="time_unlimited">Süresiz</span>
            </button>
            <button id="btn-custom-time-7m" data-time="420" class="custom-time-btn flex-1 min-h-[48px] py-1.5 rounded-xl font-bold text-xs transition-all text-[var(--text-secondary)] drop-shadow hover:text-[var(--text-primary)] drop-shadow-md hover:bg-[var(--bg-card)] flex items-center justify-center gap-1 cursor-pointer">
                <span>${Icons.timer}</span>
                <span data-i18n="time_7m">7 Dk</span>
            </button>
            <button id="btn-custom-time-3m" data-time="180" class="custom-time-btn flex-1 min-h-[48px] py-1.5 rounded-xl font-bold text-xs transition-all text-[var(--text-secondary)] drop-shadow hover:text-[var(--text-primary)] drop-shadow-md hover:bg-[var(--bg-card)] flex items-center justify-center gap-1 cursor-pointer">
                <span>${Icons.zap}</span>
                <span data-i18n="time_3m_bonus">3 Dk (+%50)</span>
            </button>
        </div>
    </div>

    <!-- Bento Cam Zorluk Kartları -->
    <div class="flex flex-col gap-2.5 w-full pb-4">
        <!-- Basit -->
        <button id="btn-custom-basit" class="w-full min-h-[48px] bg-[var(--diff-easy-bg)] border-2 border-[var(--diff-easy-border)] hover:border-emerald-400 rounded-2xl p-3.5 text-left panel-tactile shadow-lg group relative overflow-hidden cursor-pointer">
            <div class="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-emerald-500/15 blur-xl pointer-events-none group-hover:bg-emerald-500/25 transition-all"></div>
            <div class="flex justify-between items-center mb-1 relative z-10">
                <span class="text-sm sm:text-base font-black text-[var(--diff-easy-text)] flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow inline-block"></span>
                    <span data-i18n="diff_basit">Basit</span>
                </span>
                <span id="badge-custom-basit-reward" class="spatial-inner-panel text-[var(--diff-easy-text)] border-[var(--diff-easy-border)] text-xs font-mono font-black px-2.5 py-0.5 rounded-full">
                    +10 Gold
                </span>
            </div>
            <p class="text-xs text-[var(--diff-easy-sub)] font-medium relative z-10" data-i18n="diff_basit_desc">Yeni başlayanlar için rahat ve dinlendirici bir bulmaca.</p>
        </button>

        <!-- Orta -->
        <button id="btn-custom-orta" class="w-full min-h-[48px] bg-[var(--diff-med-bg)] border-2 border-[var(--diff-med-border)] hover:border-amber-400 rounded-2xl p-3.5 text-left panel-tactile shadow-lg group relative overflow-hidden cursor-pointer">
            <div class="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-amber-500/15 blur-xl pointer-events-none group-hover:bg-amber-500/25 transition-all"></div>
            <div class="flex justify-between items-center mb-1 relative z-10">
                <span class="text-sm sm:text-base font-black text-[var(--diff-med-text)] flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full bg-amber-400 shadow inline-block"></span>
                    <span data-i18n="diff_orta">Orta</span>
                </span>
                <span id="badge-custom-orta-reward" class="spatial-inner-panel text-[var(--diff-med-text)] border-[var(--diff-med-border)] text-xs font-mono font-black px-2.5 py-0.5 rounded-full">
                    +20 Gold
                </span>
            </div>
            <p class="text-xs text-[var(--diff-med-sub)] font-medium relative z-10" data-i18n="diff_orta_desc">Biraz dikkat ve mantık yürütme gerektiren dengeli bir zorluk.</p>
        </button>

        <!-- Zor -->
        <button id="btn-custom-zor" class="w-full min-h-[48px] bg-[var(--diff-hard-bg)] border-2 border-[var(--diff-hard-border)] hover:border-rose-400 rounded-2xl p-3.5 text-left panel-tactile shadow-lg group relative overflow-hidden cursor-pointer">
            <div class="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-rose-500/15 blur-xl pointer-events-none group-hover:bg-rose-500/25 transition-all"></div>
            <div class="flex justify-between items-center mb-1 relative z-10">
                <span class="text-sm sm:text-base font-black text-[var(--diff-hard-text)] flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full bg-rose-400 shadow inline-block"></span>
                    <span data-i18n="diff_zor">Zor</span>
                </span>
                <span id="badge-custom-zor-reward" class="spatial-inner-panel text-[var(--diff-hard-text)] border-[var(--diff-hard-border)] text-xs font-mono font-black px-2.5 py-0.5 rounded-full">
                    +35 Gold
                </span>
            </div>
            <p class="text-xs text-[var(--diff-hard-sub)] font-medium relative z-10" data-i18n="diff_zor_desc">Sudoku ustaları için derin eleme ve kombinasyon mücadelesi.</p>
        </button>
    </div>
</div>
`;
