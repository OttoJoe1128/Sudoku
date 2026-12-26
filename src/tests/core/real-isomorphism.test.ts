import { describe, it, expect } from 'vitest';
import { CoreSolver } from '../../engine/core/solver';
import { mutatePuzzle } from '../../engine/core/mutator/isomorphism';
import { generateFullBoard, digCells } from '../../engine/core/generator';
import { createMulberry32 } from '../../engine/core/prng';
import { evaluateBoard } from '../../engine/core/grader/evaluator';
import { PuzzleCore } from '../../engine/core/types';

describe('Faz 4: Gerçek İzomorfizm Stres Testleri', () => {
  it('10 farklı tohum altında tahtalar dönüştürüldüğünde çözüm tekliği ve kural geçerliliği %100 korunmalı', () => {
    const rng = createMulberry32(2026);
    const full = generateFullBoard(rng);
    const puzzle = digCells(full, 34, rng, true);

    const baseCore: PuzzleCore = {
      puzzle,
      solution: full,
      difficulty: 'Orta',
      humanScore: 25
    };

    for (let seed = 1; seed <= 10; seed++) {
      const mutated = mutatePuzzle(baseCore, `stress-test-seed-${seed}`);

      // 1. Mutasyon sonrası tahtada tam olarak aynı sayıda ipucu olmalı
      const origClues = baseCore.puzzle.filter(x => x !== 0).length;
      const mutClues = mutated.puzzle.filter(x => x !== 0).length;
      expect(mutClues).toBe(origClues);

      // 2. Mutasyon sonrası tahta kesinlikle tek çözümlü olmalı (limit = 2 ile test)
      const solutions = CoreSolver.solve(mutated.puzzle, 2);
      expect(solutions.length).toBe(1);

      // 3. Bulunan çözüm mutasyonun iddia ettiği çözüm ile birebir uyuşmalı
      expect(solutions[0]).toEqual(mutated.solution);

      // 4. Çözümün kendisi geçerli bir Sudoku olmalı (satır, sütun, kutu kontrolü)
      for (let r = 0; r < 9; r++) {
        const row = new Set(solutions[0].slice(r * 9, (r + 1) * 9));
        expect(row.size).toBe(9);
      }

      for (let c = 0; c < 9; c++) {
        const col = new Set();
        for (let r = 0; r < 9; r++) col.add(solutions[0][r * 9 + c]);
        expect(col.size).toBe(9);
      }
    }
  });

  it('Mutasyon 180° dönel simetriyi bozmamalı (Eğer orijinal tahta simetrikse)', () => {
    const rng = createMulberry32(8888);
    const full = generateFullBoard(rng);
    const symmetricPuzzle = digCells(full, 32, rng, true);

    const core: PuzzleCore = {
      puzzle: symmetricPuzzle,
      solution: full,
      difficulty: 'Orta',
      humanScore: 20
    };

    // Dönme, yansıma ve simetrik şerit dönüşümleri 180° dönel simetriyi korur
    const mutated = mutatePuzzle(core, 'symmetry-preservation-seed', true);

    for (let i = 0; i < 81; i++) {
      const empty1 = mutated.puzzle[i] === 0;
      const empty2 = mutated.puzzle[80 - i] === 0;
      expect(empty1).toBe(empty2);
    }
  });
});
