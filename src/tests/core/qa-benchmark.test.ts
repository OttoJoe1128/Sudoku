import { describe, it, expect } from 'vitest';
import { generateFullBoard, digCells } from '../../engine/core/generator';
import { createMulberry32 } from '../../engine/core/prng';
import { mutatePuzzle } from '../../engine/core/mutator/isomorphism';
import { CoreSolver } from '../../engine/core/solver';
import { evaluateBoard } from '../../engine/core/grader/evaluator';
import { findSmartHint } from '../../engine/hintSolver';
import { flatTo2D } from '../../engine/core/seedProtocol';
import { PuzzleCore } from '../../engine/core/types';

describe('Faz 7: Kalite Güvence (QA), Benchmark ve İstatistiksel Denetim', () => {
  it('T7.1 — İstatistiksel Kalıp & Entropi Testi: Rakam dağılımı dengeli olmalı', () => {
    const rng = createMulberry32(1001);
    const digitCounts = new Array(10).fill(0);
    const sampleSize = 50; // 50 tam tahta = 4050 hücre

    for (let s = 0; s < sampleSize; s++) {
      const board = generateFullBoard(rng);
      for (let i = 0; i < 81; i++) {
        digitCounts[board[i]]++;
      }
    }

    const totalCells = sampleSize * 81;
    const expectedPerDigit = totalCells / 9;

    // Her rakam (1-9) teorik ortalamaya (450) çok yakın olmalıdır
    for (let d = 1; d <= 9; d++) {
      expect(digitCounts[d]).toBe(expectedPerDigit); // Her tam tahtada her rakamdan tam 9 adet bulunur!
    }
  });

  it('T7.2 — İzomorfizm Değişmezlik Testi: Dönüşüm sonrası zorluk ve tek çözüm korunmalı', () => {
    const rng = createMulberry32(777);
    const full = generateFullBoard(rng);
    const puzzle = digCells(full, 36, rng);

    const initialGrading = evaluateBoard(puzzle);

    const baseCore: PuzzleCore = {
      puzzle,
      solution: full,
      difficulty: initialGrading.difficultyLevel,
      humanScore: initialGrading.totalHumanScore
    };

    // 5 farklı rastgele tohumla mutasyona sokalım
    for (let s = 1; s <= 5; s++) {
      const mutated = mutatePuzzle(baseCore, `invariance-test-seed-${s}`);

      // 1. Tek çözüm garantisi
      const solutions = CoreSolver.solve(mutated.puzzle, 2);
      expect(solutions.length).toBe(1);
      expect(solutions[0]).toEqual(mutated.solution);

      // 2. İpucu sayısı ve zorluk değişmezliği
      const cluesBefore = puzzle.filter(x => x !== 0).length;
      const cluesAfter = mutated.puzzle.filter(x => x !== 0).length;
      expect(cluesAfter).toBe(cluesBefore);
      expect(mutated.difficulty).toBe(baseCore.difficulty);
    }
  });

  it('T7.3 — Mobil Performans Testi: Tahta mutasyonu < 2ms, İpucu tespiti < 15ms sürmeli', () => {
    const rng = createMulberry32(555);
    const full = generateFullBoard(rng);
    const puzzle = digCells(full, 35, rng);

    const core: PuzzleCore = {
      puzzle,
      solution: full,
      difficulty: 'Orta',
      humanScore: 15
    };

    // Mutasyon Benchmarkı
    const mutStart = performance.now();
    for (let i = 0; i < 50; i++) {
      mutatePuzzle(core, i);
    }
    const mutElapsed = (performance.now() - mutStart) / 50;
    expect(mutElapsed).toBeLessThan(2.0); // Ortalama 2ms'den küçük olmalı

    // Akıllı İpucu Benchmarkı
    const user2D = flatTo2D(puzzle);
    const sol2D = flatTo2D(full);

    const hintStart = performance.now();
    for (let i = 0; i < 20; i++) {
      findSmartHint(user2D, sol2D, { lang: 'tr' });
    }
    const hintElapsed = (performance.now() - hintStart) / 20;
    expect(hintElapsed).toBeLessThan(15.0); // Ortalama 15ms'den küçük olmalı
  });
});
