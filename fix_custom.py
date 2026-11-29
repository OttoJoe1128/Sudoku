import re

with open("src/ui/templates/custom.ts", "r") as f:
    content = f.read()

# Emojileri Icons.X ile değiştir
content = content.replace("<span>💎</span>", "<span>${Icons.crystal}</span>")
content = content.replace("<span>📖</span>", "<span>${Icons.book}</span>")
content = content.replace("<span>⚡</span>", "<span>${Icons.zap}</span>")

# Varyasyon butonları 
content = content.replace(
    'class="custom-variant-btn p-2 rounded-xl bg-[var(--bg-card)] text-[var(--accent-gold)] border border-[var(--border-strong)] shadow-sm flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform"',
    'class="custom-variant-btn p-2 rounded-xl panel-tactile text-[var(--accent-gold)] flex flex-col items-center justify-center gap-0.5"'
)

content = content.replace(
    'class="custom-variant-btn p-2 rounded-xl bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-card)] flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-transform"',
    'class="custom-variant-btn p-2 rounded-xl bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-card)] flex flex-col items-center justify-center gap-0.5 transition-all"'
)

# Time butonları
content = content.replace(
    'class="custom-time-btn flex-1 py-1.5 rounded-xl font-black text-[10px] transition-all bg-[var(--bg-card)] text-[var(--accent-gold)] border border-[var(--border-strong)] shadow-sm flex items-center justify-center gap-1 cursor-pointer"',
    'class="custom-time-btn flex-1 py-1.5 rounded-xl font-black text-[10px] panel-tactile text-[var(--accent-gold)] flex items-center justify-center gap-1 cursor-pointer"'
)
content = content.replace(
    'class="custom-time-btn flex-1 py-1.5 rounded-xl font-bold text-[10px] transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center gap-1 cursor-pointer"',
    'class="custom-time-btn flex-1 py-1.5 rounded-xl font-bold text-[10px] transition-all text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] flex items-center justify-center gap-1 cursor-pointer"'
)

# Difficulty butonları 
content = content.replace(
    'class="w-full bg-[var(--diff-easy-bg)] backdrop-blur-md border-2 border-[var(--diff-easy-border)] hover:border-emerald-400 rounded-2xl p-3.5 text-left active:scale-[0.98] transition-all shadow-lg group relative overflow-hidden cursor-pointer"',
    'class="w-full bg-[var(--diff-easy-bg)] backdrop-blur-md border-2 border-[var(--diff-easy-border)] hover:border-emerald-400 rounded-2xl p-3.5 text-left panel-tactile shadow-lg group relative overflow-hidden cursor-pointer"'
)

content = content.replace(
    'class="w-full bg-[var(--diff-med-bg)] backdrop-blur-md border-2 border-[var(--diff-med-border)] hover:border-amber-400 rounded-2xl p-3.5 text-left active:scale-[0.98] transition-all shadow-lg group relative overflow-hidden cursor-pointer"',
    'class="w-full bg-[var(--diff-med-bg)] backdrop-blur-md border-2 border-[var(--diff-med-border)] hover:border-amber-400 rounded-2xl p-3.5 text-left panel-tactile shadow-lg group relative overflow-hidden cursor-pointer"'
)

content = content.replace(
    'class="w-full bg-[var(--diff-hard-bg)] backdrop-blur-md border-2 border-[var(--diff-hard-border)] hover:border-rose-400 rounded-2xl p-3.5 text-left active:scale-[0.98] transition-all shadow-lg group relative overflow-hidden cursor-pointer"',
    'class="w-full bg-[var(--diff-hard-bg)] backdrop-blur-md border-2 border-[var(--diff-hard-border)] hover:border-rose-400 rounded-2xl p-3.5 text-left panel-tactile shadow-lg group relative overflow-hidden cursor-pointer"'
)


with open("src/ui/templates/custom.ts", "w") as f:
    f.write(content)
