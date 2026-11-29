import re

with open("src/ui/templates/profileModal.ts", "r") as f:
    content = f.read()

# We need to redesign the top section of profileModal.ts
# Currently it's:
# <div class="spatial-glass-card rounded-2xl p-4 mb-3 flex flex-col items-center text-center relative overflow-hidden">
# We want it to be a horizontal layout, with avatar on the left, name/title/badges on the right.
# And we should probably make the whole modal more compact so it fits without scrolling.
