import masks from './core/pool/data/irregular.json';
import { evaluateBoard } from './core/grader/evaluator';
import { starts, tierFor } from './tiers';
import type { Tier } from './tiers';
import { createSeededRng, seededShuffle } from './seededRandom';
import { getLevelConfig, LevelRhythmConfig } from './rhythmConfig';
import { hydrateFromSeed, flatTo2D } from './core/seedProtocol';
import { PuzzleDifficulty } from './core/types';

export type SudokuVariant = 'classic' | 'irregular' | 'killer' | 'wordoku' | 'samurai';

export interface KillerCage {
  sum: number;
  cells: { r: number; c: number }[];
}

export interface GeneratedSudoku {
  puzzle: number[][];
  solution: number[][];
  variant: SudokuVariant;
  regionMap?: number[][];
  cages?: KillerCage[];
  samuraiGrids?: { puzzle: number[][]; solution: number[][] }[];
  rhythmConfig?: LevelRhythmConfig;
}

// 3 Adet %100 Doğrulanmış Gerçek Düzensiz (Jigsaw) Şablon
export const IRREGULAR_TEMPLATES: { regionMap: number[][]; solution: number[][] }[] = [
  {
    regionMap: [
      [0, 0, 0, 0, 1, 2, 2, 2, 2],
      [0, 0, 1, 0, 1, 1, 1, 2, 2],
      [3, 0, 1, 1, 1, 1, 5, 2, 2],
      [3, 0, 4, 4, 4, 5, 5, 5, 2],
      [3, 3, 3, 4, 4, 5, 5, 5, 5],
      [3, 3, 3, 3, 4, 4, 4, 4, 5],
      [6, 6, 6, 6, 7, 7, 7, 8, 8],
      [6, 6, 7, 6, 7, 8, 7, 8, 8],
      [6, 6, 7, 7, 7, 8, 8, 8, 8]
    ],
    solution: [
      [1, 2, 3, 4, 5, 6, 7, 8, 9],
      [9, 7, 6, 5, 3, 8, 2, 1, 4],
      [6, 8, 9, 1, 7, 4, 3, 5, 2],
      [7, 6, 8, 2, 1, 5, 4, 9, 3],
      [4, 5, 1, 3, 9, 2, 8, 7, 6],
      [3, 9, 2, 8, 4, 7, 5, 6, 1],
      [5, 4, 7, 9, 6, 3, 1, 2, 8],
      [2, 3, 5, 6, 8, 1, 9, 4, 7],
      [8, 1, 4, 7, 2, 9, 6, 3, 5]
    ]
  },
  {
    regionMap: [
      [0, 0, 0, 1, 1, 1, 2, 2, 2],
      [0, 0, 0, 1, 1, 4, 2, 2, 2],
      [3, 3, 0, 1, 1, 4, 2, 5, 5],
      [3, 3, 0, 1, 1, 4, 2, 5, 5],
      [3, 6, 0, 4, 4, 4, 2, 5, 5],
      [3, 6, 6, 4, 4, 4, 5, 5, 5],
      [3, 6, 6, 7, 7, 8, 8, 8, 8],
      [3, 3, 6, 7, 7, 8, 8, 8, 8],
      [6, 6, 6, 7, 7, 7, 7, 7, 8]
    ],
    solution: [
      [1, 2, 3, 4, 5, 6, 7, 8, 9],
      [6, 7, 9, 1, 2, 8, 3, 4, 5],
      [7, 4, 8, 9, 3, 5, 6, 2, 1],
      [5, 6, 4, 8, 7, 1, 2, 9, 3],
      [8, 3, 5, 2, 9, 4, 1, 6, 7],
      [2, 9, 1, 3, 6, 7, 4, 5, 8],
      [9, 5, 6, 7, 4, 3, 8, 1, 2],
      [3, 1, 2, 6, 8, 9, 5, 7, 4],
      [4, 8, 7, 5, 1, 2, 9, 3, 6]
    ]
  },
  {
    regionMap: [
      [0, 0, 0, 0, 1, 1, 2, 2, 2],
      [0, 0, 1, 1, 1, 1, 2, 2, 2],
      [0, 0, 3, 1, 1, 1, 5, 5, 2],
      [0, 3, 3, 3, 4, 4, 4, 5, 2],
      [3, 3, 3, 4, 4, 5, 5, 5, 2],
      [3, 3, 4, 4, 4, 4, 5, 8, 8],
      [7, 7, 7, 7, 7, 7, 5, 5, 8],
      [6, 7, 6, 7, 6, 7, 8, 8, 8],
      [6, 6, 6, 6, 6, 6, 8, 8, 8]
    ],
    solution: [
      [1, 2, 3, 4, 5, 6, 7, 8, 9],
      [5, 6, 9, 1, 8, 7, 3, 2, 4],
      [9, 7, 6, 3, 4, 2, 8, 5, 1],
      [8, 3, 1, 2, 6, 4, 9, 7, 5],
      [4, 8, 5, 7, 3, 9, 2, 1, 6],
      [7, 9, 8, 5, 2, 1, 6, 4, 3],
      [2, 1, 7, 6, 9, 5, 4, 3, 8],
      [6, 4, 2, 8, 1, 3, 5, 9, 7],
      [3, 5, 4, 9, 7, 8, 1, 6, 2]
    ]
  }
];

function resolvePool(difficulty: string): PuzzleDifficulty {
  return difficulty === 'basit' || difficulty === 'Kolay' ? 'Kolay' :
      difficulty === 'orta' || difficulty === 'Orta' ? 'Orta' :
      difficulty === 'zor' || difficulty === 'Zor' ? 'Zor' :
      difficulty === 'uzman' || difficulty === 'Uzman' ? 'Uzman' : 'Usta';
}

export class SudokuGen {
  static getStartLevelForDifficulty(diff: Tier) { return starts[diff]; }

  static getDifficulty(level: number): Tier { return tierFor(level); }

  // 90 Derece Saat Yönünde Matris Döndürücü
  static rotate90(grid: number[][]): number[][] {
    const N = grid.length;
    const res = Array.from({ length: N }, () => Array(N).fill(0));
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        res[c][N - 1 - r] = grid[r][c];
      }
    }
    return res;
  }

  static generateVariant(
    difficulty: string,
    variant: SudokuVariant = 'classic',
    options?: { seed?: string | number; targetClues?: number }
  ): GeneratedSudoku {
    if (variant === 'classic') {
      const gen = this.generate(difficulty, options);
      return {
        puzzle: gen.puzzle,
        solution: gen.solution,
        variant: 'classic'
      };
    }

    const rng = options?.seed !== undefined ? createSeededRng(options.seed) : Math.random;

    if (variant === 'samurai') {
      // The center fixes each shared box. Relabel each wing bijectively so its
      // shared solution matches, then inherit only the center's clue mask.
      const seed = encodeURIComponent(String(options?.seed ?? Math.floor(rng() * 2 ** 32)));
      const center = this.generate(difficulty, { seed });
      const samuraiGrids = [center];
      for (const [row, col] of [[0,0], [0,6], [6,0], [6,6]]) {
        const wing = this.generate(difficulty, { seed: `${seed}-wing-${row}-${col}` });
        const digits = [0];
        for (let r=0; r<3; r++) for (let c=0; c<3; c++) {
          digits[wing.solution[6-row+r][6-col+c]] = center.solution[row+r][col+c];
        }
        const relabel = (grid: number[][]) => grid.map(line => line.map(d => digits[d]));
        const puzzle = relabel(wing.puzzle);
        for (let r=0; r<3; r++) for (let c=0; c<3; c++) {
          puzzle[6-row+r][6-col+c] = center.puzzle[row+r][col+c];
        }
        samuraiGrids.push({ puzzle, solution: relabel(wing.solution) });
      }
      return { ...center, variant, samuraiGrids };
    }

    if (variant === 'irregular') {
      const tier = resolvePool(difficulty);
      const pool = masks[tier];
      // First character = template index, remaining 81 bits = given cells.
      const mask = pool[Math.floor(rng() * pool.length)];
      const template = IRREGULAR_TEMPLATES[Number(mask[0])];
      const original = template.solution.map((row,r) =>
        row.map((d,c) => mask[1 + 9*r + c] === '1' ? d : 0));
      const digits = seededShuffle([1,2,3,4,5,6,7,8,9], rng);
      const rotations = Math.floor(rng() * 4);
      const rotate = (grid: number[][]) => {
        let result = grid.map(row => row.slice());
        for (let i=0; i<rotations; i++) result = this.rotate90(result);
        return result;
      };
      const transform = (grid: number[][]) => rotate(grid).map(row => row.map(d => d ? digits[d-1] : 0));
      const regionMap = rotate(template.regionMap);
      const puzzle = transform(original);
      // A different scan order can change the grader's preferred path.
      if (evaluateBoard(puzzle.flat(), regionMap.flat()).difficultyLevel === tier) {
        return { variant, puzzle, regionMap, solution: transform(template.solution) };
      }
      return { variant, puzzle: original, solution: template.solution.map(r => r.slice()),
        regionMap: template.regionMap.map(r => r.slice()) };
    }

    const gen = this.generate(difficulty, options);
    let cages: KillerCage[] | undefined = undefined;

    if (variant === 'killer') {
      cages = this.generateKillerCages(gen.solution, rng);
    }

    return {
      puzzle: gen.puzzle,
      solution: gen.solution,
      variant,
      cages
    };
  }

  static generate(
    difficulty: string,
    options?: { seed?: string | number; targetClues?: number }
  ): { puzzle: number[][]; solution: number[][] } {
    const seed = options?.seed !== undefined ? options.seed : Math.floor(Math.random() * 100000000);
    const targetDiff = resolvePool(difficulty);

    const core = hydrateFromSeed(`v1:${targetDiff}:${seed}`, targetDiff, true);

    return {
      puzzle: flatTo2D(core.puzzle),
      solution: flatTo2D(core.solution)
    };
  }

  static generateForLevel(
    level: number,
    variant: SudokuVariant = 'classic'
  ): GeneratedSudoku & { rhythmConfig: LevelRhythmConfig } {
    const config = getLevelConfig(level, variant);
    const generated = this.generateVariant(config.region.difficulty, variant, {
      seed: config.seedKey,
      targetClues: config.targetClues
    });
    return {
      ...generated,
      rhythmConfig: config
    };
  }

  private static generateKillerCages(solution: number[][], rng: () => number = Math.random): KillerCage[] {
    const visited = Array.from({ length: 9 }, () => Array(9).fill(false));
    const cages: KillerCage[] = [];

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (!visited[r][c]) {
          const targetCageSize = Math.floor(rng() * 3) + 2;
          const cells: { r: number; c: number }[] = [{ r, c }];
          const usedDigits = new Set<number>([solution[r][c]]);
          visited[r][c] = true;

          const getNeighbors = (cellList: { r: number; c: number }[]) => {
            const neighbors: { r: number; c: number }[] = [];
            cellList.forEach(cell => {
              const candidates = [
                { r: cell.r + 1, c: cell.c },
                { r: cell.r, c: cell.c + 1 },
                { r: cell.r - 1, c: cell.c },
                { r: cell.r, c: cell.c - 1 }
              ];
              candidates.forEach(cand => {
                if (
                  cand.r >= 0 && cand.r < 9 &&
                  cand.c >= 0 && cand.c < 9 &&
                  !visited[cand.r][cand.c] &&
                  !usedDigits.has(solution[cand.r][cand.c]) &&
                  !neighbors.some(n => n.r === cand.r && n.c === cand.c)
                ) {
                  neighbors.push(cand);
                }
              });
            });
            return neighbors;
          };

          let failSafe = 50;
          while (cells.length < targetCageSize && failSafe-- > 0) {
            const availableNeighbors = getNeighbors(cells);
            if (availableNeighbors.length === 0) break;
            const nextIdx = Math.floor(rng() * availableNeighbors.length);
            const next = availableNeighbors[nextIdx];
            visited[next.r][next.c] = true;
            cells.push(next);
            usedDigits.add(solution[next.r][next.c]);
          }

          cells.sort((a, b) => a.r !== b.r ? a.r - b.r : a.c - b.c);
          const sum = cells.reduce((acc, curr) => acc + solution[curr.r][curr.c], 0);
          cages.push({ sum, cells });
        }
      }
    }

    // Single-Cell Killer Cage Merging Polish
    for (let i = 0; i < cages.length; i++) {
      if (cages[i].cells.length === 1) {
        const cell = cages[i].cells[0];
        const val = solution[cell.r][cell.c];
        const adjacentCandidates = [
          { r: cell.r + 1, c: cell.c },
          { r: cell.r, c: cell.c + 1 },
          { r: cell.r - 1, c: cell.c },
          { r: cell.r, c: cell.c - 1 }
        ];

        for (const adj of adjacentCandidates) {
          if (adj.r >= 0 && adj.r < 9 && adj.c >= 0 && adj.c < 9) {
            const targetCage = cages.find(c => c !== cages[i] && c.cells.some(tc => tc.r === adj.r && tc.c === adj.c));
            if (targetCage && targetCage.cells.length < 5) {
              const digits = targetCage.cells.map(tc => solution[tc.r][tc.c]);
              if (!digits.includes(val)) {
                targetCage.cells.push(cell);
                targetCage.cells.sort((a, b) => a.r !== b.r ? a.r - b.r : a.c - b.c);
                targetCage.sum += val;
                cages.splice(i, 1);
                i--;
                break;
              }
            }
          }
        }
      }
    }

    return cages;
  }

  static runSelfDiagnostics(): boolean {
    try {
      const variants: SudokuVariant[] = ['classic', 'irregular', 'killer', 'wordoku', 'samurai'];
      let allPass = true;

      variants.forEach(v => {
        const res = this.generateVariant('basit', v);
        if (!res.puzzle || !res.solution) allPass = false;
        if (v === 'irregular' && (!res.regionMap || res.regionMap.length !== 9)) allPass = false;
        if (v === 'killer' && (!res.cages || res.cages.length === 0)) allPass = false;
        if (v === 'samurai' && (!res.samuraiGrids || res.samuraiGrids.length !== 5)) allPass = false;
      });

      return allPass;
    } catch {
      return false;
    }
  }
}
