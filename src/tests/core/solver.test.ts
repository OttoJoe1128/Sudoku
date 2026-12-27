import { describe, it, expect } from 'vitest';
import { CoreSolver } from '../../engine/core/solver';

describe('Faz 1: Bitmask + MRV Çözücü Testleri', () => {
  it('Boş tahtayı çözebilmeli', () => {
    const emptyBoard = new Array(81).fill(0);
    const solutions = CoreSolver.solve(emptyBoard, 1);
    expect(solutions.length).toBe(1);
    expect(solutions[0].length).toBe(81);
    expect(solutions[0].every(v => v >= 1 && v <= 9)).toBe(true);
  });

  it('Basit bir Sudoku tahtasını tek çözümle çözebilmeli', () => {
    // Klasik kolay Sudoku örneği
    const board = [
      5, 3, 0, 0, 7, 0, 0, 0, 0,
      6, 0, 0, 1, 9, 5, 0, 0, 0,
      0, 9, 8, 0, 0, 0, 0, 6, 0,
      8, 0, 0, 0, 6, 0, 0, 0, 3,
      4, 0, 0, 8, 0, 3, 0, 0, 1,
      7, 0, 0, 0, 2, 0, 0, 0, 6,
      0, 6, 0, 0, 0, 0, 2, 8, 0,
      0, 0, 0, 4, 1, 9, 0, 0, 5,
      0, 0, 0, 0, 8, 0, 0, 7, 9
    ];
    
    const solutions = CoreSolver.solve(board, 2); // 2'ye kadar ara, 1 bulmalı
    expect(solutions.length).toBe(1);
    
    const sol = solutions[0];
    // Birkaç bilinen hücreyi kontrol et
    expect(sol[0]).toBe(5); // Zaten verilmiş
    expect(sol[2]).toBe(4); // 5, 3 -> 4
  });

  it('Geçersiz bir tahtayı reddetmeli (çelişkili)', () => {
    const invalidBoard = new Array(81).fill(0);
    invalidBoard[0] = 5;
    invalidBoard[1] = 5; // Aynı satırda iki tane 5 çelişkidir
    
    const solutions = CoreSolver.solve(invalidBoard, 1);
    expect(solutions.length).toBe(0);
  });
});
