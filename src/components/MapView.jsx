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

export default function MapView({
  features,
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
  const districtsLayerRef = useRef(null);
  const districtLabelsLayerRef = useRef(null);
  const riversLayerRef = useRef(null);
  const citiesLayerRef = useRef(null);
  const markersLayerRef = useRef(null);
  const [zoom, setZoom] = useState(5);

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
    districtsLayerRef.current = districtsLayer;
    districtLabelsLayerRef.current = districtLabelsLayer;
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
          fillColor: '#6366f1',
          fillOpacity: 0.015,
        });
        districtsLayerRef.current.bringToFront();
      }
      if (riversLayerRef.current && map.hasLayer(riversLayerRef.current)) {
        riversLayerRef.current.bringToFront();
      }
    }
  }, [baseMapId]);

  // Toggle State Boundaries & Rivers overlays
  useEffect(() => {
    const map = mapRef.current;
    const statesLayer = statesLayerRef.current;
    if (!map || !statesLayer) return;
    if (showStates) {
      if (!map.hasLayer(statesLayer)) statesLayer.addTo(map);
    } else if (map.hasLayer(statesLayer)) {
      map.removeLayer(statesLayer);
    }
  }, [showStates]);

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

    // Show district name watermarks only when zoomed in (zoom >= 7) & not in Quiz Mode
    if (!quizMode && zoom >= 7) {
      districtsLayer.eachLayer((layer) => {
        const name = layer.feature?.properties?.name;
        if (!name || !layer.getBounds) return;
        const center = layer.getBounds().getCenter();
        L.marker(center, {
          interactive: false,
          icon: L.divIcon({
            className: 'district-name-label',
            html: `<span>${name}</span>`,
            iconSize: [0, 0],
          }),
        }).addTo(labelsLayer);
      });
      if (!map.hasLayer(labelsLayer)) labelsLayer.addTo(map);
    } else if (map.hasLayer(labelsLayer)) {
      map.removeLayer(labelsLayer);
    }
  }, [zoom, quizMode]);

  // Render Major Cities (zoom-aware, distinct from thematic pins)
  useEffect(() => {
    const layer = citiesLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showCities || quizMode) return;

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
  }, [showCities, scope, zoom, quizMode]);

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
  }, [features, selectedFeature, quizMode, showLabels, zoom, onSelectFeature]);

  // Fly to selected feature when selected from search or hint
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedFeature || quizMode) return;
    const currentZoom = map.getZoom();
    map.flyTo([selectedFeature.lat, selectedFeature.lng], Math.max(currentZoom, 6), {
      duration: 0.6,
    });
  }, [selectedFeature, quizMode]);

  return <div ref={containerRef} className="leaflet-container" />;
}
