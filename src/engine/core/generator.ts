import { CoreSolver } from './solver';
import { createMulberry32, deterministicShuffle } from './prng';

/**
 * Rastgele tam çözüm tahtası (Terminal/Seed State) üretir.
 */
export function generateFullBoard(rng: () => number): number[] {
  const emptyBoard = new Array(81).fill(0);
  
  // Kutuları karıştırma hilesi: Çapraz 3 kutuyu doldurmak her zaman güvenlidir
  // çünkü birbirleriyle satır/sütun kesişimleri yoktur.
  fillBox(emptyBoard, 0, rng);
  fillBox(emptyBoard, 30, rng); // Orta kutu (satır 3-5, sütun 3-5) -> 3*9 + 3
  fillBox(emptyBoard, 60, rng); // Sağ alt kutu (satır 6-8, sütun 6-8) -> 6*9 + 6

  const solutions = CoreSolver.solve(emptyBoard, 1, rng);
  return solutions[0];
}

function fillBox(board: number[], startCell: number, rng: () => number): void {
  const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  deterministicShuffle(nums, rng);
  let idx = 0;
  
  const startRow = Math.floor(startCell / 9);
  const startCol = startCell % 9;

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const cell = (startRow + r) * 9 + (startCol + c);
      board[cell] = nums[idx++];
    }
  }
}

/**
 * Tam bir tahtadan hücre silerek tek çözümlü (unique solution) bir bulmaca üretir.
 * 180° dönel simetri (rotational symmetry) ve serbest kazıma (free digging) destekler.
 * @param fullBoard Çözülmüş 81'lik dizi
 * @param targetClues Hedeflenen ipucu sayısı (Ör: Zor için 24, Kolay için 40)
 * @param rng Rastgele sayı üreteci
 * @param symmetric 180° dönel simetri uygulansın mı (varsayılan: true)
 */
export function digCells(
  fullBoard: number[],
  targetClues: number,
  rng: () => number,
  symmetric: boolean = true
): number[] {
  const puzzle = [...fullBoard];
  let currentClues = 81;

  if (symmetric) {
    // 0-40 arası hücreler (40 dahil, merkez hücre)
    const pairs: [number, number][] = [];
    for (let i = 0; i <= 40; i++) {
      pairs.push([i, 80 - i]);
    }
    deterministicShuffle(pairs, rng);

    for (const [c1, c2] of pairs) {
      if (currentClues <= targetClues) break;
      if (puzzle[c1] === 0) continue;

      const val1 = puzzle[c1];
      const val2 = puzzle[c2];

      puzzle[c1] = 0;
      puzzle[c2] = 0;

      const solutions = CoreSolver.solve(puzzle, 2);
      if (solutions.length === 1) {
        currentClues -= (c1 === c2 ? 1 : 2);
      } else {
        // Çift çözüm oldu, geri al
        puzzle[c1] = val1;
        puzzle[c2] = val2;
      }
    }
  }

  // Eğer simetrik oyma sonrası hala hedef ipucuna inilemediyse serbest oyma ile devam et
  if (currentClues > targetClues) {
    const cellPositions = Array.from({ length: 81 }, (_, i) => i);
    deterministicShuffle(cellPositions, rng);

    for (const cell of cellPositions) {
      if (currentClues <= targetClues) break;
      if (puzzle[cell] === 0) continue;

      const temp = puzzle[cell];
      puzzle[cell] = 0;

      const solutions = CoreSolver.solve(puzzle, 2);
      if (solutions.length === 1) {
        currentClues--;
      } else {
        puzzle[cell] = temp;
      }
    }
  }

  return puzzle;
}
