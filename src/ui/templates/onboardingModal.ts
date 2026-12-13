export const onboardingModalTemplate = `
<div id="onboarding-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[90] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell text-[var(--text-primary)] drop-shadow-md rounded-3xl p-4 sm:p-5 w-full max-w-sm text-center relative flex flex-col items-center overflow-hidden animate-slide-up">
        <!-- Üst Header (Adım Göstergesi + Uygulama Turu + Atla Düğmesi) -->
        <div class="modal-fixed-header w-full border-b border-[var(--border-subtle)] pb-2 mb-2.5 relative z-10">
            <span id="onboarding-step-indicator" class="text-xs font-black text-[var(--accent-gold-bright)] tracking-wider shrink-0">1 / 3</span>
            <div class="flex items-center gap-1.5 shrink-0">
                <button id="btn-start-app-tour" class="text-xs min-h-[36px] px-2 flex items-center font-black text-[var(--accent-gold-bright)] hover:underline cursor-pointer" data-i18n="btn_app_tour">✨ Uygulama Turunu Başlat</button>
                <button id="btn-onboarding-skip" class="text-xs min-h-[36px] min-w-[36px] flex items-center justify-center font-bold text-amber-100/80 hover:text-white transition-colors cursor-pointer" data-i18n="btn_skip">Atla ✕</button>
            </div>
        </div>

        <!-- Dinamik Adım İçeriği Kapsayıcısı -->
        <div id="onboarding-content" class="modal-fixed-body items-center w-full relative z-10">
            <!-- onboardingController tarafından render edilir -->
        </div>
    </div>
</div>
`;