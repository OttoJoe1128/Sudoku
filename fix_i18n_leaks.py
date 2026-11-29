import re

with open("src/ui/components/menu/HeaderStatusMatrix.ts", "r") as f:
    content = f.read()

content = content.replace(">Guest</p>", ' data-i18n="menu_guest">Misafir</p>')
content = content.replace(">Apprentice</p>", ' data-i18n="rank_apprentice">Çırak</p>')

with open("src/ui/components/menu/HeaderStatusMatrix.ts", "w") as f:
    f.write(content)
