import re

with open("src/main.ts", "r") as f:
    content = f.read()

# Update updateProfileUI to fix how it sets the title
content = content.replace(
    "if (titleEl) titleEl.innerHTML = renderRankBadgeSVG(user.title || 'Çırak');",
    "if (titleEl) titleEl.innerHTML = translateRankName(user.title || 'Çırak');"
)

content = content.replace(
    "if (titleEl) titleEl.innerHTML = renderRankBadgeSVG(translateRankName(currentTitle));",
    "if (titleEl) titleEl.innerHTML = translateRankName(currentTitle);"
)

# And in src/ui/components/menu/HeaderStatusMatrix.ts we just use pure text without the svg because the space is tiny
with open("src/main.ts", "w") as f:
    f.write(content)

