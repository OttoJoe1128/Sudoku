import { SolveStep, TECHNIQUE_SCORES } from './types';
import { ALL_NINE, popcount, getRowColBox, PEERS } from '../bitmaskTools';
import { SolverState } from '../solver';

/**
 * GraderState, insan mantığı kurallarının işlediği çalışma alanıdır.
 */
export class GraderState {
  public board: number[]; // 0-9
  public candidates: number[]; // Bitmasks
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
 * Satır, Sütun ve Kutu içi aramalar.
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
      let count = 0, lastCell = -1;
      const sr = Math.floor(b / 3) * 3;
      const sc = (b % 3) * 3;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const i = (sr + r) * 9 + (sc + c);
          if (state.board[i] === 0 && (state.candidates[i] & bit)) {
            count++;
            lastCell = i;
          }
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