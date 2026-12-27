import { describe, it, expect } from 'vitest';
import { createMulberry32, hashStringToSeed, deterministicShuffle } from '../../engine/core/prng';

describe('Faz 0: Deterministik PRNG Sistemi (Mulberry32)', () => {
  it('Aynı sayısal tohum ile birebir aynı diziyi üretmeli', () => {
    const rng1 = createMulberry32(123456);
    const rng2 = createMulberry32(123456);

    for (let i = 0; i < 100; i++) {
      expect(rng1()).toBe(rng2());
    }
  });

  it('String hash üretimi tutarlı olmalı', () => {
    const hash1 = hashStringToSeed('sudoku-daily-2026-12-19');
    const hash2 = hashStringToSeed('sudoku-daily-2026-12-19');
    expect(hash1).toBe(hash2);
    expect(hash1).toBeGreaterThan(0); // 32-bit unsigned
  });

  it('Farklı tohumlar farklı diziler üretmeli', () => {
    const rng1 = createMulberry32(100);
    const rng2 = createMulberry32(101);
    expect(rng1()).not.toBe(rng2());
  });

  it('deterministik Shuffle aynı diziyi aynı sıraya karıştırmalı', () => {
    const arr1 = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const arr2 = [...arr1];

    deterministicShuffle(arr1, createMulberry32(999));
    deterministicShuffle(arr2, createMulberry32(999));

    expect(arr1).toEqual(arr2);
  });
});