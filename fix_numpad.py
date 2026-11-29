with open("src/ui/modules/boardUI.ts", "r") as f:
    content = f.read()

# Update Numpad button styles to panel-tactile
content = content.replace(
    "let btnClasses = 'min-h-[48px] py-1.5 px-2 rounded-2xl border font-black text-base transition-all flex flex-col items-center justify-center relative shadow-sm select-none '",
    "let btnClasses = 'min-h-[48px] py-1.5 px-2 rounded-2xl font-black text-base flex flex-col items-center justify-center relative select-none ';"
)

content = content.replace(
    "btnClasses += 'opacity-30 pointer-events-none cursor-not-allowed spatial-inner-panel text-[var(--text-secondary)]';",
    "btnClasses += 'opacity-30 pointer-events-none cursor-not-allowed spatial-inner-panel text-[var(--text-secondary)] border border-[var(--border-subtle)]';"
)

content = content.replace(
    "btnClasses += 'bg-[var(--accent-gold)]/25 backdrop-blur-md text-[var(--accent-gold-bright)] border-2 border-[var(--accent-gold)] ring-2 ring-[var(--accent-gold)]/50 shadow-lg z-10 active:scale-95 cursor-pointer';",
    "btnClasses += 'panel-tactile !bg-[var(--accent-gold)]/20 text-[var(--accent-gold-bright)] !border-[var(--accent-gold)] ring-1 ring-[var(--accent-gold)] shadow-lg z-10 cursor-pointer transform translate-y-[2px]';"
)

content = content.replace(
    "btnClasses += 'spatial-glass-card text-[var(--text-primary)] active:scale-95 cursor-pointer';",
    "btnClasses += 'panel-tactile text-[var(--text-primary)] cursor-pointer';"
)

with open("src/ui/modules/boardUI.ts", "w") as f:
    f.write(content)
