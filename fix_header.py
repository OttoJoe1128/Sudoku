import re

with open("src/ui/components/menu/HeaderStatusMatrix.ts", "r") as f:
    content = f.read()

content = content.replace("icon: '🔥'", "icon: Icons.fire")
content = content.replace("icon: '💎'", "icon: Icons.crystal")

with open("src/ui/components/menu/HeaderStatusMatrix.ts", "w") as f:
    f.write(content)
