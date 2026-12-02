import { Icons } from '../../design/icons';

export const academyModalTemplate = `
<div id="academy-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[88] p-4 font-sans">
    <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto panel-parchment text-[var(--text-primary)] drop-shadow-md rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col relative hidden-scrollbar">
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-cyan-400/20 blur-xl pointer-events-none"></div>
        <button id="btn-close-academy" class="absolute top-3.5 right-3.5 spatial-close-btn rounded-full w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sm font-bold cursor-pointer z-20">✕</button>

        <!-- Modal Üst Başlık -->
        <div class="text-center mb-4 relative z-10 pr-12">
            <div class="w-12 h-12 spatial-inner-panel panel-obsidian border-[var(--border-strong)] text-[var(--accent-gold-text)] rounded-2xl flex items-center justify-center text-xl mx-auto mb-2 shadow-lg">
                📖
            </div>
            <h3 id="academy-modal-title" class="text-xl font-black text-[var(--accent-gold-text)] drop-shadow mb-0.5" data-i18n="academy_title">Sudoku Academy</h3>
            <p id="academy-modal-subtitle" class="text-xs text-[var(--text-secondary)] drop-shadow font-medium" data-i18n="academy_subtitle">20 Regions · 20 Mastery Techniques</p>
        </div>

        <!-- 1. GÖRÜNÜM: TÜM TEKNİKLER KİTAPÇIK LİSTESİ -->
        <div id="academy-list-view" class="w-full flex flex-col items-center relative z-10">
            <div id="academy-unlocked-summary" class="w-full text-center text-xs font-black text-[var(--accent-gold-text)] mb-3 tracking-wide">
                <!-- modalsController / academyController doldurur -->
            </div>
            <div id="academy-lessons-list" class="w-full flex flex-col gap-2 max-h-[52vh] overflow-y-auto hidden-scrollbar pr-0.5">
                <!-- 20 Bölge Dersi Render Edilir -->
            </div>
        </div>

        <!-- 2. GÖRÜNÜM: TEKİL DERS KART VE DİYAGRAM DETAYI -->
        <div id="academy-detail-view" class="w-full hidden flex-col items-center text-center relative z-10">
            <span id="academy-new-badge" class="bg-rose-600 text-white font-black text-xs tracking-wider px-2.5 py-0.5 rounded-full mb-2 hidden uppercase shadow" data-i18n="academy_new_region_badge">NEW REGION LESSON</span>
            <span id="academy-lesson-region" class="text-xs font-black uppercase tracking-wider text-[var(--accent-gold-text)] mb-0.5 block"></span>
            <h4 id="academy-lesson-title" class="text-base font-black text-[var(--text-primary)] drop-shadow-md mb-2"></h4>

            <!-- Büyük Bölge Arka Plan Kartı (Dersin Görseli) -->
            <div id="academy-lesson-cover-wrapper" class="w-full h-32 rounded-2xl relative overflow-hidden shadow-lg border border-[var(--border-strong)] mx-auto my-2 shrink-0 bg-gradient-to-br from-[#0F2421] via-[#0E1729] to-[#070D19]">
                <img id="academy-lesson-cover" src="" class="absolute inset-0 w-full h-full object-cover z-0 opacity-80" onerror="this.style.display='none'" />
                <div class="absolute inset-0 bg-gradient-to-t from-[#0E1729] to-[#0E1729]/20 z-0"></div>
            </div>

            <!-- 3x3 Mini Görsel Diyagram -->
            <div id="academy-lesson-diagram" class="hidden grid grid-cols-3 gap-1.5 w-44 h-44 mx-auto my-2 p-2 spatial-inner-panel panel-obsidian border-2 border-[var(--border-strong)] rounded-2xl shadow-inner">
                <!-- 9 Hücre academyController tarafından doldurulur -->
            </div>

            <!-- İnteraktif Adım Simülatörü Butonu -->
            <button id="btn-academy-simulate-step" class="hidden min-h-[48px] spatial-inner-panel panel-obsidian border-[var(--border-strong)] hover:border-[var(--accent-gold)] text-[var(--accent-gold-text)] font-black py-2.5 px-3 rounded-xl text-xs mb-2 items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer">
                <span>⚡</span>
                <span id="academy-simulate-step-label" data-i18n="academy_btn_simulate">Eleme Adımını Simüle Et ➔</span>
            </button>

            <!-- Özet Açıklama -->
            <p id="academy-lesson-summary" class="text-xs text-[var(--text-secondary)] drop-shadow font-medium leading-relaxed mb-3"></p>

            <!-- Nasıl Görülür Kutusu -->
            <div id="academy-lesson-tip-box" class="w-full spatial-inner-panel panel-obsidian rounded-2xl p-3 text-left mb-4">
                <p class="text-xs font-black uppercase tracking-wider text-[var(--accent-gold-bright)] mb-1 flex items-center gap-1">
                    <span>💡</span>
                    <span data-i18n="academy_how_to_spot">How to Spot</span>
                </p>
                <p id="academy-lesson-tip" class="text-xs text-white drop-shadow-md font-bold leading-snug"></p>
            </div>

            <!-- Alt Düğmeler -->
            <div class="flex gap-2 w-full pt-1 border-t border-[var(--border-subtle)]">
                <button id="btn-academy-back-list" class="flex-1 min-h-[48px] spatial-inner-panel panel-obsidian hover:border-[var(--border-strong)] text-white drop-shadow-md font-bold py-3 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer">
                    <span data-i18n="academy_back_list">← All Techniques</span>
                </button>
                <button id="btn-academy-got-it" class="flex-1 min-h-[48px] btn-3d-gold font-black py-3 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer">
                    <span data-i18n="academy_got_it">Got It, Continue</span>
                </button>
            </div>
        </div>
    </div>
</div>
`;
