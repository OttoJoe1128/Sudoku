/**
 * Mulberry32 PRNG
 * Deterministik, 32-bit tohum tabanlı, hafif ve çok hızlı bir rastgele sayı üreteci.
 * Tüm platformlarda (istemci/sunucu) ve JavaScript motorlarında (V8, JavaScriptCore vb.)
 * birebir aynı tam sayı tohumdan birebir aynı float (0-1) değerini ürettiği garanti edilir.
 */
export function createMulberry32(seed: number): () => number {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * String to Seed Hash (FNV-1a 32-bit)
 * Metin tabanlı (ör. "2026-12-19" veya "v1:pool:123") anahtarları 32-bit integer tohuma çevirir.
 */
export function hashStringToSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Fisher-Yates Shuffle
 * Verilen deterministik RNG fonksiyonunu kullanarak diziyi yerinde (in-place) karıştırır.
 */
export function deterministicShuffle<T>(array: T[], rng: () => number): T[] {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}
