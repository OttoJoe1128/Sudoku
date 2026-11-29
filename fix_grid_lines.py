with open("src/ui/modules/boardUI.ts", "r") as f:
    content = f.read()

# Default grid cells border
content = content.replace(
    "cell.className = `w-full h-full min-w-0 min-h-0 box-border border border-[var(--border-subtle)] flex items-center justify-center text-lg select-none cursor-pointer active:scale-[0.96] transition-transform duration-100 ease-out relative ${stateClass} ${borderRight} ${borderBottom}`;",
    "cell.className = `w-full h-full min-w-0 min-h-0 box-border border border-[var(--border-subtle)] flex items-center justify-center text-lg select-none cursor-pointer transition-colors duration-150 ease-out relative ${stateClass} ${borderRight} ${borderBottom}`;"
)

# 3x3 block borders
content = content.replace(
    "!border-r-[2.5px] !border-r-[var(--accent-gold)] shadow-[inset_-1px_0_0_rgba(0,0,0,0.12)]",
    "!border-r-2 !border-r-[var(--border-strong)]"
)
content = content.replace(
    "!border-b-[2.5px] !border-b-[var(--accent-gold)] shadow-[inset_0_-1px_0_rgba(0,0,0,0.12)]",
    "!border-b-2 !border-b-[var(--border-strong)]"
)

with open("src/ui/modules/boardUI.ts", "w") as f:
    f.write(content)
