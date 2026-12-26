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
 * @param fullBoard Çözülmüş 81'lik dizi
 * @param targetClues Hedeflenen ipucu sayısı (Ör: Zor için 24, Kolay için 40)
 * @param rng Rastgele sayı üreteci
 */
export function digCells(fullBoard: number[], targetClues: number, rng: () => number): number[] {
  const puzzle = [...fullBoard];
  const cellPositions = Array.from({ length: 81 }, (_, i) => i);
  deterministicShuffle(cellPositions, rng);
  
  let currentClues = 81;

  for (const cell of cellPositions) {
    if (currentClues <= targetClues) break;
    if (puzzle[cell] === 0) continue; // Daha önce silinmiş

    const temp = puzzle[cell];
    puzzle[cell] = 0;

    // Tek çözüm kalıp kalmadığını kontrol et
    const solutions = CoreSolver.solve(puzzle, 2);
    
    if (solutions.length === 1) {
      // Tek çözüm, silme başarılı
      currentClues--;
    } else {
      // Çift çözüm çıktı, hücreyi geri koy
      puzzle[cell] = temp;
    }
  }

  return puzzle;
}
