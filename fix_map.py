import re

with open("src/ui/templates/map.ts", "r") as f:
    content = f.read()

# Emojileri Icons.X ile değiştir
content = content.replace("<span>💎</span>", "<span>${Icons.crystal}</span>")
content = content.replace("<span>📖</span>", "<span>${Icons.book}</span>")
content = content.replace("<span>⚡</span>", "<span>${Icons.zap}</span>")

with open("src/ui/templates/map.ts", "w") as f:
    f.write(content)
