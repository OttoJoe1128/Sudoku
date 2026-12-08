import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const BASE_GRID = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
];

function generateSolvedGrid(): number[][] {
  let grid = BASE_GRID.map((row) => [...row]);

  // 1. Shuffle digits (1..9 mapping)
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
  const digitMap = new Map<number, number>();
  for (let i = 1; i <= 9; i++) {
    digitMap.set(i, digits[i - 1]);
  }
  grid = grid.map((row) => row.map((val) => digitMap.get(val)!));

  // 2. Swap rows within 3-row blocks
  for (let block = 0; block < 3; block++) {
    const r1 = block * 3 + Math.floor(Math.random() * 3);
    const r2 = block * 3 + Math.floor(Math.random() * 3);
    if (r1 !== r2) {
      const temp = grid[r1];
      grid[r1] = grid[r2];
      grid[r2] = temp;
    }
  }

  // 3. Swap columns within 3-column blocks
  for (let block = 0; block < 3; block++) {
    const c1 = block * 3 + Math.floor(Math.random() * 3);
    const c2 = block * 3 + Math.floor(Math.random() * 3);
    if (c1 !== c2) {
      for (let r = 0; r < 9; r++) {
        const temp = grid[r][c1];
        grid[r][c1] = grid[r][c2];
        grid[r][c2] = temp;
      }
    }
  }

  return grid;
}

function generatePuzzle(): { puzzle: number[][]; solution: number[][]; target: { row: number; col: number; answer: number } } {
  const solution = generateSolvedGrid();

  // Deep copy solution to puzzle
  const puzzle = solution.map((row) => [...row]);

  // Remove 42 numbers (keep 39 numbers filled)
  const indices: Array<[number, number]> = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      indices.push([r, c]);
    }
  }
  indices.sort(() => Math.random() - 0.5);

  const removedIndices: Array<[number, number]> = [];
  const targetRemoveCount = 42;

  for (const [r, c] of indices) {
    if (removedIndices.length >= targetRemoveCount) break;
    puzzle[r][c] = 0;
    removedIndices.push([r, c]);
  }

  // Pick target cell from removed cells (choose one near center if possible)
  removedIndices.sort(([r1, c1], [r2, c2]) => {
    const dist1 = Math.abs(r1 - 4) + Math.abs(c1 - 4);
    const dist2 = Math.abs(r2 - 4) + Math.abs(c2 - 4);
    return dist1 - dist2;
  });

  const [targetRow, targetCol] = removedIndices[0];
  const answer = solution[targetRow][targetCol];

  return {
    puzzle,
    solution,
    target: { row: targetRow, col: targetCol, answer },
  };
}

function generateSvg(puzzle: number[][], target: { row: number; col: number; answer: number }): string {
  const width = 1080;
  const height = 1350;
  const boardSize = 720;
  const boardX = (width - boardSize) / 2; // 180
  const boardY = 270;
  const cellSize = boardSize / 9; // 80

  let cellsSvg = '';

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cellX = boardX + c * cellSize;
      const cellY = boardY + r * cellSize;
      const isTarget = r === target.row && c === target.col;
      const val = puzzle[r][c];

      const blockIndex = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      const isAltBlock = blockIndex % 2 === 1;
      const bgFill = isTarget ? 'url(#targetGrad)' : isAltBlock ? '#1E293B' : '#0F172A';

      cellsSvg += `
        <rect x="${cellX}" y="${cellY}" width="${cellSize}" height="${cellSize}" fill="${bgFill}" stroke="#334155" stroke-width="1" />
      `;

      if (isTarget) {
        cellsSvg += `
          <rect x="${cellX + 2}" y="${cellY + 2}" width="${cellSize - 4}" height="${cellSize - 4}" fill="none" stroke="#F59E0B" stroke-width="4" rx="4" />
          <text x="${cellX + cellSize / 2}" y="${cellY + cellSize / 2 + 18}" text-anchor="middle" fill="#FBBF24" font-size="52" font-weight="900" font-family="system-ui, sans-serif" filter="url(#glow)">?</text>
        `;
      } else if (val > 0) {
        cellsSvg += `
          <text x="${cellX + cellSize / 2}" y="${cellY + cellSize / 2 + 15}" text-anchor="middle" fill="#F8FAFC" font-size="40" font-weight="700" font-family="system-ui, sans-serif">${val}</text>
        `;
      }
    }
  }

  let thickBordersSvg = '';
  for (let i = 0; i <= 9; i += 3) {
    const posX = boardX + i * cellSize;
    const posY = boardY + i * cellSize;
    thickBordersSvg += `
      <line x1="${posX}" y1="${boardY}" x2="${posX}" y2="${boardY + boardSize}" stroke="#E2E8F0" stroke-width="4" stroke-opacity="0.8" />
      <line x1="${boardX}" y1="${posY}" x2="${boardX + boardSize}" y2="${posY}" stroke="#E2E8F0" stroke-width="4" stroke-opacity="0.8" />
    `;
  }

  return `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bgGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#0B1120" />
          <stop offset="100%" stop-color="#131C31" />
        </linearGradient>

        <linearGradient id="targetGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#78350F" />
          <stop offset="100%" stop-color="#B45309" />
        </linearGradient>

        <linearGradient id="badgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#059669" />
          <stop offset="100%" stop-color="#D97706" />
        </linearGradient>

        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      <!-- Background -->
      <rect width="${width}" height="${height}" fill="url(#bgGrad)" />

      <!-- Decorative subtle background accents -->
      <circle cx="150" cy="150" r="250" fill="#1E40AF" opacity="0.1" filter="url(#glow)" />
      <circle cx="930" cy="1150" r="300" fill="#D97706" opacity="0.08" filter="url(#glow)" />

      <!-- Top Header Badge -->
      <rect x="340" y="55" width="400" height="46" rx="23" fill="#0F2F24" stroke="url(#badgeGrad)" stroke-width="2" />
      <text x="540" y="85" text-anchor="middle" fill="#FBBF24" font-size="16" font-weight="800" font-family="system-ui, sans-serif" letter-spacing="2">GÜNÜN SUDOKUSU • DAILY PUZZLE</text>

      <!-- Title -->
      <text x="540" y="155" text-anchor="middle" fill="#FBBF24" font-size="52" font-weight="900" font-family="system-ui, sans-serif" letter-spacing="1">ALTIN KARE KAÇ?</text>
      <text x="540" y="205" text-anchor="middle" fill="#94A3B8" font-size="24" font-weight="600" font-family="system-ui, sans-serif">What number goes in the gold cell?</text>

      <!-- Sudoku Board Outer Frame -->
      <rect x="${boardX - 8}" y="${boardY - 8}" width="${boardSize + 16}" height="${boardSize + 16}" fill="#0F172A" stroke="#F59E0B" stroke-width="4" rx="16" />

      <!-- Sudoku Cells -->
      ${cellsSvg}

      <!-- Thick 3x3 Grid Lines -->
      ${thickBordersSvg}

      <!-- Bottom Card / Footer Banner -->
      <rect x="140" y="1040" width="800" height="220" rx="24" fill="#1E293B" stroke="#334155" stroke-width="2" />

      <text x="540" y="1100" text-anchor="middle" fill="#F59E0B" font-size="36" font-weight="900" font-family="system-ui, sans-serif" letter-spacing="2">SUDOKUMAP</text>
      <text x="540" y="1145" text-anchor="middle" fill="#E2E8F0" font-size="22" font-weight="600" font-family="system-ui, sans-serif">5 Sudoku Modu • 1000 Bölümlük Harita • Canlı Arena</text>

      <rect x="240" y="1175" width="600" height="52" rx="26" fill="url(#badgeGrad)" />
      <text x="540" y="1209" text-anchor="middle" fill="#FFFFFF" font-size="22" font-weight="800" font-family="system-ui, sans-serif" letter-spacing="1">Google Play'de Ücretsiz İndir / Free on Google Play</text>
    </svg>
  `;
}

async function main() {
  const mediaDir = path.resolve('media');
  if (!fs.existsSync(mediaDir)) {
    fs.mkdirSync(mediaDir, { recursive: true });
  }

  const { puzzle, solution, target } = generatePuzzle();
  const svg = generateSvg(puzzle, target);

  const pngPath = path.join(mediaDir, '01-daily-puzzle.png');
  const metaPath = path.join(mediaDir, '01-daily-puzzle.meta.json');

  await sharp(Buffer.from(svg)).png().toFile(pngPath);
  console.log(`[Puzzle Generator] Successfully created 1080x1350 PNG at: ${pngPath}`);

  const rowDisplay = target.row + 1;
  const colDisplay = target.col + 1;

  const caption = `🧩 GÜNÜN SUDOKU BULMACASI / DAILY SUDOKU PUZZLE 🧩

Altın karedeki '?' yerine hangi sayı gelmeli?
What number goes in the gold cell with '?'?

📍 Konum / Position: Satır ${rowDisplay}, Sütun ${colDisplay} (Row ${rowDisplay}, Column ${colDisplay})

💬 Cevabını yorumlara yaz ve zekanı kanıtla! 💡
💬 Write your answer in the comments and test your brain! 💡

------------------------------
🎮 5 Farklı Sudoku Modu (Klasik, Irregular, Killer, Wordoku, Samurai)
🗺️ 1000 Bölümlük Ritim Haritası & Canlı PvP Düelloları
📲 SudokuMap - Google Play'de Ücretsiz İndir! / Free on Google Play!

#Sudoku #SudokuMap #BrainTeaser #Bulmaca #ZekaOyunları #Puzzle #SudokuPuzzle #DailyPuzzle #GooglePlay #MobileGame`;

  const metaData = {
    id: 'launch-01-puzzle',
    title: 'Günün Sudoku Bulmacası',
    createdAt: new Date().toISOString(),
    targetCell: {
      row: target.row,
      col: target.col,
      answer: target.answer,
    },
    puzzle,
    solution,
    caption,
  };

  fs.writeFileSync(metaPath, JSON.stringify(metaData, null, 2), 'utf-8');
  console.log(`[Puzzle Generator] Saved puzzle metadata to: ${metaPath}`);
}

main().catch((err) => {
  console.error('[Puzzle Generator Error]:', err);
  process.exit(1);
});
