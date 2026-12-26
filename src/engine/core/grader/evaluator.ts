import {
  GraderState,
  findNakedSingle,
  findHiddenSingle,
  findPointingPairTriple,
  findBoxLineReduction,
  findNakedPair,
  findHiddenPair,
  findNakedTriple,
  findHiddenTriple,
  findXWing,
  findXYWing,
  findSkyscraper,
  findTwoStringKite,
  findSwordfish
} from './techniques';
import { GraderResult, SolveStep } from './types';
import { PuzzleDifficulty } from '../types';

export function evaluateBoard(board: number[], regionMap?: number[]): GraderResult {
  const state = new GraderState(board, regionMap);
  const steps: SolveStep[] = [];

  let stuck = false;
  let iterations = 0;
  const maxIterations = 800;

  while (!state.isSolved && !stuck && iterations < maxIterations) {
    iterations++;

    // Teknikleri kolaydan zora hiyerarşik olarak dene (SE / HoDoKu sırası)
    let step: SolveStep | null = null;

    step = findNakedSingle(state);
    if (!step) step = findHiddenSingle(state);
    if (!step) step = findPointingPairTriple(state);
    if (!step) step = findBoxLineReduction(state);
    if (!step) step = findNakedPair(state);
    if (!step) step = findHiddenPair(state);
    if (!step) step = findNakedTriple(state);
    if (!step) step = findHiddenTriple(state);
    if (!step) step = findXWing(state);
    if (!step) step = findXYWing(state);
    if (!step) step = findSkyscraper(state);
    if (!step) step = findTwoStringKite(state);
    if (!step) step = findSwordfish(state);

    if (step) {
      steps.push(step);

      // Aksiyonları (place / eliminate) tahtaya uygula
      for (const action of step.actions) {
        if (action.type === 'place') {
          state.place(action.cell, action.digit);
        } else if (action.type === 'eliminate') {
          state.eliminate(action.cell, action.digit);
        }
      }

      state.checkSolved();
    } else {
      stuck = true;
    }
  }

  const maxDifficulty = steps.length > 0 ? Math.max(...steps.map(s => s.difficultyScore)) : 0;
  const totalHumanScore = steps.reduce((sum, s) => sum + s.effortScore, 0);

  return {
    isSolvableByLogic: state.isSolved,
    steps,
    totalHumanScore,
    maxDifficulty,
    difficultyLevel: mapDifficultyLevel(maxDifficulty, totalHumanScore, state.isSolved)
  };
}

/**
 * SE (en zor teknik) ve mantıksal çözülebilirlik kesin kademe derecelendirmesi
 */
function mapDifficultyLevel(maxDiff: number, totalEffort: number, isSolvableByLogic: boolean): PuzzleDifficulty {
  if (!isSolvableByLogic) {
    return 'Usta'; // Standart tekniklerin ötesinde zincir veya deneme gerektiren ultra zor tahtalar
  }
  if (maxDiff <= 1.5) return 'Kolay';  // Yalnızca Naked/Hidden Single
  if (maxDiff <= 2.2) return 'Orta';   // Pointing, Box/Line Reduction, Naked Pair
  if (maxDiff <= 3.6) return 'Zor';    // Hidden Pair, Triples, X-Wing
  if (maxDiff <= 5.2) return 'Uzman';  // XY-Wing, Skyscraper, Two-String Kite, Swordfish
  return 'Usta';
}
