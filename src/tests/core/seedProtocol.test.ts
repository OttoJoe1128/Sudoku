import { describe, it, expect } from 'vitest';
import {
  hydrateFromSeed,
  getDailyPuzzleSeedCode,
  DIFFICULTY_MULTIPLIERS,
  DIFFICULTY_GOLD_REWARDS,
  flatTo2D,
  grid2DToFlat
} from '../../engine/core/seedProtocol';
import { CoreSolver } from '../../engine/core/solver';

describe('Faz 6: Oyun Modları & Çok Oyunculu Tohum Protokolü', () => {
  it('T6.2 — Günlük Bulmaca Determinizmi: Aynı tarihte aynı tohumu ve aynı tahtayı üretmeli', () => {
    const code1 = getDailyPuzzleSeedCode('2026-12-19');
    const code2 = getDailyPuzzleSeedCode('2026-12-19');
    expect(code1).toBe(code2);

    const puzzle1 = hydrateFromSeed(code1, 'Orta');
    const puzzle2 = hydrateFromSeed(code2, 'Orta');

    expect(puzzle1.puzzle).toEqual(puzzle2.puzzle);
    expect(puzzle1.solution).toEqual(puzzle2.solution);
  });

  it('T6.3 — PvP Düello Senkronizasyonu: v1:<pool_id>:<seed> kodu ile her iki istemci birebir aynı tahtayı açmalı', () => {
    const matchCode = 'v1:arena_pool_4:849204';
    const client1 = hydrateFromSeed(matchCode, 'Zor');
    const client2 = hydrateFromSeed(matchCode, 'Zor');

    expect(client1.puzzle).toEqual(client2.puzzle);
    expect(client1.solution).toEqual(client2.solution);

    // Tahta geçerli ve tek çözümlü olmalı
    const solutions = CoreSolver.solve(client1.puzzle, 2);
    expect(solutions.length).toBe(1);
    expect(solutions[0]).toEqual(client1.solution);
  });

  it('T6.4 — Zorluk & Puan Çarpanı Kalibrasyonu: 5 seviye için çarpanlar ve altın ödülleri tanımlı olmalı', () => {
    expect(DIFFICULTY_MULTIPLIERS['Kolay']).toBe(1.0);
    expect(DIFFICULTY_MULTIPLIERS['Orta']).toBe(1.5);
    expect(DIFFICULTY_MULTIPLIERS['Zor']).toBe(2.0);
    expect(DIFFICULTY_MULTIPLIERS['Uzman']).toBe(2.5);
    expect(DIFFICULTY_MULTIPLIERS['Usta']).toBe(3.0);

    expect(DIFFICULTY_GOLD_REWARDS['Kolay']).toBe(20);
    expect(DIFFICULTY_GOLD_REWARDS['Usta']).toBe(150);
  });

  it('flatTo2D ve grid2DToFlat veri bütünlüğünü korumalı', () => {
    const flat = Array.from({ length: 81 }, (_, i) => (i % 9) + 1);
    const grid2D = flatTo2D(flat);
    expect(grid2D.length).toBe(9);
    expect(grid2D[0].length).toBe(9);

    const restored = grid2DToFlat(grid2D);
    expect(restored).toEqual(flat);
  });
});
