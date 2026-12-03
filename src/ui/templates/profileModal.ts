import { Icons, renderAvatarSVG } from '../../design/icons';

export const profileModalTemplate = `
<div id="view-profile" class="absolute inset-0 spatial-modal-backdrop hidden flex-col items-center justify-end sm:justify-center z-[70] sm:p-4">
    <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto text-[var(--text-primary)] drop-shadow-md rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col relative overflow-y-auto hidden-scrollbar">
        <!-- Üst Başlık ve Kapat Butonu -->
        <div class="flex justify-between items-center mb-3 border-b border-[var(--border-subtle)] pb-2.5 shrink-0 gap-2">
            <h3 class="text-lg font-black text-[var(--accent-gold-text)] flex items-center gap-2 drop-shadow">
                <span>${Icons.user}</span>
                <span data-i18n="profile_title">Oyuncu Profili</span>
            </h3>
            <button id="close-profile" class="spatial-close-btn rounded-full w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">
                ✕
            </button>
        </div>

        <!-- 3 Katmanlı Sinematik Profil Üst Kartı (Yatay Modern Düzen) -->
        <div class="spatial-glass-card rounded-2xl p-3 mb-3 flex items-center gap-3.5 text-left relative overflow-hidden shrink-0">
            <img src="/assets/menu/bg_hero.png" alt="Profile Background" class="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none" onerror="this.src='/assets/menu/bg_hero.svg'">
            <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-elevated)] via-transparent to-transparent pointer-events-none"></div>

            <div id="profile-avatar-display" title="Avatar Galerisini Aç" data-i18n-title="tooltip_avatar_gallery" class="w-14 h-14 shrink-0 rounded-2xl spatial-inner-panel border border-[var(--border-strong)] flex items-center justify-center shadow-lg relative group cursor-pointer z-10 bg-[var(--bg-card)] overflow-hidden">
                ${renderAvatarSVG('av_prism', 56)}
                <span class="absolute -bottom-1 -right-1 bg-[var(--accent-gold)] text-[var(--text-on-gold)] p-1 rounded-full text-xs shadow border border-[var(--border-strong)] flex items-center justify-center">
                    ${Icons.pen}
                </span>
            </div>

            <div class="flex flex-col z-10 min-w-0 flex-1">
                <p id="profile-player-title" class="text-xs font-black text-[var(--accent-gold-text)] uppercase tracking-wider block mb-0.5 truncate drop-shadow-sm">Çırak</p>
                <div class="flex items-center gap-1.5 mb-1">
                    <span id="profile-username" class="font-black text-[var(--text-primary)] drop-shadow-md text-base drop-shadow truncate">Oyuncu</span>
                    <button id="btn-profile-edit-name" title="Kullanıcı Adını Düzenle" data-i18n-title="tooltip_edit_name" class="text-[var(--text-secondary)] drop-shadow hover:text-[var(--accent-gold)] p-1 rounded-lg hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center">
                        ${Icons.pen}
                    </button>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                    <span id="profile-level-badge" class="btn-3d-gold text-xs font-black px-2 py-0.5 rounded-full whitespace-nowrap">Seviye 1</span>
                    <span id="profile-gold-badge" class="spatial-inner-panel text-[var(--accent-gold-text)] text-xs font-black px-2 py-0.5 rounded-full border border-[var(--border-strong)] whitespace-nowrap">100 Altın</span>
                </div>
            </div>
        </div>

        <!-- Düello ve Oyun İstatistikleri -->
        <div class="mb-3">
            <h4 class="text-xs font-black text-[var(--text-secondary)] drop-shadow uppercase tracking-wider mb-2 text-left" data-i18n="profile_stats_header">Oyun & Düello İstatistikleri</h4>
            <div class="grid grid-cols-2 gap-2 mb-2">
                <div class="spatial-inner-panel rounded-2xl p-2.5 text-center">
                    <p class="text-xs text-[var(--text-secondary)] drop-shadow font-bold uppercase" data-i18n="profile_stat_completed">Tamamlanan</p>
                    <p id="profile-stat-completed" class="text-base font-black text-[var(--text-primary)] drop-shadow-md">0</p>
                    <p class="text-xs text-[var(--text-secondary)] drop-shadow font-medium" data-i18n="profile_stat_puzzles">Bulmaca</p>
                </div>
                <div class="spatial-inner-panel border-[var(--border-strong)] rounded-2xl p-2.5 text-center">
                    <p class="text-xs text-[var(--accent-gold-text)] font-bold uppercase" data-i18n="profile_stat_duel_card">Düello Karnesi</p>
                    <p id="profile-stat-duel" class="text-xs font-black text-[var(--text-primary)] drop-shadow-md">0 G / 0 M</p>
                    <div class="flex justify-between items-center text-xs font-black text-[var(--accent-cyan)] mt-1 px-0.5">
                        <span id="profile-stat-pvp-mmr">1000 MMR</span>
                        <span id="profile-stat-bot-mmr">1000 YZ</span>
                    </div>
                </div>
            </div>

            <!-- Rekor Süreler Grid -->
            <div class="grid grid-cols-3 gap-1.5">
                <div class="bg-[var(--diff-easy-bg)] border border-[var(--diff-easy-border)] rounded-xl p-2 text-center">
                    <p class="text-xs font-bold text-[var(--diff-easy-text)]" data-i18n="diff_basit">Basit</p>
                    <p id="profile-best-basit" class="text-xs font-black text-[var(--diff-easy-text)]">--:--</p>
                </div>
                <div class="bg-[var(--diff-med-bg)] border border-[var(--diff-med-border)] rounded-xl p-2 text-center">
                    <p class="text-xs font-bold text-[var(--diff-med-text)]" data-i18n="diff_orta">Orta</p>
                    <p id="profile-best-orta" class="text-xs font-black text-[var(--diff-med-text)]">--:--</p>
                </div>
                <div class="bg-[var(--diff-hard-bg)] border border-[var(--diff-hard-border)] rounded-xl p-2 text-center">
                    <p class="text-xs font-bold text-[var(--diff-hard-text)]" data-i18n="diff_zor">Zor</p>
                    <p id="profile-best-zor" class="text-xs font-black text-[var(--diff-hard-text)]">--:--</p>
                </div>
            </div>
        </div>

        <!-- Rozet Vitrini -->
        <div id="profile-badges-section" class="spatial-inner-panel rounded-2xl p-3 mb-3 flex flex-col gap-2">
            <div class="flex justify-between items-center">
                <span class="text-xs font-black text-[var(--text-primary)] drop-shadow-md" data-i18n="profile_badges_showcase">Rozet Vitrini</span>
                <span id="profile-badges-count" class="text-xs font-bold text-[var(--accent-gold-text)]">0 / 10 Rozet</span>
            </div>
            <div id="profile-badges-preview" class="flex gap-2 overflow-x-auto py-1 hidden-scrollbar">
                <!-- Son kazanılan rozetler -->
            </div>
            <button id="btn-profile-open-achievements" class="w-full min-h-[48px] spatial-glass-card text-[var(--text-primary)] drop-shadow-md font-bold py-2 rounded-xl text-xs transition-all text-center cursor-pointer flex items-center justify-center">
                <span data-i18n="btn_view_all_badges">Tüm Rozetleri Gör ➔</span>
            </button>
        </div>

        <!-- Kendi Profilimiz İçin Kontroller (Avatar Seçimi + Bildirimler) -->
        <div id="profile-own-controls" class="flex flex-col gap-2.5 mb-1">
            <!-- Avatar Seçici -->
            <div class="spatial-inner-panel rounded-2xl p-3 text-left">
                <div class="flex justify-between items-center mb-2">
                    <p class="text-xs font-black text-[var(--text-secondary)] drop-shadow uppercase tracking-wider" data-i18n="profile_avatar_select">Avatar Seç</p>
                    <button id="btn-open-avatar-gallery" class="text-xs min-h-[44px] px-2 font-black text-[var(--accent-gold-text)] hover:underline flex items-center gap-0.5 cursor-pointer">
                        <span data-i18n="btn_view_all">Tümünü Gör ➔</span>
                    </button>
                </div>
                <div id="profile-avatar-selector" class="grid grid-cols-4 gap-2">
                    <!-- 8 İllüstrasyonlu Önizleme Avatarları -->
                </div>
            </div>

            <!-- Bildirim Toggle -->
            <div class="spatial-inner-panel rounded-2xl p-3 flex justify-between items-center">
                <div class="flex items-center gap-2">
                    <span class="text-base text-[var(--accent-gold)]">${Icons.bell}</span>
                    <div class="text-left">
                        <p class="text-xs font-black text-[var(--text-primary)] drop-shadow-md" data-i18n="profile_live_alerts">Canlı Düello Bildirimleri</p>
                        <p class="text-xs text-[var(--text-secondary)] drop-shadow font-medium" data-i18n="profile_live_alerts_desc">Anlık meydan okuma istekleri al</p>
                    </div>
                </div>
                <label class="relative inline-flex items-center cursor-pointer min-w-[48px] min-h-[48px]">
                    <input type="checkbox" id="toggle-notifications" class="sr-only peer">
                    <div class="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--accent-gold)]"></div>
                </label>
            </div>

            <!-- Hesap & Bulut Yedekleme Bölümü -->
            <div id="profile-account-section" class="spatial-inner-panel rounded-2xl p-3 flex flex-col gap-2 text-left">
                <p class="text-xs font-black text-[var(--accent-gold-text)] uppercase tracking-wider block" data-i18n="auth_section_title">Hesap & Bulut Yedekleme</p>
                <p id="profile-auth-status" class="text-xs font-extrabold text-[var(--text-primary)] drop-shadow-md" data-i18n="auth_status_guest">Misafir Modu (Yalnızca bu cihaz)</p>

                <button id="btn-profile-open-auth" class="w-full min-h-[48px] btn-3d-gold font-black py-2.5 rounded-xl text-xs active:scale-95 transition-all cursor-pointer flex items-center justify-center">
                    <span data-i18n="auth_btn_open_modal">E-posta ile Giriş / Kayıt</span>
                </button>

                <button id="btn-profile-logout" class="hidden w-full min-h-[48px] spatial-glass-card text-[var(--text-primary)] drop-shadow-md font-bold py-2 rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center">
                    <span data-i18n="auth_btn_logout">Çıkış Yap</span>
                </button>

                <button id="btn-profile-delete-account" class="hidden w-full min-h-[48px] bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-500/50 font-black py-2 rounded-xl text-xs active:scale-95 transition-all cursor-pointer flex items-center justify-center">
                    <span data-i18n="auth_btn_delete">Hesabı Kalıcı Olarak Sil</span>
                </button>
            </div>
        </div>

        <!-- Başka Bir Oyuncunun Profili İçin Düello İsteği Butonu -->
        <div id="profile-other-controls" class="hidden w-full">
            <button id="btn-challenge-player" class="w-full min-h-[48px] btn-3d-gold font-black py-3 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-2 cursor-pointer">
                <span>${Icons.sword}</span>
                <span data-i18n="btn_challenge_player">Bu Oyuncuya Düello İsteği Gönder</span>
            </button>
        </div>
    </div>
</div>

<!-- Avatar Galerisi Modalı -->
<div id="avatar-gallery-modal" class="absolute inset-0 spatial-modal-backdrop hidden flex-col items-center justify-end sm:justify-center z-[80] sm:p-4">
    <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto text-[var(--text-primary)] drop-shadow-md rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col relative">
        <div class="flex justify-between items-center mb-3 pb-2 border-b border-[var(--border-subtle)] shrink-0 gap-2">
            <h3 class="text-base font-black text-[var(--accent-gold-text)] flex items-center gap-2">
                <span>${Icons.user}</span>
                <span data-i18n="profile_avatar_select">Avatar Seç</span>
            </h3>
            <button id="close-avatar-gallery" class="spatial-close-btn rounded-full w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">✕</button>
        </div>
        <div id="avatar-gallery-grid" class="grid grid-cols-3 gap-2.5 overflow-y-auto hidden-scrollbar py-1">
            <!-- İllüstrasyonlu Avatarlar Render Edilecek -->
        </div>
    </div>
</div>
`;