import indiaStates from './indiaStates.json';
import maharashtraDistricts from './maharashtraDistricts.json';

// Official NITI Aayog National Multidimensional Poverty Index (MPI):
// A Progress Review 2023 (NFHS-5, 2019-21 vs NFHS-4, 2015-16)
// India National Average (2019-21): 14.96% (down from 24.85% in 2015-16)
// Maharashtra State Average (2019-21): 7.81% (down from 14.80% in 2015-16)

export const POVERTY_LEGEND = [
  { label: '<3%', color: '#15803d', title: 'Very Low (<3%)' },
  { label: '3–8%', color: '#84cc16', title: 'Low (3–8%)' },
  { label: '8–15%', color: '#f59e0b', title: 'Moderate (8–15%)' },
  { label: '15–25%', color: '#ea580c', title: 'High (15–25%)' },
  { label: '25%+', color: '#b91c1c', title: 'Very High (25%+)' },
];

export function getPovertyColor(pct) {
  if (pct >= 25) return '#b91c1c';
  if (pct >= 15) return '#ea580c';
  if (pct >= 8) return '#f59e0b';
  if (pct >= 3) return '#84cc16';
  return '#15803d';
}

export function getPovertyTier(pct) {
  if (pct >= 25) return 'Very High Poverty';
  if (pct >= 15) return 'High Poverty';
  if (pct >= 8) return 'Moderate Poverty';
  if (pct >= 3) return 'Low Poverty';
  return 'Very Low Poverty';
}

// Keys match `feature.properties.name` in `src/data/indiaStates.json` (all 36 States/UTs)
export const INDIA_POVERTY = {
  Bihar: {
    headcount: 33.76,
    prev: 51.89,
    note: 'Highest multidimensional poverty in India, but also recorded the steepest percentage-point drop (-18.13 pp) between 2015-16 and 2019-21.',
  },
  Jharkhand: {
    headcount: 28.81,
    prev: 42.1,
    note: '2nd highest MPI poverty in India; tribal-belt districts show higher nutrition and schooling deprivations.',
  },
  Meghalaya: {
    headcount: 27.79,
    prev: 32.54,
    note: '3rd highest MPI poverty in India and highest among all North-Eastern states.',
  },
  'Uttar Pradesh': {
    headcount: 22.93,
    prev: 37.68,
    note: '4th highest MPI ratio, but registered the largest absolute number of people escaping poverty (~3.43 crore) in India.',
  },
  'Madhya Pradesh': {
    headcount: 20.63,
    prev: 36.57,
    note: '5th highest MPI poverty in India; major drop of 15.94 percentage points driven by sanitation, cooking fuel, and banking access.',
  },
  Assam: {
    headcount: 19.35,
    prev: 32.65,
    note: '2nd highest poverty in the North-East; sharp 13.30 pp reduction between NFHS-4 and NFHS-5.',
  },
  Chhattisgarh: {
    headcount: 16.37,
    prev: 29.9,
    note: 'Nearly halved multidimensional poverty (-13.53 pp) despite high forest & tribal district share.',
  },
  Odisha: {
    headcount: 15.68,
    prev: 29.34,
    note: 'Top performer in poverty reduction (-13.66 pp), cutting multidimensional poverty almost in half since 2015-16.',
  },
  Nagaland: {
    headcount: 15.43,
    prev: 25.16,
    note: 'Above national average (14.96%); rural connectivity and maternal nutrition remain key deprivation drivers.',
  },
  Rajasthan: {
    headcount: 15.31,
    prev: 28.86,
    note: 'Reduced poverty by 13.55 percentage points; stands just above the all-India average of 14.96%.',
  },
  'Arunachal Pradesh': {
    headcount: 13.76,
    prev: 24.23,
    note: 'Dropped 10.47 percentage points; below the national average (14.96%).',
  },
  Tripura: {
    headcount: 13.11,
    prev: 16.62,
    note: 'Moderate multidimensional poverty; steady 3.51 pp improvement between NFHS-4 and NFHS-5.',
  },
  'West Bengal': {
    headcount: 11.89,
    prev: 21.29,
    note: 'Reduced poverty by 9.40 percentage points; below India average (14.96%).',
  },
  Gujarat: {
    headcount: 11.66,
    prev: 18.47,
    note: 'Below India average (14.96%), though nutrition deprivations keep MPI higher than peer industrial states like Maharashtra and Tamil Nadu.',
  },
  Uttarakhand: {
    headcount: 9.67,
    prev: 17.67,
    note: 'Cut multidimensional poverty by 8.00 percentage points across Himalayan & plain districts.',
  },
  'Dadra and Nagar Haveli and Daman and Diu': {
    headcount: 9.21,
    prev: 19.58,
    note: 'Highest MPI poverty among all Union Territories, though it more than halved from 19.58%.',
  },
  Manipur: {
    headcount: 8.1,
    prev: 16.96,
    note: 'More than halved multidimensional poverty (-8.86 pp) between 2015-16 and 2019-21.',
  },
  Maharashtra: {
    headcount: 7.81,
    prev: 14.8,
    note: 'Nearly half the national average (14.96%); strong urban core (Mumbai/Pune) contrasts with tribal pockets (Nandurbar 33.17%).',
  },
  Karnataka: {
    headcount: 7.58,
    prev: 12.77,
    note: 'Low-moderate poverty; northern Kalyana-Karnataka districts lag behind southern Bengaluru-Mysuru belt.',
  },
  Haryana: {
    headcount: 7.07,
    prev: 11.88,
    note: 'Below half the national average; Nuh (Mewat) district accounts for the highest localized deprivation.',
  },
  'Andhra Pradesh': {
    headcount: 6.06,
    prev: 11.77,
    note: 'Nearly halved multidimensional poverty (-5.71 pp), performing strongly in sanitation and electricity.',
  },
  Telangana: {
    headcount: 5.88,
    prev: 13.18,
    note: 'More than halved multidimensional poverty (-7.30 pp) between NFHS-4 and NFHS-5.',
  },
  Mizoram: {
    headcount: 5.3,
    prev: 9.78,
    note: '2nd lowest multidimensional poverty in the North-East (after Sikkim) with high literacy & housing access.',
  },
  'Himachal Pradesh': {
    headcount: 4.93,
    prev: 7.59,
    note: 'Among the lowest-poverty large states in North India; strong schooling and drinking water coverage.',
  },
  'Jammu and Kashmir': {
    headcount: 4.8,
    prev: 12.56,
    note: 'Sharp drop of 7.76 percentage points; well below the national average of 14.96%.',
  },
  Punjab: {
    headcount: 4.75,
    prev: 5.57,
    note: 'Lowest multidimensional poverty among major North Indian states.',
  },
  Ladakh: {
    headcount: 3.53,
    prev: 12.7,
    note: 'Major 9.17 pp reduction in multidimensional poverty between 2015-16 and 2019-21.',
  },
  Chandigarh: {
    headcount: 3.52,
    prev: 5.97,
    note: 'Very low urban UT multidimensional poverty.',
  },
  Delhi: {
    headcount: 3.43,
    prev: 4.44,
    note: 'Low overall MPI poverty; remaining deprivations are concentrated in dense informal settlements.',
  },
  Sikkim: {
    headcount: 2.6,
    prev: 3.82,
    note: 'Lowest multidimensional poverty among all North-Eastern states.',
  },
  'Andaman and Nicobar': {
    headcount: 2.3,
    prev: 4.29,
    note: '3rd lowest poverty among UTs (after Puducherry and Lakshadweep).',
  },
  'Tamil Nadu': {
    headcount: 2.2,
    prev: 4.76,
    note: '3rd lowest multidimensional poverty among all Indian states (after Kerala and Goa); strong public health & nutrition.',
  },
  Lakshadweep: {
    headcount: 1.11,
    prev: 1.82,
    note: '2nd lowest multidimensional poverty among Union Territories (after Puducherry).',
  },
  Puducherry: {
    headcount: 0.85,
    prev: 1.71,
    note: 'Lowest multidimensional poverty among all Union Territories in India.',
  },
  Goa: {
    headcount: 0.84,
    prev: 3.76,
    note: '2nd lowest multidimensional poverty among all Indian states (after Kerala).',
  },
  Kerala: {
    headcount: 0.55,
    prev: 0.7,
    note: 'Lowest multidimensional poverty in India (0.55%); Kottayam achieved 0% MPI poverty in NITI Aayog 2023.',
  },
};

// Keys match `feature.properties.name` in `src/data/maharashtraDistricts.json` (all 35 polygons)
export const MH_POVERTY = {
  Nandurbar: {
    headcount: 33.17,
    prev: 52.12,
    division: 'Nashik Division (Khandesh)',
    note: 'Highest MPI poverty district in Maharashtra (MPSC high-yield fact); Satpuda tribal belt, though down sharply from 52.12%.',
  },
  Dhule: {
    headcount: 21.44,
    prev: 33.23,
    division: 'Nashik Division (Khandesh)',
    note: '2nd highest MPI poverty district in Maharashtra; rural & tribal talukas drive nutrition and fuel deprivations.',
  },
  Parbhani: {
    headcount: 14.92,
    prev: 23.28,
    division: 'Chhatrapati Sambhajinagar Division (Marathwada)',
    note: '3rd highest MPI poverty in Maharashtra and highest in Marathwada; rain-fed agrarian vulnerability.',
  },
  Washim: {
    headcount: 14.54,
    prev: 22.53,
    division: 'Amravati Division (Vidarbha)',
    note: '4th highest MPI poverty in Maharashtra and highest in Vidarbha; Aspirational District under NITI Aayog.',
  },
  Jalna: {
    headcount: 14.12,
    prev: 28.65,
    division: 'Chhatrapati Sambhajinagar Division (Marathwada)',
    note: 'More than halved MPI poverty (-14.53 pp) yet remains among Maharashtra’s top-5 highest poverty districts.',
  },
  Nashik: {
    headcount: 13.46,
    prev: 18.31,
    division: 'Nashik Division',
    note: 'Sharp contrast between prosperous grape/wine/urban core and western Sahyadri tribal talukas (Peth, Surgana, Trimbak).',
  },
  Jalgaon: {
    headcount: 13.39,
    prev: 18.6,
    division: 'Nashik Division (Khandesh)',
    note: 'Above state average (7.81%); rural nutrition and cooking fuel access remain key focus areas.',
  },
  Palghar: {
    headcount: 13.3,
    prev: 24.4,
    division: 'Konkan Division',
    note: 'Highest MPI poverty in Konkan Division due to tribal talukas (Jawhar, Mokhada, Vikramgad) despite Mumbai proximity.',
  },
  Beed: {
    headcount: 13.06,
    prev: 24.1,
    division: 'Chhatrapati Sambhajinagar Division (Marathwada)',
    note: 'Drought-prone Marathwada district with seasonal sugarcane-cutter migration; cut MPI by ~11 pp.',
  },
  Gadchiroli: {
    headcount: 12.75,
    prev: 20.58,
    division: 'Nagpur Division (East Vidarbha)',
    note: 'NITI Aayog Aspirational District; heavily forested tribal belt with geographic isolation challenges.',
  },
  Nanded: {
    headcount: 12.33,
    prev: 22.8,
    division: 'Chhatrapati Sambhajinagar Division (Marathwada)',
    note: 'Above Maharashtra state average (7.81%); rural healthcare & sanitation improvements drove ~10 pp drop.',
  },
  Hingoli: {
    headcount: 12.26,
    prev: 28.05,
    division: 'Chhatrapati Sambhajinagar Division (Marathwada)',
    note: 'Massive 15.79 percentage-point reduction between 2015-16 and 2019-21.',
  },
  Yavatmal: {
    headcount: 10.48,
    prev: 23.54,
    division: 'Amravati Division (Vidarbha)',
    note: 'Cotton-belt district that more than halved multidimensional poverty (-13.06 pp).',
  },
  'Chhatrapati Sambhajinagar': {
    headcount: 9.45,
    prev: 14.22,
    division: 'Chhatrapati Sambhajinagar Division (Marathwada)',
    note: 'Formerly Aurangabad; industrial auto/pharma hub offsets rural Marathwada deprivations.',
  },
  Buldhana: {
    headcount: 8.77,
    prev: 16.4,
    division: 'Amravati Division (Vidarbha)',
    note: 'Slightly above Maharashtra state average (7.81%); predominantly rain-fed agrarian economy.',
  },
  Gondia: {
    headcount: 8.49,
    prev: 16.2,
    division: 'Nagpur Division (East Vidarbha)',
    note: 'Rice-bowl & forest district in eastern Vidarbha; nearly halved MPI poverty since 2015-16.',
  },
  Raigad: {
    headcount: 8.38,
    prev: 10.04,
    division: 'Konkan Division',
    note: 'Industrial belt (Panvel, Navi Mumbai, Roha) contrasts with interior Konkan rural pockets.',
  },
  Amravati: {
    headcount: 8.22,
    prev: 15.9,
    division: 'Amravati Division (Vidarbha)',
    note: 'Melghat tribal region accounts for higher localized malnutrition despite urban Amravati progress.',
  },
  Ratnagiri: {
    headcount: 7.64,
    prev: 18.47,
    division: 'Konkan Division',
    note: 'Just below state average (7.81%); achieved a 10.83 pp decline since 2015-16.',
  },
  Ahilyanagar: {
    headcount: 7.19,
    prev: 15.4,
    division: 'Nashik Division',
    note: 'Formerly Ahmednagar; cooperative sugar & dairy network helped cut MPI poverty by more than half (-8.21 pp).',
  },
  Solapur: {
    headcount: 7.16,
    prev: 12.6,
    division: 'Pune Division',
    note: 'Below state average (7.81%); textile & Ujani irrigation belt despite drought-prone eastern talukas.',
  },
  Latur: {
    headcount: 6.25,
    prev: 17.79,
    division: 'Chhatrapati Sambhajinagar Division (Marathwada)',
    note: 'Strong educational hub in Marathwada; sharp 11.54 pp poverty reduction.',
  },
  Akola: {
    headcount: 6.09,
    prev: 13.8,
    division: 'Amravati Division (Vidarbha)',
    note: 'Lowest MPI poverty in Amravati Division; well below Maharashtra average (7.81%).',
  },
  Bhandara: {
    headcount: 5.85,
    prev: 13.4,
    division: 'Nagpur Division (East Vidarbha)',
    note: 'Strong agricultural (paddy) and brassware base; below state average.',
  },
  Chandrapur: {
    headcount: 5.7,
    prev: 13.1,
    division: 'Nagpur Division (East Vidarbha)',
    note: 'Coal, power & cement industrial base contributes to lower MPI than neighbouring Gadchiroli.',
  },
  Thane: {
    headcount: 5.62,
    prev: 11.4,
    division: 'Konkan Division (MMR)',
    note: 'Highly urbanized Mumbai Metropolitan Region district with low overall multidimensional poverty.',
  },
  Sindhudurg: {
    headcount: 5.34,
    prev: 11.2,
    division: 'Konkan Division',
    note: 'High literacy, horticulture (mango/cashew), and strong sanitation indicators.',
  },
  Dharashiv: {
    headcount: 5.34,
    prev: 17.75,
    division: 'Chhatrapati Sambhajinagar Division (Marathwada)',
    note: 'Formerly Osmanabad; NITI Aayog Aspirational District with a massive 12.41 pp MPI drop.',
  },
  Satara: {
    headcount: 4.73,
    prev: 9.8,
    division: 'Pune Division (Western Maharashtra)',
    note: 'Low poverty driven by irrigated agriculture, dairy cooperatives, and strong rural infrastructure.',
  },
  Kolhapur: {
    headcount: 4.48,
    prev: 8.9,
    division: 'Pune Division (Western Maharashtra)',
    note: 'Prosperous sugar, dairy, foundry & textile belt in Western Maharashtra.',
  },
  Pune: {
    headcount: 2.92,
    prev: 5.29,
    division: 'Pune Division (Western Maharashtra)',
    note: 'Among the 5 lowest-poverty districts in Maharashtra; strong IT, auto, education & healthcare base.',
  },
  Wardha: {
    headcount: 2.39,
    prev: 7.4,
    division: 'Nagpur Division (Vidarbha)',
    note: '4th lowest MPI poverty in Maharashtra; high literacy and strong healthcare access.',
  },
  Nagpur: {
    headcount: 1.25,
    prev: 4.1,
    division: 'Nagpur Division (Vidarbha)',
    note: 'Tied with Sangli for 2nd lowest MPI poverty in Maharashtra (after Mumbai).',
  },
  Sangli: {
    headcount: 1.25,
    prev: 4.6,
    division: 'Pune Division (Western Maharashtra)',
    note: 'Tied with Nagpur for 2nd lowest MPI poverty in Maharashtra; thriving grape, turmeric & cooperative economy.',
  },
  Mumbai: {
    headcount: 1.21,
    prev: 3.2,
    division: 'Konkan Division (Financial Capital)',
    note: 'Lowest MPI poverty in Maharashtra (Mumbai Suburban 1.15%, Mumbai City 1.21%) — India’s financial & commercial hub.',
  },
};

export function buildPovertyRegionFeature(name, scopeType, center) {
  const isMh = scopeType === 'maharashtra';
  const entry = isMh ? MH_POVERTY[name] : INDIA_POVERTY[name];
  if (!entry) return null;

  const delta = (entry.prev - entry.headcount).toFixed(2);
  const subInfo = `MPI Headcount: ${entry.headcount}% (down ${delta} pp from ${entry.prev}%) • ${getPovertyTier(entry.headcount)}`;

  return {
    id: `poverty-${scopeType}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    name: `${name} (${entry.headcount}%)`,
    quizLabel: name,
    rawName: name,
    headcount: entry.headcount,
    category: 'poverty',
    scope: isMh ? 'maharashtra' : 'india',
    color: getPovertyColor(entry.headcount),
    lat: center.lat,
    lng: center.lng,
    stateOrCountry: isMh ? `${entry.division}, Maharashtra` : `${name}, India`,
    subInfo,
    examFacts: `NITI Aayog MPI 2023 (NFHS-5, 2019-21): ${entry.headcount}% poor (${entry.prev}% in 2015-16). ${entry.note}`,
    wikipedia: name.replace(/\s+/g, '_'),
    isChoroplethRegion: true,
  };
}

function getGeometryCenter(geometry) {
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;

  const walk = (coords) => {
    if (typeof coords[0] === 'number') {
      const [lng, lat] = coords;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
      return;
    }
    coords.forEach(walk);
  };

  if (geometry?.coordinates) walk(geometry.coordinates);
  return {
    lat: Number(((minLat + maxLat) / 2).toFixed(4)),
    lng: Number(((minLng + maxLng) / 2).toFixed(4)),
  };
}

function buildSortedRegionList(geojson, scopeType) {
  return geojson.features
    .map((f) => {
      const name = f.properties?.name;
      if (!name) return null;
      return buildPovertyRegionFeature(name, scopeType, getGeometryCenter(f.geometry));
    })
    .filter(Boolean)
    .sort((a, b) => b.headcount - a.headcount);
}

export const INDIA_POVERTY_FEATURES = buildSortedRegionList(indiaStates, 'india');
export const MH_POVERTY_FEATURES = buildSortedRegionList(maharashtraDistricts, 'maharashtra');
export const INDIA_POVERTY_BY_NAME = Object.fromEntries(
  INDIA_POVERTY_FEATURES.map((f) => [f.rawName, f])
);
export const MH_POVERTY_BY_NAME = Object.fromEntries(
  MH_POVERTY_FEATURES.map((f) => [f.rawName, f])
);
