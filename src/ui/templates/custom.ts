import { tiers, pools } from '../../engine/tiers';
import { DIFFICULTY_MULTIPLIERS } from '../../engine/core/seedProtocol';
import { Icons } from '../../design/icons';

export const customModeTemplate = `
<div id="view-custom" class="hidden flex-1 flex flex-col min-h-0 relative text-[var(--text-primary)] overflow-y-auto z-10">
    <!-- 3 Katmanlı Sinematik Üst HUD Başlık Kartı (3 Sütunlu Simetrik Mimari) -->
    <div class="free-title w-full spatial-glass-card rounded-2xl p-3 flex justify-between items-center mb-0.5 shrink-0 relative overflow-hidden">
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
    <div class="free-discipline w-full spatial-glass-card rounded-2xl p-3">
        <p class="text-xs font-black text-[var(--text-secondary)] uppercase tracking-widest text-left mb-2 flex justify-between items-center">
            <span data-i18n="select_discipline">Oyun Disiplini Seç</span>
            <span id="custom-variant-multiplier-badge" class="bg-[var(--surface-pill)] text-[var(--accent-gold-text)] border border-[var(--border-strong)] px-2.5 py-0.5 rounded-full font-mono font-black text-xs">1.0x Pts</span>
        </p>
        <div class="grid grid-cols-5 gap-1.5 spatial-pill-group p-1.5 rounded-2xl mb-2.5 relative z-10">
            <button id="btn-variant-classic" aria-pressed="true" data-variant="classic" class="custom-variant-btn min-h-[52px] p-2 rounded-xl bg-[var(--surface-pill-active)] text-[var(--text-on-pill-active)] border border-[var(--accent-gold)] shadow-md flex flex-col items-center justify-center gap-1 transition-all cursor-pointer" title="Klasik Sudoku" data-i18n-title="var_classic_full">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>
                <span class="relative z-10 text-xs font-black leading-none" data-i18n="var_classic">Klasik</span>
            </button>
            <button id="btn-variant-irregular" aria-pressed="false" data-variant="irregular" class="custom-variant-btn min-h-[52px] p-2 rounded-xl bg-[var(--surface-pill)] text-[var(--text-secondary)] border border-transparent hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer" title="Parçalı Sudoku" data-i18n-title="var_irregular_full">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h6v6H4zM10 10h6v6h-6zM14 4h6v6H4z"/></svg>
                <span class="relative z-10 text-xs font-bold leading-none" data-i18n="var_irregular">Parçalı</span>
            </button>
            <button id="btn-variant-killer" aria-pressed="false" data-variant="killer" class="custom-variant-btn min-h-[52px] p-2 rounded-xl bg-[var(--surface-pill)] text-[var(--text-secondary)] border border-transparent hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer" title="Hesap Sudoku" data-i18n-title="var_killer_full">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path stroke-dasharray="2 2" d="M3 3h18v18H3z"/><path d="M7 7h10L10 12l7 5H7"/></svg>
                <span class="relative z-10 text-xs font-bold leading-none" data-i18n="var_killer">Hesap</span>
            </button>
            <button id="btn-variant-wordoku" aria-pressed="false" data-variant="wordoku" class="custom-variant-btn min-h-[52px] p-2 rounded-xl bg-[var(--surface-pill)] text-[var(--text-secondary)] border border-transparent hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer" title="Harfli Sudoku" data-i18n-title="var_wordoku_full">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7l-4 10h8M9 13h6"/></svg>
                <span class="relative z-10 text-xs font-bold leading-none" data-i18n="var_wordoku">Harfli</span>
            </button>
            <button id="btn-variant-samurai" aria-pressed="false" data-variant="samurai" class="custom-variant-btn min-h-[52px] p-2 rounded-xl bg-[var(--surface-pill)] text-[var(--text-secondary)] border border-transparent hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer" title="Samurai 5-Grid" data-i18n-title="var_samurai_full">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="8" height="8" rx="1"/><rect x="2" y="2" width="6" height="6" rx="1"/><rect x="16" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/></svg>
                <span class="relative z-10 text-xs font-bold leading-none" data-i18n="var_samurai">Samurai</span>
            </button>
        </div>
        <!-- Sade Kural Açıklama Kutusu -->
        <div id="custom-variant-rule-desc" class="bg-[var(--surface-pill)] border border-[var(--border-subtle)] rounded-xl p-3 text-left text-xs font-medium text-[var(--text-primary)] leading-relaxed shadow-inner" data-i18n="rule_classic">
            Her satır, sütun ve 3x3 karede 1-9 rakamları birer kez yer almalıdır.
        </div>
    </div>

    <!-- Süreici Bar -->
    <div class="free-clock w-full spatial-glass-card rounded-2xl p-3">
        <p class="text-xs font-black text-[var(--text-secondary)] uppercase tracking-widest text-left mb-2" data-i18n="free_clock">Süre</p>
        <div class="flex gap-1.5 p-1.5 spatial-pill-group rounded-2xl">
            <button id="btn-custom-time-no-limit" aria-pressed="true" data-time="0" class="custom-time-btn flex-1 min-h-[44px] py-2 rounded-xl font-black text-xs bg-[var(--surface-pill-active)] text-[var(--text-on-pill-active)] border border-[var(--accent-gold)] shadow-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer">
                <span>${Icons.infinity}</span>
                <span data-i18n="time_unlimited">Süresiz</span>
            </button>
            <button id="btn-custom-time-7m" aria-pressed="false" data-time="420" class="custom-time-btn flex-1 min-h-[44px] py-2 rounded-xl font-bold text-xs bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent flex items-center justify-center gap-1.5 transition-all cursor-pointer">
                <span>${Icons.timer}</span>
                <span data-i18n="time_7m">7 Dk</span>
            </button>
            <button id="btn-custom-time-3m" aria-pressed="false" data-time="180" class="custom-time-btn flex-1 min-h-[44px] py-2 rounded-xl font-bold text-xs bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent flex items-center justify-center gap-1.5 transition-all cursor-pointer">
                <span>${Icons.zap}</span>
                <span data-i18n="time_3m_bonus">3 Dk (+%50)</span>
            </button>
        </div>
    </div>

    <!-- Bento Cam Zorluk Kartları (Ana Menü Bento Dili) -->
    <div class="free-tiers">
${tiers.map((tier, i) => `
        <button id="btn-custom-${tier}" class="tier-pick panel-tactile flex items-center gap-3 w-full min-h-[64px] rounded-2xl text-left p-3 border border-[var(--border-subtle)] bg-[var(--surface-pill)] active:translate-y-0.5" style="--tier-color:${['#34d399','#eab308','#fb7185','#a78bfa','#38bdf8'][i]}">
          <span class="tier-meter" aria-hidden="true">${tiers.map((_,n) => `<i style="height:${5+n*3}px;opacity:${n<=i ? 1 : 0.18}"></i>`).join('')}</span>
          <span class="tier-copy flex-1 min-w-0">
            <strong class="text-sm" data-i18n="diff_${tier}"></strong>
            <span class="text-xs font-bold ml-2">${DIFFICULTY_MULTIPLIERS[pools[tier]].toFixed(1)}× <span data-i18n="tier_points"></span></span>
            <span class="block text-xs text-[var(--text-secondary)]" id="tier-topic-${tier}"></span>
            <span class="block text-xs font-mono" id="tier-best-${tier}"></span>
          </span>
          <span class="tier-pay"><span id="badge-custom-${tier}-reward"></span></span>
        </button>`).join('')}
    </div>
</div>
`;
