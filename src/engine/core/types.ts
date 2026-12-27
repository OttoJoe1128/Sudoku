export type PuzzleDifficulty = 'Kolay' | 'Orta' | 'Zor' | 'Uzman' | 'Usta';

/**
 * Yeni nesil motor arayüzü (İleriye Dönük Taahhüt)
 */
export interface PuzzleCore {
  /**
   * Boşlukları 0 ile gösterilen 81 karakterlik tek boyutlu bulmaca tahtası.
   */
  puzzle: number[];
  
  /**
   * Çözüm anahtarı (81 hücre)
   */
  solution: number[];

  /**
   * İnsan odaklı zorluk puanı (SE/HoDoKu ağırlıklı)
   */
  humanScore: number;

  /**
   * Kategorize edilmiş zorluk seviyesi
   */
  difficulty: PuzzleDifficulty;
}

export interface EngineInterface {
  /**
   * Belirli bir zorluk veya seviye için yeni bir bulmaca üretir.
   */
  generatePuzzle(seed?: number | string, targetDifficulty?: PuzzleDifficulty): PuzzleCore;
}