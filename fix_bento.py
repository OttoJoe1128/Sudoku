import re

with open("src/ui/components/menu/BentoGridModes.ts", "r") as f:
    content = f.read()

# Make bento cards tactile
content = content.replace(
    'class="flex-1 spatial-glass-card border-[var(--border-strong)] hover:border-[var(--accent-gold)] p-3.5 flex items-center justify-between text-left active:scale-[0.97] transition-all cursor-pointer shadow-xl group min-w-0 relative overflow-hidden rounded-2xl"',
    'class="flex-1 panel-tactile hover:border-[var(--accent-gold)] p-3.5 flex items-center justify-between text-left cursor-pointer group min-w-0 relative overflow-hidden rounded-2xl"'
)

content = content.replace(
    'class="flex-1 spatial-glass-card border-emerald-500/40 hover:border-emerald-400 p-3.5 flex items-center justify-between text-left active:scale-[0.97] transition-all cursor-pointer shadow-xl group min-w-0 relative overflow-hidden rounded-2xl"',
    'class="flex-1 panel-tactile border-emerald-500/40 hover:border-emerald-400 p-3.5 flex items-center justify-between text-left cursor-pointer group min-w-0 relative overflow-hidden rounded-2xl"'
)

content = content.replace(
    'class="w-full spatial-glass-card border-rose-500/40 hover:border-rose-400 p-3.5 flex items-center justify-between active:scale-[0.98] transition-all cursor-pointer shadow-xl relative overflow-hidden group text-left rounded-2xl"',
    'class="w-full panel-tactile border-rose-500/40 hover:border-rose-400 p-3.5 flex items-center justify-between cursor-pointer relative overflow-hidden group text-left rounded-2xl"'
)

with open("src/ui/components/menu/BentoGridModes.ts", "w") as f:
    f.write(content)
