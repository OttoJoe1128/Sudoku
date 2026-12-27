import { describe, it, expect } from 'vitest';
import { mutatePuzzle } from '../../engine/core/mutator/isomorphism';
import { CoreSolver } from '../../engine/core/solver';
import { PuzzleCore } from '../../engine/core/types';

describe('Faz 4: Runtime İzomorfizm Motoru (Mutator)', () => {
  const mockCore: PuzzleCore = {
    puzzle: [
      5, 3, 0, 0, 7, 0, 0, 0, 0,
      6, 0, 0, 1, 9, 5, 0, 0, 0,
      0, 9, 8, 0, 0, 0, 0, 6, 0,
      8, 0, 0, 0, 6, 0, 0, 0, 3,
      4, 0, 0, 8, 0, 3, 0, 0, 1,
      7, 0, 0, 0, 2, 0, 0, 0, 6,
      0, 6, 0, 0, 0, 0, 2, 8, 0,
      0, 0, 0, 4, 1, 9, 0, 0, 5,
      0, 0, 0, 0, 8, 0, 0, 7, 9
    ],
    // Hızlı test için çözümü tam hesaplamaya gerek yok, CoreSolver'dan alabiliriz
    solution: [],
    humanScore: 10,
    difficulty: 'Kolay'
  };

  mockCore.solution = CoreSolver.solve(mockCore.puzzle, 1)[0];

  it('Mutasyon sonucu aynı zorlukta ve tamamen farklı görünen bir tahta dönmeli', () => {
    const mutated = mutatePuzzle(mockCore, 'test-seed-123');
    
    // Asıl özellikler korunmalı
    expect(mutated.difficulty).toBe(mockCore.difficulty);
    expect(mutated.humanScore).toBe(mockCore.humanScore);

    // Dizi içeriği değişmiş olmalı (hem döndürme hem yer değiştirme olduğu için)
    expect(mutated.puzzle).not.toEqual(mockCore.puzzle);

    // Mutasyona uğramış tahta kendi içinde de tek çözümlü olmalı ve çözüm çözüm anahtarıyla uyuşmalı
    const newSolution = CoreSolver.solve(mutated.puzzle, 2);
    expect(newSolution.length).toBe(1);
    expect(newSolution[0]).toEqual(mutated.solution);
  });

  it('Aynı seed ile aynı dönüşümü yapmalı (Deterministik)', () => {
    const m1 = mutatePuzzle(mockCore, 42);
    const m2 = mutatePuzzle(mockCore, 42);
    expect(m1.puzzle).toEqual(m2.puzzle);
  });
});
