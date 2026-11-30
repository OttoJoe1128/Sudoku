import { Icons } from '../../design/icons';

export const postcardModalTemplate = `
<div id="postcard-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[89] p-4 font-sans">
    <div class="spatial-modal-shell max-h-[90vh] overflow-y-auto panel-obsidian text-white drop-shadow-md rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col relative max-h-[90vh] overflow-y-auto hidden-scrollbar">
        <!-- 3 Katmanlı Sinematik Sezon Başlığı -->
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
                <h3 id="postcard-modal-title" class="text-lg font-black text-white drop-shadow-md drop-shadow mb-0.5"></h3>
                <p id="postcard-modal-subtitle" class="text-[11px] text-[var(--accent-gold-bright)] font-bold uppercase tracking-wider"></p>
            </div>
        </div>

        <!-- 3x3 Pul ve Kartpostal Vitrini -->
        <div id="postcard-tablet-body" class="relative w-64 h-64 sm:w-72 sm:h-72 mx-auto my-2 p-3 sm:p-4 spatial-inner-panel panel-obsidian border-[3px] border-[var(--season-primary)] rounded-3xl shadow-2xl flex flex-col justify-center items-center overflow-hidden transition-all duration-700">
            <div id="postcard-grid" class="grid grid-cols-3 grid-rows-3 gap-1.5 w-full h-full"></div>
            <div id="postcard-completed-overlay" class="hidden absolute inset-0 bg-black/40 backdrop-blur-md flex flex-col items-center justify-center text-center z-20 animate-pop-in pointer-events-none">
                <div class="absolute inset-0 bg-gradient-to-t from-[var(--season-primary)]/40 to-transparent"></div>
                <span class="text-3xl mb-1">🎉</span>
                <span class="text-xs font-black text-amber-300 uppercase tracking-widest" data-i18n="season_reward_claimed">Reward Claimed</span>
            </div>
        </div>

        <!-- Durum ve Ödül Çubuğu -->
        <div class="w-full spatial-inner-panel panel-obsidian rounded-2xl p-3 text-center my-2">
            <div class="flex justify-between items-center mb-1">
                <span class="text-[10px] font-black uppercase text-amber-100/80 drop-shadow tracking-wider" data-i18n="season_progress_title">Progress</span>
                <span id="postcard-stamps-count-label" class="text-[10px] font-mono font-black text-[var(--accent-gold-bright)]"></span>
            </div>
            <div class="w-full bg-[#070D19]/40 h-2 rounded-full overflow-hidden flex border border-[var(--border-subtle)] shadow-inner">
                <div id="postcard-progress-bar" class="bg-gradient-to-r from-[var(--accent-gold)] to-[var(--accent-gold-bright)] h-full transition-all duration-300 rounded-full" style="width: 0%"></div>
            </div>
            <p class="text-[10px] text-amber-100/80 drop-shadow font-medium mt-2" data-i18n="season_modal_info">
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
