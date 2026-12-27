import { describe, it, expect } from 'vitest';
import { findSmartHint, generateHintExplanation } from '../../engine/hintSolver';
import { CoreSolver } from '../../engine/core/solver';
import { flatTo2D } from '../../engine/core/seedProtocol';

describe('Faz 5: Akıllı İpucu Motoru (Hint Engine)', () => {
  const solution = [
    [5, 3, 4, 6, 7, 8, 9, 1, 2],
    [6, 7, 2, 1, 9, 5, 3, 4, 8],
    [1, 9, 8, 3, 4, 2, 5, 6, 7],
    [8, 5, 9, 7, 6, 1, 4, 2, 3],
    [4, 2, 6, 8, 5, 3, 7, 9, 1],
    [7, 1, 3, 9, 2, 4, 8, 5, 6],
    [9, 6, 1, 5, 3, 7, 2, 8, 4],
    [2, 8, 7, 4, 1, 9, 6, 3, 5],
    [3, 4, 5, 2, 8, 6, 1, 7, 9]
  ];

  it('T5.1 — Canlı Tahta Analizi: Kullanıcının yanlış girdiği sayıyı tespit edip uyarmalı', () => {
    // solution'ın kopyasını alalım ama [0][0] hücresine yanlış rakam koyalım
    const userBoard = solution.map(row => [...row]);
    userBoard[0][0] = 9; // Doğrusu 5 iken kullanıcı 9 yazmış!

    const hint = findSmartHint(userBoard, solution, { lang: 'tr' });
    expect(hint).not.toBeNull();
    expect(hint!.technique).toBe('user_error_warning');
    expect(hint!.row).toBe(0);
    expect(hint!.col).toBe(0);
    expect(hint!.explanationText).toContain('hatalı bir rakam');
  });

  it('T5.3 — Çok Dilli Açıklama Şablonları (TR / EN): Doğru dilde açıklama döndürmeli', () => {
    const trText = generateHintExplanation('naked_single', 7, 'cell', 'tr');
    const enText = generateHintExplanation('naked_single', 7, 'cell', 'en');

    expect(trText).toContain('7');
    expect(trText).toContain('kutusundaki diğer rakamlar elendiğinde');
    expect(enText).toContain('7');
    expect(enText).toContain('leaving only 7');
  });

  it('Doğru tahtada mantıksal ipucu ve açıklama metni sağlamalı', () => {
    const userBoard = solution.map(row => [...row]);
    userBoard[8][8] = 0; // Son hücre boş

    const hint = findSmartHint(userBoard, solution, { lang: 'tr' });
    expect(hint).not.toBeNull();
    expect(hint!.technique).toBe('naked_single');
    expect(hint!.digit).toBe(9);
    expect(hint!.explanationText).toContain('9');
  });

  it('İleri teknikler tıkandığında (Usta seviyesi zincir adımları) çökmeden solution_fallback dönmeli', () => {
    // AI Escargot başlangıç tahtası (temel tekniklerin tıkandığı ultra zor durum)
    const aiEscargotStr = '100007090030020008009600500005300900010080002600004000300000010040000007007000300';
    const flatBoard = aiEscargotStr.split('').map(Number);

    const solFlat = CoreSolver.solve(flatBoard, 1)[0];
    const userBoard2D = flatTo2D(flatBoard);
    const sol2D = flatTo2D(solFlat);

    const hint = findSmartHint(userBoard2D, sol2D, { lang: 'tr' });
    expect(hint).not.toBeNull();
    expect(userBoard2D[hint!.row][hint!.col]).toBe(0);
    expect(hint!.digit).toBe(sol2D[hint!.row][hint!.col]);
    expect(hint!.explanationText).toBeTruthy();
  });
});
