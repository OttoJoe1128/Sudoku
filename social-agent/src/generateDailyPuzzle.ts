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
  const puzzle = solution.map((row) => [...row]);

  // Create list of all cell indices and shuffle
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
  puzzle[targetRow][targetCol] = 0;

  // Guarantee 1-step solvable (Naked Single):
  // All 8 other digits (1..9 except answer) MUST be visible in target's peer cells (row, col, or 3x3 block).
  const targetBlockR = Math.floor(targetRow / 3);
  const targetBlockC = Math.floor(targetCol / 3);

  const peers: Array<[number, number]> = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (r === targetRow && c === targetCol) continue;
      if (r === targetRow || c === targetCol || (Math.floor(r / 3) === targetBlockR && Math.floor(c / 3) === targetBlockC)) {
        peers.push([r, c]);
      }
    }
  }

  for (let d = 1; d <= 9; d++) {
    if (d === answer) continue;
    const isVisibleInPeers = peers.some(([r, c]) => puzzle[r][c] === d);
    if (!isVisibleInPeers) {
      // Reveal d in one of target's peer cells from solution
      const candidatePeer = peers.find(([r, c]) => solution[r][c] === d);
      if (candidatePeer) {
        const [pr, pc] = candidatePeer;
        puzzle[pr][pc] = d;
      }
    }
  }

  const visiblePeerDigits = new Set(
    peers.map(([r, c]) => puzzle[r][c]).filter((val) => val > 0 && val !== answer)
  );

  if (visiblePeerDigits.size === 8) {
    console.log('Verified 1-step solvable (8/8 peer digits visible)');
  }

  return {
    puzzle,
    solution,
    target: { row: targetRow, col: targetCol, answer },
  };
}

function generateSvg(puzzle: number[][], target: { row: number; col: number; answer: number }): string {
  const width = 1080;
  const height = 1350;
  const boardSize = 738;
  const boardX = (width - boardSize) / 2; // 171
  const boardY = 245;
  const cellSize = boardSize / 9; // 82

  let cellsSvg = '';

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cellX = boardX + c * cellSize;
      const cellY = boardY + r * cellSize;
      const isTarget = r === target.row && c === target.col;
      const val = puzzle[r][c];

      const blockR = Math.floor(r / 3);
      const blockC = Math.floor(c / 3);
      const blockIndex = blockR * 3 + blockC;
      const isAltBlock = blockIndex % 2 === 1;
      const bgFill = isTarget ? 'url(#targetGrad)' : isAltBlock ? '#F3EDE0' : '#FBF8F1';

      cellsSvg += `
        <rect x="${cellX}" y="${cellY}" width="${cellSize}" height="${cellSize}" fill="${bgFill}" stroke="#E2D9C5" stroke-width="1.5" />
      `;

      if (isTarget) {
        cellsSvg += `
          <rect x="${cellX + 2}" y="${cellY + 2}" width="${cellSize - 4}" height="${cellSize - 4}" fill="none" stroke="#FFFFFF" stroke-width="3" rx="6" />
          <text x="${cellX + cellSize / 2}" y="${cellY + cellSize / 2 + 18}" text-anchor="middle" fill="#FFFFFF" font-size="54" font-weight="900" font-family="system-ui, -apple-system, sans-serif" filter="url(#glow)">?</text>
        `;
      } else if (val > 0) {
        cellsSvg += `
          <text x="${cellX + cellSize / 2}" y="${cellY + cellSize / 2 + 15}" text-anchor="middle" fill="#0F172A" font-size="44" font-weight="800" font-family="system-ui, -apple-system, sans-serif">${val}</text>
        `;
      }
    }
  }

  let thickBordersSvg = '';
  for (let i = 0; i <= 9; i += 3) {
    const posX = boardX + i * cellSize;
    const posY = boardY + i * cellSize;
    thickBordersSvg += `
      <line x1="${posX}" y1="${boardY}" x2="${posX}" y2="${boardY + boardSize}" stroke="#B68938" stroke-width="3.5" stroke-linecap="round" />
      <line x1="${boardX}" y1="${posY}" x2="${boardX + boardSize}" y2="${posY}" stroke="#B68938" stroke-width="3.5" stroke-linecap="round" />
    `;
  }

  return `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bgGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#09101F" />
          <stop offset="100%" stop-color="#13203A" />
        </linearGradient>

        <radialGradient id="emeraldGlow" cx="10%" cy="10%" r="50%">
          <stop offset="0%" stop-color="#10B981" stop-opacity="0.25" />
          <stop offset="100%" stop-color="#10B981" stop-opacity="0" />
        </radialGradient>

        <radialGradient id="goldGlow" cx="90%" cy="90%" r="50%">
          <stop offset="0%" stop-color="#F59E0B" stop-opacity="0.2" />
          <stop offset="100%" stop-color="#F59E0B" stop-opacity="0" />
        </radialGradient>

        <linearGradient id="targetGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#F59E0B" />
          <stop offset="100%" stop-color="#D97706" />
        </linearGradient>

        <linearGradient id="badgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#10B981" />
          <stop offset="100%" stop-color="#F59E0B" />
        </linearGradient>

        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      <!-- Background -->
      <rect width="${width}" height="${height}" fill="url(#bgGrad)" />
      <rect width="${width}" height="${height}" fill="url(#emeraldGlow)" />
      <rect width="${width}" height="${height}" fill="url(#goldGlow)" />

      <!-- Top Header Badge -->
      <rect x="300" y="50" width="480" height="46" rx="23" fill="#0F2F24" stroke="url(#badgeGrad)" stroke-width="2" />
      <text x="540" y="79" text-anchor="middle" fill="#FBBF24" font-size="18" font-weight="800" font-family="system-ui, -apple-system, sans-serif" letter-spacing="2">GÜNÜN SUDOKUSU • DAILY PUZZLE</text>

      <!-- Main Title -->
      <text x="540" y="145" text-anchor="middle" fill="#FEF08A" font-size="60" font-weight="900" font-family="system-ui, -apple-system, sans-serif" letter-spacing="1">HANGİ RAKAM EKSİK?</text>
      <!-- Subtitle -->
      <text x="540" y="195" text-anchor="middle" fill="#E2E8F0" font-size="26" font-weight="600" font-family="system-ui, -apple-system, sans-serif">Altın kareyi 5 saniyede bulabilir misin?</text>

      <!-- Sudoku Board Outer Frame -->
      <rect x="${boardX - 6}" y="${boardY - 6}" width="${boardSize + 12}" height="${boardSize + 12}" fill="#0F172A" stroke="#D4A243" stroke-width="4" rx="22" />

      <!-- Sudoku Cells -->
      ${cellsSvg}

      <!-- Thick 3x3 Grid Lines -->
      ${thickBordersSvg}

      <!-- Bottom Card / Footer Banner -->
      <rect x="130" y="1030" width="820" height="240" rx="24" fill="#0F172A" stroke="#D4A243" stroke-width="2" />

      <text x="540" y="1090" text-anchor="middle" font-size="40" font-weight="900" font-family="system-ui, -apple-system, sans-serif" letter-spacing="2">
        <tspan fill="#FFFFFF">SUDOKU</tspan><tspan fill="#F59E0B">MAP</tspan>
      </text>

      <rect x="200" y="1130" width="680" height="52" rx="26" fill="url(#badgeGrad)" />
      <text x="540" y="1163" text-anchor="middle" fill="#FFFFFF" font-size="21" font-weight="800" font-family="system-ui, -apple-system, sans-serif">Google Play'de Ücretsiz • Link Biyografide</text>
    </svg>
  `;
}

const CAPTION = `⏱️ 5 saniyede bulabilir misin? Altın kareye hangi rakam gelmeli? 👇

Cevabını yoruma yaz, zekâsına güvendiğin bir arkadaşını etiketle! 🧠⚡

🇬🇧 Can you spot the missing digit in the gold cell in 5 seconds? Drop your answer below!

🗺️ 20 bölgeli Macera Haritası, aktif yetenekler ve canlı 1v1 Arena ile SudokuMap Google Play'de ücretsiz — link biyografide!

#SudokuMap #Sudoku #ZekaOyunu #Bulmaca #GünlükBulmaca #Mantık #BrainTeaser #DailySudoku #PuzzleGame`;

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
    caption: CAPTION,
  };

  fs.writeFileSync(metaPath, JSON.stringify(metaData, null, 2), 'utf-8');
  console.log(`[Puzzle Generator] Saved puzzle metadata to: ${metaPath}`);

  // Also update campaign/queue.json
  const queuePath = path.resolve('campaign/queue.json');
  if (fs.existsSync(queuePath)) {
    try {
      const queueData = JSON.parse(fs.readFileSync(queuePath, 'utf-8'));
      const puzzleItem = queueData.find((item: any) => item.id === 'launch-01-puzzle');
      if (puzzleItem) {
        puzzleItem.caption = CAPTION;
        fs.writeFileSync(queuePath, JSON.stringify(queueData, null, 2), 'utf-8');
        console.log(`[Puzzle Generator] Updated campaign/queue.json caption.`);
      }
    } catch (e) {
      console.error('[Puzzle Generator] Failed to update campaign/queue.json:', e);
    }
  }
}

main().catch((err) => {
  console.error('[Puzzle Generator Error]:', err);
  process.exit(1);
});
