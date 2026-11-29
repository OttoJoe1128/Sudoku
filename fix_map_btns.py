import re

with open("src/ui/templates/map.ts", "r") as f:
    content = f.read()

# Make active button panel-tactile
content = content.replace(
    'class="map-variant-btn p-1.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-strong)] text-[var(--text-primary)] shadow flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform"',
    'class="map-variant-btn p-1.5 rounded-xl panel-tactile text-[var(--text-primary)] flex flex-col items-center justify-center gap-0.5"'
)

# Other buttons that don't have bg-[var(--bg-card)]
content = content.replace(
    'class="map-variant-btn p-1.5 rounded-xl bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-card)] flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform"',
    'class="map-variant-btn p-1.5 rounded-xl bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-card)] flex flex-col items-center justify-center gap-0.5 transition-all"'
)

with open("src/ui/templates/map.ts", "w") as f:
    f.write(content)
