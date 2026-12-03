export const authModalTemplate = `
<div id="auth-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[92] p-4 font-sans">
    <div class="spatial-modal-shell max-h-[85dvh] overflow-y-auto text-[var(--text-primary)] drop-shadow-md rounded-t-3xl sm:rounded-3xl p-6 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col relative overflow-hidden">
        <div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-[var(--accent-gold)]/20 blur-xl pointer-events-none"></div>
        <button id="btn-close-auth" class="absolute top-3.5 right-3.5 spatial-close-btn rounded-full w-12 h-12 min-w-[48px] min-h-[48px] flex items-center justify-center text-sm font-bold cursor-pointer z-20">✕</button>

        <h3 id="auth-modal-title" class="text-xl font-black text-[var(--accent-gold-text)] drop-shadow mb-4 text-center border-b border-[var(--border-subtle)] pb-2 relative z-10 pr-12" data-i18n="auth_modal_title">
            Hesap İşlemleri
        </h3>

        <!-- Sekme Geçişi -->
        <div class="grid grid-cols-2 gap-1 spatial-pill-group p-1 rounded-2xl mb-4 relative z-10">
            <button id="auth-tab-login" class="min-h-[48px] py-2 rounded-xl font-black text-xs transition-all bg-[var(--bg-card)] text-[var(--accent-gold-text)] shadow-sm cursor-pointer flex items-center justify-center" data-i18n="auth_tab_login">Giriş Yap</button>
            <button id="auth-tab-register" class="min-h-[48px] py-2 rounded-xl font-bold text-xs transition-all text-[var(--text-secondary)] drop-shadow hover:text-[var(--text-primary)] cursor-pointer flex items-center justify-center" data-i18n="auth_tab_register">Kayıt Ol</button>
        </div>

        <!-- Form Inputlar -->
        <div class="flex flex-col gap-3 mb-4 relative z-10">
            <input type="email" id="auth-email-input" class="w-full min-h-[48px] spatial-inner-panel border-[var(--border-strong)] rounded-2xl px-3.5 py-3 text-xs font-bold text-[var(--text-primary)] drop-shadow-md placeholder:text-[var(--text-secondary)] drop-shadow focus:outline-none focus:border-[var(--accent-gold-bright)] transition-all" placeholder="E-posta adresin" data-i18n-ph="auth_email_placeholder">
            <input type="password" id="auth-password-input" class="w-full min-h-[48px] spatial-inner-panel border-[var(--border-strong)] rounded-2xl px-3.5 py-3 text-xs font-bold text-[var(--text-primary)] drop-shadow-md placeholder:text-[var(--text-secondary)] drop-shadow focus:outline-none focus:border-[var(--accent-gold-bright)] transition-all" placeholder="Şifre (en az 6 karakter)" data-i18n-ph="auth_password_placeholder">
        </div>

        <button id="btn-auth-submit" class="w-full min-h-[48px] btn-3d-gold font-black py-3 rounded-2xl active:scale-95 transition-all text-xs tracking-wide mb-2 cursor-pointer relative z-10 flex items-center justify-center">
            <span data-i18n="auth_btn_submit_login">Giriş Yap</span>
        </button>

        <button id="btn-auth-forgot" class="min-h-[44px] flex items-center justify-center text-xs font-bold text-[var(--text-secondary)] drop-shadow hover:text-[var(--accent-gold-text)] underline transition-colors cursor-pointer text-center relative z-10">
            <span data-i18n="auth_btn_forgot">Şifremi Unuttum</span>
        </button>
    </div>
</div>
`;