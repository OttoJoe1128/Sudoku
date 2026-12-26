import { describe, it, expect } from 'vitest';
import { generateFullBoard, digCells } from '../../engine/core/generator';
import { createMulberry32 } from '../../engine/core/prng';
import { CoreSolver } from '../../engine/core/solver';

describe('Faz 1: Çekirdek Üretici ve Digging Testleri', () => {
  it('generateFullBoard geçerli tam tahta üretmeli', () => {
    const rng = createMulberry32(42);
    const board = generateFullBoard(rng);
    expect(board.length).toBe(81);
    expect(board.every(v => v >= 1 && v <= 9)).toBe(true);

    // Kendi içinde çelişkili olmamalı
    const sol = CoreSolver.solve(board, 1);
    expect(sol.length).toBe(1);
  });

  it('digCells verilen ipucu sayısına yakın tek çözümlü bulmaca üretmeli', () => {
    const rng = createMulberry32(100);
    const fullBoard = generateFullBoard(rng);
    
    const puzzle = digCells(fullBoard, 30, rng);
    
    const clues = puzzle.filter(x => x !== 0).length;
    expect(clues).toBeGreaterThanOrEqual(30);
    expect(clues).toBeLessThan(81);

    // Tek çözüm testi
    const solutions = CoreSolver.solve(puzzle, 2);
    expect(solutions.length).toBe(1);
    expect(solutions[0]).toEqual(fullBoard);
  });
});
