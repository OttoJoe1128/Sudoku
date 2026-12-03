import { Icons } from '../../design/icons';

export const postcardModalTemplate = `
<div id="postcard-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[89] p-4 font-sans">
    <div class="spatial-modal-shell relative overflow-hidden text-[var(--text-primary)] drop-shadow-md rounded-t-3xl sm:rounded-3xl w-full max-w-[480px] sm:max-w-sm flex flex-col animate-slide-up">
        <!-- Tüm Modalı Kaplayan Atmosferik Arka Plan Katmanları (z-0) -->
        <img id="postcard-header-bg" alt="" class="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none z-0">
        <div class="absolute inset-0 bg-gradient-to-b from-[var(--bg-app)]/35 via-[var(--bg-app)]/55 to-[var(--bg-app)]/80 pointer-events-none z-0"></div>
        <div class="absolute inset-0 bg-gradient-to-tr from-[var(--season-primary)]/15 via-transparent to-[var(--season-primary)]/20 pointer-events-none z-0"></div>
        <div id="postcard-particles" class="absolute inset-0 pointer-events-none z-0"></div>

        <!-- Kapatma Düğmesi (Sabit Üst Sağ) -->
        <button id="btn-close-postcard" class="absolute top-3.5 right-3.5 spatial-close-btn rounded-full w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sm font-bold cursor-pointer z-30">✕</button>

        <!-- İç Kaydırılabilir İçerik Alanı (z-10) -->
        <div class="relative z-10 max-h-[85dvh] overflow-y-auto hidden-scrollbar p-5 pb-8 sm:pb-5 flex flex-col">
            <!-- Ferah Sezon Başlığı -->
            <div class="text-center pt-1 pb-3 pr-10 pl-2">
                <h3 id="postcard-modal-title" class="text-lg font-black text-[var(--text-primary)] drop-shadow-md mb-0.5"></h3>
                <p id="postcard-modal-subtitle" class="text-xs text-[var(--accent-gold-text)] font-bold uppercase tracking-wider"></p>
            </div>

            <!-- 3x3 Pul ve Kartpostal Vitrini -->
            <div id="postcard-tablet-body" class="relative w-64 h-64 sm:w-72 sm:h-72 mx-auto my-2 p-3 sm:p-4 spatial-inner-panel border-[3px] border-[var(--season-primary)] rounded-3xl shadow-2xl flex flex-col justify-center items-center overflow-hidden transition-all duration-700">
                <div id="postcard-grid" class="grid grid-cols-3 grid-rows-3 gap-1.5 w-full h-full"></div>
                <div id="postcard-completed-overlay" class="hidden absolute inset-0 bg-black/75 flex flex-col items-center justify-center text-center z-20 animate-pop-in pointer-events-none">
                    <div class="absolute inset-0 bg-gradient-to-t from-[var(--season-primary)]/40 to-transparent"></div>
                    <span class="text-3xl mb-1">🎉</span>
                    <span class="text-xs font-black text-amber-300 uppercase tracking-widest" data-i18n="season_reward_claimed">Reward Claimed</span>
                </div>
            </div>

            <!-- Durum, İlerleme ve Yönlendirme Çubuğu -->
            <div class="w-full spatial-inner-panel rounded-2xl p-3 text-center my-2">
                <div class="flex justify-between items-center mb-1">
                    <span class="text-xs font-black uppercase text-[var(--text-secondary)] drop-shadow tracking-wider" data-i18n="season_progress_title">Progress</span>
                    <span id="postcard-stamps-count-label" class="text-xs font-mono font-black text-[var(--accent-gold-text)]"></span>
                </div>
                <div class="w-full bg-[#070D19]/40 h-2 rounded-full overflow-hidden flex border border-[var(--border-subtle)] shadow-inner">
                    <div id="postcard-progress-bar" class="bg-gradient-to-r from-[var(--accent-gold)] to-[var(--accent-gold-bright)] h-full transition-all duration-300 rounded-full" style="width: 0%"></div>
                </div>
                <p class="text-xs text-[var(--text-secondary)] drop-shadow font-medium mt-2" data-i18n="season_modal_info">
                    Collect 9 stamps to unlock +150 Gold, +20 Crystals and Exclusive Theme!
                </p>
                <p class="text-[11px] text-[var(--accent-gold-text)] drop-shadow font-bold mt-1.5" data-i18n="season_how_to_earn">
                    Every level victory on the Adventure Map awards 1 new seasonal stamp.
                </p>
            </div>

            <!-- Ödül Alma veya Macera Haritasına Yönlendirme Düğmesi -->
            <button id="btn-claim-postcard-reward" class="w-full min-h-[48px] btn-3d-gold font-black py-3 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer mt-1">
                <span data-i18n="season_btn_claim">Complete Postcard & Claim Reward</span>
            </button>
        </div>
    </div>
</div>
`;
