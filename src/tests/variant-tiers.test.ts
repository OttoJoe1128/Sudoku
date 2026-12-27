import { it, expect } from 'vitest';
import { SudokuGen, IRREGULAR_TEMPLATES } from '../engine/sudoku';
import masks from '../engine/core/pool/data/irregular.json';
import { freeReward, tiers, pools } from '../engine/tiers';
import { regionPeers } from '../engine/core/grader/techniques';
import { CoreSolver } from '../engine/core/solver';
import { evaluateBoard } from '../engine/core/grader/evaluator';

it('uses the same free rewards for cards and wins, with the existing blitz bonus', () => {
  expect(tiers.map(t => freeReward(t))).toEqual([10,20,35,50,65]);
  expect(tiers.map(t => freeReward(t,420))).toEqual([10,20,35,50,65]);
  expect(tiers.slice(0,4).map(t => freeReward(t,180))).toEqual([15,30,53,75]);
});

it('validates every jigsaw mask against its own regions and exact tier', () => {
  for (const t of tiers) {
    const tier = pools[t];
    expect(masks[tier].length).toBeGreaterThan(0);
    for (const mask of masks[tier]) {
      const template = IRREGULAR_TEMPLATES[Number(mask[0])];
      const map = template.regionMap.flat();
      const solution = template.solution.flat();
      const puzzle = solution.map((d,i) => mask[1+i] === '1' ? d : 0);
      expect(CoreSolver.solve(puzzle,2,undefined,regionPeers(map))).toEqual([solution]);
      expect(evaluateBoard(puzzle,map).difficultyLevel).toEqual(tier);
    }
    const game = SudokuGen.generateVariant(t,'irregular',{seed:42});
    const regions = game.regionMap!.flat();
    expect(evaluateBoard(game.puzzle.flat(),regions).difficultyLevel).toBe(tier);
    expect(CoreSolver.solve(game.puzzle.flat(),2,undefined,regionPeers(regions))).toEqual([game.solution.flat()]);
  }
},30000);

it('fixes all four Samurai overlaps and leaves exactly one completion per wing after the center', () => {
  for (const tier of tiers) {
    const grids = SudokuGen.generateVariant(tier,'samurai',{seed:'sample'}).samuraiGrids!;
    const center = grids[0];
    expect(CoreSolver.solve(center.puzzle.flat())).toEqual([center.solution.flat()]);
    for (const [i, [r,c]] of [[0,0],[0,6],[6,0],[6,6]].entries()) {
      const wing = grids[i+1];
      const puzzle = wing.puzzle.map(line => line.slice());
      for (let a=0;a<3;a++) for (let b=0;b<3;b++) {
        expect(puzzle[6-r+a][6-c+b]).toBe(center.puzzle[r+a][c+b]);
        puzzle[6-r+a][6-c+b] = center.solution[r+a][c+b];
      }
      expect(CoreSolver.solve(puzzle.flat())).toEqual([wing.solution.flat()]);
    }
  }
});
