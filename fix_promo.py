with open("src/ui/components/menu/LiveOpsPromoCard.ts", "r") as f:
    content = f.read()

imports = "import { SeasonalUI } from '../../modules/seasonalUI';\nimport { Icons } from '../../../design/icons';\n"
if "SeasonalUI" not in content:
    content = content.replace("import { t } from '../../../i18n/translations';", "import { t } from '../../../i18n/translations';\n" + imports)

# We are going to replace the background section
# old: <img src="/assets/season/season_kyoto_bg.svg" alt="Season" class="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-40 transition-opacity">
#      <div class="absolute inset-0 bg-gradient-to-r from-[#070D19] via-[#070D19]/85 to-transparent"></div>

old_bg = """            <!-- Afiş Arka Planı (Kyoto/Season Background) -->
            <img src="/assets/season/season_kyoto_bg.svg" alt="Season" class="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-40 transition-opacity">
            <div class="absolute inset-0 bg-gradient-to-r from-[#070D19] via-[#070D19]/85 to-transparent"></div>"""

new_bg = """            <!-- Canlı Diorama Arka Planı -->
            <img src="/assets/season/${uiDef.bgImageId}.png" alt="Season" class="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-700 pointer-events-none" onerror="this.src='/assets/season/season_kyoto_bg.svg'">
            <div class="absolute inset-0 bg-gradient-to-r from-[var(--bg-app)] via-[var(--bg-app)]/85 to-transparent pointer-events-none"></div>
            ${SeasonalUI.renderParticles()}
            <div class="absolute top-0 right-0 w-48 h-full bg-gradient-to-l from-[var(--season-primary)]/20 to-transparent mix-blend-overlay pointer-events-none"></div>"""

content = content.replace(old_bg, new_bg)
content = content.replace("const miniStamps = renderMiniStampsGridHTML(currentSeason.id);", "const miniStamps = renderMiniStampsGridHTML(currentSeason.id);\n  const uiDef = SeasonalUI.getActiveUIDef();\n  SeasonalUI.applySeasonalCSSVars();")

# the card is missing "panel-tactile"
content = content.replace(
    'class="w-full bg-[var(--bg-card)] hover:bg-[var(--bg-card-hover)] border-y-2 sm:border-2 border-[var(--border-strong)] sm:rounded-2xl p-3 flex justify-between items-center active:scale-[0.99] transition-all cursor-pointer shadow-xl relative overflow-hidden group text-left -mx-2.5 sm:mx-0 px-5 sm:px-4" style="width: calc(100% + 1.25rem); max-width: none;"',
    'class="w-full panel-tactile sm:rounded-2xl p-3 flex justify-between items-center cursor-pointer relative overflow-hidden group text-left -mx-2.5 sm:mx-0 px-5 sm:px-4" style="width: calc(100% + 1.25rem); max-width: none; border-left: none; border-right: none;"'
)

with open("src/ui/components/menu/LiveOpsPromoCard.ts", "w") as f:
    f.write(content)

