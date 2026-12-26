import { SeasonalEventManager, getCurrentSeason, SeasonId } from '../../../engine/seasonalEvents';
import { t } from '../../../i18n/translations';
import { SeasonalUI } from '../../modules/seasonalUI';
import { Icons } from '../../../design/icons';

export function renderMiniStampsGridHTML(seasonId: SeasonId): string {
  const collectedStamps = SeasonalEventManager.getCollectedStamps(seasonId);
  return Array.from({ length: 9 }, (_, i) => {
    const src = `/assets/season/stamps/${seasonId}_${i + 1}.webp`;
    const fallbackSrc = `/assets/season/stamps/${seasonId}_${i + 1}.svg`;
    const isUnlocked = collectedStamps.includes(i);

    return `
      <div class="stamp-wrapper w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${isUnlocked ? '' : 'grayscale opacity-50'}">
        <div class="stamp-paper flex items-center justify-center text-[9px]">
            ${isUnlocked ? `<img src="${src}" class="w-full h-full object-cover" onerror="this.onerror=null; this.src='${fallbackSrc}'; this.onerror=function(){this.outerHTML='<span class=\\'text-[var(--accent-gold-text)] font-mono text-[9px] font-black\\'>${i + 1}</span>'};">` : '🔒'}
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
    <!-- KATMAN 3: SİNEMATİK KOMPAKT CANLI ETKİNLİK AFİŞİ -->
    <div class="season-row w-full flex flex-col gap-2 shrink-0 my-0">

        <!-- 📮 Sezon Kartpostalı Holografik Afişi (Kompakt Üst Banner) -->
        <button id="btn-open-postcards" class="w-full min-h-[52px] panel-tactile rounded-2xl p-2.5 sm:p-3 flex justify-between items-center cursor-pointer relative overflow-hidden group text-left border border-[var(--border-strong)] shadow-xl">
            <!-- Canlı Diorama Arka Planı -->
            <img src="/assets/season/${uiDef.bgImageId}.webp" alt="" class="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-700 pointer-events-none" onerror="this.onerror=null; this.src='/assets/season/${uiDef.bgImageId}.png'; this.onerror=function(){this.src='/assets/season/season_kyoto_bg.svg'};">
            <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-app)] via-[var(--bg-app)]/85 to-transparent pointer-events-none"></div>
            ${SeasonalUI.renderParticles()}
            <div class="absolute top-0 right-0 w-48 h-full bg-gradient-to-l from-[var(--season-primary)]/20 to-transparent mix-blend-overlay pointer-events-none"></div>

            <div class="flex flex-col justify-center z-10 min-w-0 pr-2 flex-1">
                <div class="flex items-center gap-1.5 min-w-0 mb-0.5">
                    <img src="/logo.png" alt="Logo" class="w-3.5 h-3.5 rounded-sm shadow-sm" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'14\\' height=\\'14\\'><rect width=\\'100%\\' height=\\'100%\\' fill=\\'#C89B3C\\'/></svg>'">
                    <span id="menu-season-pill-text" class="text-[11px] font-black text-[var(--accent-gold-text)] truncate uppercase tracking-wider drop-shadow-md" data-i18n="${currentSeason.nameKey}">${t(currentSeason.nameKey)}</span>
                    <span id="menu-season-stamps-count" class="text-[10px] font-bold text-[var(--text-secondary)] shrink-0 ml-auto mr-1">${t('season_stamps_progress', { current: collectedStamps.length })}</span>
                </div>

                <div class="flex items-center gap-1.5 mt-0.5">
                    <span class="text-[10px] font-mono font-black bg-[var(--surface-pill)] text-[var(--accent-gold-text)] px-1.5 py-0.5 rounded border border-[var(--border-subtle)] drop-shadow">+${currentSeason.rewardGold} ${Icons.coin}</span>
                    <span class="text-[10px] font-mono font-black bg-[var(--surface-pill)] text-[var(--accent-cyan)] px-1.5 py-0.5 rounded border border-cyan-500/30 drop-shadow">+${currentSeason.rewardCrystals} ${Icons.crystal}</span>
                </div>
            </div>

            <!-- Görsel 3x3 Dinamik Pul Matrisi (Afişin Sağında) -->
            <div class="z-10 bg-[var(--surface-pill)] p-1.5 rounded-xl border border-[var(--border-strong)] shadow-lg transform rotate-2 group-hover:rotate-0 transition-transform shrink-0 ml-1">
                <div id="menu-season-stamps-grid" class="grid grid-cols-3 gap-0.5 shrink-0">
                    ${miniStamps}
                </div>
            </div>
        </button>

    </div>
  `;
}
