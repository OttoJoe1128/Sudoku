import { Icons } from '../../design/icons';

export const matchModalTemplate = `
<!-- Eşleşme Arama Modalı (Spatial Glass & Kompakt Düello Vitrini) -->
<div id="match-search-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[110] p-2.5 sm:p-4">
    <div class="spatial-modal-shell rounded-3xl w-full max-w-sm max-h-[92vh] overflow-y-auto hidden-scrollbar text-[var(--text-primary)] flex flex-col relative">
        <!-- Sabit Üst Başlık Katmanı (shrink-0) -->
        <div class="relative shrink-0 px-4 pt-3 pb-2.5 border-b border-[var(--border-subtle)] overflow-hidden rounded-t-3xl bg-[var(--glass-elevated)]">
            <img src="/assets/ui/backgrounds/bg_arena.webp" alt="Arena Background" class="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none" onerror="this.onerror=null; this.src='/assets/menu/bg_arena.png';">
            <div class="absolute inset-0 spatial-vignette-vertical pointer-events-none"></div>
            <button id="close-match-search" class="absolute top-2.5 right-3 spatial-close-btn rounded-full w-9 h-9 min-w-[36px] min-h-[36px] flex items-center justify-center text-xs font-bold z-20 cursor-pointer active:scale-95 transition-transform text-[var(--text-primary)]">✕</button>

            <div class="relative z-10 flex flex-col pr-8 sm:pr-0">
                <div class="flex items-center gap-2 mb-0.5">
                    <img src="/logo.png" alt="Arena" class="w-8 h-8 rounded-xl object-contain shrink-0">
                    <h3 class="text-base font-black text-[var(--accent-gold-bright)] leading-none" data-i18n="arena_modal_title">Düello Arenası</h3>
                    <button id="btn-arena-info" title="Puan & Ödül Bilgisi" data-i18n-title="tooltip_info_rewards" class="text-[var(--accent-gold)] spatial-inner-panel p-1 rounded-lg border border-[var(--border-strong)] text-xs font-black transition-transform active:scale-95 cursor-pointer min-w-[32px] min-h-[32px] flex items-center justify-center shrink-0">
                        ${Icons.info}
                    </button>
                </div>
                <p class="text-[10px] text-[var(--text-secondary)] font-medium leading-tight text-left" data-i18n="arena_modal_desc">Canlı oyuncularla yarış veya YZ Karakterlere meydan oku!</p>
            </div>
        </div>

        <!-- Kaydırılabilir Orta İçerik Gövdesi -->
        <div class="px-3.5 pt-2.5 pb-4 space-y-2.5 flex flex-col">
            <!-- Disiplin Seçimi (5 Sembol) -->
            <div class="w-full">
                <p class="text-[11px] font-black text-[var(--text-secondary)] uppercase tracking-wider text-left mb-1 flex justify-between items-center">
                    <span data-i18n="select_discipline">Oyun Disiplini</span>
                    <span id="arena-variant-multiplier-badge" class="text-[var(--accent-gold-bright)] font-bold">1.0x Pts</span>
                </p>
                <div class="grid grid-cols-5 gap-1 spatial-pill-group p-1 rounded-xl mb-1 relative z-10">
                    <button id="arena-variant-classic" data-variant="classic" class="arena-variant-btn min-h-[40px] p-1 rounded-lg bg-[var(--bg-card)] text-[var(--accent-gold-text)] border border-[var(--border-strong)] shadow-sm flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform shrink-0 cursor-pointer" title="Klasik Sudoku" data-i18n-title="var_classic_full">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>
                        <span class="relative z-10 text-[10px] font-black leading-none" data-i18n="var_classic">Klasik</span>
                    </button>
                    <button id="arena-variant-irregular" data-variant="irregular" class="arena-variant-btn min-h-[40px] p-1 rounded-lg bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/50 flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform shrink-0 cursor-pointer" title="Parçalı Sudoku" data-i18n-title="var_irregular_full">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h6v6H4zM10 10h6v6h-6zM14 4h6v6H4z"/></svg>
                        <span class="relative z-10 text-[10px] font-bold leading-none" data-i18n="var_irregular">Parçalı</span>
                    </button>
                    <button id="arena-variant-killer" data-variant="killer" class="arena-variant-btn min-h-[40px] p-1 rounded-lg bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/50 flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform shrink-0 cursor-pointer" title="Hesap Sudoku" data-i18n-title="var_killer_full">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path stroke-dasharray="2 2" d="M3 3h18v18H3z"/><path d="M7 7h10L10 12l7 5H7"/></svg>
                        <span class="relative z-10 text-[10px] font-bold leading-none" data-i18n="var_killer">Hesap</span>
                    </button>
                    <button id="arena-variant-wordoku" data-variant="wordoku" class="arena-variant-btn min-h-[40px] p-1 rounded-lg bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/50 flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform shrink-0 cursor-pointer" title="Harfli Sudoku" data-i18n-title="var_wordoku_full">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7l-4 10h8M9 13h6"/></svg>
                        <span class="relative z-10 text-[10px] font-bold leading-none" data-i18n="var_wordoku">Harfli</span>
                    </button>
                    <button id="arena-variant-samurai" data-variant="samurai" class="arena-variant-btn min-h-[40px] p-1 rounded-lg bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/50 flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform shrink-0 cursor-pointer" title="Samurai 5-Grid" data-i18n-title="var_samurai_full">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="8" height="8" rx="1"/><rect x="2" y="2" width="6" height="6" rx="1"/><rect x="16" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/></svg>
                        <span class="relative z-10 text-[10px] font-bold leading-none" data-i18n="var_samurai">Samurai</span>
                    </button>
                </div>
                <!-- Sade Kural Açıklama Şeridi -->
                <div id="arena-variant-rule-desc" class="spatial-inner-panel rounded-xl px-2.5 py-1.5 text-left text-[11px] font-medium text-[var(--text-primary)] leading-tight" data-i18n="rule_classic">
                    Her satır, sütun ve 3x3 karede 1-9 rakamları birer kez yer almalıdır.
                </div>
            </div>

            <!-- Süre & Zorluk Birleşik Ayar Grubu -->
            <div class="w-full spatial-inner-panel rounded-2xl p-2 space-y-2 border border-[var(--border-subtle)]">
                <!-- Süre Modu -->
                <div>
                    <p class="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider text-left mb-1" data-i18n="select_time_mode">Süre Modu</p>
                    <div class="flex gap-1 p-0.5 spatial-pill-group rounded-xl">
                        <button id="btn-match-time-3m" data-time="180" class="match-time-btn flex-1 min-h-[40px] py-1 rounded-lg font-black text-xs transition-all bg-[var(--bg-card)] text-[var(--accent-gold-text)] border border-[var(--border-strong)] shadow-sm flex items-center justify-center gap-1 cursor-pointer">
                            <span>${Icons.zap}</span>
                            <span data-i18n="time_3m">3 Dk</span>
                        </button>
                        <button id="btn-match-time-7m" data-time="420" class="match-time-btn flex-1 min-h-[40px] py-1 rounded-lg font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent bg-transparent flex items-center justify-center gap-1 cursor-pointer">
                            <span>${Icons.timer}</span>
                            <span data-i18n="time_7m">7 Dk</span>
                        </button>
                        <button id="btn-match-time-no-limit" data-time="0" class="match-time-btn flex-1 min-h-[40px] py-1 rounded-lg font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent bg-transparent flex items-center justify-center gap-1 cursor-pointer">
                            <span>${Icons.infinity}</span>
                            <span data-i18n="time_unlimited">Süresiz</span>
                        </button>
                    </div>
                </div>

                <!-- Zorluk Seviyesi -->
                <div>
                    <p class="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider text-left mb-1" data-i18n="diff_level_label">Zorluk Seviyesi</p>
                    <div class="flex gap-1 p-0.5 spatial-pill-group rounded-xl">
                        <button id="btn-diff-basit" data-diff="basit" class="arena-diff-btn flex-1 min-h-[40px] py-1 rounded-lg font-black text-xs transition-all bg-emerald-600 text-white shadow-sm cursor-pointer flex items-center justify-center">
                            <span data-i18n="diff_basit">Basit</span>
                        </button>
                        <button id="btn-diff-orta" data-diff="orta" class="arena-diff-btn flex-1 min-h-[40px] py-1 rounded-lg font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent bg-transparent cursor-pointer flex items-center justify-center">
                            <span data-i18n="diff_orta">Orta</span>
                        </button>
                        <button id="btn-diff-zor" data-diff="zor" class="arena-diff-btn flex-1 min-h-[40px] py-1 rounded-lg font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent bg-transparent cursor-pointer flex items-center justify-center">
                            <span data-i18n="diff_zor">Zor</span>
                        </button>
                    </div>
                </div>
            </div>

            <!-- İkili Ana Sekme: Canlı Oyuncu Lobisi vs. Yapay Zekâ Botları -->
            <div class="flex gap-1 p-1 spatial-pill-group rounded-2xl w-full">
                <button id="tab-arena-lobby" class="flex-1 min-h-[42px] py-1.5 rounded-xl font-black text-xs transition-all bg-[var(--bg-card)] text-[var(--accent-gold-text)] border border-[var(--border-strong)] shadow-sm flex items-center justify-center gap-1.5 cursor-pointer">
                    <span>${Icons.user}</span>
                    <span data-i18n="tab_player_lobby">Oyuncu Lobisi</span>
                </button>
                <button id="tab-arena-bots" class="flex-1 min-h-[42px] py-1.5 rounded-xl font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent flex items-center justify-center gap-1.5 cursor-pointer">
                    <span>${Icons.bot}</span>
                    <span data-i18n="tab_ai_rivals">YZ Rakipler</span>
                </button>
            </div>

            <!-- SEKME 1: CANLI OYUNCU LOBİSİ -->
            <div id="section-arena-lobby" class="w-full flex flex-col gap-1.5">
                <div class="relative w-full">
                    <input id="arena-lobby-search" type="search" placeholder="Oyuncu ara..." data-i18n-placeholder="arena_lobby_search_placeholder" class="w-full min-h-[38px] px-3 py-1.5 rounded-xl spatial-inner-panel border border-[var(--border-subtle)] focus:border-[var(--accent-gold)] outline-none text-xs font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70" autocomplete="off" />
                </div>
                <div id="lobby-players-list" class="flex flex-col gap-1.5 max-h-[260px] overflow-y-auto hidden-scrollbar pr-0.5">
                    <!-- Canlı Oyuncular Render Edilecek -->
                </div>
                <button id="btn-quick-online-match" class="w-full min-h-[42px] btn-3d-gold font-black py-2 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-2 mt-0.5 cursor-pointer">
                    <span>${Icons.dice}</span>
                    <span data-i18n="btn_quick_online">Rastgele Çevrimiçi Rakip Ara</span>
                </button>
            </div>

            <!-- SEKME 2: YAPAY ZEKÂ BOT RAKİPLERİ -->
            <div id="section-arena-bots" class="hidden w-full flex-col gap-1.5">
                <div id="bot-characters-list" class="flex flex-col gap-1.5 max-h-[260px] overflow-y-auto hidden-scrollbar pr-0.5">
                    <!-- Bot Kartları Render Edilecek -->
                </div>
            </div>

            <!-- Arama Durum Göstergesi -->
            <div id="match-search-status-box" class="hidden flex-col items-center gap-2 py-2.5 spatial-inner-panel border-[var(--border-strong)] rounded-2xl mt-1.5">
                <div class="w-5 h-5 border-2 border-[var(--accent-gold)] border-t-transparent rounded-full animate-spin"></div>
                <p id="match-search-status-text" class="text-xs font-bold text-[var(--accent-gold)] animate-pulse" data-i18n="match_searching">Searching open matches...</p>
            </div>
        </div>
    </div>
</div>

<!-- Düello Çıkış Onay Modalı -->
<div id="duel-exit-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[120] p-4">
    <div class="spatial-modal-shell max-h-[85vh] overflow-y-auto text-[var(--text-primary)] rounded-t-3xl sm:rounded-3xl p-6 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 text-center relative overflow-hidden">
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-44 h-12 bg-rose-500/20 blur-xl pointer-events-none"></div>
        <div class="w-14 h-14 bg-rose-950/60 border border-rose-500/50 text-rose-400 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-3 shadow-inner relative z-10">
            ${Icons.info}
        </div>
        <h3 class="text-xl font-black text-[var(--text-primary)] mb-1 relative z-10" data-i18n="duel_exit_title">Düellodan Çekiliyor Musunuz?</h3>
        <p class="text-xs font-medium text-[var(--text-secondary)] mb-5 leading-relaxed relative z-10" data-i18n="duel_exit_desc">
            Maç henüz bitmedi. Çekilmeniz durumunda kasanızdan ceza olarak 50 Altın düşülecektir.
        </p>

        <div class="flex flex-col gap-2.5 w-full relative z-10">
            <button id="btn-confirm-duel-exit" class="w-full min-h-[48px] bg-gradient-to-b from-rose-500 to-rose-700 hover:brightness-110 text-white font-black py-3.5 rounded-2xl shadow-lg active:scale-95 transition-all text-xs tracking-wide cursor-pointer flex items-center justify-center">
                <span data-i18n="btn_forfeit_confirm">Çekil (-50)</span>
            </button>
            <button id="btn-cancel-duel-exit" class="w-full min-h-[48px] spatial-inner-panel hover:border-[var(--border-strong)] text-[var(--text-primary)] font-bold py-3 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
                <span data-i18n="btn_return_match">Maça Dön</span>
            </button>
        </div>
    </div>
</div>

<!-- Geçmiş Bölüm Çıkış Onay Modalı -->
<div id="past-level-exit-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center p-4 z-[95]">
    <div class="spatial-modal-shell max-h-[88vh] rounded-3xl w-full max-w-sm p-6 text-center relative overflow-hidden">
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-44 h-12 bg-amber-500/20 blur-xl pointer-events-none"></div>
        <div class="w-14 h-14 bg-amber-950/60 border border-amber-500/50 text-amber-400 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-3 shadow-inner relative z-10">
            ${Icons.info}
        </div>
        <h3 class="text-xl font-black text-[var(--text-primary)] mb-1 relative z-10" data-i18n="past_exit_title">Geçmiş Bölümden Çıkılsın mı?</h3>
        <p class="text-xs font-medium text-[var(--text-secondary)] mb-5 leading-relaxed relative z-10" data-i18n="past_exit_desc">
            Geçmiş harita bölümleri yarım oyun olarak kaydedilmez. Şimdi çıkarsan bu bölümdeki ilerlemen sıfırlanır ve tekrar girdiğinde baştan başlarsın.
        </p>

        <div class="flex flex-col gap-2.5 w-full relative z-10">
            <button id="btn-confirm-past-exit" class="w-full min-h-[48px] bg-gradient-to-b from-rose-500 to-rose-700 hover:brightness-110 text-white font-black py-3.5 rounded-2xl shadow-lg active:scale-95 transition-all text-xs tracking-wide cursor-pointer flex items-center justify-center">
                <span data-i18n="past_exit_confirm">Sıfırla ve Çık</span>
            </button>
            <button id="btn-cancel-past-exit" class="w-full min-h-[48px] spatial-inner-panel hover:border-[var(--border-strong)] text-[var(--text-primary)] font-bold py-3 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
                <span data-i18n="past_exit_cancel">Oynamaya Devam Et</span>
            </button>
        </div>
    </div>
</div>

<!-- Düello Sonuç Modalı -->
<div id="match-result-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[115] p-4">
    <div class="spatial-modal-shell max-h-[85vh] overflow-y-auto text-[var(--text-primary)] rounded-t-3xl sm:rounded-3xl p-6 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 flex flex-col items-center text-center relative overflow-hidden">
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-[var(--accent-gold)]/25 blur-xl pointer-events-none"></div>
        <div class="absolute inset-0 pointer-events-none z-0 overflow-hidden">
            <div class="confetti-piece left-[10%] bg-emerald-400" style="animation-delay: 0s;"></div>
            <div class="confetti-piece left-[30%] bg-amber-400" style="animation-delay: 0.2s;"></div>
            <div class="confetti-piece left-[50%] bg-rose-400" style="animation-delay: 0.4s;"></div>
            <div class="confetti-piece left-[70%] bg-cyan-400" style="animation-delay: 0.1s;"></div>
            <div class="confetti-piece left-[90%] bg-purple-400" style="animation-delay: 0.3s;"></div>
        </div>

        <div id="match-result-icon" class="text-4xl mb-2 animate-pop-in text-[var(--accent-gold-text)] relative z-10">${Icons.trophy}</div>
        <h3 id="match-result-title" class="text-2xl font-black animate-pop-in text-[var(--accent-gold-text)] mb-1 relative z-10" data-i18n="match_result_win">DÜELLO ZAFERİ!</h3>
        <p id="match-result-subtitle" class="text-xs font-bold text-[var(--text-secondary)] mb-4 relative z-10" data-i18n="match_result_sub">Rakibinizi geride bırakarak maçı kazandınız!</p>

        <div class="w-full spatial-inner-panel rounded-2xl p-4 flex justify-around items-center mb-4 relative z-10">
            <div>
                <p class="text-xs text-[var(--text-secondary)] font-bold uppercase" data-i18n="label_time">Süre</p>
                <p id="match-result-time" class="text-sm font-black text-[var(--text-primary)]">02:30</p>
            </div>
            <div class="w-[1px] h-8 bg-[var(--border-subtle)]"></div>
            <div>
                <p class="text-xs text-[var(--text-secondary)] font-bold uppercase" data-i18n="label_errors">Hata</p>
                <p id="match-result-errors" class="text-sm font-black text-[var(--text-primary)]">0 / 3</p>
            </div>
            <div class="w-[1px] h-8 bg-[var(--border-subtle)]"></div>
            <div>
                <p class="text-xs text-[var(--text-secondary)] font-bold uppercase" data-i18n="label_reward">Ödül</p>
                <p id="match-result-reward" class="text-sm font-black text-[var(--accent-gold-text)]">+50 🪙</p>
            </div>
        </div>

        <div class="flex flex-col gap-2.5 w-full relative z-10">
            <button id="btn-return-arena" class="w-full min-h-[48px] btn-3d-gold font-black py-3.5 rounded-2xl active:scale-95 transition-all text-sm cursor-pointer flex items-center justify-center">
                <span data-i18n="btn_return_arena">Düello Arenasına Dön ⚔️</span>
            </button>
            <button id="btn-close-match-result" class="w-full min-h-[48px] spatial-inner-panel hover:border-[var(--border-strong)] text-[var(--text-primary)] font-bold py-3 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
                <span data-i18n="btn_back_main_menu">Ana Menüye Dön</span>
            </button>
        </div>
    </div>
</div>
`;
