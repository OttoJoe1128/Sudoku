/**
 * Minlex (Kanonik Tekillik / Canonical Form) Fonksiyonları
 * İki Sudoku tahtasının izomorfik olarak (döndürme, simetri, rakam takası)
 * aynı olup olmadığını anlamak için tahtayı benzersiz bir string/hash formuna sokar.
 */

// Sadece basit bir döndürme (0, 90, 180, 270) ve transpoz (ayna) kontrolü (Genişletilebilir)
export function getCanonicalHash(board: number[]): string {
  const forms: string[] = [];

  const t0 = [...board];
  forms.push(t0.join(''));

  const t90 = rotate90(t0);
  forms.push(t90.join(''));

  const t180 = rotate90(t90);
  forms.push(t180.join(''));

  const t270 = rotate90(t180);
  forms.push(t270.join(''));

  const mirror = transpose(t0);
  forms.push(mirror.join(''));
  
  const m90 = rotate90(mirror);
  forms.push(m90.join(''));

  const m180 = rotate90(m90);
  forms.push(m180.join(''));

  const m270 = rotate90(m180);
  forms.push(m270.join(''));

  // TODO: Rakam permütasyonu ve bant karıştırmaları eklenecek.
  // Gerçek bir minlex algoritması çok ağırdır, ön şema olarak alfabetik sıraya diziyoruz.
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
