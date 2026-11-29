import os

modal_dir = "src/ui/templates/"

for file in os.listdir(modal_dir):
    if not file.endswith(".ts"): continue
    
    with open(os.path.join(modal_dir, file), "r") as f:
        content = f.read()

    content = content.replace("w-full w-full", "w-full")

    with open(os.path.join(modal_dir, file), "w") as f:
        f.write(content)

