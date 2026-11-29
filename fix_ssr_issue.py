with open("src/ui/modules/seasonalUI.ts", "r") as f:
    content = f.read()

content = content.replace(
    "applySeasonalCSSVars(root: HTMLElement = document.documentElement) {",
    "applySeasonalCSSVars(root: HTMLElement | null = null) {\n        if (typeof window === 'undefined' || typeof document === 'undefined') return;\n        const targetRoot = root || document.documentElement;"
)
content = content.replace(
    "root.style.setProperty",
    "targetRoot.style.setProperty"
)

with open("src/ui/modules/seasonalUI.ts", "w") as f:
    f.write(content)

