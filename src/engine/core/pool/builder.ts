import { generateFullBoard, digCells } from '../generator';
import { evaluateBoard } from '../grader/evaluator';
import { getCanonicalHash } from './minlex';
import { createMulberry32 } from '../prng';
import { PuzzleCore, PuzzleDifficulty } from '../types';

export interface PoolGenerateOptions {
  seed: number;
  count: number;
  targetDifficulty: PuzzleDifficulty;
}

/**
 * Verilen konfigürasyona göre belirli sayıda, benzersiz (kanonik olarak) tahta havuzu üretir.
 */
export function buildPool(options: PoolGenerateOptions): PuzzleCore[] {
  const pool: PuzzleCore[] = [];
  const seenHashes = new Set<string>();
  
  let rng = createMulberry32(options.seed);
  let attempts = 0;

  // Çıktı kalitesi için difficulty hedeflerine kabaca uygun ipucu aralıkları:
  const clueTargets: Record<PuzzleDifficulty, [number, number]> = {
    'Kolay': [38, 45],
    'Orta': [32, 37],
    'Zor': [28, 31],
    'Uzman': [24, 27],
    'Usta': [21, 23]
  };

  const [minClue, maxClue] = clueTargets[options.targetDifficulty];

  while (pool.length < options.count && attempts < options.count * 100) {
    attempts++;
    
    const targetClues = minClue + Math.floor(rng() * (maxClue - minClue + 1));
    const fullBoard = generateFullBoard(rng);
    const puzzleBoard = digCells(fullBoard, targetClues, rng);
    
    // Grader ile zorluk tespiti
    const grading = evaluateBoard(puzzleBoard);
    
    // Eğer üretilen tahta hedeflenen zorluğa veya mantıksal çözülebilirliğe uymuyorsa atla
    if (!grading.isSolvableByLogic || grading.difficultyLevel !== options.targetDifficulty) {
      continue;
    }

    // Minlex hash kontrolü (benzersizlik)
    const hash = getCanonicalHash(puzzleBoard);
    if (seenHashes.has(hash)) {
      continue; // Bu tahta daha önce farklı bir simetriyle üretilmiş
    }

    seenHashes.add(hash);
    
    pool.push({
      puzzle: puzzleBoard,
      solution: fullBoard,
      difficulty: grading.difficultyLevel,
      humanScore: grading.totalHumanScore
    });
  }

  return pool;
}