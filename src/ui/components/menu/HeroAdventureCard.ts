import { renderCustomButton } from '../core/CustomButton';

export function renderHeroAdventureCard(): string {
  // Tamamen Yeni, Yatay (LiveOps Promo benzeri) Banner Mimarisi
  // Testler için ID'ler korundu:
  // btn-quick-play, quick-play-title, quick-play-subtitle, hero-energy-badge, quick-play-progress-bar

  return `
    <!-- KATMAN 2: YATAY SİNEMATİK MACERA & HARİTA BANNERI (Edge-to-Edge) -->
    <div class="w-full flex flex-col shrink-0 my-1">

        <button id="btn-quick-play" class="w-full panel-tactile sm:rounded-2xl p-3 flex justify-between items-center cursor-pointer relative overflow-hidden group text-left -mx-2.5 sm:mx-0 px-5 sm:px-4 border border-[var(--accent-gold)]/40 shadow-xl" style="width: calc(100% + 1.25rem); max-width: none; border-left: none; border-right: none;">

            <!-- Canlı Diorama Arka Planı -->
            <img src="/assets/menu/bg_hero.png" alt="Hero Background" class="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-700 pointer-events-none" onerror="this.src='/assets/menu/bg_hero.svg'">
            <div class="absolute inset-0 bg-gradient-to-r from-[#070D19]/95 via-[#070D19]/75 to-transparent pointer-events-none"></div>

            <!-- Ambient Işımalar (Sağ tarafta yoğunlaşıyor) -->
            <div class="absolute top-0 right-0 w-48 h-full bg-gradient-to-l from-[var(--accent-gold)]/20 to-transparent mix-blend-overlay pointer-events-none"></div>
            <div class="absolute top-1/2 left-0 -translate-y-1/2 w-48 h-48 bg-[var(--accent-gold)]/10 blur-3xl pointer-events-none rounded-full"></div>

            <!-- SOL KATMAN: Görev Bilgisi ve Başlık -->
            <div class="flex flex-col justify-center z-10 w-2/3 pr-2 py-1">
                <!-- Üst Bilgi (Aktif Görev) -->
                <div class="flex items-center gap-1.5 min-w-0 mb-1">
                    <span class="w-1.5 h-1.5 rounded-full bg-[var(--accent-gold)] shadow-[0_0_6px_var(--accent-gold)] animate-pulse shrink-0"></span>
                    <span class="text-[10px] sm:text-[11px] font-black text-[var(--accent-cyan)] truncate uppercase tracking-widest drop-shadow-md" data-i18n="menu_active_mission">AKTİF GÖREV</span>
                </div>

                <!-- Ana Başlık (YENİ OYUN / YOLCULUĞA DEVAM ET) -->
                <h3 id="quick-play-title" class="text-base sm:text-lg font-black text-white drop-shadow-lg leading-tight truncate mb-1.5 group-active:scale-[0.98] transition-transform origin-left">
                    YENİ OYUN
                </h3>

                <!-- Alt Bilgi Kapsülü (Seviye • Disiplin • Zaman) -->
                <div class="flex flex-wrap gap-1">
                    <span id="quick-play-subtitle" class="text-[10px] sm:text-xs font-bold text-amber-50/90 bg-[#0E1729]/80 px-2 py-0.5 rounded border border-white/10 backdrop-blur-sm shadow-inner drop-shadow truncate">
                        Seviye 1 • Klasik
                    </span>
                </div>
            </div>

            <!-- SAĞ KATMAN: Görsel Vurgu (Enerji & Ok) -->
            <!-- Pul matrisi mantığıyla transform edilmiş şık cam blok -->
            <div class="z-10 bg-[#070D19]/70 p-2 rounded-xl border border-[var(--accent-gold)]/30 backdrop-blur-sm shadow-lg transform rotate-2 group-hover:rotate-0 transition-transform flex flex-col items-center gap-1.5 shrink-0 min-w-[70px]">

                <!-- Enerji Rozeti -->
                <div id="hero-energy-badge" class="text-[var(--accent-gold)] text-[10px] font-mono font-black flex items-center justify-center text-center leading-none">
                    ⚡ <span class="text-white drop-shadow ml-0.5">Enerji</span>
                </div>

                <!-- Oyna/Devam İkonu -->
                <div class="w-8 h-8 rounded-lg bg-[var(--accent-gold)]/20 text-[var(--accent-gold-bright)] flex items-center justify-center border border-[var(--accent-gold)]/50 shadow-inner group-hover:bg-[var(--accent-gold)]/30 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 fill-current ml-0.5" viewBox="0 0 24 24"><path d="M5 3l14 9-14 9V3z"/></svg>
                </div>
            </div>

            <!-- Canlı İlerleme Çubuğu -->
            <div class="absolute bottom-0 left-0 w-full bg-black/40 h-1 overflow-hidden z-10">
                <div id="quick-play-progress-bar" class="bg-gradient-to-r from-[var(--accent-cyan)] via-[var(--accent-gold)] to-[var(--accent-gold-bright)] h-full transition-all duration-500 shadow-[0_0_8px_var(--accent-gold)]" style="width: 10%"></div>
            </div>

        </button>
    </div>
  `;
}
