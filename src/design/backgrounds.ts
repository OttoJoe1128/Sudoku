export function getAmbientBackgroundHTML(): string {
  return `
    <div id="ambient-bg-layer" class="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-60 transition-opacity duration-700 bg-[var(--bg-app)]">
      <!-- Katman 1: Sinematik Ana Arka Plan İllüstrasyonu (Oyun & Menü Derinliği) -->
      <img src="/assets/menu/bg_main.png" alt="Ambient Background" class="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none" onerror="this.src='/assets/menu/bg_main.svg'">

      <!-- Katman 2: Uzamsal Vinyet Maskesi (Oyun konsantrasyonunu korumak için kenar karartmaları) -->
      <div class="absolute inset-0 bg-gradient-to-b from-[var(--bg-app)]/50 via-transparent to-[var(--bg-app)]/90 pointer-events-none"></div>
      <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,var(--bg-app)_100%)] opacity-80 pointer-events-none"></div>
    </div>
  `;
}

// Keep the board backdrop independent from menu and map contrast.
export const navigationBackdrop = 'linear-gradient(180deg, var(--bg-app), transparent 32%, var(--bg-app) 96%)';
