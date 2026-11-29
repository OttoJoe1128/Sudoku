import re

confetti_html = """
        <div class="absolute inset-0 pointer-events-none z-0 overflow-hidden">
            <div class="confetti-piece left-[10%] bg-emerald-400" style="animation-delay: 0s;"></div>
            <div class="confetti-piece left-[30%] bg-amber-400" style="animation-delay: 0.2s;"></div>
            <div class="confetti-piece left-[50%] bg-rose-400" style="animation-delay: 0.4s;"></div>
            <div class="confetti-piece left-[70%] bg-cyan-400" style="animation-delay: 0.1s;"></div>
            <div class="confetti-piece left-[90%] bg-purple-400" style="animation-delay: 0.3s;"></div>
        </div>
"""

with open("src/ui/templates/matchModal.ts", "r") as f:
    content = f.read()

content = content.replace(
    '<div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-[var(--accent-gold)]/25 blur-xl pointer-events-none"></div>',
    '<div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-[var(--accent-gold)]/25 blur-xl pointer-events-none"></div>' + confetti_html
)

content = content.replace(
    'id="match-result-icon" class="text-4xl mb-2 animate-bounce',
    'id="match-result-icon" class="text-4xl mb-2 animate-pop-in'
)
content = content.replace(
    'id="match-result-title" class="text-2xl font-black',
    'id="match-result-title" class="text-2xl font-black animate-pop-in'
)

with open("src/ui/templates/matchModal.ts", "w") as f:
    f.write(content)

# For placementModal.ts
with open("src/ui/templates/placementModal.ts", "r") as f:
    pcontent = f.read()

pcontent = pcontent.replace(
    '<div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-[var(--accent-gold)]/25 blur-xl pointer-events-none"></div>',
    '<div class="absolute -top-10 left-1/2 -translate-x-1/2 w-48 h-14 bg-[var(--accent-gold)]/25 blur-xl pointer-events-none"></div>' + confetti_html
)
pcontent = pcontent.replace(
    'id="placement-result-icon" class="text-4xl mb-2 animate-bounce',
    'id="placement-result-icon" class="text-4xl mb-2 animate-pop-in'
)

with open("src/ui/templates/placementModal.ts", "w") as f:
    f.write(pcontent)

