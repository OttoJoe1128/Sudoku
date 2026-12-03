export const onboardingModalTemplate = `
<div id="onboarding-modal" class="absolute inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[90] p-4">
    <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto text-[var(--text-primary)] drop-shadow-md rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up text-center relative flex flex-col items-center overflow-hidden">
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-[var(--accent-gold)]/20 blur-xl pointer-events-none"></div>
        <!-- Üst Header (Adım Göstergesi + Uygulama Turu + Atla Düğmesi) -->
        <div class="w-full flex justify-between items-center mb-3 border-b border-[var(--border-subtle)] pb-2.5 relative z-10 shrink-0">
            <span id="onboarding-step-indicator" class="text-xs font-black text-[var(--accent-gold-bright)] tracking-wider">1 / 3</span>
            <div class="flex items-center gap-2">
                <button id="btn-start-app-tour" class="text-xs min-h-[44px] px-2 flex items-center font-black text-[var(--accent-gold-bright)] hover:underline cursor-pointer" data-i18n="btn_app_tour">✨ Uygulama Turunu Başlat</button>
                <button id="btn-onboarding-skip" class="text-xs min-h-[44px] min-w-[44px] flex items-center justify-center font-bold text-amber-100/80 drop-shadow hover:text-white drop-shadow-md transition-colors cursor-pointer" data-i18n="btn_skip">Atla ✕</button>
            </div>
        </div>

        <!-- Dinamik Adım İçeriği Kapsayıcısı -->
        <div id="onboarding-content" class="w-full flex flex-col items-center relative z-10">
            <!-- onboardingController tarafından render edilir -->
        </div>
    </div>
</div>
`;
