const fs = require('fs');
const path = require('path');

const SEASONS = [
  {
    id: 'ancient_egypt',
    bg: '#2E230E',
    stroke: '#EAB308',
    icons: [
      '<path d="M12 2L2 22h20L12 2z"/>', // Pyramid
      '<ellipse cx="12" cy="12" rx="6" ry="8"/><line x1="12" y1="4" x2="12" y2="20"/><path d="M6 12C2 12 2 16 2 16M18 12C22 12 22 16 22 16"/>', // Scarab
      '<path d="M2 12C2 12 6 5 12 5C18 5 22 12 22 12C22 12 18 19 12 19C6 19 2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path d="M12 15V19M12 19C10 19 9 22 9 22"/>', // Eye
      '<circle cx="12" cy="8" r="4"/><line x1="12" y1="12" x2="12" y2="22"/><line x1="7" y1="12" x2="17" y2="12"/>', // Ankh
      '<path d="M10 5L12 2L14 5L16 22H8L10 5Z"/><line x1="10" y1="5" x2="14" y2="5"/><line x1="12" y1="2" x2="12" y2="22"/>', // Obelisk
      '<path d="M20 22H4V18C4 16 6 15 8 15H10L10 12C9 12 8 11 8 9C8 6 10 4 12 4C14 4 16 6 16 9C16 11 15 12 14 12L14 15H16C18 15 20 16 20 18V22Z"/>', // Sphinx
      '<circle cx="12" cy="12" r="5"/><path d="M12 2V4M12 20V22M2 12H4M20 12H22M4.93 4.93L6.34 6.34M17.66 17.66L19.07 19.07M4.93 19.07L6.34 17.66M17.66 6.34L19.07 4.93"/>', // Sun
      '<path d="M8 2H16M10 2V6C10 6 6 8 6 14C6 20 10 22 10 22H14C14 22 18 20 18 14C18 8 14 6 14 6V2"/>', // Vase
      '<path d="M12 22C12 22 8 16 6 12C4 8 8 6 12 10C16 6 20 8 18 12C16 16 12 22 12 22Z"/><path d="M12 10V2"/>' // Lotus
    ]
  },
  {
    id: 'new_year_festival',
    bg: '#15243C',
    stroke: '#38BDF8',
    icons: [
      '<path d="M12 2V22M2 12H22M4.93 4.93L19.07 19.07M4.93 19.07L19.07 4.93"/>', // Snowflake 1
      '<circle cx="12" cy="12" r="8"/><path d="M12 4V20M4 12H20"/>', // Ice ball
      '<path d="M22 12L12 2L2 12L12 22Z"/>', // Crystal
      '<path d="M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z"/>', // Star
      '<path d="M4 15S8 10 12 15 20 15 20 15M4 9S8 4 12 9 20 9 20 9"/>', // Wind
      '<path d="M5 22H19M12 2V22M8 12L12 8L16 12"/>', // Pine tree
      '<circle cx="12" cy="12" r="10"/><path d="M12 2A10 10 0 0 1 12 22"/>', // Moon
      '<path d="M20 21V19A2 2 0 0 0 18 17H6A2 2 0 0 0 4 19V21M12 13A4 4 0 1 0 12 5 4 4 0 0 0 12 13Z"/>', // Snowman figure
      '<path d="M12 2V4M12 20V22M4 12H2M22 12H20M12 12L8 8M12 12L16 16M12 12L16 8M12 12L8 16"/>' // Frost
    ]
  },
  {
    id: 'cyber_metropolis',
    bg: '#150F2B',
    stroke: '#E879F9',
    icons: [
      '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', // Zap
      '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9H15V15H9Z"/>', // Microchip
      '<path d="M12 2V22M17 5H7M17 19H7"/>', // Battery
      '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>', // Info node
      '<path d="M18 10H6C4.895 10 4 10.895 4 12V20C4 21.105 4.895 22 6 22H18C19.105 22 20 21.105 20 20V12C20 10.895 19.105 10 18 10ZM12 6V10M8 2V6M16 2V6"/>', // Robot
      '<path d="M2 12h4l3-9 5 18 3-9h5"/>', // Pulse
      '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>', // Monitor
      '<path d="M21 16V8A2 2 0 0 0 19 6H5A2 2 0 0 0 3 8V16A2 2 0 0 0 5 18H19A2 2 0 0 0 21 16Z"/><line x1="12" y1="12" x2="12.01" y2="12"/>', // VR Headset
      '<circle cx="12" cy="12" r="10"/><path d="M12 2A14 14 0 0 0 12 22A14 14 0 0 0 12 2M2 12H22"/>' // Cyber Globe
    ]
  },
  {
    id: 'emerald_grove',
    bg: '#0B241F',
    stroke: '#10B981',
    icons: [
      '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/>', // Leaf/Circle
      '<path d="M12 22V12M12 12C12 12 8 6 4 8C4 8 8 14 12 12ZM12 12C12 12 16 6 20 8C20 8 16 14 12 12Z"/>', // Sprout
      '<path d="M12 2L8 10H16L12 2ZM4 22L8 14H16L20 22H4Z"/>', // Pine
      '<circle cx="12" cy="12" r="8"/><path d="M12 4V20M4 12H20M6 6L18 18M6 18L18 6"/>', // Seed of Life
      '<path d="M2 12h4l3-5 2 10 3-5h6"/>', // Vine path
      '<circle cx="12" cy="10" r="6"/><path d="M12 16V22M8 22H16"/>', // Tree
      '<path d="M12 2C12 2 4 8 4 14C4 18 7.5 22 12 22C16.5 22 20 18 20 14C20 8 12 2 12 2Z"/>', // Water drop
      '<path d="M3 15C3 15 7 19 12 19C17 19 21 15 21 15M3 9C3 9 7 13 12 13C17 13 21 9 21 9"/>', // Roots
      '<path d="M12 2L4 10C4 10 12 14 12 22C12 14 20 10 20 10L12 2Z"/>' // Gem Leaf
    ]
  },
  {
    id: 'celestial_temple',
    bg: '#1B1015',
    stroke: '#E11D48',
    icons: [
      '<path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/>', // Sword
      '<path d="M12 22L12 8M8 12H16M4 22H20M6 8C6 4.686 8.686 2 12 2C15.314 2 18 4.686 18 8"/>', // Torii Gate
      '<circle cx="12" cy="12" r="10"/><path d="M12 2V22M2 12H22M5 5L19 19M5 19L19 5"/>', // Shield/Wheel
      '<path d="M4 10L12 4L20 10M6 10V20H18V10M10 20V14H14V20"/>', // Temple
      '<path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"/><circle cx="12" cy="12" r="4"/>', // Yin Yang style
      '<path d="M12 2L15 9H22L16.5 13.5L18.5 21L12 16.5L5.5 21L7.5 13.5L2 9H9L12 2Z"/>', // Shuriken / Ninja Star
      '<path d="M4 6H20M4 12H20M4 18H20M8 6V18M16 6V18"/>', // Bamboo Mat
      '<path d="M12 2L4 6v6c0 5.55 3.84 10.74 8 12 4.16-1.26 8-6.45 8-12V6l-8-4z"/>', // Samuray Mask / Shield
      '<path d="M10 4H14M8 22H16M12 4V22M6 8C6 8 8 10 12 10C16 10 18 8 18 8V18C18 18 16 16 12 16C8 16 6 18 6 18V8Z"/>' // Scroll
    ]
  }
];

const outDir = path.join(__dirname, 'public/assets/season/stamps');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

SEASONS.forEach(season => {
  season.icons.forEach((iconPath, index) => {
    const num = index + 1;
    const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128">
  <rect width="100%" height="100%" rx="16" fill="${season.bg}" stroke="${season.stroke}" stroke-width="6"/>
  <svg x="32" y="32" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="${season.stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    ${iconPath}
  </svg>
</svg>`;
    const fileName = season.id + "_" + num + ".svg";
    fs.writeFileSync(path.join(outDir, fileName), svgStr);
    console.log('Created:', fileName);
  });
});

console.log('All stamps created successfully!');
