with open("src/ui/modules/coreUI.ts", "r") as f:
    content = f.read()

old_actions = """            <!-- Oyun Kontrol Araç Çubuğu (Spatial Glass & 3D Altın) -->
            <div class="flex gap-1.5 sm:gap-2 mb-2.5 w-full max-w-[380px] justify-center min-w-0">
                <button id="btn-hint" class="flex-1 btn-3d-gold min-h-[44px] py-2 px-2 rounded-2xl font-black text-xs active:scale-95 transition-all flex items-center justify-center gap-1 min-w-0 cursor-pointer">
                    ${Icons.hint}
                    <span data-i18n="btn_hint" class="truncate">İpucu (10)</span>
                </button>
                <button id="btn-toggle-notes" class="spatial-glass-card min-h-[44px] py-2 px-2.5 rounded-2xl font-black text-xs text-[var(--text-primary)] active:scale-95 transition-all flex items-center justify-center gap-1 shrink-0 cursor-pointer">
                    ${Icons.pen}
                    <span id="notes-status-text" data-i18n="btn_notes_off">Not: Kapalı</span>
                </button>
                <button id="btn-erase" class="bg-rose-950/70 backdrop-blur-md border border-rose-500/50 hover:border-rose-400 text-rose-300 min-h-[44px] py-2 px-2.5 rounded-2xl font-black text-xs shadow-lg active:scale-95 transition-all flex items-center justify-center gap-1 shrink-0 cursor-pointer">
                    ${Icons.trash}
                    <span data-i18n="btn_erase">Sil</span>
                </button>
                <button id="btn-undo" class="spatial-glass-card min-h-[44px] py-2 px-2.5 rounded-2xl font-black text-xs text-[var(--text-primary)] active:scale-95 transition-all flex items-center justify-center gap-1 shrink-0 cursor-pointer" title="Geri Al" data-i18n-title="btn_undo">
                    <svg class="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M3 10h10a5 5 0 015 5v2M3 10l6-6M3 10l6 6"></path></svg>
                    <span data-i18n="btn_undo">Geri Al</span>
                </button>
            </div>"""

new_actions = """            <!-- Oyun Kontrol Araç Çubuğu (Tactile 3D) -->
            <div class="flex gap-1.5 sm:gap-2 mb-2.5 w-full max-w-[380px] justify-center min-w-0">
                <button id="btn-hint" class="flex-1 btn-3d-gold min-h-[48px] py-2 px-2 rounded-2xl font-black text-xs flex items-center justify-center gap-1 min-w-0 cursor-pointer">
                    ${Icons.hint}
                    <span data-i18n="btn_hint" class="truncate">İpucu (10)</span>
                </button>
                <button id="btn-toggle-notes" class="panel-tactile-notes min-h-[48px] py-2 px-2.5 rounded-2xl font-black text-xs text-[var(--text-primary)] flex items-center justify-center gap-1 shrink-0 cursor-pointer">
                    ${Icons.pen}
                    <span id="notes-status-text" data-i18n="btn_notes_off">Not: Kapalı</span>
                </button>
                <button id="btn-erase" class="btn-3d-danger min-h-[48px] py-2 px-2.5 rounded-2xl font-black text-xs flex items-center justify-center gap-1 shrink-0 cursor-pointer">
                    ${Icons.trash}
                    <span data-i18n="btn_erase">Sil</span>
                </button>
                <button id="btn-undo" class="panel-tactile-notes min-h-[48px] py-2 px-2.5 rounded-2xl font-black text-xs text-[var(--text-primary)] flex items-center justify-center gap-1 shrink-0 cursor-pointer" title="Geri Al" data-i18n-title="btn_undo">
                    <svg class="w-3.5 h-3.5 text-[var(--accent-gold)] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M3 10h10a5 5 0 015 5v2M3 10l6-6M3 10l6 6"></path></svg>
                    <span data-i18n="btn_undo">Geri Al</span>
                </button>
            </div>"""

if old_actions in content:
    content = content.replace(old_actions, new_actions)
else:
    print("Action buttons not found!")

with open("src/ui/modules/coreUI.ts", "w") as f:
    f.write(content)
