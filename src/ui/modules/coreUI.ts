import { navigationBackdrop } from '../../design/backgrounds';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { menuTemplate } from '../templates/menu';
import { mapTemplate } from '../templates/map';
import { customModeTemplate } from '../templates/custom';
import { leaderboardTemplate } from '../templates/leaderboard';
import { shopTemplate } from '../templates/shop';
import { usernameModalTemplate } from '../templates/usernameModal';
import { achievementsTemplate } from '../templates/achievements';
import { profileModalTemplate } from '../templates/profileModal';
import { matchModalTemplate } from '../templates/matchModal';
import { inboxModalTemplate } from '../templates/inboxModal';
import { savedGamesModalTemplate } from '../templates/savedGamesModal';
import { secondChanceModalTemplate } from '../templates/secondChanceModal';
import { onboardingModalTemplate } from '../templates/onboardingModal';
import { academyModalTemplate } from '../templates/academyModal';
import { abilitiesModalTemplate } from '../templates/abilitiesModal';
import { levelPrepModalTemplate } from '../templates/levelPrepModal';
import { crystalRepairModalTemplate } from '../templates/crystalRepairModal';
import { authModalTemplate } from '../templates/authModal';
import { streakModalTemplate } from '../templates/streakModal';
import { abilityDetailModalTemplate } from '../templates/abilityDetailModal';
import { postcardModalTemplate } from '../templates/postcardModal';
import { clanModalTemplate } from '../templates/clanModal';
import { multiplayerModalTemplate } from '../templates/multiplayerModal';
import { leagueModalTemplate } from '../templates/leagueModal';
import { crystalVaultModalTemplate } from '../templates/crystalVaultModal';
import { hintConfirmModalTemplate } from '../templates/hintConfirmModal';
import { restartGameModalTemplate } from '../templates/restartGameModal';
import { singleVictoryModalTemplate } from '../templates/singleVictoryModal';
import { dailyChestModalTemplate } from '../templates/dailyChestModal';
import { getLevelModifierProfile, isBranchingLevel } from '../../engine/levelModifiers';
import { getRelicDef } from '../../engine/relics';
import { getMapGateDef } from '../../engine/mapGates';
import { getAmbientBackgroundHTML } from '../../design/backgrounds';
import { Icons, renderAvatarSVG, renderRankBadgeSVG, AVATAR_LIST } from '../../design/icons';
import { t, getLang, translateRankName } from '../../i18n/translations';
import { getLevelConfig, getRegionForLevel } from '../../engine/rhythmConfig';
import { BoardMechanicsState, SpecialCellRuntime } from '../../engine/boardMechanics';
import { getAbilityDef, AbilityId } from '../../engine/abilities';
import { Player, SpeedRecord } from '../../engine/leaderboard';
import { ShopItems, ShopManager } from '../../engine/shop';
import { BadgeStatus } from '../../engine/achievements';
import { ProfileStats, UserManager } from '../../store/userState';
import { ChallengeRequest } from '../../engine/matchEngine';
import { BotCharacter } from '../../engine/botData';
import { SudokuVariant, KillerCage, SudokuGen } from '../../engine/sudoku';
import { SamuraiViewport, renderSamuraiBoard, SamuraiBoardData } from '../samuraiViewport';
import { SoundManager } from '../../engine/soundManager';
import { escapeHTML, formatDisplayName } from '../../utils/sanitize';
import { SavedGameRecord } from '../types';
import { modalsUI } from './modalsUI';

let gamePopoverTimer: any = null;

export const coreUI = {
  mountUI() {
    const app = document.getElementById('app');
    if (!app) return;

    app.innerHTML = `
      <div id="container" class="w-full max-w-[480px] h-[100dvh] bg-[var(--bg-app)] text-[var(--text-primary)] flex flex-col relative overflow-hidden transition-colors duration-300 font-sans">

        <!-- Dinamik Oyun İçi Parallax Arka Plan (Faz 1) -->
        <div id="dynamic-bg-container" class="absolute inset-0 z-0 pointer-events-none transition-opacity duration-1000 opacity-100">
            <img id="dynamic-bg-img" src="/assets/ui/backgrounds/bg_main_lobby.webp" class="w-full h-full object-cover opacity-30" />
            <div class="absolute inset-0 bg-gradient-to-b from-[#0E1729]/80 via-[#0E1729]/50 to-[#0E1729]/90"></div>
        </div>

        <!-- Sabit Global Üst Kontrol Çubuğu (Tüm Ekranlarda Görünür - Cinematic Spatial Header) -->
        <div id="global-utility-bar" class="w-full border-b border-white/10 px-3.5 py-1.5 flex justify-between items-center z-50 shrink-0 min-h-12 box-border relative overflow-hidden spatial-hud-bar rounded-none transition-all duration-300 bg-[#0E1729]/95">
            <div class="flex items-center gap-2 z-10">
                <!-- Ses Aç / Kapa Düğmesi -->
                <button id="btn-sound-toggle" title="Ses Aç / Kapa" data-i18n-title="tooltip_sound_toggle" class="min-w-[48px] min-h-[48px] border-0 bg-transparent text-[var(--accent-gold)] px-3 py-2 rounded-xl active:scale-95 transition-all flex items-center justify-center text-xs cursor-pointer shadow-sm">
                    ${Icons.volumeOn}
                </button>
                <!-- İnteraktif Rehber (?) Düğmesi -->
                <button id="btn-open-help" title="Nasıl Oynanır?" data-i18n-title="tooltip_how_to_play" class="min-w-[48px] min-h-[48px] border-0 bg-transparent text-[var(--accent-gold-bright)] px-3 py-2 rounded-xl active:scale-95 transition-all flex items-center justify-center text-sm font-black cursor-pointer shadow-sm">
                    ?
                </button>
            </div>
            <div class="flex items-center gap-2 z-10">
                <!-- Dil Seçici (TR | EN) -->
                <button id="btn-lang-toggle" title="Dil / Language" data-i18n-title="tooltip_lang_toggle" class="min-w-[48px] min-h-[48px] border-0 bg-transparent px-3 py-2 rounded-xl text-xs font-mono font-black tracking-wider flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer shadow-sm">
                    <span id="lang-opt-tr" class="text-[var(--accent-gold)]">TR</span>
                    <span class="text-[var(--text-secondary)] opacity-50">|</span>
                    <span id="lang-opt-en" class="text-[var(--text-secondary)]">EN</span>
                </button>
                <!-- Tema Seçici (Gündüz | Gece) -->
                <button id="btn-theme-toggle" title="Gündüz / Gece Teması" data-i18n-title="tooltip_theme_toggle" class="min-w-[48px] min-h-[48px] border-0 bg-transparent px-3 py-2 rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-all text-xs cursor-pointer shadow-sm">
                    <span id="theme-opt-day" class="text-[var(--accent-gold)] flex items-center">${Icons.sun}</span>
                    <span class="text-[var(--text-secondary)] opacity-40 text-[9px]">|</span>
                    <span id="theme-opt-night" class="text-[var(--text-secondary)] opacity-50 flex items-center">${Icons.moon}</span>
                </button>
            </div>
        </div>
        <!-- Ambient HTML removed in favor of dynamic webp backgrounds -->
        ${menuTemplate}
        ${mapTemplate}
        ${customModeTemplate}
        ${leaderboardTemplate}
        ${shopTemplate}
        ${achievementsTemplate}
        ${profileModalTemplate}
        ${matchModalTemplate}
        ${inboxModalTemplate}
        ${savedGamesModalTemplate}
        ${usernameModalTemplate}
        ${secondChanceModalTemplate}
        ${onboardingModalTemplate}
        ${academyModalTemplate}
        ${abilitiesModalTemplate}
        ${levelPrepModalTemplate}
        ${crystalRepairModalTemplate}
        ${authModalTemplate}
        ${streakModalTemplate}
        ${abilityDetailModalTemplate}
        ${postcardModalTemplate}
        ${clanModalTemplate}
        ${multiplayerModalTemplate}
        ${leagueModalTemplate}
        ${crystalVaultModalTemplate}
        ${hintConfirmModalTemplate}
        ${restartGameModalTemplate}
        ${singleVictoryModalTemplate}
        ${dailyChestModalTemplate}


        <div id="game-view" class="hidden flex-col items-center p-2.5 sm:p-4 w-full h-full relative z-10 justify-between overflow-hidden" style="padding-bottom: max(env(safe-area-inset-bottom, 0px), 1.25rem);">
            <!-- Düello Canlı İlerleme Çubuğu (Kompakt Sıkışmasız Şerit) -->
            <div id="match-header-bar" class="hidden w-full spatial-glass-card text-[var(--text-primary)] px-3 py-1.5 rounded-xl mb-2 flex-col gap-1 relative overflow-hidden border border-[var(--border-subtle)]/60">
                <img src="/assets/menu/bg_arena.png" alt="Duel Background" class="hidden pointer-events-none" onerror="this.src='/assets/menu/bg_arena.svg'">
                <div class="flex justify-between items-center text-[11px] font-black z-10">
                    <span id="match-user-name" class="truncate max-w-[40%]">You (%0)</span>
                    <span class="text-[var(--accent-gold-bright)] font-extrabold text-[10px] px-1.5 py-0.5 rounded-full bg-[var(--bg-elevated)]/80 border border-[var(--border-subtle)]">⚔️ VS</span>
                    <span id="match-enemy-name" class="truncate max-w-[40%] text-right">Rival (%0)</span>
                </div>
                <div class="w-full bg-[var(--bg-elevated)]/90 h-1.5 rounded-full overflow-hidden flex border border-[var(--border-subtle)]/50 z-10">
                    <div id="match-user-bar" class="bg-gradient-to-r from-[var(--accent-cyan)] to-emerald-400 h-full transition-all duration-300" style="width: 0%"></div>
                    <div id="match-enemy-bar" class="bg-gradient-to-r from-rose-500 to-amber-500 h-full transition-all duration-300" style="width: 0%"></div>
                </div>
            </div>

            <!-- Bütünleşik Oyun Üst HUD Bloğu -->
            <div class="w-full spatial-hud-bar rounded-2xl flex flex-col mb-2 shrink-0 border border-[var(--border-subtle)]/60 overflow-hidden shadow-sm">
                <!-- Üst Satır: Menü, Altın, Hata ve Sayaç -->
                <div class="w-full p-2 flex flex-nowrap justify-between items-center gap-1.5 sm:gap-2 min-w-0">
                    <button id="btn-back-menu" class="border-0 bg-transparent px-2.5 sm:px-3 py-1.5 rounded-none font-black text-[11px] sm:text-xs text-[var(--text-primary)] active:scale-95 transition-all flex items-center gap-1 whitespace-nowrap shrink-0 z-10 cursor-pointer">
                        <svg class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--accent-gold)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"></path></svg>
                        <span data-i18n="btn_menu">Menü</span>
                    </button>
                    <button id="btn-restart-game" title="Baştan Başla" data-i18n-title="tooltip_restart_game" class="spatial-inner-panel border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-[var(--accent-gold)] w-8 h-8 rounded-xl active:scale-95 transition-all flex items-center justify-center shrink-0 z-10 cursor-pointer">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                    </button>
                    <div class="spatial-inner-panel border-[var(--border-strong)] text-[var(--accent-gold)] px-2.5 py-1 rounded-full font-black text-[11px] sm:text-xs shadow-inner flex items-center gap-1 whitespace-nowrap shrink-0 z-10">
                        ${Icons.coin}
                        <span id="game-gold" class="font-mono font-black text-[var(--text-primary)]">100</span>
                    </div>
                    <div id="game-errors" class="spatial-inner-panel border-rose-500/35 text-rose-400 px-2 py-1 rounded-full font-bold text-[10px] sm:text-xs whitespace-nowrap shrink-0 z-10">Errors: 0/3</div>
                    <div id="game-timer" class="spatial-inner-panel px-2.5 py-1 rounded-full font-mono font-black text-xs sm:text-sm text-[var(--accent-gold-bright)] whitespace-nowrap shrink-0 z-10">00:00</div>
                </div>

                <!-- Alt İnce Şerit: Disiplin Vektör Amblem Rozeti -->
                <div id="game-variant-badge-box" class="w-full px-3 py-1 flex justify-between items-center border-t border-[var(--border-subtle)]/50 text-xs font-black text-[var(--text-primary)] bg-black/10 shrink-0">
                    <span id="game-variant-title" class="flex items-center gap-1.5 drop-shadow-sm text-[11px]" data-i18n="var_classic_full">Classic Sudoku</span>
                    <span id="game-variant-multiplier" class="text-[9px] font-extrabold text-[var(--accent-gold-bright)] spatial-inner-panel px-2 py-0.5 rounded-lg border border-[var(--border-strong)]/60">1.0x Pts</span>
                </div>
            </div>

            <!-- Tahta İçi Mekanik & Yetenek Çubuğu -->
            <div id="game-mechanics-bar" class="hidden w-full mb-1.5 justify-between items-center spatial-hud-bar px-3 py-1 rounded-xl border border-[var(--border-subtle)]/60 text-xs font-black text-[var(--text-primary)] shrink-0">
                <div class="flex items-center gap-1.5 sm:gap-2">
                    <span id="game-energy-pill" class="spatial-inner-panel px-2 py-0.5 rounded-lg text-[10px] font-black text-[var(--accent-gold)] flex items-center gap-1 cursor-pointer"></span>
                    <span id="game-relic-pill" class="hidden spatial-inner-panel border-amber-400/40 px-1.5 py-0.5 rounded-lg text-[10px] font-black text-amber-300 flex items-center gap-1 cursor-pointer hover:brightness-110 active:scale-95 transition-all"></span>
                    <span id="game-crystal-counter" class="text-[10px] font-mono font-black text-[var(--accent-cyan)] flex items-center gap-0.5"></span>
                    <span id="game-momentum-pill" class="hidden bg-amber-500/20 text-amber-300 border border-amber-400/40 px-1.5 py-0.5 rounded-md text-[9px] font-mono font-black animate-pulse"></span>
                </div>
                <div id="game-equipped-abilities" class="flex items-center gap-1.5"></div>
            </div>
            <div id="game-info-popover" class="hidden w-full spatial-glass-card border border-[var(--accent-gold)]/60 rounded-none px-3 py-1.5 mb-2 text-[11px] text-left text-[var(--text-primary)] font-medium leading-snug shadow-lg"></div>

            <!-- Akıllı İpucu Şeridi (İnteraktif Adım Adım Çözücü) -->
            <div id="smart-hint-banner" class="hidden w-full max-w-[380px] spatial-modal-shell border border-[var(--accent-gold)]/80 text-[var(--text-primary)] rounded-2xl p-3 shadow-xl flex-col gap-2 mb-2 relative z-20">
                <div class="flex items-center justify-between w-full gap-2">
                    <div class="flex items-center gap-2 min-w-0">
                        <div class="w-7 h-7 rounded-lg bg-[var(--accent-gold)]/15 border border-[var(--accent-gold)]/40 flex items-center justify-center shrink-0 text-xs">
                            💡
                        </div>
                        <span id="smart-hint-tech" class="text-xs font-black text-[var(--accent-gold-bright)] truncate" data-i18n="hint_banner_title">Akademi İpucu</span>
                        <span id="smart-hint-step-badge" class="hidden text-[9px] font-mono font-bold bg-[var(--accent-gold)]/20 text-[var(--accent-gold-bright)] px-2 py-0.5 rounded-full border border-[var(--accent-gold)]/40 shrink-0"></span>
                    </div>
                    <button id="btn-dismiss-smart-hint" class="spatial-close-btn rounded-full !w-8 !h-8 !min-w-[32px] !min-h-[32px] flex items-center justify-center text-xs font-bold cursor-pointer shrink-0">✕</button>
                </div>
                <p id="smart-hint-text" class="text-xs leading-snug text-[var(--text-primary)]/95 bg-[var(--bg-elevated)]/70 border border-[var(--border-subtle)]/60 rounded-xl px-3 py-2 text-left"></p>
                <button id="hint-practice" class="min-h-[44px] text-xs font-bold text-[var(--accent-gold-text)]" data-i18n="practice_link"></button>
                <div id="smart-hint-actions" class="flex gap-2 w-full mt-1">
                    <button id="btn-step-smart-hint" class="hidden flex-1 rounded-xl min-h-[40px] spatial-inner-panel border border-[var(--border-strong)] text-[var(--text-primary)] font-black text-xs px-3 active:scale-95 transition-all cursor-pointer flex items-center justify-center">
                        <span id="btn-step-smart-hint-label" data-i18n="hint_btn_next_step">Adımı İncele ➔</span>
                    </button>
                    <button id="btn-apply-smart-hint" class="flex-1 rounded-xl min-h-[40px] btn-3d-gold font-black text-xs px-3 active:scale-95 transition-all cursor-pointer flex items-center justify-center">
                        <span data-i18n="hint_btn_apply">Yerleştir (-10 🪙)</span>
                    </button>
                </div>
            </div>

            <!-- Samurai 5-Grid Mini-Radar Seçici Bar -->
            <div id="samurai-radar-bar" class="hidden w-full grid-cols-5 gap-1 mb-2"></div>

            <!-- Sudoku Grid -->
            <div id="sudoku-grid" class="grid grid-cols-9 grid-rows-9 gap-0 bg-[var(--board-bg)] p-[2px] rounded-2xl shadow-2xl mb-2.5 border-2 border-[var(--border-strong)] relative overflow-hidden w-full max-w-[380px] aspect-square"></div>

            <!-- Samurai 21x21 Uzay Boşluğu Viewport -->
            <div id="samurai-viewport" class="hidden w-full flex-1 min-h-[320px] max-h-[430px] rounded-2xl bg-[var(--board-bg)] border-2 border-[var(--border-strong)] shadow-2xl mb-2.5 relative overflow-hidden"></div>

            <!-- Oyun Kontrol Araç Çubuğu (Tactile 3D) -->
            <div class="grid grid-cols-4 gap-2 mb-2.5 w-full max-w-[380px]">
                <button id="btn-hint" class="btn-3d-gold min-h-[52px] py-1 px-1.5 rounded-2xl font-black text-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer w-full">
                    <div class="flex items-center justify-center gap-1 leading-none text-xs font-black">
                        ${Icons.hint}
                        <span data-i18n="btn_hint" class="text-xs font-black tracking-tight">İpucu</span>
                    </div>
                    <div class="flex items-center justify-center gap-1 leading-none text-[10px] font-mono font-extrabold opacity-95">
                        <span id="hint-cost-badge" class="px-1 py-0.5 rounded bg-black/20 whitespace-nowrap shrink-0">10 🪙</span>
                        <span class="opacity-40">•</span>
                        <span id="hint-remaining-badge" class="px-1 py-0.5 rounded bg-black/25 whitespace-nowrap shrink-0">5/5</span>
                    </div>
                </button>
                <button id="btn-toggle-notes" class="panel-tactile-notes min-h-[52px] py-1 px-1.5 rounded-2xl font-black text-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer w-full text-[var(--text-primary)]">
                    <div class="flex items-center justify-center">
                        ${Icons.pen}
                    </div>
                    <span id="notes-status-text" data-i18n="btn_notes_off" class="text-[11px] font-bold tracking-tight">Not: Kapalı</span>
                </button>
                <button id="btn-erase" class="btn-3d-danger min-h-[52px] py-1 px-1.5 rounded-2xl font-black text-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer w-full">
                    <div class="flex items-center justify-center">
                        ${Icons.trash}
                    </div>
                    <span data-i18n="btn_erase" class="text-[11px] font-bold tracking-tight">Sil</span>
                </button>
                <button id="btn-undo" class="panel-tactile-notes min-h-[52px] py-1 px-1.5 rounded-2xl font-black text-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer w-full text-[var(--text-primary)]" title="Geri Al" data-i18n-title="btn_undo">
                    <div class="flex items-center justify-center">
                        <svg class="w-4 h-4 text-[var(--accent-gold)] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M3 10h10a5 5 0 015 5v2M3 10l6-6M3 10l6 6"></path></svg>
                    </div>
                    <span data-i18n="btn_undo" class="text-[11px] font-bold tracking-tight">Geri Al</span>
                </button>
            </div>

            <!-- Ergonomik Model 1 Numpad (Çift Sıralı: 5 + 4) -->
            <div id="numpad-grid" class="flex flex-col gap-1.5 w-full max-w-[380px]">
                <div id="numpad-row-1" class="grid grid-cols-5 gap-1.5 sm:gap-2 w-full"></div>
                <div id="numpad-row-2" class="grid grid-cols-4 gap-1.5 sm:gap-2 w-[82%] sm:w-[84%] mx-auto"></div>
            </div>
        </div>
      </div>
    `;

    this.applyTheme(ShopManager.getActiveTheme());

    // Yandan Açılır Çekmece Menü ve Navigasyon Olayları
    const drawerMenu = document.getElementById('slide-drawer-menu');
    const drawerOverlay = document.getElementById('drawer-overlay');
    const globalUtilityBar = document.getElementById('global-utility-bar');

    const openDrawer = () => {
      if (drawerMenu && drawerOverlay) {
        if (globalUtilityBar) {
          globalUtilityBar.classList.add('opacity-0', 'pointer-events-none');
        }
        drawerMenu.classList.remove('hidden');
        drawerOverlay.classList.remove('hidden');
        void drawerMenu.offsetWidth;
        drawerMenu.classList.remove('-translate-x-full');
        drawerOverlay.classList.remove('opacity-0');
      }
    };

    const closeDrawer = () => {
      if (drawerMenu && drawerOverlay) {
        if (globalUtilityBar) {
          globalUtilityBar.classList.remove('opacity-0', 'pointer-events-none');
        }
        drawerMenu.classList.add('-translate-x-full');
        drawerOverlay.classList.add('opacity-0');
        setTimeout(() => {
          drawerMenu.classList.add('hidden');
          drawerOverlay.classList.add('hidden');
        }, 300);
      }
    };

    document.getElementById('btn-open-drawer')?.addEventListener('click', openDrawer);
    document.getElementById('btn-close-drawer')?.addEventListener('click', closeDrawer);
    drawerOverlay?.addEventListener('click', closeDrawer);

    // Çekmece Hızlı Ayarlar (Dil, Ses, Tema)
    document.getElementById('btn-drawer-lang-toggle')?.addEventListener('click', () => {
      document.getElementById('btn-lang-toggle')?.click();
    });

    document.getElementById('btn-drawer-sound-toggle')?.addEventListener('click', () => {
      document.getElementById('btn-sound-toggle')?.click();
    });

    document.getElementById('btn-drawer-theme-toggle')?.addEventListener('click', () => {
      document.getElementById('btn-theme-toggle')?.click();
    });

    // Çekmece İçi Modallara Yönlendirmeler
    const setupDrawerNav = (btnId: string, modalId: string) => {
      document.getElementById(btnId)?.addEventListener('click', () => {
        closeDrawer();
        setTimeout(() => modalsUI.toggleModal(modalId, true), 200);
      });
    };

    setupDrawerNav('btn-leaderboard', 'view-leaderboard');
    setupDrawerNav('btn-achievements', 'view-achievements');
    setupDrawerNav('btn-shop', 'view-shop');
    setupDrawerNav('btn-menu-open-academy', 'academy-modal');
    setupDrawerNav('btn-menu-open-abilities', 'abilities-modal');

    document.getElementById('btn-new-game')?.addEventListener('click', () => this.navigate('custom'));
    document.getElementById('btn-open-map')?.addEventListener('click', () => this.navigate('map'));
  },

  navigate(viewId: 'menu' | 'map' | 'custom' | 'game') {
    if (viewId === 'menu' || viewId === 'map' || viewId === 'custom') {
        this.setDynamicBackground('lobby');
    }
    // board view is triggered via gameController directly with specific variants

    SoundManager.setInGame(viewId === 'game');
    const views = {
      menu: document.getElementById('view-menu'),
      map: document.getElementById('view-map'),
      custom: document.getElementById('view-custom'),
      game: document.getElementById('game-view')
    };
    Object.entries(views).forEach(([id, el]) => {
      if (!el) return;
      el.classList.toggle('hidden', id !== viewId);
      el.classList.toggle('flex', id === viewId);
    });

    const backdrop = document.querySelector<HTMLElement>('#dynamic-bg-container > div');
    if (backdrop) backdrop.style.background = ['menu','map','custom'].includes(viewId) ? navigationBackdrop : '';
    const globalBar = document.getElementById('global-utility-bar');
    if (globalBar) {
      if (viewId === 'game') {
        globalBar.classList.add('opacity-80', 'py-1', 'border-white/5');
        globalBar.classList.remove('py-1.5', 'border-white/10');
      } else {
        globalBar.classList.remove('opacity-80', 'py-1', 'border-white/5');
        globalBar.classList.add('py-1.5', 'border-white/10');
      }
    }

    if (viewId === 'menu' || viewId === 'map' || viewId === 'custom') {
      UserManager.setPresence('available');
    }
  },

  applyTheme(themeId: string) {
    const container = document.getElementById('container');
    if (!container) return;

    container.classList.remove('theme-obsidian', 'theme-ivory', 'theme-shogun', 'theme-cyber', 'theme-jade', 'theme-egypt', 'theme-frost', 'theme-dark', 'theme-neon', 'theme-emerald');

    const validThemes = ['theme-obsidian', 'theme-ivory', 'theme-shogun', 'theme-cyber', 'theme-jade', 'theme-egypt', 'theme-frost'];
    const resolvedTheme = validThemes.includes(themeId) ? themeId : 'theme-ivory';

    container.classList.add(resolvedTheme);

    const dayOpt = document.getElementById('theme-opt-day');
    const nightOpt = document.getElementById('theme-opt-night');
    if (dayOpt && nightOpt) {
      if (resolvedTheme === 'theme-ivory') {
        dayOpt.className = 'text-[var(--accent-gold)] flex items-center';
        nightOpt.className = 'text-[var(--text-secondary)] opacity-45 flex items-center';
      } else {
        dayOpt.className = 'text-[var(--text-secondary)] opacity-45 flex items-center';
        nightOpt.className = 'text-[var(--accent-gold)] flex items-center';
      }
    }

    const drawerDayOpt = document.getElementById('drawer-theme-opt-day');
    const drawerNightOpt = document.getElementById('drawer-theme-opt-night');
    if (drawerDayOpt && drawerNightOpt) {
      if (resolvedTheme === 'theme-ivory') {
        drawerDayOpt.className = 'text-[var(--accent-gold)] flex items-center';
        drawerNightOpt.className = 'text-[var(--text-secondary)] opacity-45 flex items-center';
      } else {
        drawerDayOpt.className = 'text-[var(--text-secondary)] opacity-45 flex items-center';
        drawerNightOpt.className = 'text-[var(--accent-gold)] flex items-center';
      }
    }
  },

  setDynamicBackground(type: 'lobby' | 'board' | 'arena' | 'clan', variant: SudokuVariant = 'classic') {
    const bgImg = document.getElementById('dynamic-bg-img') as HTMLImageElement;
    if (!bgImg) return;

    let src = '/assets/ui/backgrounds/bg_main_lobby.webp';
    if (type === 'board') {
        src = `/assets/ui/modes/mode_${variant}.webp`; // Oyun disiplinlerine göre (mode_classic, mode_samurai vb.) arka plan değişir.
    }
    else if (type === 'arena') src = '/assets/ui/backgrounds/bg_arena.webp';
    else if (type === 'clan') src = '/assets/ui/backgrounds/bg_clan_dungeon.webp';

    // Smooth transition
    bgImg.style.opacity = '0';
    setTimeout(() => {
        bgImg.src = src;
        // Hata durumunda varsayılan oyun tahtası arka planına düşsün
        bgImg.onerror = () => { bgImg.onerror = null; bgImg.src = '/assets/ui/backgrounds/bg_game_board.webp'; };
        bgImg.style.opacity = type === 'board' ? '0.08' : '0.3'; // Oyun tahtasında arkaplan çok parlamasın diye opacity azaltıldı.
    }, 300);
  },

  showToast(message: string, type: 'success' | 'error' | 'info' = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    let bgClass = 'spatial-inner-panel bg-[var(--bg-elevated)]/95 text-[var(--text-primary)] border-[var(--border-strong)]';
    if (type === 'success') bgClass = 'bg-emerald-950/95 text-emerald-50 border-emerald-400/80';
    if (type === 'error') bgClass = 'bg-rose-950/95 text-rose-50 border-rose-400/80';

    toast.className = `${bgClass} p-4 min-h-[48px] rounded-2xl shadow-2xl border text-sm font-bold flex items-center justify-between pointer-events-auto transition-all transform duration-300 translate-y-[-10px] opacity-0`;
    toast.innerText = message;

    while (container.children.length >= 2) {
      container.firstElementChild?.remove();
    }

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.remove('translate-y-[-10px]', 'opacity-0');
      toast.classList.add('translate-y-0', 'opacity-100');
    }, 10);

    setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-y-[-10px]');
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  },

  showError(r: number, c: number) {
    const boardEl = document.getElementById('sudoku-grid');
    if (!boardEl) return;
    const index = r * 9 + c;
    const cell = boardEl.children[index] as HTMLElement;
    if (cell) {
      cell.classList.add('!bg-rose-600', '!text-white', 'animate-pulse');
      setTimeout(() => {
        cell.classList.remove('!bg-rose-600', '!text-white', 'animate-pulse');
      }, 600);
    }
  },

  updateHeaderGold(gold: number) {
    const goldEl = document.getElementById('menu-gold');
    const gameGoldEl = document.getElementById('game-gold');
    if (goldEl) {
      goldEl.innerText = gold.toString();
    }
    if (gameGoldEl) {
      gameGoldEl.innerText = gold.toString();
    }
  },

  updateInboxBadge(count: number) {
    const badge = document.getElementById('inbox-badge-count');
    if (badge) {
      if (count > 0) {
        badge.innerText = count > 9 ? '9+' : count.toString();
        badge.classList.remove('hidden');
        badge.classList.add('flex');
      } else {
        badge.classList.add('hidden');
        badge.classList.remove('flex');
      }
    }
  },

  async promptNotificationPermission(reason: 'startup' | 'duel' = 'startup'): Promise<boolean> {
    if (UserManager.getNotificationsEnabled()) {
      return true;
    }

    if (Capacitor.isNativePlatform()) {
      try {
        const permStatus = await PushNotifications.checkPermissions();
        if (permStatus.receive === 'granted') {
          UserManager.saveNotificationsEnabled(true);
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('sudoku_notify_prompted', '1');
          }
          return true;
        }
      } catch (e) {
        console.warn('Native checkPermissions error:', e);
      }
    } else {
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        UserManager.saveNotificationsEnabled(true);
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('sudoku_notify_prompted', '1');
        }
        return true;
      }
    }

    if (reason === 'startup' && typeof localStorage !== 'undefined' && localStorage.getItem('sudoku_notify_prompted') === '1') {
      return false;
    }

    return new Promise((resolve) => {
      const existing = document.getElementById('notify-permission-modal');
      if (existing) existing.remove();

      const modal = document.createElement('div');
      modal.id = 'notify-permission-modal';
      modal.className = 'fixed inset-0 spatial-modal-backdrop flex flex-col items-center justify-center z-[10000] p-4 transition-opacity duration-300 pointer-events-auto';

      const isEn = getLang() === 'en';
      const title = isEn ? 'Live Duel Notifications' : 'Canlı Düello Bildirimleri';
      const desc = reason === 'duel'
        ? (isEn ? 'Allow notifications to get notified instantly when your opponent accepts your duel invite.' : 'Rakibiniz düello davetinizi kabul ettiğinde anında haberdar olmak için bildirimlere izin verin.')
        : (isEn ? 'Would you like to allow notifications so you never miss live duel invites from friends?' : 'Arkadaşlarınızdan gelen canlı düello davetlerini kaçırmamak için bildirimlere izin vermek ister misiniz?');

      modal.innerHTML = `
        <div class="spatial-modal-shell modal-fixed-shell rounded-3xl p-5 sm:p-6 w-full max-w-xs flex flex-col items-center text-center transform scale-95 transition-transform duration-300 relative overflow-hidden">
          <div class="w-12 h-12 spatial-inner-panel text-[var(--accent-gold-bright)] rounded-2xl flex items-center justify-center text-2xl mb-3 border-[var(--border-strong)] z-10 shrink-0">
            ${Icons.bell}
          </div>
          <h3 class="text-[var(--text-primary)] font-black text-base sm:text-lg mb-1.5 z-10 shrink-0">${title}</h3>
          <p class="text-[var(--text-secondary)] text-[11px] font-medium leading-relaxed mb-5 z-10 shrink-0">${desc}</p>
          <div class="w-full flex flex-col gap-2 z-10 shrink-0">
            <button id="btn-notify-allow" class="w-full min-h-[44px] btn-3d-gold font-black py-2.5 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
              ${isEn ? 'Allow' : 'İzin Ver'}
            </button>
            <button id="btn-notify-cancel" class="w-full min-h-[44px] spatial-inner-panel hover:border-[var(--border-strong)] text-[var(--text-primary)] font-bold py-2.5 rounded-2xl active:scale-95 transition-all text-xs cursor-pointer flex items-center justify-center">
              ${isEn ? 'Not Now' : 'Şimdi Değil'}
            </button>
          </div>
        </div>
      `;

      document.body.appendChild(modal);

      requestAnimationFrame(() => {
        modal.classList.add('opacity-100');
        const box = modal.querySelector('div');
        if (box) box.classList.replace('scale-95', 'scale-100');
      });

      const cleanup = () => {
        modal.classList.remove('opacity-100');
        modal.classList.add('opacity-0');
        setTimeout(() => modal.remove(), 300);
      };

      document.getElementById('btn-notify-allow')?.addEventListener('click', async () => {
        cleanup();
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('sudoku_notify_prompted', '1');
        }
        if (Capacitor.isNativePlatform()) {
          try {
            const reqStatus = await PushNotifications.requestPermissions();
            if (reqStatus.receive === 'granted') {
              await PushNotifications.register();
              UserManager.saveNotificationsEnabled(true);
              const msg = isEn ? 'Notifications enabled!' : 'Bildirimler açıldı!';
              coreUI.showToast(msg, 'success');
              resolve(true);
              return;
            }
          } catch (e) {
            console.warn('Native requestPermissions error:', e);
          }
          UserManager.saveNotificationsEnabled(false);
          resolve(false);
          return;
        }

        try {
          if (typeof window !== 'undefined' && 'Notification' in window) {
            const permission = await Notification.requestPermission();
            if (permission === 'granted') {
              UserManager.saveNotificationsEnabled(true);
              const msg = isEn ? 'Notifications enabled!' : 'Bildirimler açıldı!';
              coreUI.showToast(msg, 'success');
              resolve(true);
              return;
            }
          }
        } catch {
          // ignore
        }
        UserManager.saveNotificationsEnabled(false);
        resolve(false);
      });

      document.getElementById('btn-notify-cancel')?.addEventListener('click', () => {
        cleanup();
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('sudoku_notify_prompted', '1');
        }
        UserManager.saveNotificationsEnabled(false);
        resolve(false);
      });
    });
  },

  toggleGameInfoPopover(energyId: string) {
    const popover = document.getElementById('game-info-popover');
    if (!popover) return;

    if (gamePopoverTimer) {
      clearTimeout(gamePopoverTimer);
      gamePopoverTimer = null;
    }

    if (!popover.classList.contains('hidden') && popover.getAttribute('data-active-energy') === energyId) {
      popover.classList.add('hidden');
      popover.innerText = '';
      popover.removeAttribute('data-active-energy');
    } else {
      let infoKey = 'info_mod_crystal';
      if (energyId === 'spark_flow') infoKey = 'info_mod_spark';
      else if (energyId === 'sealed_path' || energyId === 'double_seal') infoKey = 'info_mod_key_seal';
      else if (energyId === 'mystery_vault') infoKey = 'info_mod_treasure';
      else if (energyId === 'flawless_trial') infoKey = 'info_mod_flawless';
      else if (energyId === 'one_breath') infoKey = 'info_mod_one_breath';
      else if (energyId === 'sprint_rush') infoKey = 'info_mod_sprint';
      else if (energyId === 'milestone_vault') infoKey = 'info_mod_milestone';
      else if (energyId === 'region_guardian') infoKey = 'info_mod_guardian';

      popover.innerText = t(infoKey);
      popover.setAttribute('data-active-energy', energyId);
      popover.classList.remove('hidden');

      gamePopoverTimer = setTimeout(() => {
        popover.classList.add('hidden');
        popover.innerText = '';
        popover.removeAttribute('data-active-energy');
        gamePopoverTimer = null;
      }, 4000);
    }
  }
};
