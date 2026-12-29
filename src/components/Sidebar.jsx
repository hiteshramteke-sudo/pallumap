import { useRef, useState } from 'react';
import { Compass, Globe, Layers, X, Radio, Trash2 } from 'lucide-react';
import { BASE_MAPS, CATEGORIES } from '../data/categories';
import { LIVE_LAYERS } from '../services/overpass';
import CategoryIcon from './CategoryIcon';

const GROUPS = ['Water & Energy', 'Minerals', 'Ecology', 'Infrastructure & Relief'];
const BASEMAP_SWATCHES = {
  clean_atlas: 'linear-gradient(135deg, #f8fafc, #cbd5e1)',
  terrain: 'linear-gradient(135deg, #d9e6c3, #a3b18a)',
  satellite: 'linear-gradient(135deg, #1e3a5f, #2d6a4f)',
  dark: 'linear-gradient(135deg, #0f172a, #334155)',
  osm: 'linear-gradient(135deg, #fef08a, #93c5fd)',
};

export default function Sidebar({
  open,
  onClose,
  scope,
  onScopeChange,
  showStates,
  onToggleStates,
  showDistricts,
  onToggleDistricts,
  showRivers,
  onToggleRivers,
  showCities,
  onToggleCities,
  selectedCategories,
  onToggleCategory,
  onSetCategories,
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
    if (sheetDragY > 75) {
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
            <div className="brand">
              <div className="brand-icon">
                <Compass size={19} />
              </div>
              <div>
                <h1>PalluMap</h1>
                <p>Competitive Studies & GK Atlas</p>
              </div>
            </div>
            <button className="icon-btn" onClick={onClose} title="Close filters">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="sidebar-scroll">
          {/* Scope */}
          <div>
            <div className="section-title">
              <span>Region Scope</span>
              <Globe size={13} />
            </div>
            <div className="segmented segmented-2x2">
              {[
                { id: 'all', label: 'All' },
                { id: 'india', label: 'India' },
                { id: 'maharashtra', label: 'Maharashtra (MPSC)' },
                { id: 'world', label: 'World' },
              ].map((s) => (
                <button
                  key={s.id}
                  className={scope === s.id ? 'active' : ''}
                  onClick={() => onScopeChange(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Base Map Grid */}
          <div>
            <div className="section-title">
              <span>Map Style</span>
              <Layers size={13} />
            </div>
            <div className="basemap-grid">
              {BASE_MAPS.map((b) => (
                <button
                  key={b.id}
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

          {/* Geographic Overlays */}
          <div>
            <div className="section-title">
              <span>Boundaries, Rivers & Cities</span>
            </div>
            <div className="filter-list">
              <label className={`filter-item ${showStates ? 'checked' : ''}`}>
                <span className="filter-left">
                  <input
                    type="checkbox"
                    checked={showStates}
                    onChange={onToggleStates}
                  />
                  <span
                    className="quick-chip-dot"
                    style={{ background: '#b45309', width: 12, height: 12 }}
                  />
                  <span>India State & UT Boundaries</span>
                </span>
              </label>
              <label className={`filter-item ${showDistricts ? 'checked' : ''}`}>
                <span className="filter-left">
                  <input
                    type="checkbox"
                    checked={showDistricts}
                    onChange={onToggleDistricts}
                  />
                  <span
                    className="quick-chip-dot"
                    style={{ background: '#6366f1', width: 12, height: 12 }}
                  />
                  <span>Maharashtra Districts & Names</span>
                </span>
              </label>
              <label className={`filter-item ${showRivers ? 'checked' : ''}`}>
                <span className="filter-left">
                  <input
                    type="checkbox"
                    checked={showRivers}
                    onChange={onToggleRivers}
                  />
                  <span
                    className="quick-chip-dot"
                    style={{ background: '#0284c7', width: 12, height: 12 }}
                  />
                  <span>Major Rivers</span>
                </span>
              </label>
              <label className={`filter-item ${showCities ? 'checked' : ''}`}>
                <span className="filter-left">
                  <input
                    type="checkbox"
                    checked={showCities}
                    onChange={onToggleCities}
                  />
                  <span
                    className="quick-chip-dot"
                    style={{ background: '#0f172a', width: 12, height: 12 }}
                  />
                  <span>Major Cities</span>
                </span>
              </label>
            </div>
          </div>

          {/* Thematic Layers */}
          <div>
            <div className="section-title">
              <span>Thematic Layers</span>
              <span style={{ display: 'flex', gap: '8px' }}>
                <button
                  className="link-btn"
                  onClick={() => onSetCategories(CATEGORIES.map((c) => c.id))}
                >
                  All
                </button>
                <button className="link-btn" onClick={() => onSetCategories([])}>
                  None
                </button>
              </span>
            </div>

            {GROUPS.map((group) => {
              const items = CATEGORIES.filter((c) => c.group === group);
              return (
                <div key={group} className="group-block">
                  <div className="group-label">{group}</div>
                  <div className="filter-list">
                    {items.map((cat) => {
                      const checked = selectedCategories.includes(cat.id);
                      return (
                        <label
                          key={cat.id}
                          className={`filter-item ${checked ? 'checked' : ''}`}
                        >
                          <span className="filter-left">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => onToggleCategory(cat.id)}
                            />
                            <span
                              className="cat-icon-badge"
                              style={{ background: cat.color }}
                              title={cat.label}
                            >
                              <CategoryIcon categoryId={cat.id} size={14} />
                            </span>
                            <span>{cat.label}</span>
                          </span>
                          <span className="count-pill">{categoryCounts[cat.id] || 0}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live OpenStreetMap Overpass API */}
          <div>
            <div className="section-title">
              <span>Live Public OSM Data</span>
              <Radio size={13} />
            </div>
            <div className="live-osm-box">
              <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.4 }}>
                Zoom into any area and fetch live public features from OpenStreetMap:
              </div>
              {LIVE_LAYERS.map((layer) => (
                <button
                  key={layer.id}
                  className="live-osm-btn"
                  disabled={loadingLiveId === layer.id}
                  onClick={() => onFetchLiveOsm(layer)}
                >
                  <span>
                    {loadingLiveId === layer.id ? 'Fetching...' : `+ ${layer.label}`}
                  </span>
                  <span className="cat-icon-badge" style={{ background: layer.color }}>
                    <CategoryIcon categoryId={layer.id} size={14} />
                  </span>
                </button>
              ))}
              {liveCount > 0 && (
                <button
                  className="live-osm-btn"
                  style={{ color: '#dc2626', borderColor: '#fecaca' }}
                  onClick={onClearLiveOsm}
                >
                  <span>Clear {liveCount} Live OSM Markers</span>
                  <Trash2 size={14} />
                </button>
              )}
              {liveError && (
                <div style={{ fontSize: '12px', color: '#dc2626' }}>{liveError}</div>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
