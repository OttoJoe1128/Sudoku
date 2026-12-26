/**
 * 9-Bit Bitmask Sabitleri ve Araçları
 * Sudoku tahtası (81 hücre) için 0-80 arası indexleme kullanılır.
 * Her hücredeki 1-9 arası adaylar 9 bitlik bir integer içinde tutulur:
 * Rakam 1 -> 1. bit (1 << 0), Rakam 9 -> 9. bit (1 << 8).
 * Maske: 0b111111111 (511) -> Tüm rakamlar boşta ve aday.
 */

export const ALL_NINE = 511;

/**
 * Verilen bir maskeden (ör. 511) set edilmiş bit sayısını (aday sayısını) popcount ile döndürür.
 */
export function popcount(mask: number): number {
  let count = 0;
  let n = mask;
  while (n) {
    n &= n - 1;
    count++;
  }
  return count;
}

/**
 * 0-80 arası hücre indeksi için bulunduğu satır, sütun ve kutu indekslerini hesaplar.
 */
export function getRowColBox(cellIndex: number): { r: number; c: number; b: number } {
  const r = Math.floor(cellIndex / 9);
  const c = cellIndex % 9;
  const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
  return { r, c, b };
}

/**
 * 81 hücrenin her biri için birbirini etkileyen 20 komşu (peer) hücresinin önceden hesaplanmış matrisi.
 * Bu lookup tablosu çözücü hızını artırmak için bir kere oluşturulur.
 */
export const PEERS: number[][] = (() => {
  const table: number[][] = [];
  for (let i = 0; i < 81; i++) {
    const peers = new Set<number>();
    const { r, c, b } = getRowColBox(i);
    for (let j = 0; j < 81; j++) {
      if (i === j) continue;
      const { r: jr, c: jc, b: jb } = getRowColBox(j);
      if (r === jr || c === jc || b === jb) {
        peers.add(j);
      }
    }
    table.push(Array.from(peers));
  }
  return table;
})();
