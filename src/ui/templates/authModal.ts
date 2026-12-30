export const authModalTemplate = `
<div id="auth-modal" class="fixed inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[110] p-3 sm:p-4 font-sans">
    <div class="spatial-modal-shell modal-fixed-shell text-[var(--text-primary)] rounded-3xl p-4 sm:p-5 w-full max-w-sm flex flex-col relative overflow-hidden">
        <div class="modal-fixed-header border-b border-[var(--border-subtle)] pb-2 mb-3">
            <h3 id="auth-modal-title" class="text-lg sm:text-xl font-black text-[var(--accent-gold-text)] truncate" data-i18n="auth_modal_title">
                Hesap İşlemleri
            </h3>
            <button id="btn-close-auth" class="spatial-close-btn modal-close-btn rounded-full flex items-center justify-center text-sm font-bold cursor-pointer shrink-0">✕</button>
        </div>

        <div class="modal-fixed-body gap-2.5">
            <!-- Sekme Geçişi -->
            <div class="grid grid-cols-2 gap-1 spatial-pill-group p-1 rounded-2xl shrink-0">
                <button id="auth-tab-login" class="min-h-[44px] py-2 rounded-xl font-black text-xs transition-all bg-[var(--bg-card)] text-[var(--accent-gold-text)] shadow-sm cursor-pointer flex items-center justify-center" data-i18n="auth_tab_login">Giriş Yap</button>
                <button id="auth-tab-register" class="min-h-[44px] py-2 rounded-xl font-bold text-xs transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer flex items-center justify-center" data-i18n="auth_tab_register">Kayıt Ol</button>
            </div>

            <!-- Form Inputlar -->
            <div class="flex flex-col gap-2.5 shrink-0">
                <input type="email" id="auth-email-input" autocomplete="username" inputmode="email" autocapitalize="none" spellcheck="false" enterkeyhint="next" class="w-full min-h-[44px] spatial-inner-panel border-[var(--border-strong)] rounded-2xl px-3.5 py-2.5 text-xs font-bold text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-gold-bright)] transition-all" placeholder="E-posta adresin" data-i18n-ph="auth_email_placeholder">
                <input type="password" id="auth-password-input" enterkeyhint="done" class="w-full min-h-[44px] spatial-inner-panel border-[var(--border-strong)] rounded-2xl px-3.5 py-2.5 text-xs font-bold text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-gold-bright)] transition-all" placeholder="Şifre (en az 6 karakter)" data-i18n-ph="auth_password_placeholder">
            </div>

            <button id="btn-auth-submit" class="w-full min-h-[46px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs tracking-wide cursor-pointer flex items-center justify-center shrink-0">
                <span data-i18n="auth_btn_submit_login">Giriş Yap</span>
            </button>

            <button id="btn-auth-forgot" class="min-h-[40px] flex items-center justify-center text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--accent-gold-text)] underline transition-colors cursor-pointer text-center shrink-0">
                <span data-i18n="auth_btn_forgot">Şifremi Unuttum</span>
            </button>
        </div>
    </div>
</div>
`;
