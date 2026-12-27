import { describe, it, expect } from 'vitest';
import { getCanonicalHash } from '../../engine/core/pool/minlex';
import { buildPool } from '../../engine/core/pool/builder';

describe('Faz 3: Çevrimdışı Çekirdek Havuzu (Pool Builder)', () => {
  it('Aynı tahtanın 90 derece döndürülmüş hali aynı hash değerini vermelidir (Minlex)', () => {
    // Rastgele asimetrik bir tahta
    const board1 = Array.from({ length: 81 }, (_, i) => i % 10 === 0 ? 1 : 0);
    
    // 90 derece döndürme simülasyonu
    const board2 = new Array(81);
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        board2[c * 9 + (8 - r)] = board1[r * 9 + c];
      }
    }

    const hash1 = getCanonicalHash(board1);
    const hash2 = getCanonicalHash(board2);

    expect(hash1).toBe(hash2);
  });

  it('buildPool hedeflenen zorlukta benzersiz tahtalar üretebilmelidir', () => {
    const pool = buildPool({
      seed: 999,
      count: 2, // Hızlı test için az sayı verelim
      targetDifficulty: 'Kolay'
    });

    expect(pool.length).toBe(2);
    expect(pool[0].difficulty).toBe('Kolay');
    expect(pool[1].difficulty).toBe('Kolay');

    // Kanonik olarak birbirinden farklı olmalılar
    const hash1 = getCanonicalHash(pool[0].puzzle);
    const hash2 = getCanonicalHash(pool[1].puzzle);
    expect(hash1).not.toBe(hash2);
  });
});
