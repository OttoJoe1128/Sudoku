import { Icons } from '../../design/icons';

export const usernameModalTemplate = `
<div id="username-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[90] p-2 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell text-[var(--text-primary)] rounded-3xl p-4 sm:p-5 w-[95%] sm:w-full max-w-sm text-center relative overflow-hidden max-h-[95vh] flex flex-col box-border">
        <img src="/assets/menu/bg_hero.png" alt="Welcome Background" class="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none" onerror="this.src='/assets/menu/bg_hero.svg'">

        <!-- Fixed Top Strip (Header) -->
        <div class="modal-fixed-header w-full mb-2 relative z-10 box-border">
            <div class="spatial-pill-group p-0.5 rounded-2xl flex items-center gap-1 text-xs font-mono font-black box-border">
                <button id="welcome-lang-tr" class="px-3 py-1.5 min-h-[36px] rounded-xl transition-all bg-[var(--accent-gold)] text-[var(--text-on-gold)] cursor-pointer flex items-center justify-center">TR</button>
                <button id="welcome-lang-en" class="px-3 py-1.5 min-h-[36px] rounded-xl transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer flex items-center justify-center">EN</button>
            </div>
            <button id="close-username-modal" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold hidden cursor-pointer shrink-0 box-border">✕</button>
        </div>

        <div class="modal-fixed-body items-center gap-2 relative z-10 box-border">
            <div class="w-12 h-12 sm:w-14 sm:h-14 spatial-inner-panel border-[var(--border-strong)] text-[var(--accent-gold-text)] rounded-2xl p-2 shadow-xl flex items-center justify-center text-xl sm:text-2xl shrink-0 box-border">
                ${Icons.target}
            </div>

            <h3 class="text-lg sm:text-2xl font-black text-[var(--accent-gold-text)] leading-tight shrink-0 box-border" data-i18n="welcome_title">SudokuMap'e Hoş Geldin!</h3>
            <p class="text-[11px] sm:text-xs text-[var(--text-secondary)] font-medium leading-snug shrink-0 box-border px-1" data-i18n="welcome_desc">Oyuncu profilini oluştur veya eski kullanıcı adını girerek tüm ilerlemeni anında geri getir.</p>

            <div class="relative w-full my-0.5 shrink-0 box-border">
                <input type="text" id="username-input" autocomplete="nickname" autocapitalize="none" spellcheck="false" enterkeyhint="done" class="w-full min-h-[46px] spatial-inner-panel border-2 border-[var(--border-strong)] rounded-2xl px-3.5 py-2.5 text-center text-sm sm:text-base font-black text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-gold-bright)] transition-all box-border" placeholder="Kullanıcı adını yaz..." data-i18n-ph="ph_enter_username" maxlength="12">
            </div>

            <label class="flex items-center gap-3 min-h-[44px] text-xs leading-relaxed text-left">
                <input type="checkbox" class="shrink-0 w-5 h-5" data-pref="metrics">
                <span data-i18n="metrics_consent"></span>
            </label>
            <button id="save-username" class="w-full min-h-[46px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs sm:text-sm tracking-wide shrink-0 cursor-pointer flex items-center justify-center box-border mt-1">
                <span data-i18n="btn_save_start">Kaydet ve Maceraya Başla ➔</span>
            </button>

            <button id="btn-welcome-open-auth" class="w-full min-h-[44px] spatial-inner-panel hover:border-[var(--border-strong)] text-[var(--text-primary)] font-bold py-2 rounded-2xl active:scale-95 transition-all text-xs tracking-wide shrink-0 cursor-pointer flex items-center justify-center box-border mt-1">
                <span data-i18n="auth_btn_open_modal">E-posta ile Giriş / Kayıt</span>
            </button>
        </div>
    </div>
</div>
`;
