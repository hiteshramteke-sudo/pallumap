import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { BASE_MAPS, CATEGORY_MAP } from '../data/categories';
import { getCategorySvgString } from '../data/categoryIcons';
import indiaOuter from '../data/indiaOuter.json';
import indiaStates from '../data/indiaStates.json';
import indiaRivers from '../data/indiaRivers.json';
import maharashtraDistricts from '../data/maharashtraDistricts.json';
import { MAJOR_CITIES } from '../data/citiesData';
import {
  INDIA_POVERTY_BY_NAME,
  MH_POVERTY_BY_NAME,
  getPovertyColor,
} from '../data/povertyData';

function formatMapLabel(name) {
  return name
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+National Park.*/i, ' NP')
    .replace(/\s+Biosphere Reserve/i, ' BR')
    .replace(/\s+Atomic Power Station/i, ' Nuclear')
    .replace(/\s+Nuclear Power Plant/i, ' Nuclear')
    .replace(/\s+Manganese Belt/i, '')
    .replace(/\s+Iron Ore Mines?/i, '')
    .replace(/\s+Coalfield/i, '')
    .trim();
}

// Visual interior label points for Indian States & UTs (prevents L-shaped bbox drift)
const STATE_LABEL_POINTS = {
  'Jammu and Kashmir': [33.7, 75.2],
  Ladakh: [34.2, 77.6],
  'Himachal Pradesh': [31.9, 77.2],
  Punjab: [31.0, 75.4],
  Uttarakhand: [30.1, 79.2],
  Haryana: [29.2, 76.1],
  Delhi: [28.65, 77.2],
  Rajasthan: [26.8, 73.8],
  'Uttar Pradesh': [27.1, 80.6],
  Bihar: [25.7, 85.8],
  Sikkim: [27.55, 88.5],
  'Arunachal Pradesh': [28.1, 94.7],
  Nagaland: [26.1, 94.5],
  Manipur: [24.7, 93.9],
  Mizoram: [23.3, 92.8],
  Tripura: [23.8, 91.7],
  Meghalaya: [25.55, 91.3],
  Assam: [26.2, 92.8],
  'West Bengal': [23.2, 87.8],
  Jharkhand: [23.6, 85.4],
  Odisha: [20.5, 84.4],
  Chhattisgarh: [21.3, 82.0],
  'Madhya Pradesh': [23.5, 78.4],
  Gujarat: [22.6, 71.6],
  Maharashtra: [19.4, 76.0],
  Goa: [15.4, 74.0],
  Karnataka: [14.7, 75.9],
  Telangana: [17.9, 79.1],
  'Andhra Pradesh': [15.8, 79.6],
  Kerala: [10.4, 76.4],
  'Tamil Nadu': [11.1, 78.5],
  Chandigarh: [30.73, 76.78],
  Puducherry: [11.94, 79.81],
  Lakshadweep: [10.57, 72.64],
  'Andaman and Nicobar': [11.7, 92.75],
  'Dadra and Nagar Haveli and Daman and Diu': [20.25, 73.0],
};

// Concise labels for low zoom levels on mobile screens
const STATE_SHORT_NAMES = {
  'Jammu and Kashmir': 'J&K',
  'Himachal Pradesh': 'HP',
  Uttarakhand: 'UK',
  'Uttar Pradesh': 'UP',
  'Madhya Pradesh': 'MP',
  'West Bengal': 'W. Bengal',
  'Andhra Pradesh': 'Andhra',
  'Tamil Nadu': 'Tamil Nadu',
  'Arunachal Pradesh': 'Arunachal',
  'Andaman and Nicobar': 'A&N',
  'Dadra and Nagar Haveli and Daman and Diu': 'DNHDD',
};

// Tiny UTs hidden below zoom 6 to avoid overlapping neighbouring state names on mobile
const TINY_UTS = new Set([
  'Chandigarh',
  'Delhi',
  'Puducherry',
  'Lakshadweep',
  'Andaman and Nicobar',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Goa',
  'Sikkim',
]);

export default function MapView({
  features,
  selectedCategory,
  baseMapId,
  scope,
  recenterSignal,
  showStates,
  showRivers,
  showCities,
  showLabels,
  selectedFeature,
  onSelectFeature,
  onClearSelection,
  quizMode,
  onMapReady,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const outerLayerRef = useRef(null);
  const statesLayerRef = useRef(null);
  const stateLabelsLayerRef = useRef(null);
  const districtsLayerRef = useRef(null);
  const districtLabelsLayerRef = useRef(null);
  const povertyChoroplethRef = useRef(null);
  const povertyLabelsRef = useRef(null);
  const riversLayerRef = useRef(null);
  const citiesLayerRef = useRef(null);
  const markersLayerRef = useRef(null);
  const [zoom, setZoom] = useState(5);

  const isPovertyChoropleth =
    selectedCategory === 'poverty' && scope !== 'world';
  const isPovertyMh = selectedCategory === 'poverty' && scope === 'maharashtra';

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [22.5, 79.0],
      zoom: 5,
      zoomControl: false,
    });
    map.fitBounds(
      [
        [6.5, 68.0],
        [37.0, 97.5],
      ],
      { padding: [24, 24] }
    );
    setZoom(map.getZoom());

    L.control.zoom({ position: 'bottomleft' }).addTo(map);
    const outerLayer = L.geoJSON(indiaOuter, {
      interactive: false,
      style: {
        color: '#334155',
        weight: 1.8,
        opacity: 0.85,
        fillColor: '#f8fafc',
        fillOpacity: 0.78,
      },
    }).addTo(map);
    const statesLayer = L.geoJSON(indiaStates, {
      style: {
        color: '#b45309',
        weight: 1.4,
        opacity: 0.55,
        dashArray: '6, 4',
        fillColor: '#f59e0b',
        fillOpacity: 0.02,
      },
      onEachFeature: (feature, layer) => {
        if (feature.properties?.name) {
          layer.bindTooltip(feature.properties.name, {
            sticky: true,
            direction: 'center',
            className: 'geo-tooltip',
          });
        }
      },
    });
    const districtsLayer = L.geoJSON(maharashtraDistricts, {
      style: {
        color: '#6366f1',
        weight: 1.0,
        opacity: 0.55,
        dashArray: '3, 3',
        fillColor: '#6366f1',
        fillOpacity: 0.015,
      },
      onEachFeature: (feature, layer) => {
        if (feature.properties?.name) {
          layer.bindTooltip(`District: ${feature.properties.name}`, {
            sticky: true,
            direction: 'center',
            className: 'geo-tooltip',
          });
        }
      },
    }).addTo(map);
    const districtLabelsLayer = L.layerGroup();
    const stateLabelsLayer = L.layerGroup();
    const povertyLabelsLayer = L.layerGroup();
    const riversLayer = L.geoJSON(indiaRivers, {
      style: {
        color: '#0284c7',
        weight: 2.3,
        opacity: 0.9,
      },
      onEachFeature: (feature, layer) => {
        if (feature.properties?.name) {
          layer.bindTooltip(`River: ${feature.properties.name}`, {
            sticky: true,
            direction: 'top',
            className: 'geo-tooltip',
          });
        }
      },
    });
    const citiesLayer = L.layerGroup().addTo(map);
    const markersLayer = L.layerGroup().addTo(map);

    mapRef.current = map;
    outerLayerRef.current = outerLayer;
    statesLayerRef.current = statesLayer;
    stateLabelsLayerRef.current = stateLabelsLayer;
    districtsLayerRef.current = districtsLayer;
    districtLabelsLayerRef.current = districtLabelsLayer;
    povertyLabelsRef.current = povertyLabelsLayer;
    riversLayerRef.current = riversLayer;
    citiesLayerRef.current = citiesLayer;
    markersLayerRef.current = markersLayer;
    if (onMapReady) onMapReady(map);

    map.on('click', () => {
      if (onClearSelection) onClearSelection();
    });
    map.on('zoomend', () => {
      setZoom(map.getZoom());
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [onMapReady, onClearSelection]);

  // Switch base tile layer
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const cfg = BASE_MAPS.find((b) => b.id === baseMapId) || BASE_MAPS[0];
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
      className: cfg.className || '',
    }).addTo(map);

    if (outerLayerRef.current) {
      const isClean = baseMapId === 'clean_atlas';
      const isDark = baseMapId === 'dark';
      const isSatellite = baseMapId === 'satellite';
      outerLayerRef.current.setStyle({
        color: isDark ? '#94a3b8' : '#334155',
        fillColor: isDark ? '#0f172a' : '#f8fafc',
        fillOpacity: isClean ? 0.82 : isDark ? 0.5 : 0.08,
      });
      outerLayerRef.current.bringToFront();
      if (statesLayerRef.current && map.hasLayer(statesLayerRef.current)) {
        statesLayerRef.current.bringToFront();
      }
      if (districtsLayerRef.current) {
        if (!map.hasLayer(districtsLayerRef.current)) {
          districtsLayerRef.current.addTo(map);
        }
        districtsLayerRef.current.setStyle({
          color: isDark || isSatellite ? '#a5b4fc' : '#6366f1',
          weight: isSatellite ? 1.2 : 1.0,
          opacity: isDark || isSatellite ? 0.7 : 0.55,
          dashArray: '3, 3',
          fill: !isPovertyChoropleth,
          fillColor: '#6366f1',
          fillOpacity: isPovertyChoropleth ? 0 : 0.015,
        });
        districtsLayerRef.current.bringToFront();
      }
      if (povertyChoroplethRef.current && map.hasLayer(povertyChoroplethRef.current)) {
        povertyChoroplethRef.current.bringToFront();
        if (!isPovertyMh && districtsLayerRef.current) {
          districtsLayerRef.current.bringToFront();
        }
      }
      if (riversLayerRef.current && map.hasLayer(riversLayerRef.current)) {
        riversLayerRef.current.bringToFront();
      }
    }
  }, [baseMapId, isPovertyChoropleth, isPovertyMh]);

  // Toggle State Boundaries & State Name Watermarks (visible on mobile too)
  useEffect(() => {
    const map = mapRef.current;
    const statesLayer = statesLayerRef.current;
    const labelsLayer = stateLabelsLayerRef.current;
    if (!map || !statesLayer || !labelsLayer) return;

    if (showStates) {
      if (!map.hasLayer(statesLayer)) statesLayer.addTo(map);
    } else if (map.hasLayer(statesLayer)) {
      map.removeLayer(statesLayer);
    }

    labelsLayer.clearLayers();
    const shouldShowStateNames =
      showStates &&
      !quizMode &&
      !isPovertyChoropleth &&
      scope !== 'maharashtra' &&
      scope !== 'world' &&
      zoom >= 4;

    if (shouldShowStateNames) {
      statesLayer.eachLayer((layer) => {
        const name = layer.feature?.properties?.name;
        if (!name) return;
        if (zoom <= 5 && TINY_UTS.has(name)) return;
        const point = STATE_LABEL_POINTS[name];
        const center = point
          ? L.latLng(point[0], point[1])
          : layer.getBounds?.().getCenter();
        if (!center) return;
        const displayName = zoom <= 5 ? STATE_SHORT_NAMES[name] || name : name;

        L.marker(center, {
          interactive: false,
          zIndexOffset: -300,
          icon: L.divIcon({
            className: `state-name-label ${zoom <= 4 ? 'compact' : ''}`,
            html: `<span>${displayName}</span>`,
            iconSize: [0, 0],
          }),
        }).addTo(labelsLayer);
      });
      if (!map.hasLayer(labelsLayer)) labelsLayer.addTo(map);
    } else if (map.hasLayer(labelsLayer)) {
      map.removeLayer(labelsLayer);
    }
  }, [showStates, quizMode, isPovertyChoropleth, scope, zoom]);

  useEffect(() => {
    const map = mapRef.current;
    const riversLayer = riversLayerRef.current;
    if (!map || !riversLayer) return;
    if (showRivers) {
      if (!map.hasLayer(riversLayer)) riversLayer.addTo(map);
    } else if (map.hasLayer(riversLayer)) {
      map.removeLayer(riversLayer);
    }
  }, [showRivers]);

  // Always show Maharashtra District Borders & zoom-aware District Names
  useEffect(() => {
    const map = mapRef.current;
    const districtsLayer = districtsLayerRef.current;
    const labelsLayer = districtLabelsLayerRef.current;
    if (!map || !districtsLayer || !labelsLayer) return;

    if (!map.hasLayer(districtsLayer)) districtsLayer.addTo(map);
    labelsLayer.clearLayers();

    // Show district name watermarks when zoomed into Maharashtra (zoom >= 6 on mobile),
    // not in Quiz Mode, and not during MH Poverty heatmap (which renders its own district + % labels)
    if (!quizMode && !isPovertyMh && zoom >= 6) {
      districtsLayer.eachLayer((layer) => {
        const name = layer.feature?.properties?.name;
        if (!name || !layer.getBounds) return;
        const center = layer.getBounds().getCenter();
        L.marker(center, {
          interactive: false,
          icon: L.divIcon({
            className: `district-name-label ${zoom === 6 ? 'compact' : ''}`,
            html: `<span>${name}</span>`,
            iconSize: [0, 0],
          }),
        }).addTo(labelsLayer);
      });
      if (!map.hasLayer(labelsLayer)) labelsLayer.addTo(map);
    } else if (map.hasLayer(labelsLayer)) {
      map.removeLayer(labelsLayer);
    }
  }, [zoom, quizMode, isPovertyMh]);

  // Render Poverty (MPI) Choropleth Heatmap for India States & Maharashtra Districts
  useEffect(() => {
    const map = mapRef.current;
    const labelsLayer = povertyLabelsRef.current;
    if (!map || !labelsLayer) return;

    if (povertyChoroplethRef.current) {
      map.removeLayer(povertyChoroplethRef.current);
      povertyChoroplethRef.current = null;
    }
    labelsLayer.clearLayers();

    if (!isPovertyChoropleth) {
      if (map.hasLayer(labelsLayer)) map.removeLayer(labelsLayer);
      return;
    }

    const geoData = isPovertyMh ? maharashtraDistricts : indiaStates;
    const lookup = isPovertyMh ? MH_POVERTY_BY_NAME : INDIA_POVERTY_BY_NAME;
    const selectedRawName = selectedFeature?.rawName;
    const isDark = baseMapId === 'dark';

    const choropleth = L.geoJSON(geoData, {
      style: (feature) => {
        const name = feature.properties?.name;
        const entry = lookup[name];
        const isSelected = Boolean(selectedRawName && selectedRawName === name);
        const fillColor = entry ? getPovertyColor(entry.headcount) : '#cbd5e1';
        return {
          color: isSelected ? '#0f172a' : isDark ? '#1e293b' : '#ffffff',
          weight: isSelected ? 2.8 : isPovertyMh ? 1.2 : 1.1,
          opacity: 0.95,
          fillColor,
          fillOpacity: isSelected ? 0.9 : 0.72,
        };
      },
      onEachFeature: (feature, layer) => {
        const name = feature.properties?.name;
        const regionFeature = lookup[name];
        if (!regionFeature) return;

        if (!quizMode) {
          layer.bindTooltip(
            `<strong>${name}</strong> • ${regionFeature.headcount}% MPI`,
            {
              sticky: true,
              direction: 'top',
              className: 'geo-tooltip',
            }
          );
        }

        layer.on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          onSelectFeature(regionFeature);
        });
      },
    }).addTo(map);

    povertyChoroplethRef.current = choropleth;

    // Keep Maharashtra district borders visible cleanly on top of India Poverty view
    if (!isPovertyMh && districtsLayerRef.current) {
      districtsLayerRef.current.bringToFront();
    }
    if (riversLayerRef.current && map.hasLayer(riversLayerRef.current)) {
      riversLayerRef.current.bringToFront();
    }

    // Zoom-aware State/District Name + % labels directly on shaded Poverty regions
    if (!quizMode && showLabels) {
      const showPctLabels = isPovertyMh ? zoom >= 6 : zoom >= 4;
      if (showPctLabels) {
        choropleth.eachLayer((layer) => {
          const name = layer.feature?.properties?.name;
          const regionFeature = lookup[name];
          if (!regionFeature || !layer.getBounds) return;

          if (!isPovertyMh && zoom <= 5 && TINY_UTS.has(name)) return;

          const point = !isPovertyMh ? STATE_LABEL_POINTS[name] : null;
          const center = point
            ? L.latLng(point[0], point[1])
            : layer.getBounds().getCenter();

          const displayName = !isPovertyMh
            ? zoom <= 5
              ? STATE_SHORT_NAMES[name] || name
              : name
            : name;

          const pctText =
            zoom <= 4 || (isPovertyMh && zoom === 6)
              ? `${Math.round(regionFeature.headcount)}%`
              : `${regionFeature.headcount}%`;

          const labelHtml = `<span>${displayName}<br/><b>${pctText}</b></span>`;
          const compactClass =
            (!isPovertyMh && zoom <= 4) || (isPovertyMh && zoom === 6)
              ? 'compact'
              : '';

          L.marker(center, {
            interactive: false,
            icon: L.divIcon({
              className: `poverty-pct-label ${compactClass}`,
              html: labelHtml,
              iconSize: [0, 0],
            }),
          }).addTo(labelsLayer);
        });
        if (!map.hasLayer(labelsLayer)) labelsLayer.addTo(map);
      } else if (map.hasLayer(labelsLayer)) {
        map.removeLayer(labelsLayer);
      }
    } else if (map.hasLayer(labelsLayer)) {
      map.removeLayer(labelsLayer);
    }

    return () => {
      if (povertyChoroplethRef.current && map.hasLayer(povertyChoroplethRef.current)) {
        map.removeLayer(povertyChoroplethRef.current);
      }
    };
  }, [
    isPovertyChoropleth,
    isPovertyMh,
    selectedFeature,
    baseMapId,
    quizMode,
    showLabels,
    zoom,
    onSelectFeature,
  ]);

  // Render Major Cities (zoom-aware, distinct from thematic pins; hidden on Poverty heatmap)
  useEffect(() => {
    const layer = citiesLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showCities || quizMode || isPovertyChoropleth) return;

    const scopedCities = MAJOR_CITIES.filter((c) =>
      scope === 'maharashtra' ? c.scope === 'maharashtra' : c.scope === 'india'
    );

    scopedCities.forEach((city) => {
      // Progressive zoom reveal like Google Maps
      const minZoom = city.tier === 1 ? 4 : city.tier === 2 ? 6 : 7;
      if (zoom < minZoom) return;

      const showCityLabel =
        (city.tier === 1 && zoom >= 5) ||
        (city.tier === 2 && zoom >= 6) ||
        (city.tier === 3 && zoom >= 7);

      const dotClass = city.tier === 1 ? 'city-dot tier-1' : 'city-dot';
      const icon = L.divIcon({
        className: 'city-marker-wrap',
        html: `<span class="${dotClass}"></span>${
          showCityLabel ? `<span class="city-name">${city.name}</span>` : ''
        }`,
        iconSize: [0, 0],
      });

      L.marker([city.lat, city.lng], {
        icon,
        interactive: false,
        zIndexOffset: -200,
      }).addTo(layer);
    });
  }, [showCities, scope, zoom, quizMode, isPovertyChoropleth]);

  // Adjust view when scope changes or Recenter is tapped
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (scope === 'india') {
      map.flyToBounds(
        [
          [6.5, 68.0],
          [37.0, 97.5],
        ],
        { padding: [24, 24], duration: 0.7 }
      );
    } else if (scope === 'maharashtra') {
      map.flyToBounds(
        [
          [15.6, 72.6],
          [22.1, 80.9],
        ],
        { padding: [24, 24], duration: 0.7 }
      );
    } else if (scope === 'world') {
      map.flyTo([15.0, 20.0], 2, { duration: 0.7 });
    } else {
      map.flyToBounds(
        [
          [6.5, 68.0],
          [37.0, 97.5],
        ],
        { padding: [24, 24], duration: 0.7 }
      );
    }
  }, [scope, recenterSignal]);

  // Render markers with Focus Mode & Smart Zoom-Aware Labels
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    // India & Maharashtra Poverty views render as shaded choropleth regions (no pins)
    if (isPovertyChoropleth) return;

    const hasFocus = Boolean(selectedFeature) && !quizMode;
    // Google-Maps-style zoom threshold: hide dense permanent labels when zoomed out
    const showPermanentAtZoom = zoom >= 7 || (zoom >= 6 && features.length <= 20);
    const isExpandedZoom = zoom >= 8;

    features.forEach((item) => {
      const cat = CATEGORY_MAP[item.category];
      const color = item.color || cat?.color || '#2563eb';
      const isSelected = selectedFeature?.id === item.id;
      const isDimmed = hasFocus && !isSelected;

      const size = isSelected ? 38 : zoom <= 4 ? 24 : 30;
      const iconSize = isSelected ? 20 : zoom <= 4 ? 13 : 16;
      const svgMarkup = getCategorySvgString(quizMode ? 'quiz' : item.category, iconSize);

      const icon = L.divIcon({
        className: '',
        html: `<div class="custom-pin ${item.isLiveOsm ? 'live-osm' : ''} ${
          isSelected ? 'selected' : ''
        } ${isDimmed ? 'dimmed' : ''}" style="background:${color};width:${size}px;height:${size}px;">${svgMarkup}</div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker([item.lat, item.lng], {
        icon,
        zIndexOffset: isSelected ? 1000 : 0,
      });

      if (!quizMode) {
        const shouldShowPermanent =
          showLabels && (isSelected || (!hasFocus && showPermanentAtZoom));

        if (shouldShowPermanent) {
          const labelText = isExpandedZoom || isSelected ? item.name : formatMapLabel(item.name);
          marker.bindTooltip(labelText, {
            permanent: true,
            direction: 'bottom',
            offset: [0, size / 2 + 2],
            className: `poi-label ${isExpandedZoom || isSelected ? 'expanded' : ''}`,
          });
        } else {
          marker.bindTooltip(
            `<strong>${item.name}</strong><br/><span style="font-size:11px;color:#475569">${item.stateOrCountry}</span>`,
            { direction: 'top', offset: [0, -12] }
          );
        }
      }

      marker.on('click', () => {
        onSelectFeature(item);
      });

      marker.addTo(layer);
    });
  }, [features, isPovertyChoropleth, selectedFeature, quizMode, showLabels, zoom, onSelectFeature]);

  // Fly to selected feature when selected from search or hint
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedFeature || quizMode) return;
    const currentZoom = map.getZoom();
    const minZoom = selectedFeature.isChoroplethRegion
      ? scope === 'maharashtra'
        ? 7
        : 5
      : 6;
    map.flyTo([selectedFeature.lat, selectedFeature.lng], Math.max(currentZoom, minZoom), {
      duration: 0.6,
    });
  }, [selectedFeature, quizMode, scope]);

  return <div ref={containerRef} className="leaflet-container" />;
}
