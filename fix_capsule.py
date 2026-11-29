import re

with open("src/ui/components/core/BadgeCapsule.ts", "r") as f:
    content = f.read()

content = content.replace("<span>🔥</span>", "<span>${Icons.fire}</span>")
content = content.replace("<span>💎</span>", "<span>${Icons.crystal}</span>")

with open("src/ui/components/core/BadgeCapsule.ts", "w") as f:
    f.write(content)
