import { createMulberry32, hashStringToSeed, deterministicShuffle } from '../prng';
import { PuzzleCore } from '../types';

/**
 * İzomorfizm dönüşümlerini uygulayarak çekirdek bir tahtadan yeni (ama zorluk/mantık olarak özdeş)
 * bir tahta üretir. Verilen tohum sayesinde dönüşümler her zaman deterministiktir.
 * @param core Dönüştürülecek temel bulmaca
 * @param seed Deterministik tohum (string veya number)
 * @param preserveSymmetry Eğer orijinal tahta 180° simetrikse, dönüştürülmüş tahtanın da 180° simetrik kalmasını garanti eder.
 */
export function mutatePuzzle(
  core: PuzzleCore,
  seed: string | number,
  preserveSymmetry: boolean = false
): PuzzleCore {
  const rng = createMulberry32(typeof seed === 'number' ? seed : hashStringToSeed(seed));
  
  let p = [...core.puzzle];
  let s = [...core.solution];

  // 1. Rakam Permütasyonu (1-9 arasındaki sayıların yer değiştirmesi - simetriyi ASLA bozmaz)
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  deterministicShuffle(digits, rng);
  const map = new Map<number, number>();
  for (let i = 0; i < 9; i++) map.set(i + 1, digits[i]);

  for (let i = 0; i < 81; i++) {
    if (p[i] !== 0) p[i] = map.get(p[i])!;
    s[i] = map.get(s[i])!;
  }

  if (preserveSymmetry) {
    // Simetri Koruyan Bant / Yığın / Satır / Sütun Permütasyonları
    // Bant 0 ile Bant 2 simetrik eşleniktir (Bant 1 merkez)
    if (rng() > 0.5) {
      p = shuffleBands(p, [2, 1, 0]);
      s = shuffleBands(s, [2, 1, 0]);
    }
    // Yığın 0 ile Yığın 2 simetrik eşleniktir (Yığın 1 merkez)
    if (rng() > 0.5) {
      p = shuffleStacks(p, [2, 1, 0]);
      s = shuffleStacks(s, [2, 1, 0]);
    }

    // Bant 1 (satır 3 ve 5) simetrik takası
    if (rng() > 0.5) {
      p = shuffleRowsInBand(p, 1, [2, 1, 0]);
      s = shuffleRowsInBand(s, 1, [2, 1, 0]);
    }
    // Yığın 1 (sütun 3 ve 5) simetrik takası
    if (rng() > 0.5) {
      p = shuffleColsInStack(p, 1, [2, 1, 0]);
      s = shuffleColsInStack(s, 1, [2, 1, 0]);
    }
  } else {
    // Serbest 5'li İzomorfizm Dönüşümü
    // 2. Bant (Yatay 3'lü Satır Grupları) Karıştırması
    const bandOrder = [0, 1, 2];
    deterministicShuffle(bandOrder, rng);
    p = shuffleBands(p, bandOrder);
    s = shuffleBands(s, bandOrder);

    // 3. Yığın (Dikey 3'lü Sütun Grupları) Karıştırması
    const stackOrder = [0, 1, 2];
    deterministicShuffle(stackOrder, rng);
    p = shuffleStacks(p, stackOrder);
    s = shuffleStacks(s, stackOrder);

    // 4. Bant İçindeki Satırları Karıştırma
    for (let b = 0; b < 3; b++) {
      const rowOrder = [0, 1, 2];
      deterministicShuffle(rowOrder, rng);
      p = shuffleRowsInBand(p, b, rowOrder);
      s = shuffleRowsInBand(s, b, rowOrder);
    }

    // 5. Yığın İçindeki Sütunları Karıştırma
    for (let st = 0; st < 3; st++) {
      const colOrder = [0, 1, 2];
      deterministicShuffle(colOrder, rng);
      p = shuffleColsInStack(p, st, colOrder);
      s = shuffleColsInStack(s, st, colOrder);
    }
  }

  // 6. Rastgele Döndürme (0, 90, 180, 270) - 180° simetriyi korur
  const rotations = Math.floor(rng() * 4);
  for (let i = 0; i < rotations; i++) {
    p = rotate90(p);
    s = rotate90(s);
  }

  // 7. Transpoz (Ayna) - 180° simetriyi korur
  if (rng() > 0.5) {
    p = transpose(p);
    s = transpose(s);
  }

  return {
    ...core,
    puzzle: p,
    solution: s
  };
}

function shuffleBands(grid: number[], order: number[]): number[] {
  const res = new Array(81);
  for (let b = 0; b < 3; b++) {
    const srcBand = order[b];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 9; c++) {
        res[(b * 3 + r) * 9 + c] = grid[(srcBand * 3 + r) * 9 + c];
      }
    }
  }
  return res;
}

function shuffleStacks(grid: number[], order: number[]): number[] {
  const res = new Array(81);
  for (let st = 0; st < 3; st++) {
    const srcStack = order[st];
    for (let c = 0; c < 3; c++) {
      for (let r = 0; r < 9; r++) {
        res[r * 9 + (st * 3 + c)] = grid[r * 9 + (srcStack * 3 + c)];
      }
    }
  }
  return res;
}

function shuffleRowsInBand(grid: number[], band: number, order: number[]): number[] {
  const res = [...grid];
  const offset = band * 27; // 3 satır * 9 sütun
  const temp = grid.slice(offset, offset + 27);
  for (let r = 0; r < 3; r++) {
    const srcR = order[r];
    for (let c = 0; c < 9; c++) {
      res[offset + r * 9 + c] = temp[srcR * 9 + c];
    }
  }
  return res;
}

function shuffleColsInStack(grid: number[], stack: number, order: number[]): number[] {
  const res = [...grid];
  const offset = stack * 3;
  
  // Önce yığını çıkaralım
  const temp = new Array(27);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 3; c++) {
      temp[r * 3 + c] = grid[r * 9 + offset + c];
    }
  }

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 3; c++) {
      const srcC = order[c];
      res[r * 9 + offset + c] = temp[r * 3 + srcC];
    }
  }
  return res;
}

function rotate90(grid: number[]): number[] {
  const res = new Array(81);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      res[c * 9 + (8 - r)] = grid[r * 9 + c];
    }
  }
  return res;
}

function transpose(grid: number[]): number[] {
  const res = new Array(81);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      res[c * 9 + r] = grid[r * 9 + c];
    }
  }
  return res;
}
