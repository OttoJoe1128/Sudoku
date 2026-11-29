import re

with open("src/ui/components/menu/HeaderStatusMatrix.ts", "r") as f:
    content = f.read()

# Fix avatar box replacing the logo image
content = re.sub(
    r'<img src="/logo\.png".*?onerror=".*?">',
    '<div id="menu-avatar-box" class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg shadow-sm border border-[var(--border-strong)] flex items-center justify-center bg-[var(--bg-elevated)] overflow-hidden shrink-0"></div>',
    content,
    flags=re.DOTALL
)

with open("src/ui/components/menu/HeaderStatusMatrix.ts", "w") as f:
    f.write(content)

with open("src/ui/templates/profileModal.ts", "r") as f:
    profile_content = f.read()

# Refactor the top card of the profile modal
old_profile_card = """        <!-- 3 Katmanlı Sinematik Profil Üst Kartı -->
        <div class="spatial-glass-card rounded-2xl p-4 mb-3 flex flex-col items-center text-center relative overflow-hidden">
            <img src="/assets/menu/bg_hero.png" alt="Profile Background" class="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none" onerror="this.src='/assets/menu/bg_hero.svg'">
            <div class="absolute inset-0 spatial-vignette-vertical pointer-events-none"></div>

            <div id="profile-avatar-display" title="Avatar Galerisini Aç" data-i18n-title="tooltip_avatar_gallery" class="w-16 h-16 rounded-2xl spatial-inner-panel border-2 border-[var(--border-strong)] flex items-center justify-center text-3xl shadow-lg mb-2 relative group cursor-pointer z-10">
                ${renderAvatarSVG('av_prism', 40)}
                <span class="absolute -bottom-1 -right-1 bg-[var(--accent-gold)] text-[var(--text-on-gold)] p-1 rounded-full text-[10px] shadow border border-[var(--border-strong)] flex items-center justify-center">
                    ${Icons.pen}
                </span>
            </div>

            <p id="profile-player-title" class="text-[10px] font-black text-[var(--accent-gold-bright)] uppercase tracking-wider block mb-0.5 z-10">Çırak</p>

            <div class="flex items-center gap-1.5 mb-2 z-10">
                <span id="profile-username" class="font-black text-[var(--text-primary)] text-lg drop-shadow">Oyuncu</span>
                <button id="btn-profile-edit-name" title="Kullanıcı Adını Düzenle" data-i18n-title="tooltip_edit_name" class="text-[var(--text-secondary)] hover:text-[var(--accent-gold)] p-1 rounded-lg hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer">
                    ${Icons.pen}
                </button>
            </div>

            <div class="flex items-center gap-2 z-10">
                <span id="profile-level-badge" class="btn-3d-gold text-xs font-black px-3 py-1 rounded-full">Seviye 1</span>
                <span id="profile-gold-badge" class="spatial-inner-panel text-[var(--accent-gold-bright)] text-xs font-black px-3 py-1 rounded-full border-[var(--border-strong)]">100 Altın</span>
            </div>
        </div>"""

new_profile_card = """        <!-- 3 Katmanlı Sinematik Profil Üst Kartı (Yatay Modern Düzen) -->
        <div class="spatial-glass-card rounded-2xl p-3 mb-3 flex items-center gap-3.5 text-left relative overflow-hidden shrink-0">
            <img src="/assets/menu/bg_hero.png" alt="Profile Background" class="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none" onerror="this.src='/assets/menu/bg_hero.svg'">
            <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-elevated)] via-transparent to-transparent pointer-events-none"></div>

            <div id="profile-avatar-display" title="Avatar Galerisini Aç" data-i18n-title="tooltip_avatar_gallery" class="w-14 h-14 shrink-0 rounded-2xl spatial-inner-panel border border-[var(--border-strong)] flex items-center justify-center shadow-lg relative group cursor-pointer z-10 bg-[var(--bg-card)] overflow-hidden">
                ${renderAvatarSVG('av_prism', 56)}
                <span class="absolute -bottom-1 -right-1 bg-[var(--accent-gold)] text-[var(--text-on-gold)] p-1 rounded-full text-[9px] shadow border border-[var(--border-strong)] flex items-center justify-center">
                    ${Icons.pen}
                </span>
            </div>

            <div class="flex flex-col z-10 min-w-0 flex-1">
                <p id="profile-player-title" class="text-[9px] font-black text-[var(--accent-gold-bright)] uppercase tracking-wider block mb-0.5 truncate drop-shadow-sm">Çırak</p>
                <div class="flex items-center gap-1.5 mb-1">
                    <span id="profile-username" class="font-black text-[var(--text-primary)] text-base drop-shadow truncate">Oyuncu</span>
                    <button id="btn-profile-edit-name" title="Kullanıcı Adını Düzenle" data-i18n-title="tooltip_edit_name" class="text-[var(--text-secondary)] hover:text-[var(--accent-gold)] p-1 rounded-lg hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer shrink-0">
                        ${Icons.pen}
                    </button>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                    <span id="profile-level-badge" class="btn-3d-gold text-[9px] font-black px-2 py-0.5 rounded-full whitespace-nowrap">Seviye 1</span>
                    <span id="profile-gold-badge" class="spatial-inner-panel text-[var(--accent-gold-bright)] text-[9px] font-black px-2 py-0.5 rounded-full border border-[var(--border-strong)] whitespace-nowrap">100 Altın</span>
                </div>
            </div>
        </div>"""

if old_profile_card in profile_content:
    profile_content = profile_content.replace(old_profile_card, new_profile_card)
else:
    print("WARNING: Could not find old profile card to replace!")

with open("src/ui/templates/profileModal.ts", "w") as f:
    f.write(profile_content)

