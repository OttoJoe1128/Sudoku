import { Icons, renderAvatarSVG } from '../../design/icons';

export const profileModalTemplate = `
<div id="view-profile" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[90] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell text-[var(--text-primary)] rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col relative overflow-hidden">
        <!-- Üst Başlık ve Kapat Butonu -->
        <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-2.5">
            <h3 class="text-base sm:text-lg font-black text-[var(--accent-gold-text)] flex items-center gap-2 truncate">
                <span>${Icons.user}</span>
                <span data-i18n="profile_title">Oyuncu Profili</span>
            </h3>
            <button id="close-profile" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">
                ✕
            </button>
        </div>

        <!-- 3 Katmanlı Sinematik Profil Üst Kartı (Yatay Modern Düzen) -->
        <div class="spatial-glass-card rounded-2xl p-2.5 mb-2.5 flex items-center gap-3 text-left relative overflow-hidden shrink-0">
            <img src="/assets/menu/bg_hero.png" alt="Profile Background" class="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none" onerror="this.src='/assets/menu/bg_hero.svg'">
            <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-elevated)] via-transparent to-transparent pointer-events-none"></div>

            <div id="profile-avatar-display" title="Avatar Galerisini Aç" data-i18n-title="tooltip_avatar_gallery" class="w-12 h-12 shrink-0 rounded-2xl spatial-inner-panel border border-[var(--border-strong)] flex items-center justify-center shadow-lg relative group cursor-pointer z-10 bg-[var(--bg-card)] overflow-hidden">
                ${renderAvatarSVG('av_prism', 48)}
                <span class="absolute -bottom-1 -right-1 bg-[var(--accent-gold)] text-[var(--text-on-gold)] p-0.5 rounded-full text-xs shadow border border-[var(--border-strong)] flex items-center justify-center">
                    ${Icons.pen}
                </span>
            </div>

            <div class="flex flex-col z-10 min-w-0 flex-1">
                <p id="profile-player-title" class="text-[11px] font-black text-[var(--accent-gold-text)] uppercase tracking-wider block mb-0.5 truncate">Çırak</p>
                <div class="flex items-center gap-1 mb-0.5">
                    <span id="profile-username" class="font-black text-[var(--text-primary)] text-sm sm:text-base truncate">Oyuncu</span>
                    <button id="btn-profile-edit-name" title="Kullanıcı Adını Düzenle" data-i18n-title="tooltip_edit_name" class="text-[var(--text-secondary)] hover:text-[var(--accent-gold)] p-1 rounded-lg hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer shrink-0 min-w-[36px] min-h-[36px] flex items-center justify-center">
                        ${Icons.pen}
                    </button>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                    <span id="profile-level-badge" class="btn-3d-gold text-[10px] font-black px-2 py-0.5 rounded-full whitespace-nowrap">Seviye 1</span>
                    <span id="profile-gold-badge" class="spatial-inner-panel text-[var(--accent-gold-text)] text-[10px] font-black px-2 py-0.5 rounded-full border border-[var(--border-strong)] whitespace-nowrap">100 Altın</span>
                </div>
            </div>
        </div>

        <!-- 2'li Kompakt Sekme Şeridi (#profile-tabs-bar) -->
        <div id="profile-tabs-bar" class="grid grid-cols-2 gap-1 spatial-pill-group p-1 rounded-2xl mb-2.5 shrink-0">
            <button id="profile-tab-overview" class="min-h-[38px] py-1.5 rounded-xl font-black text-xs transition-all bg-[var(--bg-card)] text-[var(--accent-gold-text)] shadow-sm cursor-pointer flex items-center justify-center" data-i18n="profile_tab_overview">İstatistikler & Rozetler</button>
            <button id="profile-tab-settings" class="min-h-[38px] py-1.5 rounded-xl font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer flex items-center justify-center" data-i18n="profile_tab_settings">Avatar & Hesap</button>
        </div>

        <!-- Modal Fixed Body / Tab Content Containers -->
        <div class="modal-fixed-body">
            <!-- Sekme 1: İstatistikler ve Rozet Vitrini -->
            <div id="profile-panel-overview" class="flex flex-col gap-2.5 w-full">
                <!-- Düello ve Oyun İstatistikleri -->
                <div>
                    <h4 class="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider mb-1.5 text-left" data-i18n="profile_stats_header">Oyun & Düello İstatistikleri</h4>
                    <div class="grid grid-cols-2 gap-2 mb-2">
                        <div class="spatial-inner-panel rounded-2xl p-2 text-center">
                            <p class="text-[10px] text-[var(--text-secondary)] font-bold uppercase" data-i18n="profile_stat_completed">Tamamlanan</p>
                            <p id="profile-stat-completed" class="text-sm font-black text-[var(--text-primary)]">0</p>
                            <p class="text-[10px] text-[var(--text-secondary)] font-medium" data-i18n="profile_stat_puzzles">Bulmaca</p>
                        </div>
                        <div class="spatial-inner-panel border-[var(--border-strong)] rounded-2xl p-2 text-center">
                            <p class="text-[10px] text-[var(--accent-gold-text)] font-bold uppercase" data-i18n="profile_stat_duel_card">Düello Karnesi</p>
                            <p id="profile-stat-duel" class="text-xs font-black text-[var(--text-primary)]">0 G / 0 M</p>
                            <div class="flex justify-between items-center text-[10px] font-black text-[var(--accent-cyan)] mt-1 px-0.5">
                                <span id="profile-stat-pvp-mmr">1000 MMR</span>
                                <span id="profile-stat-bot-mmr">1000 YZ</span>
                            </div>
                        </div>
                    </div>

                    <p id="profile-live-record" class="hidden text-xs text-center font-bold"></p>
                    <!-- Rekor Süreler Grid -->
                    <div class="grid grid-cols-3 gap-1.5">
                        <div class="bg-[var(--diff-easy-bg)] border border-[var(--diff-easy-border)] rounded-xl p-1.5 text-center">
                            <p class="text-[10px] font-bold text-[var(--diff-easy-text)]" data-i18n="diff_basit">Basit</p>
                            <p id="profile-best-basit" class="text-xs font-black text-[var(--diff-easy-text)]">--:--</p>
                        </div>
                        <div class="bg-[var(--diff-med-bg)] border border-[var(--diff-med-border)] rounded-xl p-1.5 text-center">
                            <p class="text-[10px] font-bold text-[var(--diff-med-text)]" data-i18n="diff_orta">Orta</p>
                            <p id="profile-best-orta" class="text-xs font-black text-[var(--diff-med-text)]">--:--</p>
                        </div>
                        <div class="bg-[var(--diff-hard-bg)] border border-[var(--diff-hard-border)] rounded-xl p-1.5 text-center">
                            <p class="text-[10px] font-bold text-[var(--diff-hard-text)]" data-i18n="diff_zor">Zor</p>
                            <p id="profile-best-zor" class="text-xs font-black text-[var(--diff-hard-text)]">--:--</p>
                        </div>
                    </div>
                </div>

                <!-- Rozet Vitrini -->
                <div id="profile-badges-section" class="spatial-inner-panel rounded-2xl p-2.5 flex flex-col gap-1.5">
                    <div class="flex justify-between items-center">
                        <span class="text-[11px] font-black text-[var(--text-primary)]" data-i18n="profile_badges_showcase">Rozet Vitrini</span>
                        <span id="profile-badges-count" class="text-[10px] font-bold text-[var(--accent-gold-text)]">0 / 10 Rozet</span>
                    </div>
                    <div id="profile-badges-preview" class="flex gap-2 overflow-x-auto py-1 hidden-scrollbar">
                        <!-- Son kazanılan rozetler -->
                    </div>
                    <button id="btn-profile-open-achievements" class="w-full min-h-[40px] spatial-glass-card text-[var(--text-primary)] font-bold py-1.5 rounded-xl text-xs transition-all text-center cursor-pointer flex items-center justify-center">
                        <span data-i18n="btn_view_all_badges">Tüm Rozetleri Gör ➔</span>
                    </button>
                </div>
            </div>

            <!-- Sekme 2: Avatar Seçici + Bildirimler + Hesap İşlemleri (Kendi profilimiz) -->
            <div id="profile-panel-settings" class="hidden flex-col gap-2.5 w-full">
                <div id="profile-own-controls" class="flex flex-col gap-2.5">
                    <!-- Bildirim Toggle -->
                    <div class="spatial-inner-panel rounded-2xl p-2.5 flex justify-between items-center">
                        <div class="flex items-center gap-2">
                            <span class="text-sm text-[var(--accent-gold)]">${Icons.bell}</span>
                            <div class="text-left">
                                <p class="text-xs font-black text-[var(--text-primary)]" id="profile-alerts-label" data-i18n="profile_live_alerts">Canlı Düello Bildirimleri</p>
                                <p class="text-[10px] text-[var(--text-secondary)] font-medium" data-i18n="profile_live_alerts_desc">Anlık meydan okuma istekleri al</p>
                            </div>
                        </div>
                        <label class="inline-flex items-center justify-center cursor-pointer min-w-[44px] min-h-[44px] shrink-0">
                            <input type="checkbox" aria-labelledby="profile-alerts-label" id="toggle-notifications" class="sr-only peer">
                            <div class="relative w-10 h-6 bg-[var(--text-secondary)] border border-[var(--border-subtle)] peer-focus:outline-none rounded-full peer transition-colors peer-checked:bg-[var(--accent-gold)] peer-checked:border-[var(--accent-gold-bright)] after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-[18px] after:w-[18px] after:shadow-sm after:transition-transform peer-checked:after:translate-x-4"></div>
                        </label>
                    </div>

                    <section class="spatial-inner-panel flex flex-col gap-2 text-xs leading-relaxed">
                        <h4 class="font-black" data-i18n="privacy_title"></h4>
                        <a class="flex items-center underline min-h-[44px]" href="/privacy.html" data-i18n="privacy_link"></a>
                        <label class="flex items-center gap-3 min-h-[44px]"><input class="w-5 h-5 shrink-0" type="checkbox" data-pref="metrics"><span data-i18n="metrics_consent"></span></label>
                        <label id="privacy-diagnostics" class="hidden items-center gap-3 min-h-[44px]"><input class="w-5 h-5 shrink-0" type="checkbox" data-pref="diagnostics"><span data-i18n="diagnostics_consent"></span></label>
                        <button id="privacy-ads" class="hidden min-h-[44px] font-bold" data-i18n="ads_privacy"></button>
                        <div id="feedback-area" class="hidden">
                            <p class="font-bold" data-i18n="feedback_question"></p>
                            <div class="grid grid-cols-2 gap-1">
                                <button class="rounded-xl spatial-inner-panel" data-feedback="difficulty" data-i18n="feedback_difficulty"></button>
                                <button class="rounded-xl spatial-inner-panel" data-feedback="controls" data-i18n="feedback_controls"></button>
                                <button class="rounded-xl spatial-inner-panel" data-feedback="ads" data-i18n="feedback_ads"></button>
                                <button class="rounded-xl spatial-inner-panel" data-feedback="performance" data-i18n="feedback_performance"></button>
                            </div>
                        </div>
                    </section>
                    <!-- Avatar Seçici -->
                    <div class="spatial-inner-panel rounded-2xl p-2.5 text-left">
                        <div class="flex justify-between items-center mb-1.5">
                            <p class="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider" data-i18n="profile_avatar_select">Avatar Seç</p>
                            <button id="btn-open-avatar-gallery" class="text-xs min-h-[36px] px-1 font-black text-[var(--accent-gold-text)] hover:underline flex items-center gap-0.5 cursor-pointer">
                                <span data-i18n="btn_view_all">Tümünü Gör ➔</span>
                            </button>
                        </div>
                        <div id="profile-avatar-selector" class="grid grid-cols-4 gap-2">
                            <!-- 8 İllüstrasyonlu Önizleme Avatarları -->
                        </div>
                    </div>

                    <!-- Hesap & Bulut Yedekleme Bölümü -->
                    <div id="profile-account-section" class="spatial-inner-panel rounded-2xl p-2.5 flex flex-col gap-2 text-left">
                        <p class="text-[10px] font-black text-[var(--accent-gold-text)] uppercase tracking-wider block" data-i18n="auth_section_title">Hesap & Bulut Yedekleme</p>
                        <p id="profile-auth-status" class="text-xs font-extrabold text-[var(--text-primary)]">Misafir Modu (Yalnızca bu cihaz)</p>

                        <button id="btn-profile-open-auth" class="w-full min-h-[42px] btn-3d-gold font-black py-2 rounded-xl text-xs active:scale-95 transition-all cursor-pointer flex items-center justify-center">
                            <span data-i18n="auth_btn_open_modal">E-posta ile Giriş / Kayıt</span>
                        </button>

                        <button id="btn-profile-logout" class="hidden w-full min-h-[42px] spatial-glass-card text-[var(--text-primary)] font-bold py-2 rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center">
                            <span data-i18n="auth_btn_logout">Çıkış Yap</span>
                        </button>

                        <button id="btn-profile-delete-account" class="hidden w-full min-h-[44px] bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-500/50 font-black py-2 rounded-xl text-xs active:scale-95 transition-all cursor-pointer flex items-center justify-center">
                            <span data-i18n="auth_btn_delete">Hesabı Kalıcı Olarak Sil</span>
                        </button>
                    </div>
                </div>
            </div>

            <!-- Başka Bir Oyuncunun Profili İçin Düello İsteği Butonu -->
            <div id="profile-other-controls" class="hidden w-full mt-auto pt-2">
                <button id="btn-challenge-player" class="w-full min-h-[46px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-2 cursor-pointer">
                    <span>${Icons.sword}</span>
                    <span data-i18n="btn_challenge_player">Bu Oyuncuya Düello İsteği Gönder</span>
                </button>
            </div>
        </div>
    </div>
</div>

<!-- Avatar Galerisi Modalı -->
<div id="avatar-gallery-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[95] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell text-[var(--text-primary)] rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col relative">
        <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-3">
            <h3 class="text-base sm:text-lg font-black text-[var(--accent-gold-text)] flex items-center gap-2 truncate">
                <span>${Icons.user}</span>
                <span data-i18n="profile_avatar_select">Avatar Seç</span>
            </h3>
            <button id="close-avatar-gallery" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">✕</button>
        </div>
        <div class="modal-fixed-body">
            <div id="avatar-gallery-grid" class="grid grid-cols-4 gap-2 py-1 modal-scroll-list pr-1">
                <!-- 16 İllüstrasyonlu Avatar Render Edilecek -->
            </div>
        </div>
    </div>
</div>
`;