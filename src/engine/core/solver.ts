import { ALL_NINE, PEERS, popcount, getRowColBox } from './bitmaskTools';

/**
 * Çözücü durumunu tutan yapı.
 * Geriye dönük izleme (backtracking) yapabilmek için tahtanın anlık halini klonlamak gerekir.
 */
export class SolverState {
  // Her hücre için mevcut adayların bitmaskesi.
  // Çözülmüş (tek ihtimal kalmış) hücrelerde sadece ilgili bit 1'dir.
  public cells: Uint16Array;

  constructor(cloneFrom?: Uint16Array, readonly peers = PEERS) {
    if (cloneFrom) {
      this.cells = new Uint16Array(cloneFrom);
    } else {
      this.cells = new Uint16Array(81).fill(ALL_NINE);
    }
  }

  /**
   * Belirtilen hücreye bir rakam atar ve komşularından bu ihtimali siler.
   * Zincirleme reaksiyon (constraint propagation) tetikler.
   * @param cellIndex Hücre indeksi (0-80)
   * @param digit 1-9 arası rakam
   * @returns Başarılıysa true, çelişki olursa false (ör. bir hücrenin hiç adayı kalmazsa)
   */
  public assign(cellIndex: number, digit: number): boolean {
    const bit = 1 << (digit - 1);
    const otherCandidates = this.cells[cellIndex] & ~bit;

    // Hücreden diğer tüm adayları tek tek sil
    let n = otherCandidates;
    let bitPos = 0;
    while (n > 0) {
      if ((n & 1) !== 0) {
        if (!this.eliminate(cellIndex, bitPos + 1)) {
          return false;
        }
      }
      n >>= 1;
      bitPos++;
    }
    return true;
  }

  /**
   * Bir hücreden belirtilen rakamı adaylar arasından siler.
   * Eğer hücrede tek bir aday kalırsa, o hücre çözülmüş sayılır ve komşularından silinir.
   */
  public eliminate(cellIndex: number, digit: number): boolean {
    const bit = 1 << (digit - 1);

    if ((this.cells[cellIndex] & bit) === 0) {
      return true; // Zaten silinmiş
    }

    this.cells[cellIndex] &= ~bit;
    const remaining = this.cells[cellIndex];

    if (remaining === 0) {
      return false; // Çelişki: Hiç aday kalmadı
    }

    if (popcount(remaining) === 1) {
      // Tek aday kaldı, komşulardan bunu sil
      const remainingDigit = Math.log2(remaining) + 1;
      const peers = this.peers[cellIndex];
      for (let i = 0; i < peers.length; i++) {
        if (!this.eliminate(peers[i], remainingDigit)) {
          return false;
        }
      }
    }
    return true;
  }

  /**
   * Tahtanın tamamen çözülüp çözülmediğini döndürür.
   */
  public isSolved(): boolean {
    for (let i = 0; i < 81; i++) {
      if (popcount(this.cells[i]) !== 1) {
        return false;
      }
    }
    return true;
  }
}

/**
 * MRV (Minimum Remaining Values) Backtracking Çözücüsü
 */
export class CoreSolver {
  /**
   * Verilen başlangıç tahtası (boşlar 0) için çözümleri arar.
   * limit=1 veya 2 verilebilir (Tek çözüm tespiti için 2).
   */
  public static solve(board: number[], limit: number = 2, rng?: () => number, peers = PEERS): number[][] {
    const state = new SolverState(undefined, peers);
    
    // Tahtayı state'e ata
    for (let i = 0; i < 81; i++) {
      const val = board[i];
      if (val >= 1 && val <= 9) {
        if (!state.assign(i, val)) {
          return []; // Başlangıç tahtasında bile çelişki var
        }
      }
    }

    const solutions: number[][] = [];
    this.search(state, solutions, limit, rng);
    return solutions;
  }

  private static search(state: SolverState, solutions: number[][], limit: number, rng?: () => number): void {
    if (solutions.length >= limit) return;

    if (state.isSolved()) {
      const sol = new Array(81);
      for (let i = 0; i < 81; i++) {
        sol[i] = Math.log2(state.cells[i]) + 1;
      }
      solutions.push(sol);
      return;
    }

    // Minimum Remaining Values (MRV) ile en az adayı olan hücreyi bul
    let minCandidates = 10;
    let targetCell = -1;

    // Rastgelelik sağlamak için eşit MRV durumunda rastgele seçilebilir ama basitlik için ilkini alalım
    for (let i = 0; i < 81; i++) {
      const count = popcount(state.cells[i]);
      if (count > 1 && count < minCandidates) {
        minCandidates = count;
        targetCell = i;
        if (minCandidates === 2) break; // 2 adayı olan hücre her zaman optimaldir, daha az olamaz
      }
    }

    if (targetCell === -1) return; // Çözüm tıkandı (çelişki)

    // Seçilen hücredeki adayları çıkar
    let candidates = state.cells[targetCell];
    const possibleDigits: number[] = [];
    let bitPos = 0;
    while (candidates > 0) {
      if ((candidates & 1) !== 0) {
        possibleDigits.push(bitPos + 1);
      }
      candidates >>= 1;
      bitPos++;
    }

    // Eğer bir RNG verilmişse dallanmayı karıştır (üretim esnasında farklı tahtalar için)
    if (rng) {
      for (let i = possibleDigits.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [possibleDigits[i], possibleDigits[j]] = [possibleDigits[j], possibleDigits[i]];
      }
    }

    for (let i = 0; i < possibleDigits.length; i++) {
      if (solutions.length >= limit) return;
      const nextState = new SolverState(state.cells, state.peers);
      if (nextState.assign(targetCell, possibleDigits[i])) {
        this.search(nextState, solutions, limit, rng);
      }
    }
  }
}
