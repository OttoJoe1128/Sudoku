export const abilitiesModalTemplate = `
<div id="abilities-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[89] p-4 font-sans">
    <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto panel-crystal text-white drop-shadow-md rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col relative hidden-scrollbar">
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-purple-500/20 blur-xl pointer-events-none"></div>
        <button id="btn-close-abilities" class="absolute top-3.5 right-3.5 spatial-close-btn rounded-full w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sm font-bold cursor-pointer z-20">✕</button>

        <!-- Modal Üst Başlık -->
        <div class="text-center mb-3 relative z-10 pr-12">
            <div class="w-12 h-12 spatial-inner-panel panel-obsidian border-[var(--border-strong)] text-[var(--accent-gold-bright)] rounded-2xl flex items-center justify-center text-xl mx-auto mb-2 shadow-lg">
                ⚡
            </div>
            <h3 id="abilities-modal-title" class="text-xl font-black text-[var(--accent-gold-bright)] drop-shadow mb-0.5" data-i18n="abilities_title">Abilities</h3>
            <p id="abilities-modal-subtitle" class="text-xs text-amber-100/80 drop-shadow font-medium" data-i18n="abilities_subtitle">Enhance with Rune Crystals & Gold</p>
        </div>

        <!-- Çift Bakiye Göstergesi -->
        <div class="flex justify-center items-center gap-3 spatial-inner-panel panel-obsidian p-2 rounded-full mb-3 relative z-10">
            <div class="flex items-center gap-1 text-xs font-mono font-black text-[var(--accent-cyan)]">
                <span>💎</span>
                <span id="abilities-crystal-balance">0</span>
            </div>
            <div class="w-px h-3 bg-[var(--border-subtle)]"></div>
            <div class="flex items-center gap-1 text-xs font-mono font-black text-[var(--accent-gold-bright)]">
                <span>🪙</span>
                <span id="abilities-gold-balance">0</span>
            </div>
        </div>

        <!-- 5 Yetenek Listesi -->
        <div id="abilities-list" class="w-full flex flex-col gap-2.5 max-h-[52vh] overflow-y-auto hidden-scrollbar pr-0.5 relative z-10">
            <!-- abilitiesController tarafından doldurulur -->
        </div>
    </div>
</div>
`;
