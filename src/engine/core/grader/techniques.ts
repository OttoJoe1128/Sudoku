import { SolveStep, TECHNIQUE_SCORES } from './types';
import { ALL_NINE, popcount, getRowColBox, PEERS } from '../bitmaskTools';

/**
 * GraderState, insan mantığı kurallarının işlediği çalışma alanıdır.
 */
export class GraderState {
  public board: number[]; // 0-9
  public candidates: number[]; // Bitmasks (0-511)
  public isSolved: boolean = false;

  constructor(board: number[]) {
    this.board = [...board];
    this.candidates = new Array(81).fill(ALL_NINE);
    this.initCandidates();
  }

  private initCandidates() {
    for (let i = 0; i < 81; i++) {
      const val = this.board[i];
      if (val !== 0) {
        this.candidates[i] = 0;
        this.eliminateFromPeers(i, val);
      }
    }
  }

  private eliminateFromPeers(cell: number, digit: number) {
    const bit = 1 << (digit - 1);
    const peers = PEERS[cell];
    for (let p of peers) {
      this.candidates[p] &= ~bit;
    }
  }

  public checkSolved() {
    this.isSolved = this.board.every(v => v !== 0);
  }

  public place(cell: number, digit: number) {
    this.board[cell] = digit;
    this.candidates[cell] = 0;
    this.eliminateFromPeers(cell, digit);
  }

  public eliminate(cell: number, digit: number): boolean {
    const bit = 1 << (digit - 1);
    if ((this.candidates[cell] & bit) !== 0) {
      this.candidates[cell] &= ~bit;
      return true;
    }
    return false;
  }
}

export function getRowCells(r: number): number[] {
  const cells: number[] = [];
  for (let c = 0; c < 9; c++) cells.push(r * 9 + c);
  return cells;
}

export function getColCells(c: number): number[] {
  const cells: number[] = [];
  for (let r = 0; r < 9; r++) cells.push(r * 9 + c);
  return cells;
}

export function getBoxCells(b: number): number[] {
  const cells: number[] = [];
  const sr = Math.floor(b / 3) * 3;
  const sc = (b % 3) * 3;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      cells.push((sr + r) * 9 + (sc + c));
    }
  }
  return cells;
}

/**
 * 1. Naked Single (Tek Aday Kalan Hücre)
 */
export function findNakedSingle(state: GraderState): SolveStep | null {
  for (let i = 0; i < 81; i++) {
    if (state.board[i] === 0 && popcount(state.candidates[i]) === 1) {
      const digit = Math.log2(state.candidates[i]) + 1;
      return {
        technique: 'Naked Single',
        actions: [{ type: 'place', cell: i, digit }],
        causeCells: [i],
        difficultyScore: TECHNIQUE_SCORES['Naked Single'].diff,
        effortScore: TECHNIQUE_SCORES['Naked Single'].effort
      };
    }
  }
  return null;
}

/**
 * 2. Hidden Single (Bölgesinde Tek İhtimal Kalan Rakam)
 */
export function findHiddenSingle(state: GraderState): SolveStep | null {
  for (let digit = 1; digit <= 9; digit++) {
    const bit = 1 << (digit - 1);

    // Satırlar
    for (let r = 0; r < 9; r++) {
      let count = 0, lastCell = -1;
      for (let c = 0; c < 9; c++) {
        const i = r * 9 + c;
        if (state.board[i] === 0 && (state.candidates[i] & bit)) {
          count++;
          lastCell = i;
        }
      }
      if (count === 1) {
        return createHiddenSingleStep(lastCell, digit);
      }
    }

    // Sütunlar
    for (let c = 0; c < 9; c++) {
      let count = 0, lastCell = -1;
      for (let r = 0; r < 9; r++) {
        const i = r * 9 + c;
        if (state.board[i] === 0 && (state.candidates[i] & bit)) {
          count++;
          lastCell = i;
        }
      }
      if (count === 1) {
        return createHiddenSingleStep(lastCell, digit);
      }
    }

    // Kutular
    for (let b = 0; b < 9; b++) {
      const boxCells = getBoxCells(b);
      let count = 0, lastCell = -1;
      for (const i of boxCells) {
        if (state.board[i] === 0 && (state.candidates[i] & bit)) {
          count++;
          lastCell = i;
        }
      }
      if (count === 1) {
        return createHiddenSingleStep(lastCell, digit);
      }
    }
  }
  return null;
}

function createHiddenSingleStep(cell: number, digit: number): SolveStep {
  return {
    technique: 'Hidden Single',
    actions: [{ type: 'place', cell, digit }],
    causeCells: [cell],
    difficultyScore: TECHNIQUE_SCORES['Hidden Single'].diff,
    effortScore: TECHNIQUE_SCORES['Hidden Single'].effort
  };
}

/**
 * 3. Pointing Pair / Triple:
 * Bir 3x3 kutuda belirli bir rakam sadece tek bir satırda (veya sütunda) bulunabiliyorsa,
 * o satırın (veya sütunun) kutu dışındaki diğer tüm hücrelerinden elenir.
 */
export function findPointingPairTriple(state: GraderState): SolveStep | null {
  for (let digit = 1; digit <= 9; digit++) {
    const bit = 1 << (digit - 1);

    for (let b = 0; b < 9; b++) {
      const boxCells = getBoxCells(b);
      const cellsWithDigit = boxCells.filter(c => state.board[c] === 0 && (state.candidates[c] & bit) !== 0);

      if (cellsWithDigit.length >= 2 && cellsWithDigit.length <= 3) {
        const rows = new Set(cellsWithDigit.map(c => Math.floor(c / 9)));
        if (rows.size === 1) {
          const r = Array.from(rows)[0];
          const rowCells = getRowCells(r);
          const eliminations = rowCells.filter(
            c => !boxCells.includes(c) && state.board[c] === 0 && (state.candidates[c] & bit) !== 0
          );

          if (eliminations.length > 0) {
            return {
              technique: 'Pointing Pair/Triple',
              actions: eliminations.map(c => ({ type: 'eliminate', cell: c, digit })),
              causeCells: cellsWithDigit,
              difficultyScore: TECHNIQUE_SCORES['Pointing Pair/Triple'].diff,
              effortScore: TECHNIQUE_SCORES['Pointing Pair/Triple'].effort
            };
          }
        }

        const cols = new Set(cellsWithDigit.map(c => c % 9));
        if (cols.size === 1) {
          const col = Array.from(cols)[0];
          const colCells = getColCells(col);
          const eliminations = colCells.filter(
            c => !boxCells.includes(c) && state.board[c] === 0 && (state.candidates[c] & bit) !== 0
          );

          if (eliminations.length > 0) {
            return {
              technique: 'Pointing Pair/Triple',
              actions: eliminations.map(c => ({ type: 'eliminate', cell: c, digit })),
              causeCells: cellsWithDigit,
              difficultyScore: TECHNIQUE_SCORES['Pointing Pair/Triple'].diff,
              effortScore: TECHNIQUE_SCORES['Pointing Pair/Triple'].effort
            };
          }
        }
      }
    }
  }
  return null;
}

/**
 * 4. Box/Line Reduction (Claiming):
 * Bir satırda (veya sütunda) belirli bir rakam sadece tek bir 3x3 kutuya kısıtlanmışsa,
 * o kutunun satır (veya sütun) dışındaki tüm hücrelerinden elenir.
 */
export function findBoxLineReduction(state: GraderState): SolveStep | null {
  for (let digit = 1; digit <= 9; digit++) {
    const bit = 1 << (digit - 1);

    // Satırlar üzerinden kutu kısıtı
    for (let r = 0; r < 9; r++) {
      const rowCells = getRowCells(r);
      const cellsWithDigit = rowCells.filter(c => state.board[c] === 0 && (state.candidates[c] & bit) !== 0);

      if (cellsWithDigit.length >= 2 && cellsWithDigit.length <= 3) {
        const boxes = new Set(cellsWithDigit.map(c => getRowColBox(c).b));
        if (boxes.size === 1) {
          const b = Array.from(boxes)[0];
          const boxCells = getBoxCells(b);
          const eliminations = boxCells.filter(
            c => Math.floor(c / 9) !== r && state.board[c] === 0 && (state.candidates[c] & bit) !== 0
          );

          if (eliminations.length > 0) {
            return {
              technique: 'Box/Line Reduction',
              actions: eliminations.map(c => ({ type: 'eliminate', cell: c, digit })),
              causeCells: cellsWithDigit,
              difficultyScore: TECHNIQUE_SCORES['Box/Line Reduction'].diff,
              effortScore: TECHNIQUE_SCORES['Box/Line Reduction'].effort
            };
          }
        }
      }
    }

    // Sütunlar üzerinden kutu kısıtı
    for (let c = 0; c < 9; c++) {
      const colCells = getColCells(c);
      const cellsWithDigit = colCells.filter(cell => state.board[cell] === 0 && (state.candidates[cell] & bit) !== 0);

      if (cellsWithDigit.length >= 2 && cellsWithDigit.length <= 3) {
        const boxes = new Set(cellsWithDigit.map(cell => getRowColBox(cell).b));
        if (boxes.size === 1) {
          const b = Array.from(boxes)[0];
          const boxCells = getBoxCells(b);
          const eliminations = boxCells.filter(
            cell => (cell % 9) !== c && state.board[cell] === 0 && (state.candidates[cell] & bit) !== 0
          );

          if (eliminations.length > 0) {
            return {
              technique: 'Box/Line Reduction',
              actions: eliminations.map(cell => ({ type: 'eliminate', cell, digit })),
              causeCells: cellsWithDigit,
              difficultyScore: TECHNIQUE_SCORES['Box/Line Reduction'].diff,
              effortScore: TECHNIQUE_SCORES['Box/Line Reduction'].effort
            };
          }
        }
      }
    }
  }
  return null;
}

/**
 * 5. Naked Pair (Çıplak İkili):
 * Bir ünitede tam olarak aynı 2 adaya sahip 2 hücre varsa, bu 2 aday ünitedeki diğer hücrelerden elenir.
 */
export function findNakedPair(state: GraderState): SolveStep | null {
  const units = [
    ...Array.from({ length: 9 }, (_, r) => getRowCells(r)),
    ...Array.from({ length: 9 }, (_, c) => getColCells(c)),
    ...Array.from({ length: 9 }, (_, b) => getBoxCells(b))
  ];

  for (const unit of units) {
    const pairCells = unit.filter(c => state.board[c] === 0 && popcount(state.candidates[c]) === 2);

    for (let i = 0; i < pairCells.length; i++) {
      for (let j = i + 1; j < pairCells.length; j++) {
        const c1 = pairCells[i];
        const c2 = pairCells[j];

        if (state.candidates[c1] === state.candidates[c2]) {
          const mask = state.candidates[c1];
          const digits: number[] = [];
          for (let d = 1; d <= 9; d++) {
            if ((mask & (1 << (d - 1))) !== 0) digits.push(d);
          }

          const actions: { type: 'eliminate'; cell: number; digit: number }[] = [];
          for (const other of unit) {
            if (other === c1 || other === c2 || state.board[other] !== 0) continue;
            for (const d of digits) {
              if ((state.candidates[other] & (1 << (d - 1))) !== 0) {
                actions.push({ type: 'eliminate', cell: other, digit: d });
              }
            }
          }

          if (actions.length > 0) {
            return {
              technique: 'Naked Pair',
              actions,
              causeCells: [c1, c2],
              difficultyScore: TECHNIQUE_SCORES['Naked Pair'].diff,
              effortScore: TECHNIQUE_SCORES['Naked Pair'].effort
            };
          }
        }
      }
    }
  }
  return null;
}

/**
 * 6. Hidden Pair (Gizli İkili):
 * Bir ünitede 2 aday rakam sadece 2 hücrede yer alıyorsa, o 2 hücredeki diğer tüm adaylar elenir.
 */
export function findHiddenPair(state: GraderState): SolveStep | null {
  const units = [
    ...Array.from({ length: 9 }, (_, r) => getRowCells(r)),
    ...Array.from({ length: 9 }, (_, c) => getColCells(c)),
    ...Array.from({ length: 9 }, (_, b) => getBoxCells(b))
  ];

  for (const unit of units) {
    for (let d1 = 1; d1 <= 9; d1++) {
      const bit1 = 1 << (d1 - 1);
      const cells1 = unit.filter(c => state.board[c] === 0 && (state.candidates[c] & bit1) !== 0);
      if (cells1.length !== 2) continue;

      for (let d2 = d1 + 1; d2 <= 9; d2++) {
        const bit2 = 1 << (d2 - 1);
        const cells2 = unit.filter(c => state.board[c] === 0 && (state.candidates[c] & bit2) !== 0);
        if (cells2.length !== 2) continue;

        if (cells1[0] === cells2[0] && cells1[1] === cells2[1]) {
          const c1 = cells1[0];
          const c2 = cells1[1];
          const keepMask = bit1 | bit2;

          const actions: { type: 'eliminate'; cell: number; digit: number }[] = [];
          for (const c of [c1, c2]) {
            for (let d = 1; d <= 9; d++) {
              if (d !== d1 && d !== d2 && (state.candidates[c] & (1 << (d - 1))) !== 0) {
                actions.push({ type: 'eliminate', cell: c, digit: d });
              }
            }
          }

          if (actions.length > 0) {
            return {
              technique: 'Hidden Pair',
              actions,
              causeCells: [c1, c2],
              difficultyScore: TECHNIQUE_SCORES['Hidden Pair'].diff,
              effortScore: TECHNIQUE_SCORES['Hidden Pair'].effort
            };
          }
        }
      }
    }
  }
  return null;
}

/**
 * 7. X-Wing:
 * İki satırda belirli bir rakam sadece aynı iki sütunda yer alıyorsa,
 * o iki sütunun diğer satırlarındaki tüm hücrelerinden o rakam elenir.
 */
export function findXWing(state: GraderState): SolveStep | null {
  for (let digit = 1; digit <= 9; digit++) {
    const bit = 1 << (digit - 1);

    // Satır bazlı X-Wing
    const rowCandCols: { r: number; cols: number[] }[] = [];
    for (let r = 0; r < 9; r++) {
      const cols: number[] = [];
      for (let c = 0; c < 9; c++) {
        const cell = r * 9 + c;
        if (state.board[cell] === 0 && (state.candidates[cell] & bit) !== 0) {
          cols.push(c);
        }
      }
      if (cols.length === 2) {
        rowCandCols.push({ r, cols });
      }
    }

    for (let i = 0; i < rowCandCols.length; i++) {
      for (let j = i + 1; j < rowCandCols.length; j++) {
        const r1 = rowCandCols[i];
        const r2 = rowCandCols[j];

        if (r1.cols[0] === r2.cols[0] && r1.cols[1] === r2.cols[1]) {
          const [c1, c2] = r1.cols;
          const actions: { type: 'eliminate'; cell: number; digit: number }[] = [];

          for (let r = 0; r < 9; r++) {
            if (r === r1.r || r === r2.r) continue;
            for (const c of [c1, c2]) {
              const cell = r * 9 + c;
              if (state.board[cell] === 0 && (state.candidates[cell] & bit) !== 0) {
                actions.push({ type: 'eliminate', cell, digit });
              }
            }
          }

          if (actions.length > 0) {
            return {
              technique: 'X-Wing',
              actions,
              causeCells: [r1.r * 9 + c1, r1.r * 9 + c2, r2.r * 9 + c1, r2.r * 9 + c2],
              difficultyScore: TECHNIQUE_SCORES['X-Wing'].diff,
              effortScore: TECHNIQUE_SCORES['X-Wing'].effort
            };
          }
        }
      }
    }
  }
  return null;
}
