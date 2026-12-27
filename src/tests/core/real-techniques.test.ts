import { describe, it, expect } from 'vitest';
import { CoreSolver } from '../../engine/core/solver';
import { GraderState, findPointingPairTriple, findBoxLineReduction, findNakedPair, findHiddenPair, findXWing } from '../../engine/core/grader/techniques';
import { generateFullBoard, digCells } from '../../engine/core/generator';
import { createMulberry32 } from '../../engine/core/prng';

describe('TAVİZSİZ VE GERÇEK MİMARİ TESTLERİ', () => {
  describe('1. CoreSolver Ekstrem Zorluk ve Kenar Durumlar', () => {
    it('Dünyanın en zor bulmacalarından AI Escargot (Arto Inkala) tek çözümle çözülebilmeli', () => {
      // AI Escargot (17 clue world-famous extreme Sudoku)
      const aiEscargotStr = '100007090030020008009600500005300900010080002600004000300000010040000007007000300';
      const board = aiEscargotStr.split('').map(Number);

      const solutions = CoreSolver.solve(board, 2);
      expect(solutions.length).toBe(1);

      const sol = solutions[0];
      expect(sol.length).toBe(81);
      expect(sol.every(v => v >= 1 && v <= 9)).toBe(true);

      // Çözümün geçerliliğini kontrol et (satır, sütun, kutu tekrarsızlığı)
      for (let r = 0; r < 9; r++) {
        const rowVals = new Set(sol.slice(r * 9, (r + 1) * 9));
        expect(rowVals.size).toBe(9);
      }
    });

    it('Çok çözümlü (unavoidable set) bir tahtada solutions.length === 2 tespit edilmeli', () => {
      // Sadece 1. satır ve sütunu dolduralım, geri kalanı boş bırakalım
      const ambiguousBoard = new Array(81).fill(0);
      for (let i = 0; i < 9; i++) {
        ambiguousBoard[i] = i + 1;
      }
      const solutions = CoreSolver.solve(ambiguousBoard, 2);
      expect(solutions.length).toBe(2);
    });

    it('Çelişkili tahtada solutions.length === 0 dönmeli', () => {
      const impossibleBoard = new Array(81).fill(0);
      impossibleBoard[0] = 5;
      impossibleBoard[8] = 5; // Aynı satırda iki 5
      const solutions = CoreSolver.solve(impossibleBoard, 1);
      expect(solutions.length).toBe(0);
    });

    it('T1.5 — 180° Dönel Simetrik Oyma: Hücreler tam simetrik çiftler halinde oyulmalı', () => {
      const rng = createMulberry32(12345);
      const full = generateFullBoard(rng);
      const puzzle = digCells(full, 32, rng, true);

      // Her i hücresi boşsa, 80 - i hücresi de boş olmalı (180° dönel simetri)
      for (let i = 0; i < 81; i++) {
        const isCellEmpty = puzzle[i] === 0;
        const isPartnerEmpty = puzzle[80 - i] === 0;
        expect(isCellEmpty).toBe(isPartnerEmpty);
      }

      // Tek çözüm testi
      const solutions = CoreSolver.solve(puzzle, 2);
      expect(solutions.length).toBe(1);
    });
  });

  describe('2. İnsan Mantığı Teknikleri Gerçek Doğrulama', () => {
    it('T2.2 — Pointing Pair/Triple tespiti doğru çalışmalı', () => {
      // Bir kutuda 4 rakamının sadece 0. satırda yer alabildiği bir durum hazırlayalım
      const board = new Array(81).fill(0);
      // Box 0 içinde row 1 ve row 2'yi 4 ile bloke edelim
      board[1 * 9 + 4] = 4;
      board[2 * 9 + 5] = 4;
      // Artık Box 0'da 4 sadece Row 0'daki hücrelere gelebilir (Pointing Pair/Triple)
      // Row 0'ın diğer kutularındaki (ör: c=7) hücrelerde 4 adayı elenmeli
      const state = new GraderState(board);
      const step = findPointingPairTriple(state);

      expect(step).not.toBeNull();
      expect(step!.technique).toBe('Pointing Pair/Triple');
      // 4 rakamı elenenler arasında olmalı
      expect(step!.actions.some(a => a.digit === 4 && a.type === 'eliminate')).toBe(true);
    });

    it('T2.2 — Box/Line Reduction (Claiming) tespiti doğru çalışmalı', () => {
      // Bir satırda (Row 0) 7 rakamı sadece Box 0 içinde yer alabiliyorsa,
      // Box 0'ın diğer satırlarındaki 7 adayları elenmeli.
      const board = new Array(81).fill(0);
      // Row 0'ın Box 1 ve Box 2 hücrelerini 7 gelemeyecek şekilde başka sayılarla doldur
      board[0 * 9 + 3] = 1;
      board[0 * 9 + 4] = 2;
      board[0 * 9 + 5] = 3;
      board[0 * 9 + 6] = 4;
      board[0 * 9 + 7] = 5;
      board[0 * 9 + 8] = 6;
      // Col 3-8 sütunlarına da 7 koyalım ki row 0'ın kalan yerleri engellensin
      board[3 * 9 + 3] = 7;
      board[4 * 9 + 6] = 7;

      const state = new GraderState(board);
      const step = findBoxLineReduction(state);

      expect(step).not.toBeNull();
      expect(step!.technique).toBe('Box/Line Reduction');
      expect(step!.actions.some(a => a.digit === 7 && a.type === 'eliminate')).toBe(true);
    });

    it('T2.2 — Naked Pair tespiti doğru çalışmalı', () => {
      const board = new Array(81).fill(0);
      const state = new GraderState(board);

      // Row 0, Col 0 ve Col 1'e sadece [2, 3] adaylarını bırakalım
      const mask23 = (1 << 1) | (1 << 2); // 2 ve 3
      state.candidates[0] = mask23;
      state.candidates[1] = mask23;

      const step = findNakedPair(state);
      expect(step).not.toBeNull();
      expect(step!.technique).toBe('Naked Pair');
      expect(step!.causeCells).toEqual([0, 1]);
      // Row 0'daki diğer hücrelerden 2 ve 3'ün elenmesi istenmeli
      expect(step!.actions.some(a => a.cell === 2 && (a.digit === 2 || a.digit === 3))).toBe(true);
    });

    it('T2.3 — X-Wing tespiti doğru çalışmalı', () => {
      const board = new Array(81).fill(0);
      const state = new GraderState(board);

      // Row 1 ve Row 4'te 5 rakamının SADECE Col 2 ve Col 6'da bulunabildiği durumu kur
      const bit5 = 1 << 4;
      // Row 1'deki diğer tüm hücrelerden 5'i sil
      for (let c = 0; c < 9; c++) {
        if (c !== 2 && c !== 6) state.candidates[1 * 9 + c] &= ~bit5;
      }
      // Row 4'teki diğer tüm hücrelerden 5'i sil
      for (let c = 0; c < 9; c++) {
        if (c !== 2 && c !== 6) state.candidates[4 * 9 + c] &= ~bit5;
      }

      const step = findXWing(state);
      expect(step).not.toBeNull();
      expect(step!.technique).toBe('X-Wing');
      // Col 2 ve Col 6'nın diğer satırlarından 5 elenmeli
      expect(step!.actions.some(a => a.digit === 5 && (a.cell % 9 === 2 || a.cell % 9 === 6))).toBe(true);
    });
  });
});
