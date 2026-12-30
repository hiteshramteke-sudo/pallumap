// Shared crisp 24x24 SVG icon inner paths for both Leaflet map pins and React UI
export const CATEGORY_SVG_PATHS = {
  // Dam: concrete dam wall with water waves
  dam: `
    <path d="M4 5h4l2 10H4V5z" fill="currentColor" opacity="0.9"/>
    <path d="M10 15c1.5-2 2.5-5 3-10h2c-.5 5-1.5 8-3 10h-2z" fill="currentColor"/>
    <path d="M3 18c1.5-1.2 3-1.2 4.5 0s3 1.2 4.5 0 3-1.2 4.5 0 3 1.2 4.5 0" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>
    <path d="M3 21c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4.5 0 3 1 4.5 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>
  `,
  // Manganese: faceted crystal cluster
  manganese: `
    <polygon points="12,2 18,8 16,20 8,20 6,8" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    <polyline points="6,8 12,12 18,8" fill="none" stroke="currentColor" stroke-width="1.8"/>
    <line x1="12" y1="12" x2="12" y2="20" stroke="currentColor" stroke-width="1.8"/>
  `,
  // Iron Ore: pickaxe
  iron_ore: `
    <path d="M14.5 5.5C11.5 3.5 7 3.5 4 5.5l2 2c2-1 4.5-1 6.5.5L4 16.5 5.5 18l8.5-8.5c1.5 2 1.5 4.5.5 6.5l2 2c2-3 2-7.5 0-10.5l-2-2z" fill="currentColor"/>
  `,
  // Coal: stacked lumps / flame
  coal: `
    <path d="M12 2c1 3.5 4 5 4 9a4 4 0 0 1-8 0c0-2 .8-3.5 1.8-4.8.2 1.5 1.2 2.3 2.2 2.3-.5-2-1-4 0-6.5z" fill="currentColor"/>
    <path d="M5 17l3-2h8l3 2-2 4H7l-2-4z" fill="currentColor" opacity="0.85"/>
  `,
  // Bauxite: layered ore cube
  bauxite: `
    <polygon points="12,3 20,7.5 12,12 4,7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    <polyline points="4,12 12,16.5 20,12" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    <polyline points="4,16.5 12,21 20,16.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
  `,
  // Copper: hexagonal metal ingot / coil
  copper: `
    <polygon points="12,3 19.5,7.2 19.5,16.8 12,21 4.5,16.8 4.5,7.2" fill="none" stroke="currentColor" stroke-width="2"/>
    <circle cx="12" cy="12" r="3.5" fill="currentColor"/>
  `,
  // Gold & Diamond: faceted gem
  gold_diamond: `
    <polygon points="6,4 18,4 22,9 12,21 2,9" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    <line x1="2" y1="9" x2="22" y2="9" stroke="currentColor" stroke-width="1.8"/>
    <polyline points="8,4 10,9 12,21 14,9 16,4" fill="none" stroke="currentColor" stroke-width="1.6"/>
  `,
  // Uranium: atom / radiation
  uranium: `
    <circle cx="12" cy="12" r="2.2" fill="currentColor"/>
    <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(30 12 12)" fill="none" stroke="currentColor" stroke-width="1.7"/>
    <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-30 12 12)" fill="none" stroke="currentColor" stroke-width="1.7"/>
    <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(90 12 12)" fill="none" stroke="currentColor" stroke-width="1.7"/>
  `,
  // Petroleum: oil droplet
  petroleum: `
    <path d="M12 2.5S6 10 6 14.5a6 6 0 0 0 12 0C18 10 12 2.5 12 2.5z" fill="currentColor"/>
    <path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0.7"/>
  `,
  // National Park: pine tree
  national_park: `
    <polygon points="12,2 6,10 10,10 5,17 19,17 14,10 18,10" fill="currentColor"/>
    <rect x="10.5" y="17" width="3" height="5" fill="currentColor"/>
  `,
  // Nuclear Power: cooling tower + lightning/atom
  nuclear_power: `
    <path d="M7 20c1.5-5 1.5-10 1-14h8c-.5 4-.5 9 1 14H7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    <path d="M12 9l-2 4h2.5l-1 4 3-4.5h-2.5L12 9z" fill="currentColor"/>
  `,
  // Major Port: anchor
  major_port: `
    <circle cx="12" cy="5.5" r="2" fill="none" stroke="currentColor" stroke-width="2"/>
    <line x1="12" y1="7.5" x2="12" y2="20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <line x1="8.5" y1="11" x2="15.5" y2="11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <path d="M5 14a7 7 0 0 0 14 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  `,
  // Mountain Pass: twin peaks with pass road
  mountain_pass: `
    <polyline points="2,19 8.5,6 12,12 15.5,7 22,19" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    <path d="M10 19l2-5 2 5" fill="currentColor" opacity="0.85"/>
  `,
  // Mountains & Peaks: snow-capped peak
  mountain: `
    <polygon points="12,3 22,20 2,20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    <polygon points="12,3 15.5,9 13.5,10.5 12,9 10.5,10.5 8.5,9" fill="currentColor"/>
  `,
  // Poverty (MPI): bar chart / deprivation indicator
  poverty: `
    <rect x="4" y="13" width="3.5" height="7" rx="1" fill="currentColor"/>
    <rect x="10.25" y="9" width="3.5" height="11" rx="1" fill="currentColor"/>
    <rect x="16.5" y="4" width="3.5" height="16" rx="1" fill="currentColor"/>
  `,
  // Imports: inward arrow into tray
  imports: `
    <path d="M12 3v11m0 0l-4-4m4 4l4-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  `,
  // Exports: outward arrow from tray
  exports: `
    <path d="M12 14V3m0 0L8 7m4-4l4 4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  `,
  // Live OSM layers
  osm_dams: `
    <path d="M4 5h4l2 10H4V5z" fill="currentColor" opacity="0.9"/>
    <path d="M10 15c1.5-2 2.5-5 3-10h2c-.5 5-1.5 8-3 10h-2z" fill="currentColor"/>
    <path d="M3 19c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4.5 0 3 1 4.5 0" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>
  `,
  osm_mines: `
    <path d="M14.5 5.5C11.5 3.5 7 3.5 4 5.5l2 2c2-1 4.5-1 6.5.5L4 16.5 5.5 18l8.5-8.5c1.5 2 1.5 4.5.5 6.5l2 2c2-3 2-7.5 0-10.5l-2-2z" fill="currentColor"/>
  `,
  osm_power: `
    <polygon points="13,2 4,14 11,14 10,22 20,10 13,10" fill="currentColor"/>
  `,
  quiz: `
    <path d="M9.5 9a2.5 2.5 0 1 1 3.8 2.1c-.8.5-1.3 1.1-1.3 2v.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="12" cy="17.5" r="1.3" fill="currentColor"/>
  `,
};

export function getCategorySvgString(categoryId, size = 16) {
  const inner = CATEGORY_SVG_PATHS[categoryId] || CATEGORY_SVG_PATHS.manganese;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
}
