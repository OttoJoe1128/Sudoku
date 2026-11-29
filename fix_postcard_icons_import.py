with open("src/controllers/postcardController.ts", "r") as f:
    content = f.read()

content = content.replace("import { SeasonalUI } from '../ui/modules/seasonalUI';", "import { SeasonalUI } from '../ui/modules/seasonalUI';\nimport { Icons } from '../design/icons';")

with open("src/controllers/postcardController.ts", "w") as f:
    f.write(content)

