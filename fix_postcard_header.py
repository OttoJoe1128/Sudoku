with open("src/ui/templates/postcardModal.ts", "r") as f:
    content = f.read()

# Fix the broken image and fallback to a gradient, and change the emoji to a dynamic icon holder
old_header = """        <!-- 3 Katmanlı Sinematik Sezon Başlığı -->
        <div class="relative -mx-5 -mt-5 px-5 pt-5 pb-3.5 mb-2 overflow-hidden rounded-t-3xl border-b border-[var(--border-subtle)]">
            <img id="postcard-header-bg" src="/assets/season/season_kyoto_bg.svg" alt="Season Background" class="absolute inset-0 w-full h-full object-cover opacity-40 pointer-events-none">
            <div id="postcard-particles"></div>
            <div class="absolute inset-0 spatial-vignette-vertical pointer-events-none"></div>
            <button id="btn-close-postcard" class="absolute top-3.5 right-3.5 spatial-close-btn rounded-full w-8 h-8 flex items-center justify-center text-xs font-bold cursor-pointer z-30">✕</button>

            <div class="text-center relative z-10">
                <div class="w-12 h-12 bg-amber-500/20 backdrop-blur-md border border-amber-400/60 text-amber-300 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-2 shadow-lg animate-pulse">
                    📮
                </div>
                <h3 id="postcard-modal-title" class="text-lg font-black text-[var(--accent-gold-bright)] drop-shadow mb-0.5"></h3>
                <p id="postcard-modal-subtitle" class="text-xs text-[var(--text-secondary)] font-medium"></p>
            </div>
        </div>"""

new_header = """        <!-- 3 Katmanlı Sinematik Sezon Başlığı -->
        <div class="relative -mx-5 -mt-5 px-5 pt-6 pb-4 mb-2 overflow-hidden rounded-t-3xl border-b border-[var(--border-subtle)]">
            <div class="absolute inset-0 bg-gradient-to-b from-[var(--season-primary)]/20 to-[var(--bg-app)] pointer-events-none z-0"></div>
            <img id="postcard-header-bg" src="" alt="" class="absolute inset-0 w-full h-full object-cover opacity-40 pointer-events-none z-0" onerror="this.style.display='none'">
            <div id="postcard-particles" class="absolute inset-0 pointer-events-none z-0"></div>
            <div class="absolute inset-0 spatial-vignette-vertical pointer-events-none z-0"></div>
            
            <button id="btn-close-postcard" class="absolute top-3.5 right-3.5 spatial-close-btn rounded-full w-8 h-8 flex items-center justify-center text-xs font-bold cursor-pointer z-30">✕</button>

            <div class="text-center relative z-10">
                <div class="relative w-14 h-14 mx-auto mb-3">
                    <div class="absolute inset-0 bg-[var(--season-primary)] blur-xl opacity-30 rounded-full animate-pulse"></div>
                    <div id="postcard-season-icon" class="relative w-full h-full panel-tactile border border-[var(--accent-gold)] text-[var(--season-primary)] rounded-2xl flex items-center justify-center text-3xl shadow-lg z-10 bg-[var(--bg-elevated)] overflow-hidden">
                        <!-- İkon Buraya Gelecek -->
                    </div>
                </div>
                <h3 id="postcard-modal-title" class="text-lg font-black text-[var(--text-primary)] drop-shadow mb-0.5"></h3>
                <p id="postcard-modal-subtitle" class="text-[11px] text-[var(--accent-gold-bright)] font-bold uppercase tracking-wider"></p>
            </div>
        </div>"""

content = content.replace(old_header, new_header)

with open("src/ui/templates/postcardModal.ts", "w") as f:
    f.write(content)

