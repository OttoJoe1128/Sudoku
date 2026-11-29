import re

with open("src/controllers/postcardController.ts", "r") as f:
    content = f.read()

# We want to add .animate-stamp-pop to the last collected stamp to make it pop in
# And apply the objShellClass to the tablet body

old_tablet_logic = """  const modalShell = document.querySelector('#postcard-modal .spatial-modal-shell');
  if (modalShell) {
      modalShell.className = `spatial-modal-shell text-[var(--text-primary)] rounded-t-3xl sm:rounded-3xl p-5 w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up flex flex-col relative max-h-[90vh] overflow-y-auto hidden-scrollbar ${uiDef.objShellClass}`;
  }"""

new_tablet_logic = """  const tabletBody = document.getElementById('postcard-tablet-body');
  if (tabletBody) {
      tabletBody.className = `relative w-64 h-64 sm:w-72 sm:h-72 mx-auto my-2 p-3 sm:p-4 border-[3px] rounded-3xl shadow-2xl flex flex-col justify-center items-center overflow-hidden transition-all duration-700 ${uiDef.objShellClass}`;
      tabletBody.style.borderColor = uiDef.primaryColor;
  }"""

content = content.replace(old_tablet_logic, new_tablet_logic)

# Make the last stamp pop
old_stamp_logic = """      if (hasStamp) {
        tile.className = 'rounded-xl flex flex-col items-center justify-center font-mono font-black text-xs text-white panel-tactile select-none border-2 border-white/20 relative overflow-hidden';
        tile.style.backgroundColor = currentSeason.artworkColors[i] || '#D97706';
        tile.innerHTML = `
          <div class="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent pointer-events-none"></div>
          ${uiDef.stampIcon}
        `;
      }"""

new_stamp_logic = """      if (hasStamp) {
        // En son toplanan pula veya tüm pullara ufak gecikmeli animasyon
        const isLatest = collected[collected.length - 1] === i;
        tile.className = `rounded-xl flex flex-col items-center justify-center font-mono font-black text-xs text-white panel-tactile select-none border-2 border-white/20 relative overflow-hidden ${isLatest ? 'animate-stamp-pop z-10' : ''}`;
        tile.style.backgroundColor = currentSeason.artworkColors[i] || '#D97706';
        tile.innerHTML = `
          <div class="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent pointer-events-none"></div>
          ${uiDef.stampIcon}
        `;
      }"""

content = content.replace(old_stamp_logic, new_stamp_logic)

with open("src/controllers/postcardController.ts", "w") as f:
    f.write(content)

