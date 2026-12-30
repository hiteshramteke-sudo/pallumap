import { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Globe,
  Layers,
  LayoutGrid,
  Radio,
  Trash2,
  X,
} from 'lucide-react';
import { BASE_MAPS, CATEGORIES } from '../data/categories';
import { LIVE_LAYERS } from '../services/overpass';
import CategoryIcon from './CategoryIcon';

const GROUPS = [
  'Water & Energy',
  'Economy & Trade',
  'Minerals',
  'Ecology',
  'Infrastructure & Relief',
];
const BASEMAP_SWATCHES = {
  clean_atlas: 'linear-gradient(135deg, #f8fafc, #cbd5e1)',
  terrain: 'linear-gradient(135deg, #d9e6c3, #a3b18a)',
  satellite: 'linear-gradient(135deg, #1e3a5f, #2d6a4f)',
  dark: 'linear-gradient(135deg, #0f172a, #334155)',
  osm: 'linear-gradient(135deg, #fef08a, #93c5fd)',
};

const SCOPES = [
  { id: 'india', label: 'India' },
  { id: 'maharashtra', label: 'MH' },
  { id: 'world', label: 'World' },
  { id: 'all', label: 'All' },
];

export default function Sidebar({
  open,
  activeTab,
  onTabChange,
  onClose,
  scope,
  onScopeChange,
  showStates,
  onToggleStates,
  showRivers,
  onToggleRivers,
  showCities,
  onToggleCities,
  showLabels,
  onToggleLabels,
  selectedCategory,
  onSelectCategory,
  categoryCounts,
  baseMapId,
  onBaseMapChange,
  onFetchLiveOsm,
  loadingLiveId,
  liveCount,
  onClearLiveOsm,
  liveError,
}) {
  const [sheetDragY, setSheetDragY] = useState(0);
  const [osmOpen, setOsmOpen] = useState(false);
  const startYRef = useRef(null);

  const onHeaderTouchStart = (e) => {
    startYRef.current = e.touches[0].clientY;
  };
  const onHeaderTouchMove = (e) => {
    if (startYRef.current == null) return;
    const dy = e.touches[0].clientY - startYRef.current;
    if (dy > 0) setSheetDragY(Math.min(dy, 240));
  };
  const onHeaderTouchEnd = () => {
    if (sheetDragY > 70) {
      setSheetDragY(0);
      startYRef.current = null;
      onClose();
      return;
    }
    setSheetDragY(0);
    startYRef.current = null;
  };

  return (
    <>
      <div
        className={`sheet-backdrop ${open ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`sidebar ${open ? 'open' : ''}`}
        style={
          sheetDragY > 0
            ? { transform: `translateY(${sheetDragY}px)`, transition: 'none' }
            : undefined
        }
      >
        <div
          className="sheet-drag-zone"
          onTouchStart={onHeaderTouchStart}
          onTouchMove={onHeaderTouchMove}
          onTouchEnd={onHeaderTouchEnd}
        >
          <div className="sheet-handle" />
          <div className="sidebar-header">
            <div className="sheet-tabs" role="tablist" aria-label="Sheet sections">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'views'}
                className={`sheet-tab ${activeTab === 'views' ? 'active' : ''}`}
                onClick={() => onTabChange('views')}
              >
                <LayoutGrid size={14} />
                <span>Views</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'map'}
                className={`sheet-tab ${activeTab === 'map' ? 'active' : ''}`}
                onClick={() => onTabChange('map')}
              >
                <Layers size={14} />
                <span>Map</span>
              </button>
            </div>
            <button
              className="compact-icon-btn"
              onClick={onClose}
              title="Close"
              aria-label="Close panel"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        <div className="sidebar-scroll">
          {activeTab === 'views' ? (
            <>
              {/* Compact 1-line Region switcher */}
              <div className="segmented segmented-4">
                {SCOPES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={scope === s.id ? 'active' : ''}
                    onClick={() => onScopeChange(s.id)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {/* Single-active 2-column Views grid */}
              {GROUPS.map((group) => {
                const items = CATEGORIES.filter((c) => c.group === group);
                return (
                  <div key={group} className="group-block">
                    <div className="group-label">{group}</div>
                    <div className="view-grid" role="radiogroup" aria-label={group}>
                      {items.map((cat) => {
                        const active = selectedCategory === cat.id;
                        const count = categoryCounts[cat.id] || 0;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            className={`view-card ${active ? 'active' : ''} ${
                              count === 0 ? 'empty' : ''
                            }`}
                            onClick={() => onSelectCategory(cat.id)}
                          >
                            <span
                              className="cat-icon-badge"
                              style={{ background: cat.color }}
                            >
                              <CategoryIcon categoryId={cat.id} size={13} />
                            </span>
                            <span className="view-card-text">
                              <span className="view-card-name">{cat.label}</span>
                            </span>
                            <span className="count-pill">{count}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </>
          ) : (
            <>
              {/* Region Scope */}
              <div>
                <div className="section-title">
                  <span>Region</span>
                  <Globe size={12} />
                </div>
                <div className="segmented segmented-4">
                  {SCOPES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={scope === s.id ? 'active' : ''}
                      onClick={() => onScopeChange(s.id)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Map Style */}
              <div>
                <div className="section-title">
                  <span>Map Style</span>
                  <Layers size={12} />
                </div>
                <div className="basemap-grid">
                  {BASE_MAPS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      className={`basemap-card ${baseMapId === b.id ? 'active' : ''}`}
                      onClick={() => onBaseMapChange(b.id)}
                    >
                      <span
                        className="basemap-swatch"
                        style={{ background: BASEMAP_SWATCHES[b.id] || '#e2e8f0' }}
                      />
                      <span>{b.label.split(' (')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Map Overlays (Compact 2x2 toggles — Districts always ON) */}
              <div>
                <div className="section-title">
                  <span>Overlays</span>
                </div>
                <div className="overlay-grid">
                  <button
                    type="button"
                    className={`overlay-pill ${showStates ? 'active' : ''}`}
                    onClick={onToggleStates}
                  >
                    <span className="quick-chip-dot" style={{ background: '#b45309' }} />
                    <span>States</span>
                  </button>
                  <button
                    type="button"
                    className={`overlay-pill ${showRivers ? 'active' : ''}`}
                    onClick={onToggleRivers}
                  >
                    <span className="quick-chip-dot" style={{ background: '#0284c7' }} />
                    <span>Rivers</span>
                  </button>
                  <button
                    type="button"
                    className={`overlay-pill ${showCities ? 'active' : ''}`}
                    onClick={onToggleCities}
                  >
                    <span className="quick-chip-dot" style={{ background: '#0f172a' }} />
                    <span>Cities</span>
                  </button>
                  <button
                    type="button"
                    className={`overlay-pill ${showLabels ? 'active' : ''}`}
                    onClick={onToggleLabels}
                  >
                    <span className="quick-chip-dot" style={{ background: '#2563eb' }} />
                    <span>Labels</span>
                  </button>
                </div>
              </div>

              {/* Collapsible Advanced Live OSM Data (closed by default) */}
              <div className="collapsible-block">
                <button
                  type="button"
                  className="collapsible-trigger"
                  onClick={() => setOsmOpen((o) => !o)}
                  aria-expanded={osmOpen}
                >
                  <span className="collapsible-title">
                    <Radio size={13} />
                    <span>Live OpenStreetMap Data</span>
                    {liveCount > 0 && <span className="hud-badge">{liveCount}</span>}
                  </span>
                  {osmOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                </button>

                {osmOpen && (
                  <div className="live-osm-box">
                    {LIVE_LAYERS.map((layer) => (
                      <button
                        key={layer.id}
                        type="button"
                        className="live-osm-btn"
                        disabled={loadingLiveId === layer.id}
                        onClick={() => onFetchLiveOsm(layer)}
                      >
                        <span>
                          {loadingLiveId === layer.id ? 'Fetching...' : `+ ${layer.label}`}
                        </span>
                        <span
                          className="cat-icon-badge"
                          style={{ background: layer.color }}
                        >
                          <CategoryIcon categoryId={layer.id} size={13} />
                        </span>
                      </button>
                    ))}
                    {liveCount > 0 && (
                      <button
                        type="button"
                        className="live-osm-btn"
                        style={{ color: '#dc2626', borderColor: '#fecaca' }}
                        onClick={onClearLiveOsm}
                      >
                        <span>Clear {liveCount} Live Markers</span>
                        <Trash2 size={14} />
                      </button>
                    )}
                    {liveError && (
                      <div style={{ fontSize: '12px', color: '#dc2626' }}>{liveError}</div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
