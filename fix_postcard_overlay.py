with open("src/controllers/postcardController.ts", "r") as f:
    content = f.read()

# Make the overlay epic when the season is complete
old_overlay = """  if (overlay) {
    overlay.classList.toggle('hidden', !isClaimed);
  }"""

new_overlay = """  if (overlay) {
    if (isClaimed) {
      overlay.classList.remove('hidden');
      overlay.innerHTML = `
        <div class="absolute inset-0 bg-gradient-to-t from-[var(--season-primary)]/80 to-transparent"></div>
        <div class="z-30 text-[var(--season-primary)] text-6xl drop-shadow-2xl opacity-50 mb-2">${uiDef.stampIcon}</div>
        <span class="z-30 text-3xl mb-1 drop-shadow-lg animate-bounce">🎉</span>
        <span class="z-30 text-xs font-black text-white uppercase tracking-widest drop-shadow-lg" data-i18n="season_reward_claimed">${t('season_reward_claimed')}</span>
      `;
    } else {
      overlay.classList.add('hidden');
    }
  }"""

content = content.replace(old_overlay, new_overlay)

with open("src/controllers/postcardController.ts", "w") as f:
    f.write(content)
