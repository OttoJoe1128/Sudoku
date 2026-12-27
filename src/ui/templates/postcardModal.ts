import { Icons } from '../../design/icons';

export const postcardModalTemplate = `
<div id="postcard-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[89] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell relative overflow-hidden text-[var(--text-primary)] rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col">
        <!-- Tüm Modalı Kaplayan Atmosferik Arka Plan Katmanları (z-0) -->
        <img id="postcard-header-bg" alt="" class="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none z-0">
        <div class="absolute inset-0 bg-gradient-to-b from-[var(--bg-app)]/45 via-[var(--bg-app)]/65 to-[var(--bg-app)]/85 pointer-events-none z-0"></div>
        <div class="absolute inset-0 bg-gradient-to-tr from-[var(--season-primary)]/15 via-transparent to-[var(--season-primary)]/20 pointer-events-none z-0"></div>
        <div id="postcard-particles" class="absolute inset-0 pointer-events-none z-0"></div>

        <!-- Sabit Header Katmanı (z-10) -->
        <div class="modal-fixed-header border-b border-[var(--border-subtle)]/50 pb-2 mb-2 relative z-10 w-full">
            <div class="flex flex-col text-left min-w-0 flex-1">
                <h3 id="postcard-modal-title" class="text-base sm:text-lg font-black text-[var(--text-primary)] truncate"></h3>
                <p id="postcard-modal-subtitle" class="text-[10px] sm:text-xs text-[var(--accent-gold-text)] font-bold uppercase tracking-wider truncate"></p>
            </div>
            <button id="btn-close-postcard" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0 z-20">✕</button>
        </div>

        <!-- Sabit Gövde Katmanı (z-10) -->
        <div class="modal-fixed-body items-center justify-between relative z-10">
            <!-- 3x3 Pul ve Kartpostal Vitrini -->
            <div id="postcard-tablet-body" class="relative w-52 h-52 sm:w-60 sm:h-60 aspect-square mx-auto my-1.5 p-2.5 spatial-inner-panel border-[3px] border-[var(--season-primary)] rounded-3xl shadow-2xl flex flex-col justify-center items-center overflow-hidden transition-all duration-700 shrink-0">
                <div id="postcard-grid" class="grid grid-cols-3 grid-rows-3 gap-1.5 w-full h-full"></div>
                <div id="postcard-completed-overlay" class="hidden absolute inset-0 bg-black/75 flex flex-col items-center justify-center text-center z-20 animate-pop-in pointer-events-none">
                    <div class="absolute inset-0 bg-gradient-to-t from-[var(--season-primary)]/40 to-transparent"></div>
                    <span class="text-2xl mb-0.5">🎉</span>
                    <span class="text-[10px] font-black text-amber-300 uppercase tracking-widest" data-i18n="season_reward_claimed">Reward Claimed</span>
                </div>
            </div>

            <!-- Durum, İlerleme ve Yönlendirme Çubuğu -->
            <div class="w-full spatial-inner-panel rounded-2xl p-2.5 text-center my-1 shrink-0">
                <div class="flex justify-between items-center mb-1">
                    <span class="text-[10px] font-black uppercase text-[var(--text-secondary)] tracking-wider" data-i18n="season_progress_title">Progress</span>
                    <span id="postcard-stamps-count-label" class="text-[10px] font-mono font-black text-[var(--accent-gold-text)]"></span>
                </div>
                <div class="w-full bg-[var(--bg-elevated)]/60 h-2 rounded-full overflow-hidden flex border border-[var(--border-subtle)] shadow-inner">
                    <div id="postcard-progress-bar" class="bg-gradient-to-r from-[var(--accent-gold)] to-[var(--accent-gold-bright)] h-full transition-all duration-300 rounded-full" style="width: 0%"></div>
                </div>
                <p class="text-[10px] text-[var(--text-secondary)] font-medium mt-1.5 leading-tight" data-i18n="season_modal_info">
                    Collect 9 stamps to unlock +150 Gold, +20 Crystals and Exclusive Theme!
                </p>
                <p class="text-[9px] text-[var(--accent-gold-text)] font-bold mt-1" data-i18n="season_how_to_earn">
                    Every level victory on the Adventure Map awards 1 new seasonal stamp.
                </p>
            </div>
        </div>
        <div class="modal-fixed-footer relative z-10 pt-3">
            <!-- Ödül Alma veya Macera Haritasına Yönlendirme Düğmesi -->
            <button id="btn-claim-postcard-reward" class="w-full min-h-[44px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer mt-1 shrink-0">
                <span data-i18n="season_btn_claim">Complete Postcard & Claim Reward</span>
            </button>
        </div>
    </div>
</div>
`;
