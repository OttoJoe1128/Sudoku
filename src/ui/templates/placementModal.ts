import { Icons } from '../../design/icons';

export const placementModalTemplate = `
<div id="placement-modal" class="absolute inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[85] p-4">
    <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto panel-obsidian text-white drop-shadow-md rounded-t-3xl sm:rounded-3xl p-6 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col relative hidden-scrollbar">
        <div class="relative -mx-6 -mt-6 px-6 pt-6 pb-3.5 mb-3 overflow-hidden rounded-t-3xl border-b border-[var(--border-subtle)] pr-12">
            <img src="/assets/menu/bg_map.png" alt="Placement Exam Background" class="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none" onerror="this.src='/assets/menu/bg_map.svg'">
            <div class="absolute inset-0 spatial-vignette-vertical pointer-events-none"></div>
            <button id="close-placement-modal" class="absolute top-3.5 right-3.5 spatial-close-btn rounded-full w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sm font-bold z-20 cursor-pointer">✕</button>

            <div class="text-center relative z-10">
                <div class="w-12 h-12 spatial-inner-panel panel-obsidian border-[var(--border-strong)] text-[var(--accent-gold-bright)] rounded-2xl flex items-center justify-center text-xl mx-auto mb-2 shadow-lg">
                    ${Icons.target}
                </div>
                <h3 class="text-2xl font-black text-[var(--accent-gold-bright)] drop-shadow mb-1" data-i18n="placement_exam_title">Placement Exam</h3>
                <span id="placement-variant-badge" class="inline-block text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full spatial-inner-panel panel-obsidian border-[var(--border-strong)] text-[var(--accent-gold)] mb-1.5" data-i18n="var_classic_full">Classic Sudoku</span>
                <p class="text-xs text-amber-100/80 drop-shadow font-medium leading-relaxed" data-i18n="placement_exam_modal_desc">Select your target difficulty and solve a single exam puzzle to skip ahead!</p>
            </div>
        </div>

        <div class="flex flex-col gap-3 w-full mb-4">
            <!-- 1. Hedef: Basit -->
            <button id="btn-placement-basit" class="w-full min-h-[48px] bg-[var(--diff-easy-bg)] border border-[var(--diff-easy-border)] rounded-2xl p-3.5 text-left active:scale-[0.98] transition-all">
                <div class="flex justify-between items-center mb-1">
                    <span id="placement-basit-title" class="text-sm font-black text-[var(--diff-easy-text)] flex items-center gap-1.5">
                        <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block shadow-sm"></span>
                        <span data-i18n="placement_target_basit">Target: Easy (Level 150)</span>
                    </span>
                    <span class="bg-[var(--bg-card)] text-[var(--diff-easy-text)] border border-[var(--diff-easy-border)] text-xs font-black px-2 py-0.5 rounded-full">
                        +50 🪙
                    </span>
                </div>
                <p class="text-xs text-[var(--diff-easy-sub)] mb-0.5" data-i18n="diff_basit_desc">A relaxing and cozy puzzle for beginners.</p>
                <span id="placement-basit-kriter" class="text-xs font-bold text-[var(--diff-easy-text)] block" data-i18n="placement_kriter_basit">Criteria: Max 3 errors</span>
            </button>

            <!-- 2. Hedef: Orta -->
            <button id="btn-placement-orta" class="w-full min-h-[48px] bg-[var(--diff-med-bg)] border border-[var(--diff-med-border)] rounded-2xl p-3.5 text-left active:scale-[0.98] transition-all">
                <div class="flex justify-between items-center mb-1">
                    <span id="placement-orta-title" class="text-sm font-black text-[var(--diff-med-text)] flex items-center gap-1.5">
                        <span class="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block shadow-sm"></span>
                        <span data-i18n="placement_target_orta">Target: Medium (Level 301)</span>
                    </span>
                    <span class="bg-[var(--bg-card)] text-[var(--diff-med-text)] border border-[var(--diff-med-border)] text-xs font-black px-2 py-0.5 rounded-full">
                        +150 🪙
                    </span>
                </div>
                <p class="text-xs text-[var(--diff-med-sub)] mb-0.5" data-i18n="diff_orta_desc">Skip directly to Level 301!</p>
                <span id="placement-orta-kriter" class="text-xs font-bold text-[var(--diff-med-text)] block" data-i18n="placement_kriter_orta">Criteria: Max 3 errors & under 7 mins</span>
            </button>

            <!-- 3. Hedef: Zor -->
            <button id="btn-placement-zor" class="w-full min-h-[48px] bg-[var(--diff-hard-bg)] border border-[var(--diff-hard-border)] rounded-2xl p-3.5 text-left active:scale-[0.98] transition-all">
                <div class="flex justify-between items-center mb-1">
                    <span id="placement-zor-title" class="text-sm font-black text-[var(--diff-hard-text)] flex items-center gap-1.5">
                        <span class="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block shadow-sm"></span>
                        <span data-i18n="placement_target_zor">Target: Hard (Level 701)</span>
                    </span>
                    <span class="bg-[var(--bg-card)] text-[var(--diff-hard-text)] border border-[var(--diff-hard-border)] text-xs font-black px-2 py-0.5 rounded-full">
                        +300 🪙
                    </span>
                </div>
                <p class="text-xs text-[var(--diff-hard-sub)] mb-0.5" data-i18n="diff_zor_desc">Skip directly to Level 701!</p>
                <span id="placement-zor-kriter" class="text-xs font-bold text-[var(--diff-hard-text)] block" data-i18n="placement_kriter_zor">Criteria: Max 3 errors & under 10 mins</span>
            </button>
        </div>

        <button id="btn-skip-placement" class="w-full min-h-[48px] flex items-center justify-center text-xs font-bold text-amber-100/80 drop-shadow hover:text-white drop-shadow-md py-1.5 text-center cursor-pointer" data-i18n="btn_skip_exam">
            Skip Exam (Start from Level 1)
        </button>
    </div>
</div>

<!-- Seviye Belirleme Sonuç Modalı -->
<div id="placement-result-modal" class="absolute inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[86] p-4">
    <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto panel-obsidian text-white drop-shadow-md rounded-t-3xl sm:rounded-3xl p-6 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col items-center text-center relative overflow-hidden">
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-[var(--accent-gold)]/25 blur-xl pointer-events-none"></div>
        <div class="absolute inset-0 pointer-events-none z-0 overflow-hidden">
            <div class="confetti-piece left-[10%] bg-emerald-400" style="animation-delay: 0s;"></div>
            <div class="confetti-piece left-[30%] bg-amber-400" style="animation-delay: 0.2s;"></div>
            <div class="confetti-piece left-[50%] bg-rose-400" style="animation-delay: 0.4s;"></div>
            <div class="confetti-piece left-[70%] bg-cyan-400" style="animation-delay: 0.1s;"></div>
            <div class="confetti-piece left-[90%] bg-purple-400" style="animation-delay: 0.3s;"></div>
        </div>

        <div id="placement-result-icon" class="text-4xl mb-2 text-[var(--accent-gold-bright)] relative z-10">${Icons.crown}</div>
        <h3 id="placement-result-title" class="text-2xl font-black text-[var(--accent-gold-bright)] drop-shadow mb-1 relative z-10" data-i18n="exam_success_title">Exam Passed!</h3>
        <p id="placement-result-subtitle" class="text-xs font-bold text-amber-100/80 drop-shadow mb-4 relative z-10">Target Level 301 successfully unlocked!</p>

        <div class="w-full spatial-inner-panel panel-obsidian rounded-2xl p-4 flex justify-around items-center mb-4 relative z-10">
            <div>
                <p class="text-xs text-amber-100/80 drop-shadow font-bold uppercase" data-i18n="label_time">Time</p>
                <p id="placement-result-time" class="text-sm font-black text-white drop-shadow-md">03:45</p>
            </div>
            <div class="w-[1px] h-8 bg-[var(--border-subtle)]"></div>
            <div>
                <p class="text-xs text-amber-100/80 drop-shadow font-bold uppercase" data-i18n="label_errors">Errors</p>
                <p id="placement-result-errors" class="text-sm font-black text-white drop-shadow-md">1 / 3</p>
            </div>
            <div class="w-[1px] h-8 bg-[var(--border-subtle)]"></div>
            <div>
                <p class="text-xs text-amber-100/80 drop-shadow font-bold uppercase" data-i18n="label_reward">Reward</p>
                <p id="placement-result-reward" class="text-sm font-black text-[var(--accent-gold-bright)]">+150 🪙</p>
            </div>
        </div>

        <div class="flex flex-col gap-2.5 w-full relative z-10">
            <button id="btn-placement-action-primary" class="w-full min-h-[48px] btn-3d-gold font-black py-3.5 rounded-2xl active:scale-95 transition-all text-sm cursor-pointer flex items-center justify-center" data-i18n="btn_view_on_map">
                View on Map ➔
            </button>
            <button id="btn-placement-action-secondary" class="w-full min-h-[48px] spatial-inner-panel panel-obsidian hover:border-[var(--border-strong)] text-white drop-shadow-md font-bold py-3 rounded-2xl active:scale-95 transition-all text-sm cursor-pointer flex items-center justify-center" data-i18n="btn_back_main_menu">
                Back to Main Menu
            </button>
        </div>
    </div>
</div>
`;
