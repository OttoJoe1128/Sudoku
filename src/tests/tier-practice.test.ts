// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { techniques, practice, lessons, coordinate, hardest } from '../engine/practice';
import { timedBest, tiers } from '../engine/tiers';
import { findSmartHint } from '../engine/hintSolver';
import { flatTo2D } from '../engine/core/seedProtocol';
import { TRANSLATIONS } from '../i18n/translations';
import { openPractice } from '../controllers/practiceController';
import { customModeTemplate } from '../ui/templates/custom';
import { setupCustomTimeButtons, refreshTiers } from '../controllers/modalsController';

import { saveActiveGameRecord, getSavedGamesList, clearSavedGame } from '../controllers/saveController';
import { SudokuGen } from '../engine/sudoku';
import { getRegionForLevel } from '../engine/rhythmConfig';
import { tierFor } from '../engine/tiers';

describe('Engine and learning', () => {
  it('replays 39 real steps and verifies every action against the solution', () => {
    expect(techniques).toHaveLength(13);
    for (const tech of techniques) {
      for (const lang of Object.values(TRANSLATIONS)) {
        for (const prefix of ['tech_', 'academy_summary_', 'academy_tip_']) expect(lang[prefix + lessons[tech]]).toBeTruthy();
      }
      for (let i=0;i<3;i++) {
        const { state,step,solution } = practice(tech,i);
        expect(step.technique).toBe(tech);
        for (const a of step.actions) {
          expect(state.board[a.cell]).toBe(0);
          expect(state.candidates[a.cell] & (1<<(a.digit-1))).toBeTruthy();
          expect(solution[a.cell] === a.digit).toBe(a.type === 'place');
        }
      }
    }
  });
  it('never places an eliminated candidate', () => {
    let advanced = 0;
    for (const tech of techniques) {
      const { state, solution } = practice(tech,0);
      const board = flatTo2D(state.board);
      const hint = findSmartHint(board,flatTo2D(solution))!;
      expect(hint.digit).toBe(solution[hint.row*9+hint.col]);
      if (hint.lesson) advanced++;
      expect(hardest(board)).toBeTruthy();
    }
    expect(advanced).toBeGreaterThan(4);
  });
  it('opens an interactive nine-by-nine exercise and checks an answer', () => {
    openPractice('X-Wing');
    const dialog = document.querySelector('dialog')!;
    const target = practice('X-Wing',0).step.actions[0];
    const btn = Array.from(dialog.querySelectorAll('button')).find(b=>b.textContent===coordinate(target.cell));
    btn!.click();
    expect(dialog.querySelector('[role=status]')?.textContent).toContain(coordinate(target.cell));
    dialog.close();
  });
  it('switches between five and four tiers and isolates personal bests', () => {
    document.body.innerHTML = customModeTemplate;
    setupCustomTimeButtons();
    refreshTiers();
    const shown = () => tiers.filter(d=>document.getElementById('btn-custom-'+d)!.style.display !== 'none');
    expect(shown()).toHaveLength(5);
    document.getElementById('btn-custom-time-3m')!.click();
    expect(shown()).toEqual(tiers.slice(0,4));
    timedBest('a','classic','uzman',180,90);
    expect(timedBest('a','classic','uzman',180,95)).toBe(90);
    expect(timedBest('a','classic','uzman',420)).toBeUndefined();
    expect(timedBest('a','classic','zor',180)).toBeUndefined();
    expect(timedBest('b','classic','uzman',180)).toBeUndefined();
  });
});

it('keeps a resumed timed expert save separate from an untimed master save', () => {
  localStorage.clear();
  for (const diff of ['uzman','usta'] as const) {
    const { puzzle,solution } = SudokuGen.generate(diff,{seed: 99});
    saveActiveGameRecord({
      variant:'classic', level:900, diff, timeElapsed:12, timeLimitSec:diff === 'usta' ? 0 : 180,
      customSaveId:'saved_custom_' + diff, isMatchMode:false, isCustomGameMode:true,
      userBoard:puzzle, initialBoard:puzzle, currentSolution:solution, errors:0
    });
  }
  expect(getSavedGamesList().filter(g=>g.isCustomMode)).toHaveLength(2);
  clearSavedGame('classic',900,true,undefined,'saved_custom_usta');
  expect(getSavedGamesList().find(g=>g.isCustomMode)).toMatchObject({diff:'uzman',timeLimitSec:180,timeElapsed:12});
});

it('keeps region generation and the map label aligned at all levels', () => {
  for (let level=1;level<=1000;level++) {
    expect(getRegionForLevel(level).difficulty).toBe(tierFor(level));
  }
});
