import { Icons } from '../../design/icons';

export const academyModalTemplate = `
<div id="academy-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[88] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell h-[84dvh] text-[var(--text-primary)] drop-shadow-md rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col relative overflow-hidden animate-slide-up">
        <!-- Modal Üst Başlık (Fixed Header) -->
        <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-2.5 w-full">
            <div class="flex items-center gap-2 min-w-0 flex-1 text-left">
                <div class="w-8 h-8 spatial-inner-panel border-[var(--border-strong)] text-[var(--accent-gold-text)] rounded-xl flex items-center justify-center text-base shrink-0 shadow-sm">
                    📖
                </div>
                <div class="min-w-0 flex-1">
                    <h3 id="academy-modal-title" class="text-base sm:text-lg font-black text-[var(--accent-gold-text)] truncate" data-i18n="academy_title">Sudoku Academy</h3>
                    <p id="academy-modal-subtitle" class="text-[10px] text-[var(--text-secondary)] font-medium truncate" data-i18n="academy_subtitle">20 Regions · 20 Mastery Techniques</p>
                </div>
            </div>
            <button id="btn-close-academy" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0 z-20">✕</button>
        </div>

        <!-- 1. GÖRÜNÜM: TÜM TEKNİKLER KİTAPÇIK LİSTESİ -->
        <div id="academy-list-view" class="modal-fixed-body items-center w-full">
            <div id="academy-unlocked-summary" class="inline-flex items-center justify-center px-3 py-1 rounded-full spatial-inner-panel border border-[var(--border-subtle)] text-[11px] font-black text-[var(--accent-gold-text)] mb-2.5 shrink-0">
                <!-- modalsController / academyController doldurur -->
            </div>
            <div id="academy-lessons-list" class="modal-scroll-list w-full flex flex-col gap-2 flex-1 min-h-0 pr-0.5">
                <!-- 20 Bölge Dersi Render Edilir -->
            </div>
        </div>

        <!-- 2. GÖRÜNÜM: TEKİL DERS KART VE DİYAGRAM DETAYI -->
        <div id="academy-detail-view" style="overflow-y:auto" class="modal-fixed-body hidden items-center text-center w-full justify-between">
            <!-- Büyük Bölge Arka Plan Kartı (Dersin Görseli & Başlığı) -->
            <div id="academy-lesson-cover-wrapper" class="w-full h-20 rounded-2xl relative overflow-hidden shadow-lg border border-[var(--border-strong)] mx-auto mb-1.5 shrink-0 bg-gradient-to-br from-[#0F2421] via-[#0E1729] to-[#070D19] flex flex-col justify-end p-2 text-left">
                <img id="academy-lesson-cover" src="" class="absolute inset-0 w-full h-full object-cover z-0 opacity-75" onerror="this.style.display='none'" />
                <div class="absolute inset-0 bg-gradient-to-t from-[#070D19]/95 via-[#0E1729]/65 to-[#0E1729]/20 z-0"></div>
                <div class="relative z-10">
                    <span id="academy-new-badge" class="hidden bg-rose-600 text-white font-black text-[9px] tracking-wider px-2 py-0.5 rounded-full mb-0.5 inline-block uppercase shadow" data-i18n="academy_new_region_badge">NEW REGION LESSON</span>
                    <span id="academy-lesson-region" class="text-[10px] font-black uppercase tracking-wider text-amber-300 drop-shadow block leading-tight"></span>
                    <h4 id="academy-lesson-title" class="text-xs sm:text-sm font-black text-white drop-shadow-md truncate"></h4>
                </div>
            </div>

            <!-- 3x3 Mini Görsel Diyagram -->
            <div id="academy-lesson-diagram" class="grid grid-cols-3 gap-1 w-36 h-36 sm:w-40 sm:h-40 mx-auto my-1 p-1.5 spatial-inner-panel border-2 border-[var(--border-strong)] rounded-2xl shadow-inner shrink-0">
                <!-- 9 Hücre academyController tarafından doldurulur -->
            </div>

            <!-- İnteraktif Adım Simülatörü Butonu -->
            <button id="btn-academy-simulate-step" class="flex min-h-[38px] spatial-inner-panel border-[var(--border-strong)] hover:border-[var(--accent-gold)] text-[var(--accent-gold-text)] font-black py-1.5 px-3 rounded-xl text-xs my-1 items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer shrink-0">
                <span>⚡</span>
                <span id="academy-simulate-step-label" data-i18n="academy_btn_play_demo">▶ Örneği Oynat</span>
            </button>

            <!-- Özet Açıklama -->
            <p id="academy-lesson-summary" class="text-[11px] text-[var(--text-secondary)] font-medium leading-snug mb-1 shrink-0 px-1 text-center"></p>

            <!-- Nasıl Görülür Kutusu -->
            <button id="academy-practice" class="shrink-0 min-h-[44px] font-bold text-xs text-[var(--accent-gold-text)]" data-i18n="practice_link"></button>
            <div id="academy-lesson-tip-box" class="w-full spatial-inner-panel rounded-xl p-2 text-left mb-1.5 shrink-0">
                <p class="text-[10px] font-black uppercase tracking-wider text-[var(--accent-gold-text)] mb-0.5 flex items-center gap-1">
                    <span>💡</span>
                    <span data-i18n="academy_how_to_spot">How to Spot</span>
                </p>
                <p id="academy-lesson-tip" class="text-[10px] text-[var(--text-primary)] font-bold leading-tight"></p>
            </div>

            <!-- Alt Düğmeler (Fixed Footer) -->
            <div class="modal-fixed-footer flex gap-2 w-full pt-1.5 border-t border-[var(--border-subtle)]">
                <button id="btn-academy-back-list" class="flex-1 min-h-[42px] spatial-inner-panel hover:border-[var(--border-strong)] text-[var(--text-primary)] font-bold py-2 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
                    <span data-i18n="academy_back_list">← All Techniques</span>
                </button>
                <button id="btn-academy-got-it" class="flex-1 min-h-[42px] btn-3d-gold font-black py-2 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
                    <span data-i18n="academy_got_it">Got It, Continue</span>
                </button>
            </div>
        </div>
    </div>
</div>
`;