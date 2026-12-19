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

function generateSvg(puzzle: number[][], target: { row: number; col: number; answer: number }, includeBgFallback: boolean): string {
  const width = 1080;
  const height = 1350;
  const boardSize = 720;
  const cellSize = 80;
  const boardX = 180;
  const boardY = 312;

  let cellsSvg = '';

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cellX = boardX + c * cellSize;
      const cellY = boardY + r * cellSize;
      const isTarget = r === target.row && c === target.col;
      const inTargetRowOrCol = r === target.row || c === target.col;
      const val = puzzle[r][c];

      const blockR = Math.floor(r / 3);
      const blockC = Math.floor(c / 3);
      const blockIndex = blockR * 3 + blockC;
      const isAltBlock = blockIndex % 2 === 1;

      let bgFill: string;
      if (inTargetRowOrCol && !isTarget) {
        bgFill = '#FEF7E0';
      } else if (isAltBlock) {
        bgFill = '#F2ECDF';
      } else {
        bgFill = '#FCF9F2';
      }

      cellsSvg += `
        <rect x="${cellX}" y="${cellY}" width="${cellSize}" height="${cellSize}" fill="${bgFill}" stroke="#E2D9C5" stroke-width="1.5" />
      `;

      if (isTarget) {
        cellsSvg += `
          <rect x="${cellX + 2}" y="${cellY + 2}" width="${cellSize - 4}" height="${cellSize - 4}" fill="#EA9812" stroke="#FEF08A" stroke-width="3" rx="10" />
          <text x="${cellX + cellSize / 2}" y="${cellY + cellSize / 2 + 17}" text-anchor="middle" fill="#FFFFFF" font-size="52" font-weight="900" font-family="system-ui, -apple-system, sans-serif" filter="url(#glow)">?</text>
        `;
      } else if (val > 0) {
        cellsSvg += `
          <text x="${cellX + cellSize / 2}" y="${cellY + cellSize / 2 + 14}" text-anchor="middle" fill="#0F172A" font-size="42" font-weight="800" font-family="system-ui, -apple-system, sans-serif">${val}</text>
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
        <linearGradient id="vignetteGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#070B16" stop-opacity="0.89" />
          <stop offset="28%" stop-color="#090F1C" stop-opacity="0.72" />
          <stop offset="65%" stop-color="#090F1C" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#070B16" stop-opacity="0.88" />
        </linearGradient>

        <linearGradient id="bgGradFallback" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#09101F" />
          <stop offset="100%" stop-color="#13203A" />
        </linearGradient>

        <linearGradient id="titleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF" />
          <stop offset="100%" stop-color="#FEF08A" />
        </linearGradient>

        <filter id="boardShadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="10" stdDeviation="16" flood-color="#000000" flood-opacity="0.6" />
        </filter>

        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      ${includeBgFallback ? `<rect width="${width}" height="${height}" fill="url(#bgGradFallback)" />` : ''}

      <!-- Vignette Overlay -->
      <rect width="${width}" height="${height}" fill="url(#vignetteGrad)" />

      <!-- Top Badge -->
      <rect x="240" y="68" width="600" height="46" rx="23" fill="rgba(11,24,38,0.82)" stroke="#34D399" stroke-width="1.8" />
      <text x="540" y="98" text-anchor="middle" fill="#6EE7B7" font-size="18" font-weight="800" font-family="system-ui, -apple-system, sans-serif" letter-spacing="1">GÜNÜN SUDOKUSU · 5 SANİYE MEYDAN OKUMASI</text>

      <!-- Main Title -->
      <text x="540" y="206" text-anchor="middle" fill="url(#titleGrad)" font-size="66" font-weight="900" font-family="system-ui, -apple-system, sans-serif" letter-spacing="1">HANGİ RAKAM EKSİK?</text>

      <!-- Subtitle -->
      <text x="540" y="256" text-anchor="middle" fill="#CBD5E1" font-size="26" font-weight="600" font-family="system-ui, -apple-system, sans-serif">Altın kareye gelmesi gereken sayıyı yoruma yaz</text>

      <!-- Sudoku Board Outer Frame -->
      <rect x="170" y="302" width="740" height="740" rx="26" fill="#182030" stroke="#D4A243" stroke-width="4" filter="url(#boardShadow)" />

      <!-- Sudoku Cells -->
      ${cellsSvg}

      <!-- Thick 3x3 Grid Lines -->
      ${thickBordersSvg}

      <!-- Footer Signature -->
      <text x="540" y="1142" text-anchor="middle" font-size="44" font-weight="900" font-family="system-ui, -apple-system, sans-serif" letter-spacing="2">
        <tspan fill="#FFFFFF">SUDOKU</tspan><tspan fill="#FBBF24">MAP</tspan>
      </text>

      <rect x="492" y="1168" width="96" height="3" rx="1.5" fill="#FBBF24" opacity="0.7" />

      <text x="540" y="1212" text-anchor="middle" fill="#E2E8F0" font-size="23" font-weight="700" font-family="system-ui, -apple-system, sans-serif">Google Play'de Ücretsiz İndir · Link Biyografide</text>

      <text x="540" y="1248" text-anchor="middle" fill="#94A3B8" font-size="18" font-weight="600" font-family="system-ui, -apple-system, sans-serif">Free on Google Play · Link in Bio</text>
    </svg>
  `;
}

function getTodayDateString(): string {
  const now = new Date();
  const options: Intl.DateTimeFormatOptions = {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  };
  const parts = new Intl.DateTimeFormat('en-CA', options).formatToParts(now);
  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;
  return `${year}-${month}-${day}`;
}

const HOOKS = [
  '⏱️ 5 saniyede bulabilir misin? Altın kareye hangi rakam gelmeli? 👇',
  '🧠 Zihnini tazeleme vakti! Altın karedeki gizli rakamı bulabilir misin? ⚡',
  '🔥 Günün bulmacası geldi! Sarı hücreye hangi sayı gelmeli, ilk kim çözecek? 👇',
  '⚡ Mantığını konuştur! Altın kareyi doldur ve arkadaşlarına meydan oku! 🧠',
];

function getCaption(dateStr: string): string {
  const dayNum = parseInt(dateStr.replace(/-/g, ''), 10) || 0;
  const hook = HOOKS[dayNum % HOOKS.length];
  return `${hook}

Cevabını yoruma yaz, zekâsına güvendiğin bir arkadaşını etiketle! 🧠⚡

🇬🇧 Can you spot the missing digit in the gold cell in 5 seconds? Drop your answer below!

🗺️ 20 bölgeli Macera Haritası, aktif yetenekler ve canlı 1v1 Arena ile SudokuMap Google Play'de ücretsiz — link biyografide!

#SudokuMap #Sudoku #ZekaOyunu #Bulmaca #GünlükBulmaca #Mantık #BrainTeaser #DailySudoku #PuzzleGame`;
}

async function main() {
  const mediaDir = path.resolve('media');
  const dailyDir = path.join(mediaDir, 'daily');
  if (!fs.existsSync(dailyDir)) {
    fs.mkdirSync(dailyDir, { recursive: true });
  }

  const todayStr = getTodayDateString();
  const todayId = `daily-${todayStr}`;
  const captionText = getCaption(todayStr);

  const bgPath = path.resolve('assets/bg-emerald.jpg');
  const hasBgImage = fs.existsSync(bgPath);

  const { puzzle, solution, target } = generatePuzzle();
  const svg = generateSvg(puzzle, target, !hasBgImage);

  // Legacy fallback paths
  const legacyPngPath = path.join(mediaDir, '01-daily-puzzle.png');
  const legacyMetaPath = path.join(mediaDir, '01-daily-puzzle.meta.json');

  // Daily unique paths
  const dailyPngPath = path.join(dailyDir, `${todayStr}.png`);
  const dailyMetaPath = path.join(dailyDir, `${todayStr}.meta.json`);

  const renderImage = async (outPath: string) => {
    if (hasBgImage) {
      await sharp(bgPath)
        .resize(1080, 1350, { fit: 'cover' })
        .composite([{ input: Buffer.from(svg) }])
        .png()
        .toFile(outPath);
    } else {
      await sharp(Buffer.from(svg)).png().toFile(outPath);
    }
  };

  await renderImage(dailyPngPath);
  await renderImage(legacyPngPath);
  console.log(`[Puzzle Generator] Successfully saved daily puzzle image -> ${dailyPngPath}`);

  const metaData = {
    id: todayId,
    title: `Günün Sudokusu · ${todayStr}`,
    createdAt: new Date().toISOString(),
    targetCell: {
      row: target.row,
      col: target.col,
      answer: target.answer,
    },
    puzzle,
    solution,
    caption: captionText,
  };

  fs.writeFileSync(dailyMetaPath, JSON.stringify(metaData, null, 2), 'utf-8');
  fs.writeFileSync(legacyMetaPath, JSON.stringify(metaData, null, 2), 'utf-8');
  console.log(`[Puzzle Generator] Saved daily puzzle metadata to: ${dailyMetaPath}`);

  // Update or append item in campaign/queue.json
  const queuePath = path.resolve('campaign/queue.json');
  if (fs.existsSync(queuePath)) {
    try {
      const queueData = JSON.parse(fs.readFileSync(queuePath, 'utf-8'));
      const existingIndex = queueData.findIndex((item: any) => item.id === todayId);

      const mediaFilePath = `social-agent/media/daily/${todayStr}.png`;

      if (existingIndex >= 0) {
        const existing = queueData[existingIndex];
        existing.mediaFiles = [mediaFilePath];
        existing.caption = captionText;
        console.log(`[Puzzle Generator] Updated existing queue item "${todayId}". Status remains: ${existing.status}`);
      } else {
        queueData.push({
          id: todayId,
          type: 'image',
          title: `Günün Sudokusu · ${todayStr}`,
          status: 'approved',
          mediaFiles: [mediaFilePath],
          caption: captionText,
        });
        console.log(`[Puzzle Generator] Added new queue item "${todayId}" with status "approved".`);
      }

      fs.writeFileSync(queuePath, JSON.stringify(queueData, null, 2), 'utf-8');
    } catch (e) {
      console.error('[Puzzle Generator Error] Failed to update campaign/queue.json:', e);
    }
  }
}

main().catch((err) => {
  console.error('[Puzzle Generator Error]:', err);
  process.exit(1);
});
