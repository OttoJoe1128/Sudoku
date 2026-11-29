import re

with open("src/ui/templates/postcardModal.ts", "r") as f:
    content = f.read()

# Add a specific ID to the grid container for adding dynamic celebration effects
content = content.replace(
    '<div class="relative w-56 h-56 mx-auto my-2 p-2.5 spatial-inner-panel border-2 border-[var(--border-strong)] rounded-2xl shadow-xl flex flex-col justify-center items-center">',
    '<div id="postcard-tablet-body" class="relative w-64 h-64 sm:w-72 sm:h-72 mx-auto my-2 p-3 sm:p-4 spatial-inner-panel border-[3px] border-[var(--season-primary)] rounded-3xl shadow-2xl flex flex-col justify-center items-center overflow-hidden transition-all duration-700">'
)

content = content.replace(
    '<div id="postcard-completed-overlay" class="hidden absolute inset-2 rounded-xl bg-amber-500/25 border-2 border-amber-400 flex flex-col items-center justify-center text-center backdrop-blur-sm shadow-lg animate-pulse pointer-events-none">',
    '<div id="postcard-completed-overlay" class="hidden absolute inset-0 bg-black/40 backdrop-blur-md flex flex-col items-center justify-center text-center z-20 animate-pop-in pointer-events-none">\n                <div class="absolute inset-0 bg-gradient-to-t from-[var(--season-primary)]/40 to-transparent"></div>'
)

with open("src/ui/templates/postcardModal.ts", "w") as f:
    f.write(content)

