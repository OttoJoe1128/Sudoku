import re

# 1. src/tests/spatial-glass-layers.test.ts
with open("src/tests/spatial-glass-layers.test.ts", "r") as f:
    content = f.read()

content = content.replace(
    "expect(notesBtn?.className).toContain('spatial-glass-card');",
    "expect(notesBtn?.className).toContain('panel-tactile-notes');"
)
content = content.replace(
    "expect(undoBtn?.className).toContain('spatial-glass-card');",
    "expect(undoBtn?.className).toContain('panel-tactile-notes');"
)
content = content.replace(
    "expect(num1?.className).toContain('spatial-glass-card');",
    "expect(num1?.className).toContain('panel-tactile');"
)

with open("src/tests/spatial-glass-layers.test.ts", "w") as f:
    f.write(content)

# 2. src/tests/ux-numpad-retention.test.ts
with open("src/tests/ux-numpad-retention.test.ts", "r") as f:
    content2 = f.read()

content2 = content2.replace(
    "expect(btnSelected2.className).toContain('border-2');",
    "expect(btnSelected2.className).toContain('!border-[var(--accent-gold)]');"
)

with open("src/tests/ux-numpad-retention.test.ts", "w") as f:
    f.write(content2)
