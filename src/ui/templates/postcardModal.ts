import { Icons } from '../../design/icons';

export const postcardModalTemplate = `
<div id="postcard-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[89] p-4 font-sans">
    <div class="spatial-modal-shell text-[var(--text-primary)] rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col relative max-h-[90vh] overflow-y-auto hidden-scrollbar">
        <!-- 3 Katmanlı Sinematik Sezon Başlığı -->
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
        </div>

        <!-- 3x3 Pul ve Kartpostal Vitrini -->
        <div class="relative w-56 h-56 mx-auto my-2 p-2.5 spatial-inner-panel border-2 border-[var(--border-strong)] rounded-2xl shadow-xl flex flex-col justify-center items-center">
            <div id="postcard-grid" class="grid grid-cols-3 grid-rows-3 gap-1.5 w-full h-full"></div>
            <div id="postcard-completed-overlay" class="hidden absolute inset-2 rounded-xl bg-amber-500/25 border-2 border-amber-400 flex flex-col items-center justify-center text-center backdrop-blur-sm shadow-lg animate-pulse pointer-events-none">
                <span class="text-3xl mb-1">🎉</span>
                <span class="text-xs font-black text-amber-300 uppercase tracking-widest" data-i18n="season_reward_claimed">Reward Claimed</span>
            </div>
        </div>

        <!-- Durum ve Ödül Çubuğu -->
        <div class="w-full spatial-inner-panel rounded-2xl p-3 text-center my-2">
            <div class="flex justify-between items-center mb-1">
                <span class="text-[10px] font-black uppercase text-[var(--text-secondary)] tracking-wider" data-i18n="season_progress_title">Progress</span>
                <span id="postcard-stamps-count-label" class="text-[10px] font-mono font-black text-[var(--accent-gold-bright)]"></span>
            </div>
            <div class="w-full bg-[#070D19]/40 h-2 rounded-full overflow-hidden flex border border-[var(--border-subtle)] shadow-inner">
                <div id="postcard-progress-bar" class="bg-gradient-to-r from-[var(--accent-gold)] to-[var(--accent-gold-bright)] h-full transition-all duration-300 rounded-full" style="width: 0%"></div>
            </div>
            <p class="text-[10px] text-[var(--text-secondary)] font-medium mt-2" data-i18n="season_modal_info">
                Collect 9 stamps to unlock +150 Gold, +20 Crystals and Exclusive Theme!
            </p>
        </div>

        <!-- Ödül Alma Düğmesi -->
        <button id="btn-claim-postcard-reward" class="w-full btn-3d-gold font-black py-3 rounded-2xl active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer mt-1">
            <span data-i18n="season_btn_claim">Complete Postcard & Claim Reward</span>
        </button>
    </div>
</div>
`;
