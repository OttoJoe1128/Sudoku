import { describe, it, expect } from 'vitest';
import { evaluateBoard } from '../../engine/core/grader/evaluator';

describe('Faz 2: İnsan Mantığı Çözücü (Human Grader)', () => {
  it('Çok kolay bir tahtayı sadece Naked ve Hidden Single ile çözebilmeli', () => {
    // Tüm sayıları bulmak için sadece Single teknikleri yeten bir tahta
    const board = [
      5, 3, 4, 6, 7, 8, 9, 1, 2,
      6, 7, 2, 1, 9, 5, 3, 4, 8,
      1, 9, 8, 3, 4, 2, 5, 6, 7,
      8, 5, 9, 7, 6, 1, 4, 2, 3,
      4, 2, 6, 8, 5, 3, 7, 9, 1,
      7, 1, 3, 9, 2, 4, 8, 5, 6,
      9, 6, 1, 5, 3, 7, 2, 8, 4,
      2, 8, 7, 4, 1, 9, 6, 3, 5,
      3, 4, 5, 2, 8, 6, 1, 7, 0 // Son hücre boş
    ];

    const result = evaluateBoard(board);
    
    expect(result.isSolvableByLogic).toBe(true);
    expect(result.steps.length).toBe(1);
    expect(result.steps[0].technique).toBe('Naked Single');
    expect(result.difficultyLevel).toBe('Kolay');
    expect(result.totalHumanScore).toBeGreaterThan(0);
  });

  it('Daha karmaşık bir durumda Hidden Single yakalayabilmeli', () => {
    // Sadece bir satır/sütun kısıtıyla bölgede tek kalan rakam
    const board = new Array(81).fill(0);
    // Kutu 0 (sol üst) için sadece bir tane 1 konulabilecek yer bırakalım
    // Row 1'e 1 koyduk
    board[1 * 9 + 4] = 1;
    // Row 2'ye 1 koyduk
    board[2 * 9 + 5] = 1;
    // Col 1'e 1 koyduk
    board[4 * 9 + 1] = 1;
    // Col 2'ye 1 koyduk
    board[5 * 9 + 2] = 1;
    
    // Sol üst kutu (Box 0) içinde (0,0) hücresi haricinde her yer bloke oldu.
    // (0,0) index = 0 -> 1 rakamı için Hidden Single olmalı.

    const result = evaluateBoard(board);
    // Tahta tamamen çözülemeyecek ama ilk adım Hidden Single olmalı
    expect(result.steps.length).toBeGreaterThan(0);
    expect(result.steps[0].technique).toBe('Hidden Single');
    expect(result.steps[0].actions[0].cell).toBe(0);
    expect(result.steps[0].actions[0].digit).toBe(1);
  });
});
