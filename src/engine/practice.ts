import { CoreSolver } from "./core/solver";
import { evaluateBoard } from './core/grader/evaluator';
import { GraderState } from './core/grader/techniques';
import type { SolveStep, TechniqueName } from './core/grader/types';
import pool from './core/pool/data/puzzles.json';

export const lessons = {
  'Naked Single': 'naked_single', 'Hidden Single': 'hidden_single',
  'Pointing Pair/Triple': 'pointing_pairs', 'Box/Line Reduction': 'box_line_reduction',
  'Naked Pair': 'naked_pairs', 'Hidden Pair': 'hidden_pairs',
  'Naked Triple': 'naked_triples', 'Hidden Triple': 'hidden_triples',
  'X-Wing': 'x_wing', 'XY-Wing': 'y_wing', Skyscraper: 'skyscraper',
  'Two-String Kite': 'kite', Swordfish: 'swordfish'
} as const satisfies Record<Exclude<TechniqueName,'Unique Rectangle Type 1'>, string>;
export type Technique = keyof typeof lessons;
export const techniques = Object.keys(lessons) as Technique[];

// Real boards only. Replay all earlier eliminations before posing the question.
const examples: Record<Technique, [keyof typeof pool, number[]]> = {
  'Naked Single': ['Kolay',[0,1,2]], 'Hidden Single': ['Kolay',[63,121,144]],
  'Pointing Pair/Triple': ['Orta',[0,1,2]], 'Box/Line Reduction': ['Orta',[1,3,6]],
  'Naked Pair': ['Orta',[2,3,4]], 'Hidden Pair': ['Zor',[1,2,4]],
  'Naked Triple': ['Zor',[0,10,24]], 'Hidden Triple': ['Zor',[7,23,36]],
  'X-Wing': ['Zor',[3,11,12]], 'XY-Wing': ['Uzman',[2,5,8]],
  Skyscraper: ['Uzman',[0,1,3]], 'Two-String Kite': ['Uzman',[14,18,50]],
  Swordfish: ['Uzman',[152,157,168]]
};

export function practice(tech: Technique, index: number) {
  const [tier, ids] = examples[tech];
  const board = pool[tier][ids[index]].split('').map(Number);
  const state = new GraderState(board);
  for (const step of evaluateBoard(board).steps) {
    if (step.technique === tech) return { state, step, solution: CoreSolver.solve(board, 1)[0] };
    for (const a of step.actions) {
      if (a.type === 'place') state.place(a.cell, a.digit);
      else state.eliminate(a.cell, a.digit);
    }
  }
  throw new Error('Missing practice step: ' + tech);
}

export function hardest(board: number[][], regionMap?: number[][]): Technique | undefined {
  if (board?.length !== 9 || !board.flat().some(Boolean)) return;
  const steps = evaluateBoard(board.flat(), regionMap?.flat()).steps;
  const best = steps.reduce<SolveStep | undefined>((a,b) => !a || b.difficultyScore > a.difficultyScore ? b : a, undefined);
  return techniques.find(k => k === best?.technique);
}

export function coordinate(cell: number) {
  return 'ABCDEFGHI'[Math.floor(cell / 9)] + (cell % 9 + 1);
}
