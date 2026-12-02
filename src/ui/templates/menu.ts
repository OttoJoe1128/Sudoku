import { renderHeaderStatusMatrix } from '../components/menu/HeaderStatusMatrix';
import { renderHeroAdventureCard } from '../components/menu/HeroAdventureCard';
import { renderLiveOpsPromoCard } from '../components/menu/LiveOpsPromoCard';
import { renderSavedGamesStrip } from '../components/menu/SavedGamesStrip';
import { renderBentoGridModes } from '../components/menu/BentoGridModes';
import { renderSlideDrawerMenu } from '../components/menu/SlideDrawerMenu';

export const menuTemplate = `
<div id="view-menu" class="flex-1 flex flex-col px-4 gap-3 sm:gap-4 overflow-y-auto hidden-scrollbar relative justify-start h-full font-sans select-none safe-pt" style="padding-bottom: calc(max(var(--safe-bottom, 0px), 16px) + 84px);">

    ${renderSlideDrawerMenu()}
    ${renderHeaderStatusMatrix()}

    <div class="w-full flex flex-col shrink-0 mt-1">
        ${renderHeroAdventureCard()}
    </div>

    ${renderLiveOpsPromoCard()}

    ${renderSavedGamesStrip()}

    ${renderBentoGridModes()}
</div>
`;
