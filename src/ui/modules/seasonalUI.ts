import { getCurrentSeason, SeasonId } from '../../engine/seasonalEvents';
import { Icons } from '../../design/icons';

export interface SeasonalUIDef {
    primaryColor: string;
    shadowColor: string;
    bgImageId: string;
    particleClass: string;
    stampIcon: string;
    objShellClass: string;
    themeVar: string;
}

export const SEASON_UI_MAP: Record<SeasonId, SeasonalUIDef> = {
    'ancient_egypt': {
        primaryColor: '#EAB308',
        shadowColor: 'rgba(234, 179, 8, 0.4)',
        bgImageId: 'bg_egypt',
        particleClass: 'particle-sand',
        stampIcon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-6 h-6"><path d="M12 2L2 22h20L12 2z"/></svg>', // Pyramid
        objShellClass: 'border-yellow-600/50 bg-[#2E230E]',
        themeVar: 'theme-egypt'
    },
    'new_year_festival': {
        primaryColor: '#38BDF8',
        shadowColor: 'rgba(56, 189, 248, 0.4)',
        bgImageId: 'bg_frost',
        particleClass: 'particle-snow',
        stampIcon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-6 h-6"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M4.93 19.07L19.07 4.93"/></svg>', // Snowflake
        objShellClass: 'border-sky-400/50 bg-[#15243C]',
        themeVar: 'theme-frost'
    },
    'cyber_metropolis': {
        primaryColor: '#E879F9',
        shadowColor: 'rgba(232, 121, 249, 0.4)',
        bgImageId: 'bg_cyber',
        particleClass: 'particle-neon',
        stampIcon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-6 h-6"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>', // Zap
        objShellClass: 'border-fuchsia-500/50 bg-[#150F2B]',
        themeVar: 'theme-cyber'
    },
    'emerald_grove': {
        primaryColor: '#10B981',
        shadowColor: 'rgba(16, 185, 129, 0.4)',
        bgImageId: 'bg_jade',
        particleClass: 'particle-leaf',
        stampIcon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-6 h-6"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/></svg>', // Leaf/Circle
        objShellClass: 'border-emerald-500/50 bg-[#0B241F]',
        themeVar: 'theme-jade'
    },
    'celestial_temple': {
        primaryColor: '#E11D48',
        shadowColor: 'rgba(225, 29, 72, 0.4)',
        bgImageId: 'bg_shogun',
        particleClass: 'particle-ember',
        stampIcon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-6 h-6"><path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/></svg>', // Sword
        objShellClass: 'border-rose-500/50 bg-[#1B1015]',
        themeVar: 'theme-shogun'
    }
};

export const SeasonalUI = {
    getActiveUIDef(): SeasonalUIDef {
        const season = getCurrentSeason();
        return SEASON_UI_MAP[season.id];
    },

    applySeasonalCSSVars(root: HTMLElement | null = null) {
        if (typeof window === 'undefined' || typeof document === 'undefined') return;
        const targetRoot = root || document.documentElement;
        if (typeof window === 'undefined') return;
        const uiDef = this.getActiveUIDef();
        targetRoot.style.setProperty('--season-primary', uiDef.primaryColor);
        targetRoot.style.setProperty('--season-shadow', uiDef.shadowColor);
    },

    renderParticles(): string {
        const uiDef = this.getActiveUIDef();
        return `
        <div class="absolute inset-0 pointer-events-none z-0 overflow-hidden">
            <div class="${uiDef.particleClass}" style="left: 10%; animation-delay: 0s;"></div>
            <div class="${uiDef.particleClass}" style="left: 30%; animation-delay: 1.2s;"></div>
            <div class="${uiDef.particleClass}" style="left: 50%; animation-delay: 2.4s;"></div>
            <div class="${uiDef.particleClass}" style="left: 70%; animation-delay: 0.8s;"></div>
            <div class="${uiDef.particleClass}" style="left: 90%; animation-delay: 3.1s;"></div>
        </div>
        `;
    }
};
