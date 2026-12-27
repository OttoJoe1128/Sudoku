import { mutatePuzzle } from './mutator/isomorphism';
import { generateFullBoard, digCells } from './generator';
import { createMulberry32, hashStringToSeed } from './prng';
import { PuzzleCore, PuzzleDifficulty } from './types';
import { CoreSolver } from './solver';
import poolData from './pool/data/puzzles.json';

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
 * v1:<pool_id>:<seed> veya doğrudan seed string'inden deterministik olarak
 * 1.000 bulmacalık doğrulanmış çevrimdışı havuzdan tahta çeker ve 5'li izomorfizm mutasyonu uygular.
 */
export function hydrateFromSeed(
  seedCode: string,
  targetDifficulty: PuzzleDifficulty = 'Orta',
  preserveSymmetry: boolean = true
): PuzzleCore {
  const parts = seedCode.split(':');
  const seedNum = parts.length >= 3 ? hashStringToSeed(parts[2]) : hashStringToSeed(seedCode);

  // 1. Önce 1.000 bulmacalık doğrulanmış havuzdan çek
  const diffPool = (poolData as Record<string, string[]>)[targetDifficulty];
  if (diffPool && diffPool.length > 0) {
    const poolIndex = Math.abs(seedNum) % diffPool.length;
    const puzzleString = diffPool[poolIndex];
    const puzzle = puzzleString.split('').map(Number);
    const solutions = CoreSolver.solve(puzzle, 1);
    const solution = solutions.length > 0 ? solutions[0] : generateFullBoard(createMulberry32(seedNum));

    const baseCore: PuzzleCore = {
      puzzle,
      solution,
      difficulty: targetDifficulty,
      humanScore: targetDifficulty === 'Kolay' ? 25 : targetDifficulty === 'Orta' ? 85 : targetDifficulty === 'Zor' ? 180 : 350
    };

    // 2. 5'li izomorfizm mutasyonu uygula (rakam permütasyonu, bant/yığın karıştırma, döndürme, ayna)
    return mutatePuzzle(baseCore, seedNum, preserveSymmetry);
  }

  // Fallback: Havuz yoksa anlık üretim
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
  const puzzle = digCells(fullBoard, clues, rng, preserveSymmetry);

  const baseCore: PuzzleCore = {
    puzzle,
    solution: fullBoard,
    difficulty: targetDifficulty,
    humanScore: 100
  };

  return mutatePuzzle(baseCore, seedNum, preserveSymmetry);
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
