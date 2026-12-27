import { describe, it, expect } from 'vitest';
import { SudokuGen } from '../../engine/sudoku';
import { CoreSolver } from '../../engine/core/solver';
import { validateSavedGameRecord } from '../../engine/saveValidator';

describe('Adım 3: Yeni Motor Entegrasyonu ve Geriye Uyumluluk Testleri', () => {
  it('1. SudokuGen.generate() artık yeni motoru kullanmalı ve daima tek çözümlü olmalı', () => {
    for (const diff of ['basit', 'orta', 'zor']) {
      const generated = SudokuGen.generate(diff);
      expect(generated.puzzle.length).toBe(9);
      expect(generated.solution.length).toBe(9);

      const flatPuzzle = generated.puzzle.flat();
      const flatSol = generated.solution.flat();

      // Tek çözüm testi
      const solutions = CoreSolver.solve(flatPuzzle, 2);
      expect(solutions.length).toBe(1);
      expect(solutions[0]).toEqual(flatSol);
    }
  });

  it('2. Klasik mod üretimi eski kaydırmalı BASE_SUDOKU_SOLUTION şablonunu kullanmamalı', () => {
    // 10 farklı üretimde ilk satırların ve kutuların rastgele dağıldığını doğrula
    const firstRows = new Set<string>();
    for (let i = 0; i < 10; i++) {
      const g = SudokuGen.generate('orta', { seed: i * 777 });
      firstRows.add(g.solution[0].join(''));
    }
    expect(firstRows.size).toBe(10);
  });

  it('3. Günlük Bulmaca & PvP Determinizmi: Aynı seed ile birebir aynı tahta açılmalı', () => {
    const daily1 = SudokuGen.generate('orta', { seed: '2026-12-26' });
    const daily2 = SudokuGen.generate('orta', { seed: '2026-12-26' });
    expect(daily1.puzzle).toEqual(daily2.puzzle);
    expect(daily1.solution).toEqual(daily2.solution);

    const duel1 = SudokuGen.generate('zor', { seed: 'colyseus_room_duel_999' });
    const duel2 = SudokuGen.generate('zor', { seed: 'colyseus_room_duel_999' });
    expect(duel1.puzzle).toEqual(duel2.puzzle);
    expect(duel1.solution).toEqual(duel2.solution);
  });

  it('4. Diğer varyantlar (killer, irregular, samurai) geriye dönük uyumlu çalışmalı', () => {
    const killer = SudokuGen.generateVariant('zor', 'killer', { seed: 123 });
    expect(killer.variant).toBe('killer');
    expect(killer.cages).toBeDefined();
    expect(killer.cages!.length).toBeGreaterThan(0);

    const irregular = SudokuGen.generateVariant('orta', 'irregular', { seed: 123 });
    expect(irregular.variant).toBe('irregular');
    expect(irregular.regionMap).toBeDefined();

    const samurai = SudokuGen.generateVariant('basit', 'samurai', { seed: 123 });
    expect(samurai.variant).toBe('samurai');
    expect(samurai.samuraiGrids?.length).toBe(5);
  });

  it('5. Eski formatta kaydedilmiş devam eden oyunlar (save state) çökmeden doğrulanmalı', () => {
    const gen = SudokuGen.generate('basit');
    const mockOldSaveRecord = {
      id: 'legacy_save_1',
      variant: 'classic' as const,
      level: 15,
      diff: 'orta' as const,
      timeElapsed: 120,
      userBoard: gen.puzzle,
      initialBoard: gen.puzzle,
      currentSolution: gen.solution,
      errors: 1,
      savedAtMs: Date.now()
    };

    const isValid = validateSavedGameRecord(mockOldSaveRecord);
    expect(isValid).toBe(true);
  });
});
