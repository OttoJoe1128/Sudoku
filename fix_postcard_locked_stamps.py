with open("src/controllers/postcardController.ts", "r") as f:
    content = f.read()

# Update the rendering of locked stamps and header icon
old_stamp = """      } else {
        tile.className = 'rounded-xl flex items-center justify-center font-mono font-bold text-xs bg-black/40 border border-dashed border-[var(--border-strong)] text-[var(--text-secondary)] opacity-60 shadow-inner select-none';
        tile.innerHTML = `<span>🔒</span>`;
      }"""

new_stamp = """      } else {
        tile.className = 'rounded-xl flex flex-col items-center justify-center panel-tactile grayscale opacity-80 border-2 border-[var(--border-subtle)] relative overflow-hidden select-none';
        tile.innerHTML = `
          <div class="absolute inset-0 bg-black/60 z-10 pointer-events-none"></div>
          <div class="absolute inset-0 flex items-center justify-center opacity-30 z-0">${uiDef.stampIcon}</div>
          <div class="z-20 text-[var(--text-secondary)] drop-shadow-md">${Icons.lock}</div>
        `;
      }"""

content = content.replace(old_stamp, new_stamp)

# Also update header icon
icon_logic = """  const particlesContainer = document.getElementById('postcard-particles');
  if (particlesContainer) {
      particlesContainer.innerHTML = SeasonalUI.renderParticles();
  }"""

new_icon_logic = """  const particlesContainer = document.getElementById('postcard-particles');
  if (particlesContainer) {
      particlesContainer.innerHTML = SeasonalUI.renderParticles();
  }

  const seasonIcon = document.getElementById('postcard-season-icon');
  if (seasonIcon) {
      seasonIcon.innerHTML = uiDef.stampIcon;
  }"""

content = content.replace(icon_logic, new_icon_logic)

with open("src/controllers/postcardController.ts", "w") as f:
    f.write(content)

