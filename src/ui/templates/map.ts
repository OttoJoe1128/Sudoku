import { Icons } from '../../design/icons';

export const mapTemplate = `
<div id="view-map" class="hidden flex-1 flex-col items-center p-2.5 sm:p-4 text-[var(--text-primary)] relative overflow-hidden font-sans z-10">
    <!-- Sabit Üst Bölüm (Spatial Glass HUD & Bento Kartları) -->
    <div class="w-full flex flex-col items-center shrink-0 z-20">
        <!-- Yüzen Cam Üst Bar -->
        <div class="w-full spatial-hud-bar rounded-2xl p-2 flex justify-between items-center mb-2 shrink-0 relative overflow-hidden">
            <div class="absolute -top-8 left-1/2 -translate-x-1/2 w-44 h-8 bg-[var(--accent-gold)]/15 blur-xl pointer-events-none"></div>

            <!-- Sol: Menü Butonu -->
            <button id="btn-back-map" class="min-h-[44px] px-3.5 py-2 bg-[var(--surface-pill)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-xl font-black text-xs active:scale-95 transition-all flex items-center gap-1 shadow-sm z-10 cursor-pointer">
                <svg class="w-4 h-4 text-[var(--accent-gold)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"></path></svg>
                <span data-i18n="btn_menu">Menü</span>
            </button>

            <!-- Orta: Biyom Başlığı -->
            <h2 id="map-biome-title" class="text-sm font-black text-[var(--accent-gold-text)] uppercase tracking-widest drop-shadow z-10 truncate px-2" data-i18n="biome_emerald">ZÜMRÜT VADİ</h2>

            <!-- Sağ Grup: Kristal Bakiye + Odaklan Butonu -->
            <div class="flex items-center gap-1.5 shrink-0 z-10">
                <div class="h-10 px-2.5 rounded-xl bg-[var(--surface-pill)] border border-cyan-400/40 text-xs font-mono font-black text-[var(--accent-cyan)] flex items-center gap-1 shadow-sm shrink-0">
                    <span>${Icons.crystal}</span>
                    <span id="map-crystal-balance">0</span>
                </div>
                <button id="btn-map-focus-current" title="Güncel Seviyeye Odaklan" data-i18n-title="tooltip_focus_level" class="h-10 w-10 bg-[var(--surface-pill)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-xl text-[var(--accent-gold-text)] font-black transition-transform active:scale-95 shadow-sm flex items-center justify-center cursor-pointer shrink-0">
                    ${Icons.target}
                </button>
            </div>
        </div>

        <!-- 5 Sudoku Disiplini Seçici Bar -->
        <div class="w-full mb-2 shrink-0">
            <div class="grid grid-cols-5 gap-1.5 spatial-pill-group p-1.5 rounded-2xl mb-1.5">
                <button id="map-variant-classic" data-variant="classic" class="map-variant-btn min-h-[48px] p-1.5 rounded-xl bg-[var(--surface-pill-active)] text-[var(--text-on-pill-active)] border border-[var(--accent-gold)] shadow-md flex flex-col items-center justify-center gap-1 transition-all cursor-pointer" title="Klasik" data-i18n-title="var_classic">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>
                    <span class="text-xs font-black leading-none" data-i18n="var_classic">Klasik</span>
                </button>
                <button id="map-variant-irregular" data-variant="irregular" class="map-variant-btn min-h-[48px] p-1.5 rounded-xl bg-[var(--surface-pill)] text-[var(--text-secondary)] border border-transparent hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer" title="Parçalı" data-i18n-title="var_irregular">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h6v6H4zM10 10h6v6h-6zM14 4h6v6H4z"/></svg>
                    <span class="text-xs font-bold leading-none" data-i18n="var_irregular">Parçalı</span>
                </button>
                <button id="map-variant-killer" data-variant="killer" class="map-variant-btn min-h-[48px] p-1.5 rounded-xl bg-[var(--surface-pill)] text-[var(--text-secondary)] border border-transparent hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer" title="Hesap" data-i18n-title="var_killer">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path stroke-dasharray="2 2" d="M3 3h18v18H3z"/><path d="M7 7h10L10 12l7 5H7"/></svg>
                    <span class="text-xs font-bold leading-none" data-i18n="var_killer">Hesap</span>
                </button>
                <button id="map-variant-wordoku" data-variant="wordoku" class="map-variant-btn min-h-[48px] p-1.5 rounded-xl bg-[var(--surface-pill)] text-[var(--text-secondary)] border border-transparent hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer" title="Harfli" data-i18n-title="var_wordoku">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7l-4 10h8M9 13h6"/></svg>
                    <span class="text-xs font-bold leading-none" data-i18n="var_wordoku">Harfli</span>
                </button>
                <button id="map-variant-samurai" data-variant="samurai" class="map-variant-btn min-h-[48px] p-1.5 rounded-xl bg-[var(--surface-pill)] text-[var(--text-secondary)] border border-transparent hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer" title="Samurai" data-i18n-title="var_samurai">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="8" height="8" rx="1"/><rect x="2" y="2" width="6" height="6" rx="1"/><rect x="16" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/></svg>
                    <span class="text-xs font-bold leading-none" data-i18n="var_samurai">Samurai</span>
                </button>
            </div>
            <div id="map-variant-rule-desc" class="bg-[var(--surface-pill)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--text-primary)] leading-snug shadow-inner" data-i18n="rule_classic">
                Her satır, sütun ve 3x3 karede 1-9 rakamları birer kez yer almalıdır.
            </div>
        </div>

        <!-- 3 Katmanlı Sinematik Sihirdar Hedef Kartı -->
        <div id="map-target-card" class="w-full spatial-glass-card border-2 border-[var(--border-strong)] text-[var(--text-primary)] rounded-2xl p-3 shadow-2xl flex justify-between items-center mb-1 relative overflow-hidden group">
            <img src="/assets/menu/bg_map.png" alt="Map Target Background" class="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:opacity-45 transition-opacity pointer-events-none" onerror="this.src='/assets/menu/bg_map.svg'">
            <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-app)]/90 via-[var(--bg-app)]/75 to-transparent pointer-events-none"></div>
            <div id="map-tier-progress" class="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-[var(--accent-cyan)] to-emerald-400 transition-all z-10" style="width: 10%"></div>
            <div class="text-left z-10">
                <span class="text-xs font-black uppercase text-[var(--accent-gold-text)] tracking-widest block drop-shadow-sm" data-i18n="target_hud">GÜNCEL SİHİRDAR HEDEFİ</span>
                <span id="map-target-label" class="text-sm font-black text-[var(--text-primary)] drop-shadow-md block">Level 1 • Easy</span>
            </div>
            <button id="btn-map-start-current" class="btn-3d-gold font-black px-4 py-2.5 rounded-xl text-xs active:scale-95 transition-all flex items-center gap-1.5 z-10 cursor-pointer">
                <span>${Icons.sword}</span>
                <span data-i18n="btn_play">OYNA</span>
            </button>
        </div>

        <!-- Bölge Bilgi Kartı (20 Bölge × 50 Bölüm - Koyu Biyom Gradyanı & Kırık Görsel Koruması) -->
        <div id="map-region-banner" class="w-full h-24 text-white rounded-2xl shadow-lg flex flex-col gap-1 mt-1 mb-1.5 transition-all relative overflow-hidden shrink-0 border border-[var(--border-strong)] bg-gradient-to-br from-[#0F2421] via-[#0E1729] to-[#070D19]">
            <img id="map-region-bg-img" src="" class="absolute inset-0 w-full h-full object-cover z-0 opacity-60 pointer-events-none hidden" onerror="this.style.display='none'" />
            <div class="absolute inset-0 bg-gradient-to-t from-[#0E1729]/90 to-[#0E1729]/30 z-0 pointer-events-none"></div>

            <div class="absolute inset-0 p-2.5 flex flex-col justify-between z-10">
                <div class="flex justify-between items-center text-xs">
                    <span id="map-region-badge" class="font-black text-white tracking-wider text-xs uppercase bg-black/40 px-1.5 py-0.5 rounded">Region 1 / 20</span>
                    <span id="map-region-progress-text" class="font-mono font-bold text-xs text-white bg-black/40 px-1.5 py-0.5 rounded">0 / 50 Levels</span>
                </div>
                <div class="flex justify-between items-end gap-2">
                    <div class="text-left min-w-0">
                        <h3 id="map-region-title" class="text-sm font-black text-[var(--accent-gold-bright)] leading-tight truncate drop-shadow-md">Emerald Threshold</h3>
                        <p class="text-xs text-white font-medium mt-0.5 truncate bg-black/30 px-1 py-0.5 rounded inline-block">
                            <span data-i18n="map_region_focus">Focus Technique</span>: <span id="map-region-tech" class="font-bold">Row-Column Scanning</span>
                        </p>
                    </div>
                </div>
            </div>
            <div id="map-region-progress-bar" class="absolute bottom-0 left-0 h-1.5 bg-gradient-to-r from-[var(--accent-gold)] to-white transition-all duration-300 z-20 shadow-[0_0_8px_rgba(255,215,0,0.8)]" style="width: 0%"></div>
        </div>

        <!-- Tek Satır 3'lü Taktiksel Aksiyon Çubuğu (Akademi + Yetenekler + Seviye Sınavı) -->
        <div class="grid grid-cols-3 gap-2 w-full mt-1.5 mb-1.5 z-10 shrink-0">
            <button id="btn-open-academy" class="panel-tactile rounded-xl p-2 min-h-[52px] flex flex-col items-center justify-center gap-1 border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-[var(--text-primary)] cursor-pointer active:scale-95 transition-all shadow-md group">
                <div class="w-6 h-6 rounded-lg bg-amber-500/15 text-[var(--accent-gold-text)] flex items-center justify-center group-hover:scale-110 transition-transform">
                    ${Icons.book}
                </div>
                <span class="text-xs font-black leading-none truncate max-w-full" data-i18n="academy_btn_open">Akademi</span>
            </button>

            <button id="btn-open-abilities" class="panel-tactile rounded-xl p-2 min-h-[52px] flex flex-col items-center justify-center gap-1 border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-[var(--text-primary)] cursor-pointer active:scale-95 transition-all shadow-md group">
                <div class="w-6 h-6 rounded-lg bg-cyan-500/15 text-[var(--accent-cyan)] flex items-center justify-center group-hover:scale-110 transition-transform">
                    ${Icons.zap}
                </div>
                <span class="text-xs font-black leading-none truncate max-w-full" data-i18n="abilities_btn_open">Yetenekler</span>
            </button>

            <button id="btn-map-open-placement" class="panel-tactile rounded-xl p-2 min-h-[52px] flex flex-col items-center justify-center gap-1 border border-[var(--accent-gold)]/70 bg-[var(--surface-pill-active)] text-[var(--text-on-pill-active)] shadow-md cursor-pointer active:scale-95 transition-all group">
                <div class="w-6 h-6 rounded-lg bg-[var(--accent-gold)]/25 text-[var(--accent-gold-bright)] flex items-center justify-center group-hover:scale-110 transition-transform">
                    ${Icons.target}
                </div>
                <span class="text-xs font-black leading-none truncate max-w-full" data-i18n="placement_exam_title">Seviye Sınavı</span>
            </button>
        </div>
    </div>

    <!-- Kaydırılabilir Sonsuz Patika Alanı & Yumuşak Perde Maskeleri -->
    <div class="relative flex-1 w-full overflow-hidden z-10">
        <div class="pointer-events-none absolute top-0 left-0 right-0 h-6 bg-gradient-to-b from-black/30 to-transparent z-20"></div>
        <div id="map-scroll-area" class="w-full h-full overflow-y-auto hidden-scrollbar relative z-10 pt-4 pb-28">
            <div id="map-path-container" class="w-[320px] mx-auto relative py-4">
                <!-- SVG Enerji Yolu & Dikey Taşlar Render Edilecek -->
            </div>
        </div>
        <div class="pointer-events-none absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-black/35 to-transparent z-20"></div>
    </div>
</div>
`;
