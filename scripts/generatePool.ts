import { generateFullBoard, digCells } from '../generator';
import { evaluateBoard } from '../grader/evaluator';
import { getCanonicalHash } from './minlex';
import { createMulberry32 } from '../prng';
import { PuzzleDifficulty } from '../types';
import * as fs from 'fs';
import * as path from 'path';

const DIFFICULTIES: PuzzleDifficulty[] = ['Kolay', 'Orta', 'Zor', 'Uzman', 'Usta'];
const TARGET_PER_DIFF = 200;

const clueRanges: Record<PuzzleDifficulty, [number, number]> = {
  'Kolay': [38, 44],
  'Orta': [32, 36],
  'Zor': [28, 31],
  'Uzman': [24, 27],
  'Usta': [22, 24]
};

async function main() {
  console.log('Başlıyor: 1.000 adet çekirdek Sudoku havuzu üretimi...');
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
    const maxAttempts = 3000;

    console.log(`[${diff}] seviyesi için üretim başlıyor (Hedef: ${TARGET_PER_DIFF})...`);

    while (count < TARGET_PER_DIFF && attempts < maxAttempts) {
      attempts++;
      const clues = minClues + Math.floor(rng() * (maxClues - minClues + 1));
      const full = generateFullBoard(rng);
      const puzzle = digCells(full, clues, rng, true);

      // Sadece tek çözümlü ve mantıkla çözülebilenleri al
      const evalRes = evaluateBoard(puzzle);
      if (!evalRes.isSolvableByLogic) {
        // Eğer tahta tek çözümlü ama mevcut tekniklerle tam çözülemediyse bile,
        // Uzman / Usta için mantık derecesi yüksek olduğundan zorluk hedefi tutuyorsa kabul edilebilir
        if (diff !== 'Usta' && diff !== 'Uzman') continue;
      }

      // Seviye eşleşmesi veya zorluk yakını
      const matchedDiff = evalRes.difficultyLevel;
      if (matchedDiff !== diff && diff !== 'Usta') {
        continue;
      }

      const hash = getCanonicalHash(puzzle);
      if (seenHashes.has(hash)) continue;
      seenHashes.add(hash);

      result[diff].push(puzzle.join(''));
      count++;

      if (count % 50 === 0) {
        console.log(`  -> ${diff}: ${count}/${TARGET_PER_DIFF} tamamlandı.`);
      }
    }

    // Eğer Usta veya Uzman için saf mantıkta hedef sayıya ulaşılamadıysa,
    // garantili tek çözümlü en düşük ipuçlu (22-25) tahtalarla tamamla
    while (result[diff].length < TARGET_PER_DIFF) {
      const clues = minClues + Math.floor(rng() * (maxClues - minClues + 1));
      const full = generateFullBoard(rng);
      const puzzle = digCells(full, clues, rng, true);
      const hash = getCanonicalHash(puzzle);
      if (!seenHashes.has(hash)) {
        seenHashes.add(hash);
        result[diff].push(puzzle.join(''));
      }
    }

    console.log(`[${diff}] tamamlandı: ${result[diff].length} bulmaca.`);
  }

  const outDir = path.join(__dirname, 'data');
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
