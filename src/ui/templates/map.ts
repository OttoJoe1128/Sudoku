import { Icons } from '../../design/icons';

export const mapTemplate = `
<div id="view-map" class="hidden flex-1 flex-col items-center p-2.5 sm:p-4 text-[var(--text-primary)] drop-shadow-md relative overflow-hidden font-sans z-10">
    <!-- Sabit Üst Bölüm (Spatial Glass HUD & Bento Kartları) -->
    <div class="w-full flex flex-col items-center shrink-0 z-20">
        <!-- Yüzen Cam Üst Bar -->
        <div class="w-full spatial-hud-bar rounded-2xl p-2 flex justify-between items-center mb-2 shrink-0 relative overflow-hidden">
            <div class="absolute -top-8 left-1/2 -translate-x-1/2 w-44 h-8 bg-[var(--accent-gold)]/20 blur-xl pointer-events-none"></div>
            <button id="btn-back-map" class="spatial-inner-panel hover:border-[var(--border-strong)] px-3 py-1.5 rounded-xl font-black text-xs text-[var(--text-primary)] drop-shadow-md active:scale-95 transition-all flex items-center gap-1 shadow-sm z-10 cursor-pointer">
                <svg class="w-4 h-4 text-[var(--accent-gold)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"></path></svg>
                <span data-i18n="btn_menu">Menü</span>
            </button>
            <h2 id="map-biome-title" class="text-sm font-black text-[var(--accent-gold-bright)] uppercase tracking-widest drop-shadow z-10" data-i18n="biome_emerald">ZÜMRÜT VADİ</h2>
            <button id="btn-map-focus-current" title="Güncel Seviyeye Odaklan" data-i18n-title="tooltip_focus_level" class="spatial-inner-panel border-[var(--border-strong)] p-1.5 rounded-xl text-xs text-[var(--accent-gold)] font-black transition-transform active:scale-95 shadow-sm z-10 cursor-pointer">
                ${Icons.target}
            </button>
        </div>

        <!-- 5 Sudoku Disiplini Seçici Bar -->
        <div class="w-full mb-2 shrink-0">
            <div class="grid grid-cols-5 gap-1.5 spatial-pill-group p-1.5 rounded-2xl mb-1.5">
                <button id="map-variant-classic" data-variant="classic" class="map-variant-btn p-1.5 rounded-xl panel-tactile text-[var(--text-primary)] drop-shadow-md flex flex-col items-center justify-center gap-0.5" title="Klasik" data-i18n-title="var_classic">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent-gold)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>
                    <span class="text-xs font-black leading-none" data-i18n="var_classic">Klasik</span>
                </button>
                <button id="map-variant-irregular" data-variant="irregular" class="map-variant-btn p-1.5 rounded-xl bg-transparent text-[var(--text-secondary)] drop-shadow hover:bg-[var(--bg-card)] flex flex-col items-center justify-center gap-0.5 transition-all" title="Parçalı" data-i18n-title="var_irregular">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h6v6H4zM10 10h6v6h-6zM14 4h6v6H4z"/></svg>
                    <span class="text-xs font-bold leading-none" data-i18n="var_irregular">Parçalı</span>
                </button>
                <button id="map-variant-killer" data-variant="killer" class="map-variant-btn p-1.5 rounded-xl bg-transparent text-[var(--text-secondary)] drop-shadow hover:bg-[var(--bg-card)] flex flex-col items-center justify-center gap-0.5 transition-all" title="Hesap" data-i18n-title="var_killer">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path stroke-dasharray="2 2" d="M3 3h18v18H3z"/><path d="M7 7h10L10 12l7 5H7"/></svg>
                    <span class="text-xs font-bold leading-none" data-i18n="var_killer">Hesap</span>
                </button>
                <button id="map-variant-wordoku" data-variant="wordoku" class="map-variant-btn p-1.5 rounded-xl bg-transparent text-[var(--text-secondary)] drop-shadow hover:bg-[var(--bg-card)] flex flex-col items-center justify-center gap-0.5 transition-all" title="Harfli" data-i18n-title="var_wordoku">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7l-4 10h8M9 13h6"/></svg>
                    <span class="text-xs font-bold leading-none" data-i18n="var_wordoku">Harfli</span>
                </button>
                <button id="map-variant-samurai" data-variant="samurai" class="map-variant-btn p-1.5 rounded-xl bg-transparent text-[var(--text-secondary)] drop-shadow hover:bg-[var(--bg-card)] flex flex-col items-center justify-center gap-0.5 transition-all" title="Samurai" data-i18n-title="var_samurai">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="8" height="8" rx="1"/><rect x="2" y="2" width="6" height="6" rx="1"/><rect x="16" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/></svg>
                    <span class="text-xs font-bold leading-none" data-i18n="var_samurai">Samurai</span>
                </button>
            </div>
            <div id="map-variant-rule-desc" class="spatial-inner-panel rounded-xl p-2 text-left text-xs font-medium text-[var(--text-primary)] drop-shadow-md leading-snug" data-i18n="rule_classic">
                Her satır, sütun ve 3x3 karede 1-9 rakamları birer kez yer almalıdır.
            </div>
        </div>

        <!-- 3 Katmanlı Sinematik Sihirdar Hedef Kartı -->
        <div id="map-target-card" class="w-full spatial-glass-card border-2 border-[var(--border-strong)] text-[var(--text-primary)] drop-shadow-md rounded-2xl p-3 shadow-2xl flex justify-between items-center mb-1 relative overflow-hidden group">
            <img src="/assets/menu/bg_map.png" alt="Map Target Background" class="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:opacity-45 transition-opacity pointer-events-none" onerror="this.src='/assets/menu/bg_map.svg'">
            <div class="absolute inset-0 spatial-vignette-overlay pointer-events-none"></div>
            <div id="map-tier-progress" class="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-[var(--accent-cyan)] to-emerald-400 transition-all z-10" style="width: 10%"></div>
            <div class="text-left z-10">
                <span class="text-xs font-black uppercase text-[var(--accent-gold-bright)] tracking-widest block drop-shadow-sm" data-i18n="target_hud">GÜNCEL SİHİRDAR HEDEFİ</span>
                <span id="map-target-label" class="text-sm font-black text-[var(--text-primary)] drop-shadow-md block drop-shadow">Level 1 • Easy</span>
            </div>
            <button id="btn-map-start-current" class="btn-3d-gold font-black px-4 py-2.5 rounded-xl text-xs active:scale-95 transition-all flex items-center gap-1.5 z-10 cursor-pointer">
                <span>${Icons.sword}</span>
                <span data-i18n="btn_play">OYNA</span>
            </button>
        </div>

        <!-- Bölge Bilgi Kartı (20 Bölge × 50 Bölüm - Spatial Glass Bento) -->
        <div id="map-region-banner" class="w-full h-24 text-[var(--text-primary)] drop-shadow-md rounded-2xl shadow-lg flex flex-col gap-1 mt-1 mb-1 transition-all relative overflow-hidden shrink-0 border border-[var(--border-strong)]">
            <img id="map-region-bg-img" src="" class="absolute inset-0 w-full h-full object-cover z-0 opacity-60" />
            <div class="absolute inset-0 bg-gradient-to-t from-[#0E1729]/90 to-[#0E1729]/30 z-0"></div>

            <div class="absolute inset-0 p-2.5 flex flex-col justify-between z-10">
                <div class="flex justify-between items-center text-xs">
                    <span id="map-region-badge" class="font-black text-white drop-shadow-md tracking-wider text-xs uppercase bg-black/40 px-1.5 py-0.5 rounded">Region 1 / 20</span>
                    <span id="map-region-progress-text" class="font-mono font-bold text-xs text-white drop-shadow-md bg-black/40 px-1.5 py-0.5 rounded">0 / 50 Levels</span>
                </div>
                <div class="flex justify-between items-end gap-2">
                    <div class="text-left min-w-0">
                        <h3 id="map-region-title" class="text-sm font-black text-[var(--accent-gold-bright)] leading-tight truncate drop-shadow-md">Emerald Threshold</h3>
                        <p class="text-xs text-white font-medium mt-0.5 truncate drop-shadow-md bg-black/30 px-1 py-0.5 rounded inline-block">
                            <span data-i18n="map_region_focus">Focus Technique</span>: <span id="map-region-tech" class="font-bold">Row-Column Scanning</span>
                        </p>
                    </div>
                </div>
            </div>
            <div id="map-region-progress-bar" class="absolute bottom-0 left-0 h-1.5 bg-gradient-to-r from-[var(--accent-gold)] to-white transition-all duration-300 z-20 shadow-[0_0_8px_rgba(255,215,0,0.8)]" style="width: 0%"></div>
        </div>

        <div class="w-full flex justify-between items-center z-10 shrink-0 gap-2 mb-2">
                    <div class="spatial-inner-panel border-cyan-400/40 px-2 py-1 rounded-full text-xs font-mono font-black text-[var(--accent-cyan)] flex items-center gap-0.5 shadow-sm">
                        <span>${Icons.crystal}</span>
                        <span id="map-crystal-balance">0</span>
                    </div>
                    <button id="btn-open-academy" class="spatial-inner-panel hover:border-[var(--accent-gold)] text-[var(--accent-gold-bright)] border-[var(--border-strong)] px-2.5 py-1 rounded-xl text-xs font-black active:scale-95 transition-all flex items-center gap-1 shadow-sm shrink-0 cursor-pointer">
                        <span>${Icons.book}</span>
                        <span data-i18n="academy_btn_open">Academy</span>
                    </button>
                    <button id="btn-open-abilities" class="spatial-inner-panel hover:border-[var(--accent-gold)] text-[var(--accent-gold-bright)] border-[var(--border-strong)] px-2 py-1 rounded-xl text-xs font-black active:scale-95 transition-all flex items-center gap-1 shadow-sm shrink-0 cursor-pointer">
                        <span>${Icons.zap}</span>
                        <span data-i18n="abilities_btn_open">Abilities</span>
                    </button>
        </div>

        <!-- Seviye Atlama Sınavı Bento Şerit Butonu -->
        <button id="btn-map-open-placement" class="w-full spatial-glass-card rounded-xl px-3.5 py-2 flex justify-between items-center active:scale-[0.98] transition-all mt-1 mb-1 cursor-pointer group">
            <div class="flex items-center gap-2">
                <span class="text-[var(--accent-gold-bright)] group-hover:scale-110 transition-transform">${Icons.target}</span>
                <span class="text-xs font-black text-[var(--text-primary)] drop-shadow-md tracking-wide" data-i18n="placement_exam_title">Seviye Atlama Sınavı</span>
            </div>
            <span class="text-xs font-black text-[var(--accent-gold-bright)]">➔</span>
        </button>
    </div>

    <!-- Kaydırılabilir Sonsuz Patika Alanı & Yumuşak Perde Maskeleri -->
    <div class="relative flex-1 w-full overflow-hidden z-10">
        <div class="pointer-events-none absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-[var(--bg-app)] to-transparent z-20"></div>
        <div id="map-scroll-area" class="w-full h-full overflow-y-auto hidden-scrollbar relative z-10 pt-4 pb-28">
            <div id="map-path-container" class="w-[320px] mx-auto relative py-4">
                <!-- SVG Enerji Yolu & Dikey Taşlar Render Edilecek -->
            </div>
        </div>
        <div class="pointer-events-none absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-t from-[var(--bg-app)] to-transparent z-20"></div>
    </div>
</div>
`;
