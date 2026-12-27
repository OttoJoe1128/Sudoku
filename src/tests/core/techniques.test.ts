import { describe, it, expect } from 'vitest';
import {
  GraderState,
  findNakedTriple,
  findHiddenTriple,
  findXWing,
  findXYWing,
  findSkyscraper,
  findTwoStringKite,
  findSwordfish
} from '../../engine/core/grader/techniques';

describe('Adım 1: Tüm İleri İnsan Mantığı Teknikleri Birim Testleri', () => {
  it('1. Naked Triple (Çıplak Üçlü) doğru tespit edilmeli ve adaylar elenmeli', () => {
    const board = new Array(81).fill(0);
    const state = new GraderState(board);

    // Row 0'daki hücre 0, 1, 2'ye sadece [1, 2], [2, 3], [1, 3] adaylarını bırakalım (Naked Triple: 1, 2, 3)
    const m12 = (1 << 0) | (1 << 1);
    const m23 = (1 << 1) | (1 << 2);
    const m13 = (1 << 0) | (1 << 2);

    state.candidates[0] = m12;
    state.candidates[1] = m23;
    state.candidates[2] = m13;

    // Row 0'daki hücre 3'te [1, 2, 4, 5] adayları olsun
    state.candidates[3] = (1 << 0) | (1 << 1) | (1 << 3) | (1 << 4);

    const step = findNakedTriple(state);
    expect(step).not.toBeNull();
    expect(step!.technique).toBe('Naked Triple');
    expect(step!.causeCells).toEqual([0, 1, 2]);

    // Hücre 3'ten 1 ve 2 elenmeli
    expect(step!.actions.some(a => a.cell === 3 && a.digit === 1 && a.type === 'eliminate')).toBe(true);
    expect(step!.actions.some(a => a.cell === 3 && a.digit === 2 && a.type === 'eliminate')).toBe(true);
  });

  it('2. Hidden Triple (Gizli Üçlü) doğru tespit edilmeli', () => {
    const board = new Array(81).fill(0);
    const state = new GraderState(board);

    // Row 0'da 7, 8, 9 rakamları SADECE hücre 0, 1, 2'de bulunsun (aralara başka adaylar da karışmış olsun)
    const bit789 = (1 << 6) | (1 << 7) | (1 << 8);

    // Row 0'ın diğer tüm hücrelerinden (3..8) 7, 8, 9'u temizle
    for (let c = 3; c < 9; c++) {
      state.candidates[0 * 9 + c] &= ~bit789;
    }

    // Hücre 0, 1, 2'ye [1, 7, 8], [2, 8, 9], [1, 7, 9] adayları ver
    state.candidates[0] = (1 << 0) | (1 << 6) | (1 << 7); // 1, 7, 8
    state.candidates[1] = (1 << 1) | (1 << 7) | (1 << 8); // 2, 8, 9
    state.candidates[2] = (1 << 0) | (1 << 6) | (1 << 8); // 1, 7, 9

    const step = findHiddenTriple(state);
    expect(step).not.toBeNull();
    expect(step!.technique).toBe('Hidden Triple');
    expect(step!.causeCells).toEqual([0, 1, 2]);

    // Hücre 0'dan 1, hücre 1'den 2 elenmeli
    expect(step!.actions.some(a => a.cell === 0 && a.digit === 1 && a.type === 'eliminate')).toBe(true);
    expect(step!.actions.some(a => a.cell === 1 && a.digit === 2 && a.type === 'eliminate')).toBe(true);
  });

  it('3. Sütun Tabanlı X-Wing doğru tespit edilmeli', () => {
    const board = new Array(81).fill(0);
    const state = new GraderState(board);

    // Col 1 ve Col 5'te 3 rakamı SADECE Row 2 ve Row 7'de yer alsın
    const bit3 = 1 << 2;
    for (let r = 0; r < 9; r++) {
      if (r !== 2 && r !== 7) {
        state.candidates[r * 9 + 1] &= ~bit3;
        state.candidates[r * 9 + 5] &= ~bit3;
      }
    }

    const step = findXWing(state);
    expect(step).not.toBeNull();
    expect(step!.technique).toBe('X-Wing');

    // Row 2 ve Row 7'nin diğer sütunlarından (ör: col 3) 3 elenmeli
    expect(step!.actions.some(a => a.digit === 3 && (Math.floor(a.cell / 9) === 2 || Math.floor(a.cell / 9) === 7))).toBe(true);
  });

  it('4. XY-Wing tespiti ve elemesi doğru çalışmalı', () => {
    const board = new Array(81).fill(0);
    const state = new GraderState(board);

    // Pivot: (0,0) -> [1, 2]
    // Pincer 1: (0,5) [aynı satırda] -> [1, 3]
    // Pincer 2: (5,0) [aynı sütunda] -> [2, 3]
    state.candidates[0 * 9 + 0] = (1 << 0) | (1 << 1); // 1, 2
    state.candidates[0 * 9 + 5] = (1 << 0) | (1 << 2); // 1, 3
    state.candidates[5 * 9 + 0] = (1 << 1) | (1 << 2); // 2, 3

    // Hedef: Her iki pincer'ı gören hücre (5,5) olmalı.
    // (5,5) hücresinde 3 adayı varsa elenmelidir!
    state.candidates[5 * 9 + 5] = (1 << 2) | (1 << 4); // 3, 5

    const step = findXYWing(state);
    expect(step).not.toBeNull();
    expect(step!.technique).toBe('XY-Wing');
    expect(step!.causeCells).toEqual([0 * 9 + 0, 0 * 9 + 5, 5 * 9 + 0]);

    // (5,5) hücresinden 3 elenmeli
    expect(step!.actions.some(a => a.cell === 5 * 9 + 5 && a.digit === 3 && a.type === 'eliminate')).toBe(true);
  });

  it('5. Skyscraper (Gökdelen) tespiti ve ortak hedeflerden eleme doğru çalışmalı', () => {
    const board = new Array(81).fill(0);
    const state = new GraderState(board);

    // Row 1'de 6 rakamı sütun 2 ve 4'te
    // Row 2'de 6 rakamı sütun 2 ve 5'te (Taban = Col 2, Çatılar = (1,4) ve (2,5) - her ikisi de Kutu 1'de)
    const bit6 = 1 << 5;
    for (let c = 0; c < 9; c++) {
      if (c !== 2 && c !== 4) state.candidates[1 * 9 + c] &= ~bit6;
      if (c !== 2 && c !== 5) state.candidates[2 * 9 + c] &= ~bit6;
    }

    // Hedef: Kutu 1 içinde olan ve her iki çatıyı da gören hücre: (0, 4)
    // (0, 4) hücresindeki 6 adayı elenmelidir!
    state.candidates[0 * 9 + 4] |= bit6;

    const step = findSkyscraper(state);
    expect(step).not.toBeNull();
    expect(step!.technique).toBe('Skyscraper');
    expect(step!.actions.some(a => a.cell === 0 * 9 + 4 && a.digit === 6 && a.type === 'eliminate')).toBe(true);
  });

  it('6. Two-String Kite tespiti doğru çalışmalı', () => {
    const board = new Array(81).fill(0);
    const state = new GraderState(board);

    // Kutu 0 içinde (satır 0-2, sütun 0-2):
    // Satır 1'de 4 rakamı sadece Col 1 (kutu içi) ve Col 7 (kutu dışı) hücrelerinde olsun
    // Sütun 2'de 4 rakamı sadece Row 2 (kutu içi) ve Row 8 (kutu dışı) hücrelerinde olsun
    const bit4 = 1 << 3;

    for (let c = 0; c < 9; c++) {
      if (c !== 1 && c !== 7) state.candidates[1 * 9 + c] &= ~bit4;
    }
    for (let r = 0; r < 9; r++) {
      if (r !== 2 && r !== 8) state.candidates[r * 9 + 2] &= ~bit4;
    }

    // İki dış ucun kesişimi (8, 7) hücresidir. Buradaki 4 adayı elenmelidir!
    state.candidates[8 * 9 + 7] |= bit4;

    const step = findTwoStringKite(state);
    expect(step).not.toBeNull();
    expect(step!.technique).toBe('Two-String Kite');
    expect(step!.actions.some(a => a.cell === 8 * 9 + 7 && a.digit === 4 && a.type === 'eliminate')).toBe(true);
  });

  it('7. Swordfish (Kılıçbalığı) tespiti ve elemesi doğru çalışmalı', () => {
    const board = new Array(81).fill(0);
    const state = new GraderState(board);

    // Row 1, Row 3, Row 7'de 8 rakamı SADECE Col 0, Col 4, Col 8'de bulunabilsin
    const bit8 = 1 << 7;
    const targetCols = [0, 4, 8];
    const targetRows = [1, 3, 7];

    for (const r of targetRows) {
      for (let c = 0; c < 9; c++) {
        if (!targetCols.includes(c)) {
          state.candidates[r * 9 + c] &= ~bit8;
        }
      }
    }

    // Diğer satırlardaki (ör: row 2, col 4) 8 adayları elenmelidir!
    state.candidates[2 * 9 + 4] |= bit8;

    const step = findSwordfish(state);
    expect(step).not.toBeNull();
    expect(step!.technique).toBe('Swordfish');
    expect(step!.actions.some(a => a.digit === 8 && a.cell === 2 * 9 + 4 && a.type === 'eliminate')).toBe(true);
  });
});
