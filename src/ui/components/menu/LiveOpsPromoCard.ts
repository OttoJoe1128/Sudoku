import { SeasonalEventManager, getCurrentSeason, SeasonId } from '../../../engine/seasonalEvents';
import { t } from '../../../i18n/translations';
import { SeasonalUI } from '../../modules/seasonalUI';
import { Icons } from '../../../design/icons';


export function renderMiniStampsGridHTML(seasonId: SeasonId): string {
  const collectedStamps = SeasonalEventManager.getCollectedStamps(seasonId);
  return Array.from({ length: 9 }, (_, i) => {
    const src = `/assets/season/stamps/${seasonId}_${i + 1}.webp`; // Değişiklik: webp olacak, yoksa svg'ye düşecek
    const fallbackSrc = `/assets/season/stamps/${seasonId}_${i + 1}.svg`;
    const isUnlocked = collectedStamps.includes(i);

    // Gerçekçi 3D Skeuomorphic Mini Pul
    return `
      <div class="stamp-wrapper w-6 h-6 sm:w-7 sm:h-7 shrink-0 ${isUnlocked ? '' : 'grayscale opacity-50'}">
        <div class="stamp-paper">
            ${isUnlocked ? `<img src="${src}" onerror="this.onerror=null; this.src='${fallbackSrc}'; this.onerror=function(){this.outerHTML='<span class=\\'text-amber-400 font-mono text-[9px] font-black\\'>${i + 1}</span>'};">` : '🔒'}
            ${isUnlocked ? '<div class="stamp-foil"></div>' : ''}
        </div>
      </div>
    `;
  }).join('');
}

export function renderLiveOpsPromoCard(): string {
  const currentSeason = getCurrentSeason();
  const collectedStamps = SeasonalEventManager.getCollectedStamps(currentSeason.id);
  const miniStamps = renderMiniStampsGridHTML(currentSeason.id);
  const uiDef = SeasonalUI.getActiveUIDef();
  SeasonalUI.applySeasonalCSSVars();

  return `
    <!-- KATMAN 3: SİNEMATİK TAM GENİŞLİK CANLI ETKİNLİK AFİŞ VİTRİNİ -->
    <div class="w-full flex flex-col gap-2 shrink-0 my-1">

        <!-- 📮 Sezon Kartpostalı Holografik Afişi (Edge-to-Edge Style) -->
        <button id="btn-open-postcards" class="w-full panel-tactile sm:rounded-2xl p-3 flex justify-between items-center cursor-pointer relative overflow-hidden group text-left -mx-2.5 sm:mx-0 px-5 sm:px-4" style="width: calc(100% + 1.25rem); max-width: none; border-left: none; border-right: none;">
            <!-- Canlı Diorama Arka Planı -->
            <img src="/assets/season/${uiDef.bgImageId}.webp" alt="Season" class="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-700 pointer-events-none" onerror="this.onerror=null; this.src='/assets/season/${uiDef.bgImageId}.png'; this.onerror=function(){this.src='/assets/season/season_kyoto_bg.svg'};">
            <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-app)] via-[var(--bg-app)]/85 to-transparent pointer-events-none"></div>
            ${SeasonalUI.renderParticles()}
            <div class="absolute top-0 right-0 w-48 h-full bg-gradient-to-l from-[var(--season-primary)]/20 to-transparent mix-blend-overlay pointer-events-none"></div>

            <div class="flex flex-col justify-center z-10 w-1/2 pr-2">
                <div class="flex items-center gap-1.5 min-w-0 mb-1">
                    <img src="/logo.png" alt="Logo" class="w-4 h-4 rounded-sm shadow-sm" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'16\\' height=\\'16\\'><rect width=\\'100%\\' height=\\'100%\\' fill=\\'#C89B3C\\'/></svg>'">
                    <span id="menu-season-pill-text" class="text-[10px] sm:text-xs font-black text-[var(--accent-gold-bright)] truncate uppercase tracking-widest drop-shadow-md" data-i18n="${currentSeason.nameKey}">${t(currentSeason.nameKey)}</span>
                </div>

                <span id="menu-season-stamps-count" class="text-[9px] font-bold text-[var(--text-secondary)] mb-1">${t('season_stamps_progress', { current: collectedStamps.length })}</span>

                <div class="flex flex-wrap gap-1 mt-1">
                    <span class="text-[9px] font-mono font-black bg-[#0E1729]/80 text-[var(--accent-gold)] px-1.5 py-0.5 rounded border border-[var(--border-subtle)] drop-shadow">+${currentSeason.rewardGold} ${Icons.coin}</span>
                    <span class="text-[9px] font-mono font-black bg-[#0E1729]/80 text-[var(--accent-cyan)] px-1.5 py-0.5 rounded border border-cyan-500/30 drop-shadow">+${currentSeason.rewardCrystals} ${Icons.crystal}</span>
                </div>
            </div>

            <!-- Görsel 3x3 Dinamik Pul Matrisi (Afişin Sağında) -->
            <div class="z-10 bg-[#070D19]/70 p-1.5 rounded-xl border border-[var(--border-strong)] backdrop-blur-sm shadow-lg transform rotate-2 group-hover:rotate-0 transition-transform">
                <div id="menu-season-stamps-grid" class="grid grid-cols-3 gap-1 shrink-0">
                    ${miniStamps}
                </div>
            </div>
        </button>

    </div>
  `;
}
