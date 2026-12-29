const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

export const LIVE_LAYERS = [
  {
    id: 'osm_dams',
    label: 'Live OSM Dams',
    color: '#0284c7',
    badge: 'OSM-DAM',
    buildQuery: (bbox) =>
      `[out:json][timeout:15];(node["waterway"="dam"](${bbox});way["waterway"="dam"](${bbox}););out center 40;`,
  },
  {
    id: 'osm_mines',
    label: 'Live OSM Mines & Quarries',
    color: '#9333ea',
    badge: 'OSM-MIN',
    buildQuery: (bbox) =>
      `[out:json][timeout:15];(node["landuse"="quarry"](${bbox});way["landuse"="quarry"](${bbox});node["man_made"="mineshaft"](${bbox}););out center 40;`,
  },
  {
    id: 'osm_power',
    label: 'Live OSM Power Plants',
    color: '#0d9488',
    badge: 'OSM-PWR',
    buildQuery: (bbox) =>
      `[out:json][timeout:15];(way["power"="plant"](${bbox});node["power"="plant"](${bbox}););out center 40;`,
  },
];

export async function fetchOverpassFeatures(layerConfig, bounds) {
  const south = bounds.getSouth().toFixed(4);
  const west = bounds.getWest().toFixed(4);
  const north = bounds.getNorth().toFixed(4);
  const east = bounds.getEast().toFixed(4);
  const bbox = `${south},${west},${north},${east}`;
  const query = layerConfig.buildQuery(bbox);

  let lastError = null;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: `data=${encodeURIComponent(query)}`,
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      const elements = Array.isArray(data.elements) ? data.elements : [];
      return elements
        .map((el) => {
          const lat = el.lat ?? el.center?.lat;
          const lng = el.lon ?? el.center?.lon;
          if (typeof lat !== 'number' || typeof lng !== 'number') return null;
          const tags = el.tags || {};
          const name = tags.name || tags['name:en'] || tags.operator || `${layerConfig.label} #${el.id}`;
          const extraTags = Object.entries(tags)
            .filter(([k]) => !['name', 'name:en'].includes(k))
            .slice(0, 6)
            .map(([k, v]) => `${k}: ${v}`)
            .join(' • ');
          return {
            id: `live-${el.type}-${el.id}`,
            name,
            category: layerConfig.id,
            isLiveOsm: true,
            badge: layerConfig.badge,
            color: layerConfig.color,
            lat,
            lng,
            stateOrCountry: 'Live OpenStreetMap Data',
            subInfo: tags.waterway || tags.resource || tags['plant:source'] || tags.landuse || 'OSM Feature',
            examFacts: extraTags || 'Fetched live from OpenStreetMap Overpass API for the current map viewport.',
            osmUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
          };
        })
        .filter(Boolean);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('Failed to fetch from Overpass API');
}
