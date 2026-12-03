import { Icons } from '../../design/icons';

export const usernameModalTemplate = `
<div id="username-modal" class="absolute inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[90] p-4">
    <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto text-[var(--text-primary)] drop-shadow-md rounded-t-3xl sm:rounded-3xl p-6 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up text-center relative overflow-hidden">
        <img src="/assets/menu/bg_hero.png" alt="Welcome Background" class="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none" onerror="this.src='/assets/menu/bg_hero.svg'">
        <div class="absolute inset-0 spatial-vignette-vertical pointer-events-none"></div>
        <button id="close-username-modal" class="absolute top-3.5 right-3.5 spatial-close-btn rounded-full w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sm font-bold hidden z-20 cursor-pointer">✕</button>

        <!-- Dil Seçici (TR | EN) -->
        <div class="flex justify-center mb-3 relative z-10">
            <div class="spatial-pill-group p-1 rounded-2xl flex items-center gap-1 text-xs font-mono font-black">
                <button id="welcome-lang-tr" class="px-3.5 py-2 min-h-[44px] rounded-xl transition-all bg-[var(--accent-gold)] text-[var(--text-on-gold)] cursor-pointer flex items-center justify-center">TR</button>
                <button id="welcome-lang-en" class="px-3.5 py-2 min-h-[44px] rounded-xl transition-all text-[var(--text-secondary)] drop-shadow hover:text-[var(--text-primary)] cursor-pointer flex items-center justify-center">EN</button>
            </div>
        </div>

        <div class="w-16 h-16 spatial-inner-panel border-[var(--border-strong)] text-[var(--accent-gold-text)] rounded-2xl p-2.5 mx-auto mb-4 shadow-xl flex items-center justify-center text-2xl relative z-10">
            ${Icons.target}
        </div>

        <h3 class="text-2xl font-black text-[var(--accent-gold-text)] drop-shadow mb-1 relative z-10" data-i18n="welcome_title">SudokuMap'e Hoş Geldin!</h3>
        <p class="text-xs text-[var(--text-secondary)] drop-shadow mb-5 font-medium leading-relaxed relative z-10" data-i18n="welcome_desc">Oyuncu profilini oluştur veya eski kullanıcı adını girerek tüm ilerlemeni anında geri getir.</p>

        <div class="relative w-full mb-4 z-10">
            <input type="text" id="username-input" class="w-full min-h-[52px] spatial-inner-panel border-2 border-[var(--border-strong)] rounded-2xl px-4 py-4 text-center text-lg font-black text-[var(--text-primary)] drop-shadow-md placeholder:text-[var(--text-secondary)] drop-shadow focus:outline-none focus:border-[var(--accent-gold-bright)] transition-all" placeholder="Kullanıcı adını yaz..." data-i18n-ph="ph_enter_username" maxlength="12">
        </div>

        <button id="save-username" class="w-full min-h-[48px] btn-3d-gold font-black py-4 rounded-2xl active:scale-95 transition-all text-sm tracking-wide mb-2.5 relative z-10 cursor-pointer flex items-center justify-center">
            <span data-i18n="btn_save_start">Kaydet ve Maceraya Başla ➔</span>
        </button>

        <button id="btn-welcome-open-auth" class="w-full min-h-[48px] spatial-inner-panel hover:border-[var(--border-strong)] text-[var(--text-primary)] drop-shadow-md font-bold py-3 rounded-2xl active:scale-95 transition-all text-xs tracking-wide cursor-pointer relative z-10 flex items-center justify-center">
            <span data-i18n="auth_btn_open_modal">E-posta ile Giriş / Kayıt</span>
        </button>
    </div>
</div>
`;