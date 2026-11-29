import { Icons } from '../../design/icons';

export const customModeTemplate = `
<div id="view-custom" class="hidden flex-1 flex flex-col p-3 sm:p-4 gap-2.5 sm:gap-3 relative text-[var(--text-primary)] overflow-y-auto hidden-scrollbar z-10">
    <!-- 3 Katmanlı Sinematik Üst HUD Başlık Kartı -->
    <div class="w-full spatial-glass-card rounded-2xl p-3 flex justify-between items-center mb-0.5 shrink-0 relative overflow-hidden">
        <img src="/assets/menu/bg_new_game.png" alt="Free Mode Background" class="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none" onerror="this.src='/assets/menu/bg_new_game.svg'">
        <div class="absolute inset-0 spatial-vignette-overlay pointer-events-none"></div>
        <button id="btn-back-custom" class="spatial-inner-panel panel-obsidian hover:border-[var(--border-strong)] px-3.5 py-1.5 rounded-xl font-black text-xs text-[var(--text-primary)] active:scale-95 transition-all flex items-center gap-1 shadow-sm z-10 cursor-pointer">
            <svg class="w-4 h-4 text-[var(--accent-gold)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"></path></svg>
            <span data-i18n="btn_menu">Menü</span>
        </button>
        <div class="flex items-center gap-2 z-10">
            <h2 class="text-base font-black text-[var(--accent-gold-bright)] tracking-wide drop-shadow" data-i18n="menu_custom_mode_tag">Serbest Mod</h2>
            <button id="btn-custom-info" title="Puan & Ödül Bilgisi" data-i18n-title="tooltip_info_rewards" class="text-[var(--accent-gold)] spatial-inner-panel panel-obsidian border-[var(--border-strong)] p-1.5 rounded-xl text-xs font-black transition-transform active:scale-95 cursor-pointer">
                ${Icons.info}
            </button>
        </div>
        <div class="w-10 z-10"></div>
    </div>

    <!-- 5 Sudoku Disiplini Stil Seçici Bar (Spatial Glass) -->
    <div class="w-full spatial-glass-card rounded-2xl p-3">
        <p class="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest text-left mb-1.5 flex justify-between items-center">
            <span data-i18n="select_discipline">Oyun Disiplini Seç</span>
            <span id="custom-variant-multiplier-badge" class="text-[var(--accent-gold-bright)] spatial-inner-panel panel-obsidian px-2 py-0.5 rounded-full font-black border-[var(--border-strong)]">1.0x Pts</span>
        </p>
        <div class="grid grid-cols-5 gap-1.5 spatial-pill-group p-1.5 rounded-2xl mb-2 relative z-10">
            <button id="btn-variant-classic" data-variant="classic" class="custom-variant-btn relative overflow-hidden h-16 rounded-xl flex flex-col items-center justify-center gap-0.5 border border-[var(--accent-gold)] shadow-md grayscale-0 opacity-100 shrink-0" title="Klasik Sudoku" data-i18n-title="var_classic_full">
                <img src="/assets/ui/modes/mode_classic.webp" class="absolute inset-0 w-full h-full object-cover z-0 opacity-50 pointer-events-none"/>
                <div class="absolute inset-0 bg-black/40 z-0 pointer-events-none"></div>
                <span class="relative z-10 text-[9px] font-black leading-none text-white drop-shadow-md bg-black/40 px-1.5 py-0.5 rounded" data-i18n="var_classic">Klasik</span>
            </button>
            <button id="btn-variant-irregular" data-variant="irregular" class="custom-variant-btn relative overflow-hidden h-16 rounded-xl border border-[var(--border-subtle)] grayscale opacity-60 hover:opacity-80 transition-all flex flex-col items-center justify-center gap-0.5 shrink-0" title="Parçalı Sudoku" data-i18n-title="var_irregular_full">
                <img src="/assets/ui/modes/mode_irregular.webp" class="absolute inset-0 w-full h-full object-cover z-0 opacity-50 pointer-events-none"/>
                <div class="absolute inset-0 bg-black/40 z-0 pointer-events-none"></div>
                <span class="relative z-10 text-[9px] font-bold leading-none text-white drop-shadow-md bg-black/40 px-1.5 py-0.5 rounded" data-i18n="var_irregular">Parçalı</span>
            </button>
            <button id="btn-variant-killer" data-variant="killer" class="custom-variant-btn relative overflow-hidden h-16 rounded-xl border border-[var(--border-subtle)] grayscale opacity-60 hover:opacity-80 transition-all flex flex-col items-center justify-center gap-0.5 shrink-0" title="Hesap Sudoku" data-i18n-title="var_killer_full">
                <img src="/assets/ui/modes/mode_killer.webp" class="absolute inset-0 w-full h-full object-cover z-0 opacity-50 pointer-events-none"/>
                <div class="absolute inset-0 bg-black/40 z-0 pointer-events-none"></div>
                <span class="relative z-10 text-[9px] font-bold leading-none text-white drop-shadow-md bg-black/40 px-1.5 py-0.5 rounded" data-i18n="var_killer">Hesap</span>
            </button>
            <button id="btn-variant-wordoku" data-variant="wordoku" class="custom-variant-btn relative overflow-hidden h-16 rounded-xl border border-[var(--border-subtle)] grayscale opacity-60 hover:opacity-80 transition-all flex flex-col items-center justify-center gap-0.5 shrink-0" title="Harfli Sudoku" data-i18n-title="var_wordoku_full">
                <img src="/assets/ui/modes/mode_wordoku.webp" class="absolute inset-0 w-full h-full object-cover z-0 opacity-50 pointer-events-none"/>
                <div class="absolute inset-0 bg-black/40 z-0 pointer-events-none"></div>
                <span class="relative z-10 text-[9px] font-bold leading-none text-white drop-shadow-md bg-black/40 px-1.5 py-0.5 rounded" data-i18n="var_wordoku">Harfli</span>
            </button>
            <button id="btn-variant-samurai" data-variant="samurai" class="custom-variant-btn relative overflow-hidden h-16 rounded-xl border border-[var(--border-subtle)] grayscale opacity-60 hover:opacity-80 transition-all flex flex-col items-center justify-center gap-0.5 shrink-0" title="Samurai 5-Grid" data-i18n-title="var_samurai_full">
                <img src="/assets/ui/modes/mode_samurai.webp" class="absolute inset-0 w-full h-full object-cover z-0 opacity-50 pointer-events-none"/>
                <div class="absolute inset-0 bg-black/40 z-0 pointer-events-none"></div>
                <span class="relative z-10 text-[9px] font-bold leading-none text-white drop-shadow-md bg-black/40 px-1.5 py-0.5 rounded" data-i18n="var_samurai">Samurai</span>
            </button>
        </div>
        <!-- Sade Kural Açıklama Kutusu -->
        <div id="custom-variant-rule-desc" class="spatial-inner-panel panel-obsidian rounded-xl p-2.5 text-left text-[11px] font-medium text-[var(--text-primary)] leading-snug" data-i18n="rule_classic">
            Her satır, sütun ve 3x3 karede 1-9 rakamları birer kez yer almalıdır.
        </div>
    </div>

    <!-- Süre Modu Seçici Bar -->
    <div class="w-full spatial-glass-card rounded-2xl p-2.5">
        <p class="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest text-left mb-1.5" data-i18n="select_time_mode">Süre Modu Seç</p>
        <div class="flex gap-1 p-1 spatial-pill-group rounded-xl">
            <button id="btn-custom-time-no-limit" data-time="0" class="custom-time-btn flex-1 py-1.5 rounded-xl font-black text-[10px] panel-tactile text-[var(--accent-gold)] flex items-center justify-center gap-1 cursor-pointer">
                <span>${Icons.infinity}</span>
                <span data-i18n="time_unlimited">Süresiz</span>
            </button>
            <button id="btn-custom-time-7m" data-time="420" class="custom-time-btn flex-1 py-1.5 rounded-xl font-bold text-[10px] transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] flex items-center justify-center gap-1 cursor-pointer">
                <span>${Icons.timer}</span>
                <span data-i18n="time_7m">7 Dk</span>
            </button>
            <button id="btn-custom-time-3m" data-time="180" class="custom-time-btn flex-1 py-1.5 rounded-xl font-bold text-[10px] transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] flex items-center justify-center gap-1 cursor-pointer">
                <span>${Icons.zap}</span>
                <span data-i18n="time_3m_bonus">3 Dk (+%50)</span>
            </button>
        </div>
    </div>

    <!-- Bento Cam Zorluk Kartları -->
    <div class="flex flex-col gap-2.5 w-full pb-4">
        <!-- Basit -->
        <button id="btn-custom-basit" class="w-full bg-[var(--diff-easy-bg)] backdrop-blur-md border-2 border-[var(--diff-easy-border)] hover:border-emerald-400 rounded-2xl p-3.5 text-left panel-tactile shadow-lg group relative overflow-hidden cursor-pointer">
            <div class="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-emerald-500/15 blur-xl pointer-events-none group-hover:bg-emerald-500/25 transition-all"></div>
            <div class="flex justify-between items-center mb-1 relative z-10">
                <span class="text-sm sm:text-base font-black text-[var(--diff-easy-text)] flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow inline-block"></span>
                    <span data-i18n="diff_basit">Basit</span>
                </span>
                <span id="badge-custom-basit-reward" class="spatial-inner-panel panel-obsidian text-[var(--diff-easy-text)] border-[var(--diff-easy-border)] text-[11px] sm:text-xs font-mono font-black px-2.5 py-0.5 rounded-full">
                    +10 Gold
                </span>
            </div>
            <p class="text-[11px] sm:text-xs text-[var(--diff-easy-sub)] font-medium relative z-10" data-i18n="diff_basit_desc">Yeni başlayanlar için rahat ve dinlendirici bir bulmaca.</p>
        </button>

        <!-- Orta -->
        <button id="btn-custom-orta" class="w-full bg-[var(--diff-med-bg)] backdrop-blur-md border-2 border-[var(--diff-med-border)] hover:border-amber-400 rounded-2xl p-3.5 text-left panel-tactile shadow-lg group relative overflow-hidden cursor-pointer">
            <div class="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-amber-500/15 blur-xl pointer-events-none group-hover:bg-amber-500/25 transition-all"></div>
            <div class="flex justify-between items-center mb-1 relative z-10">
                <span class="text-sm sm:text-base font-black text-[var(--diff-med-text)] flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full bg-amber-400 shadow inline-block"></span>
                    <span data-i18n="diff_orta">Orta</span>
                </span>
                <span id="badge-custom-orta-reward" class="spatial-inner-panel panel-obsidian text-[var(--diff-med-text)] border-[var(--diff-med-border)] text-[11px] sm:text-xs font-mono font-black px-2.5 py-0.5 rounded-full">
                    +20 Gold
                </span>
            </div>
            <p class="text-[11px] sm:text-xs text-[var(--diff-med-sub)] font-medium relative z-10" data-i18n="diff_orta_desc">Biraz dikkat ve mantık yürütme gerektiren dengeli bir zorluk.</p>
        </button>

        <!-- Zor -->
        <button id="btn-custom-zor" class="w-full bg-[var(--diff-hard-bg)] backdrop-blur-md border-2 border-[var(--diff-hard-border)] hover:border-rose-400 rounded-2xl p-3.5 text-left panel-tactile shadow-lg group relative overflow-hidden cursor-pointer">
            <div class="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-rose-500/15 blur-xl pointer-events-none group-hover:bg-rose-500/25 transition-all"></div>
            <div class="flex justify-between items-center mb-1 relative z-10">
                <span class="text-sm sm:text-base font-black text-[var(--diff-hard-text)] flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full bg-rose-400 shadow inline-block"></span>
                    <span data-i18n="diff_zor">Zor</span>
                </span>
                <span id="badge-custom-zor-reward" class="spatial-inner-panel panel-obsidian text-[var(--diff-hard-text)] border-[var(--diff-hard-border)] text-[11px] sm:text-xs font-mono font-black px-2.5 py-0.5 rounded-full">
                    +35 Gold
                </span>
            </div>
            <p class="text-[11px] sm:text-xs text-[var(--diff-hard-sub)] font-medium relative z-10" data-i18n="diff_zor_desc">Sudoku ustaları için derin eleme ve kombinasyon mücadelesi.</p>
        </button>
    </div>
</div>
`;
