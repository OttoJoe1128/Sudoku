import { SudokuVariant, KillerCage } from '../../engine/sudoku';
import { SpecialCellRuntime } from '../../engine/boardMechanics';

const WORDOKU_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

export function getWordokuLetter(num: number): string {
  if (num >= 1 && num <= 9) {
    return WORDOKU_LETTERS[num - 1];
  }
  return num.toString();
}

export function buildKillerCageMap(variant: SudokuVariant, cages?: KillerCage[]): Map<string, number> {
  const cageMap = new Map<string, number>();
  if (variant === 'killer' && cages) {
    cages.forEach(cage => {
      if (cage.cells.length > 0) {
        const first = cage.cells[0];
        cageMap.set(`${first.r}_${first.c}`, cage.sum);
      }
    });
  }
  return cageMap;
}

export function getIrregularBorders(
  r: number,
  c: number,
  variant: SudokuVariant,
  regionMap?: number[][]
): { borderRight: string; borderBottom: string } {
  let borderRight = '';
  let borderBottom = '';

  if (variant === 'irregular' && regionMap) {
    const currentRegion = regionMap[r][c];
    if (c < 8 && regionMap[r][c + 1] !== currentRegion) {
      borderRight = '!border-r-2 !border-r-[var(--border-strong)]';
    }
    if (r < 8 && regionMap[r + 1][c] !== currentRegion) {
      borderBottom = '!border-b-2 !border-b-[var(--border-strong)]';
    }
  } else {
    if (c === 2 || c === 5) borderRight = '!border-r-2 !border-r-[var(--border-strong)]';
    if (r === 2 || r === 5) borderBottom = '!border-b-2 !border-b-[var(--border-strong)]';
  }

  return { borderRight, borderBottom };
}

export function isSamuraiCornerCell(
  variant: SudokuVariant,
  samuraiGridIndex: number | undefined,
  r: number,
  c: number
): boolean {
  if (variant === 'samurai' && typeof samuraiGridIndex === 'number') {
    if (samuraiGridIndex === 0) return (r < 3 || r >= 6) && (c < 3 || c >= 6);
    if (samuraiGridIndex === 1) return r >= 6 && c >= 6;
    if (samuraiGridIndex === 2) return r >= 6 && c < 3;
    if (samuraiGridIndex === 3) return r < 3 && c >= 6;
    if (samuraiGridIndex === 4) return r < 3 && c < 3;
  }
  return false;
}

export function getKillerFrameBorders(
  r: number,
  c: number,
  variant: SudokuVariant,
  cages?: KillerCage[]
): string {
  if (variant !== 'killer' || !cages) return '';

  const myCageIdx = cages.findIndex(cg => cg.cells.some(cell => cell.r === r && cell.c === c));
  if (myCageIdx < 0) return '';

  const topCageIdx = r > 0 ? cages.findIndex(cg => cg.cells.some(cell => cell.r === r - 1 && cell.c === c)) : -1;
  const bottomCageIdx = r < 8 ? cages.findIndex(cg => cg.cells.some(cell => cell.r === r + 1 && cell.c === c)) : -1;
  const leftCageIdx = c > 0 ? cages.findIndex(cg => cg.cells.some(cell => cell.r === r && cell.c === c - 1)) : -1;
  const rightCageIdx = c < 8 ? cages.findIndex(cg => cg.cells.some(cell => cell.r === r && cell.c === c + 1)) : -1;

  let frameBorders = 'pointer-events-none absolute inset-[2px] z-5 ';
  if (topCageIdx !== myCageIdx) frameBorders += 'border-t border-dashed border-[var(--accent-gold)] ';
  if (bottomCageIdx !== myCageIdx) frameBorders += 'border-b border-dashed border-[var(--accent-gold)] ';
  if (leftCageIdx !== myCageIdx) frameBorders += 'border-l border-dashed border-[var(--accent-gold)] ';
  if (rightCageIdx !== myCageIdx) frameBorders += 'border-r border-dashed border-[var(--accent-gold)] ';

  return frameBorders;
}

export function getSpecialCellInfo(specCell: SpecialCellRuntime | undefined): {
  badgeHTML: string;
  dataSpecialCell: string | null;
  isSealed: boolean;
} {
  if (!specCell) {
    return { badgeHTML: '', dataSpecialCell: null, isSealed: false };
  }

  if (specCell.kind === 'crystal' && specCell.state === 'active') {
    return {
      badgeHTML: `<span class="absolute top-0.5 right-0.5 text-[10px] pointer-events-none drop-shadow z-2">💎</span>`,
      dataSpecialCell: 'crystal',
      isSealed: false
    };
  }
  if (specCell.kind === 'crystal' && specCell.state === 'cracked') {
    return {
      badgeHTML: `<span class="absolute top-0.5 right-0.5 text-[10px] opacity-60 pointer-events-none drop-shadow z-2">💔</span>`,
      dataSpecialCell: 'cracked',
      isSealed: false
    };
  }
  if (specCell.kind === 'key' && specCell.state === 'active') {
    return {
      badgeHTML: `<span class="absolute top-0.5 right-0.5 text-[10px] pointer-events-none drop-shadow z-2">🗝️</span>`,
      dataSpecialCell: 'key',
      isSealed: false
    };
  }
  if (specCell.kind === 'seal' && specCell.state === 'active') {
    return {
      badgeHTML: `<span class="absolute top-0.5 right-0.5 text-[10px] pointer-events-none drop-shadow z-2">🔒</span>`,
      dataSpecialCell: 'seal',
      isSealed: true
    };
  }
  if (specCell.kind === 'spark' && specCell.state === 'active') {
    return {
      badgeHTML: `<span class="absolute top-0.5 right-0.5 text-[10px] pointer-events-none drop-shadow z-2">⚡</span>`,
      dataSpecialCell: 'spark',
      isSealed: false
    };
  }
  if (specCell.kind === 'treasure' && specCell.state === 'active') {
    return {
      badgeHTML: `<span class="absolute top-0.5 right-0.5 text-[10px] pointer-events-none drop-shadow z-2">🎁</span>`,
      dataSpecialCell: 'treasure',
      isSealed: false
    };
  }

  return { badgeHTML: '', dataSpecialCell: null, isSealed: false };
}
