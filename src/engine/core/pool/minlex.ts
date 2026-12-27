/**
 * Minlex (Kanonik Tekillik / Canonical Form) Fonksiyonları
 * İki Sudoku tahtasının izomorfik olarak (döndürme, simetri, rakam takası)
 * aynı olup olmadığını anlamak için tahtayı benzersiz kanonik formuna sokar.
 */

/**
 * Tahtadaki rakamları ilk karşılaşma sırasına göre 1..9 olarak normalize eder.
 * Böylece rakam permütasyonları (ör: 1 yerine 9 yazılması) aynı kanonik forma indirgenir.
 */
export function normalizeDigits(board: number[]): number[] {
  const map = new Map<number, number>();
  let nextDigit = 1;
  const res = new Array(81);

  for (let i = 0; i < 81; i++) {
    const v = board[i];
    if (v === 0) {
      res[i] = 0;
    } else {
      let mapped = map.get(v);
      if (!mapped) {
        mapped = nextDigit++;
        map.set(v, mapped);
      }
      res[i] = mapped;
    }
  }

  return res;
}

export function getCanonicalHash(board: number[]): string {
  const forms: string[] = [];

  const t0 = normalizeDigits(board);
  forms.push(t0.join(''));

  const t90 = normalizeDigits(rotate90(board));
  forms.push(t90.join(''));

  const t180 = normalizeDigits(rotate90(rotate90(board)));
  forms.push(t180.join(''));

  const t270 = normalizeDigits(rotate90(rotate90(rotate90(board))));
  forms.push(t270.join(''));

  const mirror = normalizeDigits(transpose(board));
  forms.push(mirror.join(''));

  const m90 = normalizeDigits(rotate90(transpose(board)));
  forms.push(m90.join(''));

  const m180 = normalizeDigits(rotate90(rotate90(transpose(board))));
  forms.push(m180.join(''));

  const m270 = normalizeDigits(rotate90(rotate90(rotate90(transpose(board)))));
  forms.push(m270.join(''));

  forms.sort();
  return forms[0];
}

function rotate90(board: number[]): number[] {
  const res = new Array(81);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      res[c * 9 + (8 - r)] = board[r * 9 + c];
    }
  }
  return res;
}

function transpose(board: number[]): number[] {
  const res = new Array(81);
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      res[c * 9 + r] = board[r * 9 + c];
    }
  }
  return res;
}
