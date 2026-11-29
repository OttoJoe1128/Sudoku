import os
import re

modal_dir = "src/ui/templates/"
modal_files = [f for f in os.listdir(modal_dir) if "Modal" in f or f in ["academy.ts", "achievements.ts", "custom.ts", "leaderboard.ts", "map.ts", "menu.ts", "shop.ts"]]

for file in os.listdir(modal_dir):
    if not file.endswith(".ts"): continue
    
    with open(os.path.join(modal_dir, file), "r") as f:
        content = f.read()

    # Change backdrop
    content = content.replace(
        'absolute inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[70] p-4',
        'absolute inset-0 spatial-modal-backdrop hidden flex-col items-center justify-end sm:justify-center z-[70] sm:p-4'
    )
    content = content.replace(
        'absolute inset-0 spatial-modal-backdrop hidden flex-col items-center justify-center z-[80] p-4',
        'absolute inset-0 spatial-modal-backdrop hidden flex-col items-center justify-end sm:justify-center z-[80] sm:p-4'
    )
    
    # Change shell
    # Most shells look like: spatial-modal-shell text-[var(--text-primary)] rounded-3xl p-5 w-full max-w-sm
    content = re.sub(
        r'spatial-modal-shell([^>]*?)rounded-3xl([^>]*?)max-w-sm',
        r'spatial-modal-shell\1rounded-t-3xl sm:rounded-3xl\2w-full max-w-[480px] sm:max-w-sm pb-8 sm:pb-5 animate-slide-up',
        content
    )

    with open(os.path.join(modal_dir, file), "w") as f:
        f.write(content)

