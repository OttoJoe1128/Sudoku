import { renderHeaderStatusMatrix } from '../components/menu/HeaderStatusMatrix';
import { renderHeroAdventureCard } from '../components/menu/HeroAdventureCard';
import { renderLiveOpsPromoCard } from '../components/menu/LiveOpsPromoCard';
import { renderSavedGamesStrip } from '../components/menu/SavedGamesStrip';
import { renderBentoGridModes } from '../components/menu/BentoGridModes';
import { renderSlideDrawerMenu } from '../components/menu/SlideDrawerMenu';

export const menuTemplate = `
<div id="view-menu" class="flex-1 flex flex-col px-4 gap-3 sm:gap-4 overflow-y-auto hidden-scrollbar relative justify-start min-h-0 font-sans select-none">

    ${renderSlideDrawerMenu()}
    ${renderHeaderStatusMatrix()}

    <div class="journey-focus w-full shrink-0">
        ${renderHeroAdventureCard()}
    </div>

    ${renderSavedGamesStrip()}

    ${renderBentoGridModes()}
    ${renderLiveOpsPromoCard()}
</div>
`;
