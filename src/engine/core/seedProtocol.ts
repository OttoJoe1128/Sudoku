import { mutatePuzzle } from './mutator/isomorphism';
import { generateFullBoard, digCells } from './generator';
import { createMulberry32, hashStringToSeed } from './prng';
import { PuzzleCore, PuzzleDifficulty } from './types';
import { evaluateBoard } from './grader/evaluator';

export const DIFFICULTY_MULTIPLIERS: Record<PuzzleDifficulty, number> = {
  'Kolay': 1.0,
  'Orta': 1.5,
  'Zor': 2.0,
  'Uzman': 2.5,
  'Usta': 3.0
};

export const DIFFICULTY_GOLD_REWARDS: Record<PuzzleDifficulty, number> = {
  'Kolay': 20,
  'Orta': 40,
  'Zor': 70,
  'Uzman': 100,
  'Usta': 150
};

/**
 * Günlük bulmaca için YYYY-MM-DD formatında tarihten deterministik tohum kodu üretir.
 */
export function getDailyPuzzleSeedCode(dateStr: string): string {
  const hash = hashStringToSeed(`daily-sudoku-${dateStr}`);
  return `v1:daily:${hash}`;
}

/**
 * v1:<pool_id>:<seed> veya doğrudan seed string'inden deterministik olarak tahta üretir/çözer.
 */
export function hydrateFromSeed(seedCode: string, targetDifficulty: PuzzleDifficulty = 'Orta'): PuzzleCore {
  const parts = seedCode.split(':');
  const seedNum = parts.length >= 3 ? hashStringToSeed(parts[2]) : hashStringToSeed(seedCode);

  const rng = createMulberry32(seedNum);
  const fullBoard = generateFullBoard(rng);

  const clueTargets: Record<PuzzleDifficulty, number> = {
    'Kolay': 40,
    'Orta': 34,
    'Zor': 29,
    'Uzman': 25,
    'Usta': 22
  };

  const clues = clueTargets[targetDifficulty] || 34;
  const puzzle = digCells(fullBoard, clues, rng);
  const evalResult = evaluateBoard(puzzle);

  const baseCore: PuzzleCore = {
    puzzle,
    solution: fullBoard,
    difficulty: evalResult.difficultyLevel,
    humanScore: evalResult.totalHumanScore
  };

  // İzomorfizm mutasyonunu uygula
  return mutatePuzzle(baseCore, seedNum);
}

/**
 * 1D (81) tahtayı 2D (9x9) tahtaya dönüştürür.
 */
export function flatTo2D(flat: number[]): number[][] {
  const grid: number[][] = [];
  for (let r = 0; r < 9; r++) {
    grid.push(flat.slice(r * 9, (r + 1) * 9));
  }
  return grid;
}

/**
 * 2D (9x9) tahtayı 1D (81) tahtaya dönüştürür.
 */
export function grid2DToFlat(grid: number[][]): number[] {
  return grid.flat();
}
