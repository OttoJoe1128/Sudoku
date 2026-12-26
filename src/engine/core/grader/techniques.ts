import { SolveStep, TECHNIQUE_SCORES } from './types';
import { ALL_NINE, popcount, getRowColBox, PEERS } from '../bitmaskTools';

/**
 * GraderState, insan mantığı kurallarının işlediği çalışma alanıdır.
 */
export function regionPeers(map: number[]) {
  return map.map((region, i) => map.flatMap((other, j) =>
    i !== j && (region === other || i % 9 === j % 9 || Math.floor(i / 9) === Math.floor(j / 9)) ? [j] : []));
}

export class GraderState {
  public board: number[]; // 0-9
  public candidates: number[]; // Bitmasks (0-511)
  public isSolved: boolean = false;

  readonly peers: number[][];
  readonly regions: number[][];

  constructor(board: number[], readonly regionMap?: number[]) {
    this.regions = Array.from({ length: 9 }, (_, b) => regionMap
      ? regionMap.flatMap((id, i) => id === b ? [i] : []) : getBoxCells(b));
    this.peers = regionMap ? regionPeers(regionMap) : PEERS;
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
    const peers = this.peers[cell];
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
      const boxCells = state.regions[b];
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
      const boxCells = state.regions[b];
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
        const boxes = new Set(cellsWithDigit.map(c => (state.regionMap?.[c] ?? getRowColBox(c).b)));
        if (boxes.size === 1) {
          const b = Array.from(boxes)[0];
          const boxCells = state.regions[b];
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
        const boxes = new Set(cellsWithDigit.map(cell => (state.regionMap?.[cell] ?? getRowColBox(cell).b)));
        if (boxes.size === 1) {
          const b = Array.from(boxes)[0];
          const boxCells = state.regions[b];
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
    ...Array.from({ length: 9 }, (_, b) => state.regions[b])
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
    ...Array.from({ length: 9 }, (_, b) => state.regions[b])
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
 * İki satırda (veya sütunda) belirli bir rakam sadece aynı iki sütunda (veya satırda) yer alıyorsa,
 * o iki sütunun (veya satırın) diğer hücrelerinden o rakam elenir.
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

    // Sütun bazlı X-Wing
    const colCandRows: { c: number; rows: number[] }[] = [];
    for (let c = 0; c < 9; c++) {
      const rows: number[] = [];
      for (let r = 0; r < 9; r++) {
        const cell = r * 9 + c;
        if (state.board[cell] === 0 && (state.candidates[cell] & bit) !== 0) {
          rows.push(r);
        }
      }
      if (rows.length === 2) {
        colCandRows.push({ c, rows });
      }
    }

    for (let i = 0; i < colCandRows.length; i++) {
      for (let j = i + 1; j < colCandRows.length; j++) {
        const c1 = colCandRows[i];
        const c2 = colCandRows[j];

        if (c1.rows[0] === c2.rows[0] && c1.rows[1] === c2.rows[1]) {
          const [r1, r2] = c1.rows;
          const actions: { type: 'eliminate'; cell: number; digit: number }[] = [];

          for (let c = 0; c < 9; c++) {
            if (c === c1.c || c === c2.c) continue;
            for (const r of [r1, r2]) {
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
              causeCells: [r1 * 9 + c1.c, r2 * 9 + c1.c, r1 * 9 + c2.c, r2 * 9 + c2.c],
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

/**
 * 8. Naked Triple (Çıplak Üçlü):
 * Bir ünitede 3 hücrenin adaylarının birleşimi tam olarak 3 rakamdan oluşuyorsa,
 * bu 3 rakam o ünitedeki diğer tüm hücrelerden elenir.
 */
export function findNakedTriple(state: GraderState): SolveStep | null {
  const units = [
    ...Array.from({ length: 9 }, (_, r) => getRowCells(r)),
    ...Array.from({ length: 9 }, (_, c) => getColCells(c)),
    ...Array.from({ length: 9 }, (_, b) => state.regions[b])
  ];

  for (const unit of units) {
    const candidateCells = unit.filter(
      c => state.board[c] === 0 && popcount(state.candidates[c]) >= 2 && popcount(state.candidates[c]) <= 3
    );

    if (candidateCells.length < 3) continue;

    for (let i = 0; i < candidateCells.length; i++) {
      for (let j = i + 1; j < candidateCells.length; j++) {
        for (let k = j + 1; k < candidateCells.length; k++) {
          const c1 = candidateCells[i];
          const c2 = candidateCells[j];
          const c3 = candidateCells[k];

          const unionMask = state.candidates[c1] | state.candidates[c2] | state.candidates[c3];
          if (popcount(unionMask) === 3) {
            const digits: number[] = [];
            for (let d = 1; d <= 9; d++) {
              if ((unionMask & (1 << (d - 1))) !== 0) digits.push(d);
            }

            const actions: { type: 'eliminate'; cell: number; digit: number }[] = [];
            for (const other of unit) {
              if (other === c1 || other === c2 || other === c3 || state.board[other] !== 0) continue;
              for (const d of digits) {
                if ((state.candidates[other] & (1 << (d - 1))) !== 0) {
                  actions.push({ type: 'eliminate', cell: other, digit: d });
                }
              }
            }

            if (actions.length > 0) {
              return {
                technique: 'Naked Triple',
                actions,
                causeCells: [c1, c2, c3],
                difficultyScore: TECHNIQUE_SCORES['Naked Triple'].diff,
                effortScore: TECHNIQUE_SCORES['Naked Triple'].effort
              };
            }
          }
        }
      }
    }
  }
  return null;
}

/**
 * 9. Hidden Triple (Gizli Üçlü):
 * Bir ünitede 3 rakam sadece aynı 3 hücrede aday olarak bulunabiliyorsa,
 * o 3 hücredeki diğer tüm adaylar elenir.
 */
export function findHiddenTriple(state: GraderState): SolveStep | null {
  const units = [
    ...Array.from({ length: 9 }, (_, r) => getRowCells(r)),
    ...Array.from({ length: 9 }, (_, c) => getColCells(c)),
    ...Array.from({ length: 9 }, (_, b) => state.regions[b])
  ];

  for (const unit of units) {
    for (let d1 = 1; d1 <= 9; d1++) {
      const bit1 = 1 << (d1 - 1);
      const cells1 = unit.filter(c => state.board[c] === 0 && (state.candidates[c] & bit1) !== 0);
      if (cells1.length < 2 || cells1.length > 3) continue;

      for (let d2 = d1 + 1; d2 <= 9; d2++) {
        const bit2 = 1 << (d2 - 1);
        const cells2 = unit.filter(c => state.board[c] === 0 && (state.candidates[c] & bit2) !== 0);
        if (cells2.length < 2 || cells2.length > 3) continue;

        for (let d3 = d2 + 1; d3 <= 9; d3++) {
          const bit3 = 1 << (d3 - 1);
          const cells3 = unit.filter(c => state.board[c] === 0 && (state.candidates[c] & bit3) !== 0);
          if (cells3.length < 2 || cells3.length > 3) continue;

          const combinedCells = Array.from(new Set([...cells1, ...cells2, ...cells3])).sort((a, b) => a - b);
          if (combinedCells.length === 3) {
            const actions: { type: 'eliminate'; cell: number; digit: number }[] = [];

            for (const c of combinedCells) {
              for (let d = 1; d <= 9; d++) {
                if (d !== d1 && d !== d2 && d !== d3 && (state.candidates[c] & (1 << (d - 1))) !== 0) {
                  actions.push({ type: 'eliminate', cell: c, digit: d });
                }
              }
            }

            if (actions.length > 0) {
              return {
                technique: 'Hidden Triple',
                actions,
                causeCells: combinedCells,
                difficultyScore: TECHNIQUE_SCORES['Hidden Triple'].diff,
                effortScore: TECHNIQUE_SCORES['Hidden Triple'].effort
              };
            }
          }
        }
      }
    }
  }
  return null;
}

/**
 * 10. XY-Wing:
 * Bivalue bir pivot hücre (A,B) ve buna bağlı iki kıskaç hücre (A,C) ve (B,C) bulunduğunda,
 * her iki kıskacı da gören tüm hücrelerden C rakamı elenir.
 */
export function findXYWing(state: GraderState): SolveStep | null {
  const bivalueCells: { cell: number; d1: number; d2: number; mask: number }[] = [];

  for (let i = 0; i < 81; i++) {
    if (state.board[i] === 0 && popcount(state.candidates[i]) === 2) {
      const digits: number[] = [];
      for (let d = 1; d <= 9; d++) {
        if ((state.candidates[i] & (1 << (d - 1))) !== 0) digits.push(d);
      }
      bivalueCells.push({ cell: i, d1: digits[0], d2: digits[1], mask: state.candidates[i] });
    }
  }

  if (bivalueCells.length < 3) return null;

  for (const pivot of bivalueCells) {
    const pivotPeers = state.peers[pivot.cell];
    const pincers = bivalueCells.filter(b => b.cell !== pivot.cell && pivotPeers.includes(b.cell));

    for (let i = 0; i < pincers.length; i++) {
      for (let j = i + 1; j < pincers.length; j++) {
        const p1 = pincers[i];
        const p2 = pincers[j];

        let sharedC = -1;
        const p1Digits = [p1.d1, p1.d2];
        const p2Digits = [p2.d1, p2.d2];

        if (p1Digits.includes(pivot.d1) && !p1Digits.includes(pivot.d2) &&
            p2Digits.includes(pivot.d2) && !p2Digits.includes(pivot.d1)) {
          const cFromP1 = p1Digits.find(d => d !== pivot.d1)!;
          const cFromP2 = p2Digits.find(d => d !== pivot.d2)!;
          if (cFromP1 === cFromP2) sharedC = cFromP1;
        } else if (p1Digits.includes(pivot.d2) && !p1Digits.includes(pivot.d1) &&
                   p2Digits.includes(pivot.d1) && !p2Digits.includes(pivot.d2)) {
          const cFromP1 = p1Digits.find(d => d !== pivot.d2)!;
          const cFromP2 = p2Digits.find(d => d !== pivot.d1)!;
          if (cFromP1 === cFromP2) sharedC = cFromP1;
        }

        if (sharedC !== -1) {
          const bitC = 1 << (sharedC - 1);
          const p1Peers = state.peers[p1.cell];
          const p2Peers = state.peers[p2.cell];
          const common = p1Peers.filter(c => c !== pivot.cell && c !== p1.cell && c !== p2.cell && p2Peers.includes(c));

          const actions: { type: 'eliminate'; cell: number; digit: number }[] = [];
          for (const c of common) {
            if (state.board[c] === 0 && (state.candidates[c] & bitC) !== 0) {
              actions.push({ type: 'eliminate', cell: c, digit: sharedC });
            }
          }

          if (actions.length > 0) {
            return {
              technique: 'XY-Wing',
              actions,
              causeCells: [pivot.cell, p1.cell, p2.cell],
              difficultyScore: TECHNIQUE_SCORES['XY-Wing'].diff,
              effortScore: TECHNIQUE_SCORES['XY-Wing'].effort
            };
          }
        }
      }
    }
  }

  return null;
}

/**
 * 11. Skyscraper (Gökdelen):
 * Bir rakam iki farklı satırda (veya sütunda) tam 2'şer hücrede yer alıyorsa ve bu çiftlerin
 * birer ucu aynı sütunda (taban), diğer uçları farklı sütunlarda (çatılar) ise;
 * her iki çatıyı da gören tüm hücrelerden o rakam elenir.
 */
export function findSkyscraper(state: GraderState): SolveStep | null {
  for (let digit = 1; digit <= 9; digit++) {
    const bit = 1 << (digit - 1);

    // Satır bazlı Skyscraper
    const rowPairs: { r: number; c1: number; c2: number }[] = [];
    for (let r = 0; r < 9; r++) {
      const cols: number[] = [];
      for (let c = 0; c < 9; c++) {
        const cell = r * 9 + c;
        if (state.board[cell] === 0 && (state.candidates[cell] & bit) !== 0) {
          cols.push(c);
        }
      }
      if (cols.length === 2) {
        rowPairs.push({ r, c1: cols[0], c2: cols[1] });
      }
    }

    for (let i = 0; i < rowPairs.length; i++) {
      for (let j = i + 1; j < rowPairs.length; j++) {
        const p1 = rowPairs[i];
        const p2 = rowPairs[j];

        let baseCol = -1;
        let roof1Col = -1;
        let roof2Col = -1;

        if (p1.c1 === p2.c1 && p1.c2 !== p2.c2) {
          baseCol = p1.c1;
          roof1Col = p1.c2;
          roof2Col = p2.c2;
        } else if (p1.c2 === p2.c2 && p1.c1 !== p2.c1) {
          baseCol = p1.c2;
          roof1Col = p1.c1;
          roof2Col = p2.c1;
        } else if (p1.c1 === p2.c2 && p1.c2 !== p2.c1) {
          baseCol = p1.c1;
          roof1Col = p1.c2;
          roof2Col = p2.c1;
        } else if (p1.c2 === p2.c1 && p1.c1 !== p2.c2) {
          baseCol = p1.c2;
          roof1Col = p1.c1;
          roof2Col = p2.c2;
        }

        if (baseCol !== -1) {
          const roof1Cell = p1.r * 9 + roof1Col;
          const roof2Cell = p2.r * 9 + roof2Col;
          const roof1Peers = state.peers[roof1Cell];
          const roof2Peers = state.peers[roof2Cell];
          const commonTargets = roof1Peers.filter(c => roof2Peers.includes(c));

          const actions: { type: 'eliminate'; cell: number; digit: number }[] = [];
          for (const target of commonTargets) {
            if (state.board[target] === 0 && (state.candidates[target] & bit) !== 0) {
              actions.push({ type: 'eliminate', cell: target, digit });
            }
          }

          if (actions.length > 0) {
            return {
              technique: 'Skyscraper',
              actions,
              causeCells: [p1.r * 9 + baseCol, p2.r * 9 + baseCol, roof1Cell, roof2Cell],
              difficultyScore: TECHNIQUE_SCORES['Skyscraper'].diff,
              effortScore: TECHNIQUE_SCORES['Skyscraper'].effort
            };
          }
        }
      }
    }

    // Sütun bazlı Skyscraper
    const colPairs: { c: number; r1: number; r2: number }[] = [];
    for (let c = 0; c < 9; c++) {
      const rows: number[] = [];
      for (let r = 0; r < 9; r++) {
        const cell = r * 9 + c;
        if (state.board[cell] === 0 && (state.candidates[cell] & bit) !== 0) {
          rows.push(r);
        }
      }
      if (rows.length === 2) {
        colPairs.push({ c, r1: rows[0], r2: rows[1] });
      }
    }

    for (let i = 0; i < colPairs.length; i++) {
      for (let j = i + 1; j < colPairs.length; j++) {
        const p1 = colPairs[i];
        const p2 = colPairs[j];

        let baseRow = -1;
        let roof1Row = -1;
        let roof2Row = -1;

        if (p1.r1 === p2.r1 && p1.r2 !== p2.r2) {
          baseRow = p1.r1;
          roof1Row = p1.r2;
          roof2Row = p2.r2;
        } else if (p1.r2 === p2.r2 && p1.r1 !== p2.r1) {
          baseRow = p1.r2;
          roof1Row = p1.r1;
          roof2Row = p2.r1;
        } else if (p1.r1 === p2.r2 && p1.r2 !== p2.r1) {
          baseRow = p1.r1;
          roof1Row = p1.r2;
          roof2Row = p2.r1;
        } else if (p1.r2 === p2.r1 && p1.r1 !== p2.r2) {
          baseRow = p1.r2;
          roof1Row = p1.r1;
          roof2Row = p2.r2;
        }

        if (baseRow !== -1) {
          const roof1Cell = roof1Row * 9 + p1.c;
          const roof2Cell = roof2Row * 9 + p2.c;
          const roof1Peers = state.peers[roof1Cell];
          const roof2Peers = state.peers[roof2Cell];
          const commonTargets = roof1Peers.filter(c => roof2Peers.includes(c));

          const actions: { type: 'eliminate'; cell: number; digit: number }[] = [];
          for (const target of commonTargets) {
            if (state.board[target] === 0 && (state.candidates[target] & bit) !== 0) {
              actions.push({ type: 'eliminate', cell: target, digit });
            }
          }

          if (actions.length > 0) {
            return {
              technique: 'Skyscraper',
              actions,
              causeCells: [baseRow * 9 + p1.c, baseRow * 9 + p2.c, roof1Cell, roof2Cell],
              difficultyScore: TECHNIQUE_SCORES['Skyscraper'].diff,
              effortScore: TECHNIQUE_SCORES['Skyscraper'].effort
            };
          }
        }
      }
    }
  }

  return null;
}

/**
 * 12. Two-String Kite:
 * Bir 3x3 kutuda belirli bir rakam sadece 2 hücrede bulunabiliyorsa (biri bir satırda, diğeri bir sütunda),
 * ve o satır ve sütunun her birinde o rakam için başka sadece BİRER hücre daha varsa;
 * bu iki dış ucun kesişim hücresinden o rakam elenir.
 */
export function findTwoStringKite(state: GraderState): SolveStep | null {
  for (let digit = 1; digit <= 9; digit++) {
    const bit = 1 << (digit - 1);

    const rowPairs: { r: number; cells: number[] }[] = [];
    for (let r = 0; r < 9; r++) {
      const cells = getRowCells(r).filter(c => state.board[c] === 0 && (state.candidates[c] & bit) !== 0);
      if (cells.length === 2) rowPairs.push({ r, cells });
    }

    const colPairs: { c: number; cells: number[] }[] = [];
    for (let c = 0; c < 9; c++) {
      const cells = getColCells(c).filter(cell => state.board[cell] === 0 && (state.candidates[cell] & bit) !== 0);
      if (cells.length === 2) colPairs.push({ c, cells });
    }

    for (const rp of rowPairs) {
      for (const cp of colPairs) {
        for (const rCell of rp.cells) {
          for (const cCell of cp.cells) {
            if (rCell !== cCell && (state.regionMap?.[rCell] ?? getRowColBox(rCell).b) === (state.regionMap?.[cCell] ?? getRowColBox(cCell).b)) {
              const rEnd = rp.cells.find(c => c !== rCell)!;
              const cEnd = cp.cells.find(c => c !== cCell)!;

              const targetR = Math.floor(cEnd / 9);
              const targetC = rEnd % 9;
              const targetCell = targetR * 9 + targetC;

              if (targetCell !== rEnd && targetCell !== cEnd && state.board[targetCell] === 0) {
                if ((state.candidates[targetCell] & bit) !== 0) {
                  return {
                    technique: 'Two-String Kite',
                    actions: [{ type: 'eliminate', cell: targetCell, digit }],
                    causeCells: [rCell, cCell, rEnd, cEnd],
                    difficultyScore: TECHNIQUE_SCORES['Two-String Kite'].diff,
                    effortScore: TECHNIQUE_SCORES['Two-String Kite'].effort
                  };
                }
              }
            }
          }
        }
      }
    }
  }

  return null;
}

/**
 * 13. Swordfish (Kılıçbalığı):
 * Bir rakam 3 farklı satırda (veya sütunda) en fazla 3'er hücrede ve toplamda aynı 3 sütunda
 * (veya satırda) bulunabiliyorsa, o 3 sütunun (veya satırın) diğer hücrelerinden o rakam elenir.
 */
export function findSwordfish(state: GraderState): SolveStep | null {
  for (let digit = 1; digit <= 9; digit++) {
    const bit = 1 << (digit - 1);

    // Satır bazlı Swordfish
    const rowCandCols: { r: number; cols: number[] }[] = [];
    for (let r = 0; r < 9; r++) {
      const cols: number[] = [];
      for (let c = 0; c < 9; c++) {
        const cell = r * 9 + c;
        if (state.board[cell] === 0 && (state.candidates[cell] & bit) !== 0) {
          cols.push(c);
        }
      }
      if (cols.length >= 2 && cols.length <= 3) {
        rowCandCols.push({ r, cols });
      }
    }

    if (rowCandCols.length >= 3) {
      for (let i = 0; i < rowCandCols.length; i++) {
        for (let j = i + 1; j < rowCandCols.length; j++) {
          for (let k = j + 1; k < rowCandCols.length; k++) {
            const r1 = rowCandCols[i];
            const r2 = rowCandCols[j];
            const r3 = rowCandCols[k];

            const colUnion = Array.from(new Set([...r1.cols, ...r2.cols, ...r3.cols]));
            if (colUnion.length === 3) {
              const [c1, c2, c3] = colUnion;
              const rows = [r1.r, r2.r, r3.r];
              const actions: { type: 'eliminate'; cell: number; digit: number }[] = [];

              for (let r = 0; r < 9; r++) {
                if (rows.includes(r)) continue;
                for (const c of [c1, c2, c3]) {
                  const cell = r * 9 + c;
                  if (state.board[cell] === 0 && (state.candidates[cell] & bit) !== 0) {
                    actions.push({ type: 'eliminate', cell, digit });
                  }
                }
              }

              if (actions.length > 0) {
                const causeCells: number[] = [];
                for (const rObj of [r1, r2, r3]) {
                  for (const c of rObj.cols) causeCells.push(rObj.r * 9 + c);
                }
                return {
                  technique: 'Swordfish',
                  actions,
                  causeCells,
                  difficultyScore: TECHNIQUE_SCORES['Swordfish'].diff,
                  effortScore: TECHNIQUE_SCORES['Swordfish'].effort
                };
              }
            }
          }
        }
      }
    }

    // Sütun bazlı Swordfish
    const colCandRows: { c: number; rows: number[] }[] = [];
    for (let c = 0; c < 9; c++) {
      const rows: number[] = [];
      for (let r = 0; r < 9; r++) {
        const cell = r * 9 + c;
        if (state.board[cell] === 0 && (state.candidates[cell] & bit) !== 0) {
          rows.push(r);
        }
      }
      if (rows.length >= 2 && rows.length <= 3) {
        colCandRows.push({ c, rows });
      }
    }

    if (colCandRows.length >= 3) {
      for (let i = 0; i < colCandRows.length; i++) {
        for (let j = i + 1; j < colCandRows.length; j++) {
          for (let k = j + 1; k < colCandRows.length; k++) {
            const c1 = colCandRows[i];
            const c2 = colCandRows[j];
            const c3 = colCandRows[k];

            const rowUnion = Array.from(new Set([...c1.rows, ...c2.rows, ...c3.rows]));
            if (rowUnion.length === 3) {
              const [r1, r2, r3] = rowUnion;
              const cols = [c1.c, c2.c, c3.c];
              const actions: { type: 'eliminate'; cell: number; digit: number }[] = [];

              for (let c = 0; c < 9; c++) {
                if (cols.includes(c)) continue;
                for (const r of [r1, r2, r3]) {
                  const cell = r * 9 + c;
                  if (state.board[cell] === 0 && (state.candidates[cell] & bit) !== 0) {
                    actions.push({ type: 'eliminate', cell, digit });
                  }
                }
              }

              if (actions.length > 0) {
                const causeCells: number[] = [];
                for (const cObj of [c1, c2, c3]) {
                  for (const r of cObj.rows) causeCells.push(r * 9 + cObj.c);
                }
                return {
                  technique: 'Swordfish',
                  actions,
                  causeCells,
                  difficultyScore: TECHNIQUE_SCORES['Swordfish'].diff,
                  effortScore: TECHNIQUE_SCORES['Swordfish'].effort
                };
              }
            }
          }
        }
      }
    }
  }

  return null;
}
