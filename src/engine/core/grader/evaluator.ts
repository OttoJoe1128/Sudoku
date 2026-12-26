import { GraderState, findNakedSingle, findHiddenSingle } from './techniques';
import { GraderResult, SolveStep, PuzzleDifficulty } from './types';

export function evaluateBoard(board: number[]): GraderResult {
  const state = new GraderState(board);
  const steps: SolveStep[] = [];
  
  let stuck = false;

  while (!state.isSolved && !stuck) {
    let step = findNakedSingle(state);
    
    if (!step) {
      step = findHiddenSingle(state);
    }

    // TODO: Daha ileri seviye teknikler (Naked Pair, vs.) buraya eklenecek.

    if (step) {
      steps.push(step);
      // Şimdilik place aksiyonlarını uygula
      for (const action of step.actions) {
        if (action.type === 'place') {
          state.place(action.cell, action.digit);
        }
        // TODO: eliminate aksiyonlarını uygula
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
  if (maxDiff <= 2.5) return 'Orta';
  if (maxDiff <= 3.5) return 'Zor';
  if (maxDiff <= 4.5) return 'Uzman';
  return 'Usta';
}
