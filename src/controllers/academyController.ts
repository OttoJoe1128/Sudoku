import { AnalyticsService as metrics } from '../services/analyticsService';
import { openPractice, practiceMenu } from './practiceController';
import { lessons, techniques } from '../engine/practice';
import { UIManager } from '../ui';
import { SoundManager } from '../engine/soundManager';
import { t } from '../i18n/translations';
import { UserManager } from '../store/userState';
import { SudokuVariant } from '../engine/sudoku';
import { REGIONS } from '../engine/rhythmConfig';
import {
  ACADEMY_LESSONS,
  AcademyLesson,
  getAcademyLessonForRegion,
  getAcademyLessonForLevel,
  isLessonUnlocked,
  markRegionLessonSeen,
  shouldAutoShowRegionLesson
} from '../engine/academyData';

let currentLessonRegionId: number | null = null;
let academyDemoInterval: ReturnType<typeof setInterval> | null = null;
let currentDemoStep: 0 | 1 | 2 = 0;

export function stopAcademyDemo(): void {
  if (academyDemoInterval !== null) {
    clearInterval(academyDemoInterval);
    academyDemoInterval = null;
  }
}

export function closeAcademyModal(): void {
  stopAcademyDemo();
  UIManager.toggleModal('academy-modal', false);
}

export function openAcademyLesson(regionId: number, isAutoIntro: boolean = false): void {
  stopAcademyDemo();
  metrics.trackEvent('lesson_open',{lesson:regionId,auto:isAutoIntro});
  currentLessonRegionId = regionId;
  const lesson = getAcademyLessonForRegion(regionId);
  const region = REGIONS.find(r => r.id === lesson.regionId) || REGIONS[0];

  UIManager.toggleModal('academy-modal', true);

  const listView = document.getElementById('academy-list-view');
  const detailView = document.getElementById('academy-detail-view');
  const newBadge = document.getElementById('academy-new-badge');
  const lessonRegion = document.getElementById('academy-lesson-region');
  const lessonTitle = document.getElementById('academy-lesson-title');
  const lessonSummary = document.getElementById('academy-lesson-summary');
  const lessonTip = document.getElementById('academy-lesson-tip');

  if (listView) {
    listView.classList.add('hidden');
    listView.classList.remove('flex');
  }
  if (detailView) {
    detailView.classList.remove('hidden');
    detailView.classList.add('flex');
  }

  if (newBadge) {
    if (isAutoIntro) newBadge.classList.remove('hidden');
    else newBadge.classList.add('hidden');
  }

  if (lessonRegion) lessonRegion.innerText = t('map_region_label', { id: lesson.regionId });
  if (lessonTitle) lessonTitle.innerText = `${t(region.key)} · ${t('tech_' + lesson.techniqueId)}`;
  if (lessonSummary) lessonSummary.innerText = t('academy_summary_' + lesson.techniqueId);
  if (lessonTip) lessonTip.innerText = t('academy_tip_' + lesson.techniqueId);

  const practiceBtn = document.getElementById('academy-practice');
  if (practiceBtn) {
    const related: Record<string, string> = {
      row_col_scan: 'hidden_single', box_elimination: 'hidden_single', pencil_marks: 'naked_single',
      crosshatching: 'hidden_single', locked_candidates: 'pointing_pairs', xy_chain: 'y_wing',
      unique_rectangle: 'naked_pairs', grandmaster_synthesis: 'kite'
    };
    const technique = techniques.find(k => lessons[k] === (related[lesson.techniqueId] || lesson.techniqueId));
    if (technique) practiceBtn.textContent = t('practice_link') + ' ' + t('tech_' + lessons[technique]);
    practiceBtn.style.display = technique ? 'block' : 'none';
    practiceBtn.onclick = technique ? () => { stopAcademyDemo(); openPractice(technique); } : null;
  }
  const coverImg = document.getElementById('academy-lesson-cover') as HTMLImageElement;
  if (coverImg) {
    const regionIdStr = region.id.toString().padStart(2, '0');
    const slugs: Record<number, string> = { 1:'basics', 2:'singles', 3:'pairs', 4:'triples', 5:'xwing', 6:'ywing', 7:'swordfish', 8:'jellyfish', 9:'xywing', 10:'xyzwing', 11:'bug', 12:'ur', 13:'skyscrapers', 14:'kites', 15:'empty_rect', 16:'finned', 17:'sashimi', 18:'als', 19:'chain', 20:'master' };
    const slug = slugs[region.id] || 'basics';
    coverImg.style.display = 'block';
    coverImg.src = `/assets/ui/regions/region_${regionIdStr}_${slug}.webp`;
    coverImg.onerror = () => {
      coverImg.style.display = 'none';
    };
  }

  currentDemoStep = 0;
  renderDiagramGrid(lesson, currentDemoStep);

  const simulateBtn = document.getElementById('btn-academy-simulate-step');
  const simulateLabel = document.getElementById('academy-simulate-step-label');

  if (simulateBtn) {
    simulateBtn.classList.remove('hidden');
    simulateBtn.classList.add('flex');
    if (simulateLabel) simulateLabel.innerText = t('academy_btn_play_demo');

    simulateBtn.onclick = () => {
      SoundManager.playNumber();
      if (academyDemoInterval !== null) {
        stopAcademyDemo();
        currentDemoStep = 0;
        renderDiagramGrid(lesson, currentDemoStep);
        if (simulateLabel) simulateLabel.innerText = t('academy_btn_play_demo');
      } else {
        if (simulateLabel) simulateLabel.innerText = t('academy_btn_stop_demo');
        currentDemoStep = 1;
        renderDiagramGrid(lesson, currentDemoStep);

        academyDemoInterval = setInterval(() => {
          currentDemoStep = ((currentDemoStep + 1) % 3) as 0 | 1 | 2;
          renderDiagramGrid(lesson, currentDemoStep);
        }, 1100);
      }
    };
  }

  markRegionLessonSeen(regionId);
}

function renderDiagramGrid(lesson: AcademyLesson, step: 0 | 1 | 2): void {
  const diagramGrid = document.getElementById('academy-lesson-diagram');
  if (!diagramGrid) return;
  diagramGrid.innerHTML = '';
  lesson.diagramCells.forEach(cell => {
    const cellDiv = document.createElement('div');
    let cellClasses = 'flex items-center justify-center font-mono font-black text-xs rounded-xl border select-none transition-all duration-300 ';
    let cellValue = cell.value;

    if (cell.role === 'target') {
      if (step === 2) {
        cellClasses += 'bg-emerald-500/30 text-emerald-300 border-emerald-400 shadow-lg scale-105 ring-2 ring-emerald-400/50';
      } else if (step === 1) {
        cellClasses += 'bg-[var(--accent-gold)] text-[var(--text-on-gold)] border-[var(--accent-gold-bright)] shadow-md animate-pulse';
      } else {
        cellClasses += 'bg-[var(--accent-gold)] text-[var(--text-on-gold)] border-[var(--accent-gold-bright)] shadow-md';
      }
    } else if (cell.role === 'highlight') {
      if (step === 0) {
        cellClasses += 'bg-[var(--accent-cyan)]/20 text-[var(--accent-cyan)] border-[var(--accent-cyan)]/60 animate-pulse';
      } else {
        cellClasses += 'bg-[var(--accent-cyan)]/20 text-[var(--accent-cyan)] border-[var(--accent-cyan)]/60';
      }
    } else if (cell.role === 'eliminated') {
      if (step === 1 || step === 2) {
        cellClasses += 'bg-rose-950/70 text-rose-500 border-rose-500 line-through opacity-40 scale-95';
        cellValue = '✕';
      } else {
        cellClasses += 'bg-rose-950/40 text-rose-400 border-rose-500/40 line-through';
      }
    } else if (cell.role === 'given') {
      cellClasses += 'bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border-strong)]';
    } else {
      cellClasses += 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-subtle)]';
    }

    cellDiv.className = cellClasses;
    cellDiv.innerText = cellValue;
    diagramGrid.appendChild(cellDiv);
  });
}

export function openAcademyBooklet(maxUnlockedLevel?: number): void {
  stopAcademyDemo();
  const variants: SudokuVariant[] = ['classic', 'irregular', 'killer', 'wordoku', 'samurai'];
  const maxLvl = maxUnlockedLevel !== undefined
    ? maxUnlockedLevel
    : Math.max(1, ...variants.map(v => UserManager.getVariantLevel(v)));

  UIManager.toggleModal('academy-modal', true);

  const listView = document.getElementById('academy-list-view');
  const detailView = document.getElementById('academy-detail-view');
  const summaryEl = document.getElementById('academy-unlocked-summary');
  const listContainer = document.getElementById('academy-lessons-list');

  if (detailView) {
    detailView.classList.add('hidden');
    detailView.classList.remove('flex');
  }
  if (listView) {
    listView.classList.remove('hidden');
    listView.classList.add('flex');
  }

  const unlockedCount = ACADEMY_LESSONS.filter(l => isLessonUnlocked(l, maxLvl)).length;
  if (summaryEl) summaryEl.innerText = t('academy_unlocked_count', { unlocked: unlockedCount });

  if (listContainer) {
    listContainer.innerHTML = '';
    practiceMenu(listContainer);
    ACADEMY_LESSONS.forEach(lesson => {
      const region = REGIONS.find(r => r.id === lesson.regionId) || REGIONS[0];
      const unlocked = isLessonUnlocked(lesson, maxLvl);
      const card = document.createElement('div');

      if (unlocked) {
        card.className = 'w-full spatial-glass-card rounded-2xl p-3 flex justify-between items-center cursor-pointer active:scale-[0.98] transition-all border-l-4 border-l-[var(--accent-gold)]';
        card.setAttribute('data-academy-region', lesson.regionId.toString());
        card.setAttribute('data-unlocked', 'true');
        card.innerHTML = `
          <div class="text-left min-w-0 flex-1 pr-2">
            <span class="text-[9px] font-black uppercase text-[var(--accent-gold-text)] tracking-wider block mb-0.5">${t('map_region_label', { id: lesson.regionId })} · ${t(region.key)}</span>
            <h5 class="text-xs font-black text-[var(--text-primary)] truncate">${t('tech_' + lesson.techniqueId)}</h5>
          </div>
          <div class="w-8 h-8 rounded-xl bg-[var(--accent-gold)]/15 text-[var(--accent-gold-text)] flex items-center justify-center text-xs font-black shrink-0">
            📖 ➔
          </div>
        `;
        card.onclick = () => {
          SoundManager.playNumber();
          openAcademyLesson(lesson.regionId, false);
        };
      } else {
        card.className = 'w-full spatial-inner-panel rounded-2xl p-3 flex justify-between items-center opacity-75 cursor-not-allowed select-none border-l-4 border-l-transparent';
        card.setAttribute('data-academy-region', lesson.regionId.toString());
        card.setAttribute('data-unlocked', 'false');
        card.innerHTML = `
          <div class="text-left min-w-0 flex-1 pr-2">
            <span class="text-[9px] font-black uppercase text-[var(--text-secondary)] tracking-wider block mb-0.5">${t('map_region_label', { id: lesson.regionId })} · ${t(region.key)}</span>
            <h5 class="text-xs font-black text-[var(--text-secondary)] truncate">${t('tech_' + lesson.techniqueId)}</h5>
          </div>
          <span class="text-[10px] font-bold text-[var(--text-secondary)] shrink-0 px-2 py-0.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)]">🔒 ${t('academy_locked_hint', { level: lesson.unlockLevel })}</span>
        `;
      }

      listContainer.appendChild(card);
    });
  }
}

export function maybeShowRegionIntroLesson(level: number): boolean {
  const lesson = shouldAutoShowRegionLesson(level);
  if (!lesson) return false;

  const tourOverlay = document.getElementById('app-tour-overlay');
  const isTourActive = tourOverlay && !tourOverlay.classList.contains('hidden');
  if (isTourActive) return false;

  openAcademyLesson(lesson.regionId, true);
  return true;
}

export function refreshAcademyLanguageUI(): void {
  const modal = document.getElementById('academy-modal');
  if (!modal || modal.classList.contains('hidden')) return;

  const detailView = document.getElementById('academy-detail-view');
  if (detailView && !detailView.classList.contains('hidden') && currentLessonRegionId !== null) {
    openAcademyLesson(currentLessonRegionId, false);
  } else {
    openAcademyBooklet();
  }
}

export function initAcademyController(): void {
  const openHandler = () => {
    SoundManager.playNumber();
    openAcademyBooklet();
  };

  document.getElementById('btn-open-academy')?.addEventListener('click', openHandler);
  document.getElementById('btn-menu-open-academy')?.addEventListener('click', openHandler);

  document.getElementById('btn-close-academy')?.addEventListener('click', () => {
    closeAcademyModal();
  });

  document.getElementById('btn-academy-got-it')?.addEventListener('click', () => {
    if (currentLessonRegionId) metrics.trackEvent('lesson_ack',{lesson:currentLessonRegionId});
    SoundManager.playNumber();
    closeAcademyModal();
  });

  document.getElementById('btn-academy-back-list')?.addEventListener('click', () => {
    SoundManager.playNumber();
    openAcademyBooklet();
  });
}
