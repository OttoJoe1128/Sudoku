with open("src/controllers/postcardController.ts", "r") as f:
    content = f.read()

imports = "import { SeasonalUI } from '../ui/modules/seasonalUI';\n"
content = content.replace("import { UserManager } from '../store/userState';", "import { UserManager } from '../store/userState';\n" + imports)

# First modify rendering logic
old_logic = """
  if (gridEl) {
    gridEl.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const tile = document.createElement('div');
      const hasStamp = collected.includes(i);

      if (hasStamp) {
        tile.className = 'rounded-xl flex items-center justify-center font-mono font-black text-xs text-white shadow-md border border-amber-300 select-none animate-pulse';
        tile.style.backgroundColor = currentSeason.artworkColors[i] || '#D97706';
        tile.innerHTML = `<span>#${i + 1}</span>`;
      } else {
        tile.className = 'rounded-xl flex items-center justify-center font-mono font-bold text-xs bg-[var(--bg-card)] border border-dashed border-[var(--border-strong)] text-[var(--text-secondary)] opacity-50 select-none';
        tile.innerHTML = `<span>🔒</span>`;
      }
      gridEl.appendChild(tile);
    }
  }
"""

new_logic = """
  const uiDef = SeasonalUI.getActiveUIDef();

  const modalShell = document.querySelector('#postcard-modal .spatial-modal-shell');
  if (modalShell) {
      modalShell.className = `spatial-modal-shell text-[var(--text-primary)] rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col relative max-h-[90vh] overflow-y-auto hidden-scrollbar ${uiDef.objShellClass}`;
  }

  const headerBg = document.getElementById('postcard-header-bg') as HTMLImageElement | null;
  if (headerBg) {
      headerBg.src = `/assets/season/${uiDef.bgImageId}.png`;
  }

  const particlesContainer = document.getElementById('postcard-particles');
  if (particlesContainer) {
      particlesContainer.innerHTML = SeasonalUI.renderParticles();
  }

  if (gridEl) {
    gridEl.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const tile = document.createElement('div');
      const hasStamp = collected.includes(i);

      if (hasStamp) {
        tile.className = 'rounded-xl flex flex-col items-center justify-center font-mono font-black text-xs text-white panel-tactile select-none border-2 border-white/20 relative overflow-hidden';
        tile.style.backgroundColor = currentSeason.artworkColors[i] || '#D97706';
        tile.innerHTML = `
          <div class="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent pointer-events-none"></div>
          ${uiDef.stampIcon}
        `;
      } else {
        tile.className = 'rounded-xl flex items-center justify-center font-mono font-bold text-xs bg-black/40 border border-dashed border-[var(--border-strong)] text-[var(--text-secondary)] opacity-60 shadow-inner select-none';
        tile.innerHTML = `<span>🔒</span>`;
      }
      gridEl.appendChild(tile);
    }
  }
"""

content = content.replace(old_logic, new_logic)

with open("src/controllers/postcardController.ts", "w") as f:
    f.write(content)
