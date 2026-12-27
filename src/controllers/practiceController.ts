import { AnalyticsService as metrics } from '../services/analyticsService';
import { coordinate, lessons, practice, techniques, type Technique } from '../engine/practice';
import { t } from '../i18n/translations';
import { auth } from '../api/firebase';

function progress(tech: Technique, solved?: number) {
  const key = 'academy-v1:' + (auth.currentUser?.uid || 'guest') + ':' + tech;
  try {
    let mask = Number(localStorage.getItem(key)) & 7;
    if (solved !== undefined) {
      mask |= 1 << solved;
      localStorage.setItem(key, String(mask));
    }
    return mask;
  } catch { return 0; }
}

function button(label: string, click: () => void) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'min-h-[44px] px-3 rounded-xl spatial-inner-panel text-xs font-bold active:translate-y-0.5';
  b.textContent = label;
  b.onclick = click;
  return b;
}

export function practiceMenu(container: HTMLElement) {
  const row = document.createElement('div');
  row.className = 'shrink-0 grid grid-cols-2 gap-2 mb-2';
  const heading = document.createElement('strong');
  heading.className = 'col-span-2 text-sm text-[var(--accent-gold-text)]';
  heading.textContent = t('practice_title');
  row.append(heading);
  for (const tech of techniques) {
    const b = button('', () => openPractice(tech, refresh));
    function refresh() {
      const mask = progress(tech);
      b.textContent = t('tech_' + lessons[tech]) + ' · ' + [1,2,4].filter(n => n & mask).length + '/3';
    }
    refresh();
    row.append(b);
  }
  container.append(row);
}

export function openPractice(tech: Technique, onClose?: () => void) {
  if (document.getElementById('tech-practice')) return;
  const dialog = document.createElement('dialog');
  metrics.trackEvent('lesson_practice',{technique:lessons[tech]});
  dialog.id = 'tech-practice';
  dialog.className = 'spatial-modal-shell rounded-3xl text-[var(--text-primary)]';
  dialog.style.cssText = 'width:min(94vw,440px);max-height:90dvh;overflow:auto;margin:auto;padding:14px;background:var(--bg-elevated);color:var(--text-primary)';
  dialog.onclose = () => { dialog.remove(); onClose?.(); };
  dialog.setAttribute('aria-labelledby', 'practice-heading');
  document.body.append(dialog);
  const mask = progress(tech);
  let index = Math.max(0,[1,2,4].findIndex(n => !(mask & n)));
  function render() {
    const { state, step, solution } = practice(tech, index);
    const action = step.actions[0];
    const id = lessons[tech];
    const placing = action.type === 'place';
    dialog.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <h3 id="practice-heading" class="font-black text-base">${t('tech_' + id)} · ${index+1}/3</h3>
      </div>
      <p class="text-xs my-2">${t('academy_summary_' + id)}</p>
      <div class="grid font-mono" style="grid-template-columns:16px repeat(9,1fr);line-height:1"></div>
      <p class="text-sm font-bold my-2">${t(placing ? 'practice_place' : 'practice_remove',{ digit:action.digit })}</p>
      <div class="grid grid-cols-3 gap-2"></div>
      <p role="status" class="text-xs my-2"></p>
      <footer class="flex gap-2 justify-between"></footer>`;
    dialog.querySelector('h3')!.after(button(t('practice_close'), () => dialog.close()));
    const [grid, choices] = dialog.querySelectorAll<HTMLElement>('.grid');
    const status = dialog.querySelector<HTMLElement>('[role=status]')!;
    const footer = dialog.querySelector('footer')!;
    const cells: HTMLElement[] = [];
    for (const char of ' 123456789') {
      const label = document.createElement('small');
      label.className = 'text-center';
      label.textContent = char;
      grid.append(label);
    }
    state.board.forEach((val,i) => {
      if (i%9 === 0) {
        const label = document.createElement('small');
        label.className = 'self-center';
        label.textContent = coordinate(i)[0];
        grid.append(label);
      }
      const cell = document.createElement('span');
      cells.push(cell);
      cell.style.cssText = 'aspect-ratio:1;display:grid;place-items:center;border:1px solid var(--border-subtle);font-size:clamp(14px,4vw,20px)';
      if (i%3 === 0) cell.style.borderLeft = '2px solid currentColor';
      if (i%27 < 9) cell.style.borderTop = '2px solid currentColor';
      if (val) cell.textContent = String(val);
      else {
        cell.style.gridTemplateColumns = 'repeat(3,1fr)';
        cell.style.fontSize = 'clamp(8px,2.5vw,11px)';
        for (let d=1; d<=9; d++) {
          const candidate = document.createElement('span');
          if (state.candidates[i] & (1 << (d-1))) candidate.textContent = String(d);
          if (d === action.digit) candidate.style.fontWeight = '900';
          cell.append(candidate);
        }
      }
      grid.append(cell);
    });
    function reveal() {
      for (const i of step.causeCells) cells[i].style.background = '#0ea5e955';
      status.textContent = t('academy_tip_' + id);
    }
    footer.append(button(t('practice_hint'), reveal));
    const wrong = state.board.map((_,i) => i).filter(i =>
      !state.board[i] && (placing || solution[i] === action.digit) && !step.actions.some(a => a.cell === i && a.digit === action.digit));
    wrong.sort((a,b) => Number(!!(state.candidates[b] & (1<<(action.digit-1)))) -
      Number(!!(state.candidates[a] & (1<<(action.digit-1)))));
    if (wrong.length < 2) {
      for (let i=0; i<81 && wrong.length<2; i++) {
        if (!state.board[i] && !(state.candidates[i] & (1<<(action.digit-1))) && !wrong.includes(i)) wrong.push(i);
      }
    }
    const options = wrong.slice(0,2);
    options.splice((action.cell + index) % 3,0,action.cell);
    for (const i of options) {
      const b = button(coordinate(i), () => {
        metrics.trackEvent('practice_result',{technique:lessons[tech],result:i === action.cell ? 'correct' : 'retry'});
        reveal();
        if (i !== action.cell) {
          b.disabled = true;
          b.style.opacity = '0.5';
          status.textContent = t('practice_retry') + ' ' + status.textContent;
          return;
        }
        progress(tech,index);
        for (const a of step.actions) {
          const cell = cells[a.cell];
          if (placing) {
            cell.style.gridTemplateColumns = '1fr';
            cell.style.fontSize = '18px';
            cell.textContent = String(a.digit);
          } else {
            const mark = cell.children[a.digit-1] as HTMLElement;
            mark.style.textDecoration = 'line-through';
            mark.style.background = '#ef444477';
          }
          cell.style.boxShadow = 'inset 0 0 0 2px #10b981';
        }
        status.textContent = t('practice_done') + ' ' + step.actions.map(a => coordinate(a.cell) + (placing ? ' = ' : ' − ') + a.digit).join(' · ');
        choices.replaceChildren();
        footer.replaceChildren(button(t('practice_next'), () => { index=(index+1)%3; render(); }));
      });
      choices.append(b);
    }
    dialog.scrollTop = 0;
  }
  render();
  dialog.showModal();
}
