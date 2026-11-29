with open("src/ui/templates/postcardModal.ts", "r") as f:
    content = f.read()

content = content.replace(
    '<img src="/assets/season/season_kyoto_bg.svg" alt="Season Background" class="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none">',
    '<img id="postcard-header-bg" src="/assets/season/season_kyoto_bg.svg" alt="Season Background" class="absolute inset-0 w-full h-full object-cover opacity-40 pointer-events-none">\n            <div id="postcard-particles"></div>'
)

with open("src/ui/templates/postcardModal.ts", "w") as f:
    f.write(content)
