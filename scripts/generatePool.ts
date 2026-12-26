import { generateFullBoard, digCells } from '../src/engine/core/generator';
import { evaluateBoard } from '../src/engine/core/grader/evaluator';
import { getCanonicalHash } from '../src/engine/core/pool/minlex';
import { createMulberry32 } from '../src/engine/core/prng';
import { PuzzleDifficulty } from '../src/engine/core/types';
import * as fs from 'fs';
import * as path from 'path';

const DIFFICULTIES: PuzzleDifficulty[] = ['Kolay', 'Orta', 'Zor', 'Uzman', 'Usta'];
const TARGET_PER_DIFF = 200;

const clueRanges: Record<PuzzleDifficulty, [number, number]> = {
  'Kolay': [38, 44],
  'Orta': [32, 36],
  'Zor': [27, 32],
  'Uzman': [24, 28],
  'Usta': [21, 24]
};

async function main() {
  console.log('Başlıyor: Kesin teknik kurallarıyla 1.000 adet çekirdek Sudoku havuzu üretimi...');
  const result: Record<string, string[]> = {
    'Kolay': [],
    'Orta': [],
    'Zor': [],
    'Uzman': [],
    'Usta': []
  };

  const seenHashes = new Set<string>();
  const rng = createMulberry32(20261226);

  for (const diff of DIFFICULTIES) {
    const [minClues, maxClues] = clueRanges[diff];
    let count = 0;
    let attempts = 0;

    console.log(`[${diff}] seviyesi için üretim başlıyor (Hedef: ${TARGET_PER_DIFF})...`);

    while (count < TARGET_PER_DIFF) {
      attempts++;
      const clues = minClues + Math.floor(rng() * (maxClues - minClues + 1));
      const full = generateFullBoard(rng);
      const puzzle = digCells(full, clues, rng, true);

      const evalRes = evaluateBoard(puzzle);

      // KESİN KURALLAR:
      // Kolay: Yalnızca Singles, isSolvableByLogic === true
      // Orta: Yalnızca Pointing/Box-Line/Naked Pair, isSolvableByLogic === true
      // Zor: Yalnızca Hidden Pair/Triples/X-Wing, isSolvableByLogic === true
      // Uzman: Yalnızca XY-Wing/Skyscraper/Kite/Swordfish, isSolvableByLogic === true
      // Usta: isSolvableByLogic === false veya Usta
      if (diff === 'Kolay') {
        if (!evalRes.isSolvableByLogic || evalRes.difficultyLevel !== 'Kolay') continue;
      } else if (diff === 'Orta') {
        if (!evalRes.isSolvableByLogic || evalRes.difficultyLevel !== 'Orta') continue;
      } else if (diff === 'Zor') {
        if (!evalRes.isSolvableByLogic || evalRes.difficultyLevel !== 'Zor') continue;
      } else if (diff === 'Uzman') {
        if (!evalRes.isSolvableByLogic || evalRes.difficultyLevel !== 'Uzman') continue;
      } else if (diff === 'Usta') {
        if (evalRes.difficultyLevel !== 'Usta') continue;
      }

      const hash = getCanonicalHash(puzzle);
      if (seenHashes.has(hash)) continue;
      seenHashes.add(hash);

      result[diff].push(puzzle.join(''));
      count++;

      if (count % 50 === 0) {
        console.log(`  -> ${diff}: ${count}/${TARGET_PER_DIFF} tamamlandı (deneme: ${attempts}).`);
      }
    }

    console.log(`[${diff}] tamamlandı: ${result[diff].length} bulmaca.`);
  }

  const outDir = path.join(__dirname, '..', 'src', 'engine', 'core', 'pool', 'data');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const outFile = path.join(outDir, 'puzzles.json');
  fs.writeFileSync(outFile, JSON.stringify(result));

  const stats = fs.statSync(outFile);
  const sizeKB = (stats.size / 1024).toFixed(1);

  console.log(`\nBAŞARILI! Toplam ${TARGET_PER_DIFF * 5} bulmaca kaydedildi.`);
  console.log(`Dosya: ${outFile}`);
  console.log(`Dosya Boyutu: ${sizeKB} KB (Hedef: < 250 KB)`);
}

main().catch(console.error);
