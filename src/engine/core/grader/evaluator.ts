import {
  GraderState,
  findNakedSingle,
  findHiddenSingle,
  findPointingPairTriple,
  findBoxLineReduction,
  findNakedPair,
  findHiddenPair,
  findXWing
} from './techniques';
import { GraderResult, SolveStep, PuzzleDifficulty } from './types';

export function evaluateBoard(board: number[]): GraderResult {
  const state = new GraderState(board);
  const steps: SolveStep[] = [];

  let stuck = false;
  let iterations = 0;
  const maxIterations = 500; // Sonsuz döngü koruması

  while (!state.isSolved && !stuck && iterations < maxIterations) {
    iterations++;

    // Teknikleri kolaydan zora doğru dene
    let step: SolveStep | null = null;

    step = findNakedSingle(state);
    if (!step) step = findHiddenSingle(state);
    if (!step) step = findPointingPairTriple(state);
    if (!step) step = findBoxLineReduction(state);
    if (!step) step = findNakedPair(state);
    if (!step) step = findHiddenPair(state);
    if (!step) step = findXWing(state);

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
    difficultyLevel: mapDifficultyLevel(maxDifficulty)
  };
}

function mapDifficultyLevel(maxDiff: number): PuzzleDifficulty {
  if (maxDiff <= 1.5) return 'Kolay';
  if (maxDiff <= 2.2) return 'Orta';
  if (maxDiff <= 3.2) return 'Zor';
  if (maxDiff <= 4.0) return 'Uzman';
  return 'Usta';
}
