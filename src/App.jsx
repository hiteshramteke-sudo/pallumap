import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Crosshair,
  Eye,
  GraduationCap,
  Layers,
  LayoutGrid,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from './data/categories';
import { MAP_FEATURES } from './data/mapData';
import {
  INDIA_POVERTY_FEATURES,
  MH_POVERTY_FEATURES,
  POVERTY_LEGEND,
} from './data/povertyData';
import { fetchOverpassFeatures } from './services/overpass';
import MapView from './components/MapView';
import Sidebar from './components/Sidebar';
import DetailPanel from './components/DetailPanel';
import QuizBanner from './components/QuizBanner';
import CategoryIcon from './components/CategoryIcon';

function pickRandomTarget(pool, excludeId) {
  if (pool.length === 0) return null;
  const candidates = pool.length > 1 ? pool.filter((f) => f.id !== excludeId) : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function matchesScope(feature, scope) {
  if (scope === 'all') return feature.scope !== 'maharashtra';
  if (scope === 'india') return feature.scope === 'india';
  if (scope === 'maharashtra') {
    return (
      feature.scope === 'maharashtra' ||
      feature.stateOrCountry.toLowerCase().includes('maharashtra')
    );
  }
  return feature.scope === scope;
}

const SCOPE_OPTIONS = [
  { id: 'india', short: 'India', label: 'India' },
  { id: 'maharashtra', short: 'MH', label: 'Maharashtra (MPSC)' },
  { id: 'world', short: 'World', label: 'World' },
  { id: 'all', short: 'All', label: 'All Regions' },
];
const SCOPE_LABELS = {
  india: 'India',
  maharashtra: 'MH',
  world: 'World',
  all: 'All',
};

export default function App() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState('views');
  const [scopeMenuOpen, setScopeMenuOpen] = useState(false);
  const [hudHidden, setHudHidden] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [scope, setScope] = useState('india');
  const [recenterSignal, setRecenterSignal] = useState(0);
  const [showStates, setShowStates] = useState(true);
  const [showRivers, setShowRivers] = useState(true);
  const [showCities, setShowCities] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0].id);
  const [baseMapId, setBaseMapId] = useState('clean_atlas');
  const [selectedFeature, setSelectedFeature] = useState(null);

  // Live OpenStreetMap Overpass state
  const [liveFeatures, setLiveFeatures] = useState([]);
  const [loadingLiveId, setLoadingLiveId] = useState(null);
  const [liveError, setLiveError] = useState('');
  const leafletMapRef = useRef(null);
  const searchInputRef = useRef(null);

  // Quiz mode state
  const [quizMode, setQuizMode] = useState(false);
  const [quizTarget, setQuizTarget] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAttempts, setQuizAttempts] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState(null);

  // Keep latest UI flags in a ref so MapView's click listener stays stable
  const mapClickStateRef = useRef({});
  useEffect(() => {
    mapClickStateRef.current = {
      selectedFeature,
      searchOpen,
      drawerOpen,
      scopeMenuOpen,
      quizMode,
    };
  }, [selectedFeature, searchOpen, drawerOpen, scopeMenuOpen, quizMode]);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  const handleMapReady = useCallback((map) => {
    leafletMapRef.current = map;
  }, []);

  const scopedPovertyFeatures = useMemo(() => {
    if (scope === 'maharashtra') return MH_POVERTY_FEATURES;
    if (scope === 'world') return MAP_FEATURES.filter((f) => f.category === 'poverty' && f.scope === 'world');
    return INDIA_POVERTY_FEATURES;
  }, [scope]);

  const categoryCounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const counts = {};
    const matchesQuery = (f) =>
      !q ||
      `${f.name} ${f.stateOrCountry} ${f.subInfo || ''} ${f.examFacts || ''}`
        .toLowerCase()
        .includes(q);

    MAP_FEATURES.forEach((f) => {
      if (f.category === 'poverty') return;
      if (!matchesScope(f, scope)) return;
      if (!matchesQuery(f)) return;
      counts[f.category] = (counts[f.category] || 0) + 1;
    });

    counts.poverty = scopedPovertyFeatures.filter(matchesQuery).length;
    return counts;
  }, [scope, search, scopedPovertyFeatures]);

  const filteredCurated = useMemo(() => {
    const q = search.trim().toLowerCase();
    const pool =
      selectedCategory === 'poverty'
        ? scopedPovertyFeatures
        : MAP_FEATURES.filter(
            (f) => matchesScope(f, scope) && f.category === selectedCategory
          );

    return pool.filter((f) => {
      if (
        q &&
        !`${f.name} ${f.stateOrCountry} ${f.subInfo || ''} ${f.examFacts || ''}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [scope, selectedCategory, search, scopedPovertyFeatures]);

  const searchSuggestions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q || !searchOpen) return [];
    const combined = [...MAP_FEATURES, ...INDIA_POVERTY_FEATURES, ...MH_POVERTY_FEATURES];
    return combined
      .filter((f) =>
        `${f.name} ${f.stateOrCountry} ${f.subInfo || ''}`.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [search, searchOpen]);

  const displayedFeatures = useMemo(() => {
    if (quizMode) return filteredCurated;
    return [...filteredCurated, ...liveFeatures];
  }, [filteredCurated, liveFeatures, quizMode]);

  const openDrawer = useCallback((tab) => {
    setHudHidden(false);
    setSearchOpen(false);
    setScopeMenuOpen(false);
    setDrawerTab(tab);
    setDrawerOpen(true);
  }, []);

  const handleSelectCategory = useCallback((catId) => {
    setSelectedCategory(catId);
    setSelectedFeature(null);
    setDrawerOpen(false);
  }, []);

  const handleScopeChange = useCallback(
    (nextScope) => {
      setScope(nextScope);
      setSelectedFeature(null);
      if (selectedCategory === 'poverty') return;
      const hasInCurrent = MAP_FEATURES.some(
        (f) => matchesScope(f, nextScope) && f.category === selectedCategory
      );
      if (!hasInCurrent) {
        const firstAvailable = CATEGORIES.find(
          (c) =>
            c.id === 'poverty' ||
            MAP_FEATURES.some((f) => matchesScope(f, nextScope) && f.category === c.id)
        );
        if (firstAvailable) setSelectedCategory(firstAvailable.id);
      }
    },
    [selectedCategory]
  );

  const handleMapClick = useCallback(() => {
    const {
      selectedFeature: activeFeature,
      searchOpen: isSearchOpen,
      drawerOpen: isDrawerOpen,
      scopeMenuOpen: isScopeMenuOpen,
      quizMode: isQuiz,
    } = mapClickStateRef.current;

    if (isScopeMenuOpen) {
      setScopeMenuOpen(false);
      return;
    }
    if (isSearchOpen) {
      setSearchOpen(false);
      return;
    }
    if (activeFeature) {
      setSelectedFeature(null);
      return;
    }
    if (!isQuiz && !isDrawerOpen) {
      setHudHidden((h) => !h);
    }
  }, []);

  const handleSelectSuggestion = (feature) => {
    if (!matchesScope(feature, scope)) {
      setScope(feature.scope === 'maharashtra' ? 'maharashtra' : feature.scope);
    }
    setSelectedCategory(feature.category);
    setSelectedFeature(feature);
    setSearch('');
    setSearchOpen(false);
    setScopeMenuOpen(false);
    setHudHidden(false);
  };

  const handleFetchLiveOsm = async (layerConfig) => {
    const map = leafletMapRef.current;
    if (!map) return;
    setLiveError('');
    setLoadingLiveId(layerConfig.id);
    try {
      const items = await fetchOverpassFeatures(layerConfig, map.getBounds());
      setLiveFeatures((prev) => {
        const existingIds = new Set(prev.map((p) => p.id));
        const merged = [...prev];
        items.forEach((item) => {
          if (!existingIds.has(item.id)) merged.push(item);
        });
        return merged;
      });
      if (items.length === 0) {
        setLiveError(`No ${layerConfig.label} found in current view. Try zooming in.`);
      }
    } catch (err) {
      setLiveError(`Overpass API error: ${err.message}. Try zooming in or retrying.`);
    } finally {
      setLoadingLiveId(null);
    }
  };

  const startQuiz = () => {
    if (filteredCurated.length === 0) return;
    setSelectedFeature(null);
    setDrawerOpen(false);
    setSearchOpen(false);
    setScopeMenuOpen(false);
    setHudHidden(false);
    setQuizMode(true);
    setQuizScore(0);
    setQuizAttempts(0);
    setQuizFeedback(null);
    setQuizTarget(pickRandomTarget(filteredCurated, null));
  };

  const exitQuiz = () => {
    setQuizMode(false);
    setQuizTarget(null);
    setQuizFeedback(null);
  };

  const handleSelectFeature = useCallback(
    (feature) => {
      setSearchOpen(false);
      setScopeMenuOpen(false);
      setHudHidden(false);
      if (!quizMode) {
        setSelectedFeature(feature);
        return;
      }
      if (!quizTarget) return;

      setQuizAttempts((a) => a + 1);
      if (feature.id === quizTarget.id) {
        setQuizScore((s) => s + 1);
        setQuizFeedback({ type: 'correct', text: 'Correct!' });
        setTimeout(() => {
          setQuizFeedback(null);
          setQuizTarget((prev) => pickRandomTarget(filteredCurated, prev?.id));
        }, 900);
      } else {
        setQuizFeedback({
          type: 'wrong',
          text: `That was ${feature.name}`,
        });
      }
    },
    [quizMode, quizTarget, filteredCurated]
  );

  const handleQuizHint = () => {
    if (!quizTarget) return;
    setQuizFeedback({
      type: 'correct',
      text: `Hint: ${quizTarget.stateOrCountry}`,
    });
  };

  const handleQuizSkip = () => {
    setQuizFeedback(null);
    setQuizTarget((prev) => pickRandomTarget(filteredCurated, prev?.id));
  };

  const selectedIndex = useMemo(() => {
    if (!selectedFeature) return -1;
    return displayedFeatures.findIndex((f) => f.id === selectedFeature.id);
  }, [selectedFeature, displayedFeatures]);

  const handlePrevFeature = () => {
    if (displayedFeatures.length < 2 || selectedIndex < 0) return;
    const prevIdx = (selectedIndex - 1 + displayedFeatures.length) % displayedFeatures.length;
    setSelectedFeature(displayedFeatures[prevIdx]);
  };

  const handleNextFeature = () => {
    if (displayedFeatures.length < 2 || selectedIndex < 0) return;
    const nextIdx = (selectedIndex + 1) % displayedFeatures.length;
    setSelectedFeature(displayedFeatures[nextIdx]);
  };

  const handleResetFilters = () => {
    setSearch('');
    const firstAvailable = CATEGORIES.find((c) =>
      MAP_FEATURES.some((f) => matchesScope(f, scope) && f.category === c.id)
    );
    setSelectedCategory(firstAvailable ? firstAvailable.id : CATEGORIES[0].id);
  };

  const activeCategory = CATEGORY_MAP[selectedCategory] || CATEGORIES[0];
  const isFiltered = Boolean(search.trim());
  const hideChrome =
    hudHidden && !quizMode && !selectedFeature && !drawerOpen && !searchOpen && !scopeMenuOpen;

  return (
    <div className={`app-shell ${baseMapId === 'dark' ? 'theme-dark' : ''}`}>
      <Sidebar
        open={drawerOpen}
        activeTab={drawerTab}
        onTabChange={setDrawerTab}
        onClose={() => setDrawerOpen(false)}
        scope={scope}
        onScopeChange={handleScopeChange}
        showStates={showStates}
        onToggleStates={() => setShowStates((s) => !s)}
        showRivers={showRivers}
        onToggleRivers={() => setShowRivers((r) => !r)}
        showCities={showCities}
        onToggleCities={() => setShowCities((c) => !c)}
        showLabels={showLabels}
        onToggleLabels={() => setShowLabels((l) => !l)}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        categoryCounts={categoryCounts}
        baseMapId={baseMapId}
        onBaseMapChange={setBaseMapId}
        onFetchLiveOsm={handleFetchLiveOsm}
        loadingLiveId={loadingLiveId}
        liveCount={liveFeatures.length}
        onClearLiveOsm={() => setLiveFeatures([])}
        liveError={liveError}
      />

      <main className="map-stage">
        <div className={`top-hud ${hideChrome ? 'hud-hidden' : ''}`}>
          {quizMode ? (
            <QuizBanner
              target={quizTarget}
              score={quizScore}
              attempts={quizAttempts}
              feedback={quizFeedback}
              onHint={handleQuizHint}
              onSkip={handleQuizSkip}
              onExit={exitQuiz}
            />
          ) : searchOpen ? (
            <div className="hud-row">
              <div className="search-wrap">
                <div className="hud-search-pill">
                  <Search size={16} color="#64748b" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search dams, minerals, parks, peaks..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <button
                    className="compact-icon-btn"
                    onClick={() => {
                      if (search) {
                        setSearch('');
                      } else {
                        setSearchOpen(false);
                      }
                    }}
                    title={search ? 'Clear search' : 'Close search'}
                    aria-label={search ? 'Clear search' : 'Close search'}
                  >
                    <X size={16} />
                  </button>
                </div>

                {searchSuggestions.length > 0 && (
                  <div className="search-results">
                    {searchSuggestions.map((item) => {
                      const cat = CATEGORY_MAP[item.category];
                      return (
                        <button
                          key={item.id}
                          className="search-result-item"
                          onClick={() => handleSelectSuggestion(item)}
                        >
                          <span
                            className="cat-icon-badge"
                            style={{ background: cat?.color || '#2563eb' }}
                          >
                            <CategoryIcon categoryId={item.category} size={13} />
                          </span>
                          <span className="search-result-text">
                            <strong>{item.name}</strong>
                            <span>{item.stateOrCountry}</span>
                          </span>
                          <MapPin size={14} color="#94a3b8" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="hud-row hud-row-minimal">
              {/* Single compact active-view pill */}
              <button
                className="active-view-pill"
                onClick={() => openDrawer('views')}
                title="Switch active map view"
              >
                <span
                  className="active-view-dot"
                  style={{ background: activeCategory.color }}
                >
                  <CategoryIcon categoryId={activeCategory.id} size={12} />
                </span>
                <span className="active-view-label">{activeCategory.label}</span>
                <span className="hud-badge">{displayedFeatures.length}</span>
                <ChevronDown size={14} className="muted-icon" />
              </button>

              <div className="hud-right-actions">
                <button
                  className="floating-icon-pill"
                  onClick={() => {
                    setScopeMenuOpen(false);
                    setSearchOpen(true);
                  }}
                  title="Search places"
                  aria-label="Search places"
                >
                  <Search size={17} />
                </button>

                {/* Desktop-only Map Settings & Quiz triggers (Mobile uses thumb dock) */}
                <button
                  className="floating-pill-btn desktop-only"
                  onClick={() => openDrawer('map')}
                  title="Map style & overlays"
                >
                  <SlidersHorizontal size={15} />
                  <span>Map</span>
                </button>

                <button
                  className="floating-pill-btn quiz-btn-trigger desktop-only"
                  onClick={startQuiz}
                  disabled={filteredCurated.length === 0}
                  title="Blind Map Quiz"
                >
                  <GraduationCap size={15} />
                  <span>Quiz</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <MapView
          features={displayedFeatures}
          selectedCategory={selectedCategory}
          baseMapId={baseMapId}
          scope={scope}
          recenterSignal={recenterSignal}
          showStates={showStates}
          showRivers={showRivers}
          showCities={showCities}
          showLabels={showLabels}
          selectedFeature={selectedFeature}
          onSelectFeature={handleSelectFeature}
          onClearSelection={handleMapClick}
          quizMode={quizMode}
          onMapReady={handleMapReady}
        />

        {!quizMode && (
          <DetailPanel
            feature={selectedFeature}
            currentIndex={selectedIndex}
            totalCount={displayedFeatures.length}
            onPrev={handlePrevFeature}
            onNext={handleNextFeature}
            onClose={() => setSelectedFeature(null)}
          />
        )}

        {/* Smart Empty-State Card */}
        {!quizMode && displayedFeatures.length === 0 && (
          <div className="empty-state-card">
            <strong>No places match your current filter</strong>
            <span>
              Try resetting search or switching region from {SCOPE_LABELS[scope]}.
            </span>
            <button className="empty-reset-btn" onClick={handleResetFilters}>
              Reset Filter
            </button>
          </div>
        )}

        {/* Active Search Pill */}
        {!quizMode && !selectedFeature && isFiltered && displayedFeatures.length > 0 && (
          <div className="active-filter-pill">
            <span>
              &ldquo;{search.trim()}&rdquo; • {displayedFeatures.length}
            </span>
            <button onClick={() => setSearch('')}>Clear</button>
          </div>
        )}

        {/* Compact Poverty Choropleth Legend */}
        {!quizMode &&
          !selectedFeature &&
          !hideChrome &&
          selectedCategory === 'poverty' &&
          scope !== 'world' && (
            <div className="poverty-legend" aria-label="Multidimensional Poverty Index scale">
              <span className="poverty-legend-title">MPI %</span>
              <div className="poverty-legend-items">
                {POVERTY_LEGEND.map((item) => (
                  <span key={item.label} className="poverty-legend-item" title={item.title}>
                    <span
                      className="poverty-swatch"
                      style={{ background: item.color }}
                    />
                    <span>{item.label}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

        {/* Floating Recenter button (compact, tucked above bottom dock) */}
        {!quizMode && !selectedFeature && !hideChrome && (
          <button
            className="recenter-fab"
            onClick={() => setRecenterSignal((n) => n + 1)}
            title="Recenter map"
            aria-label="Recenter map"
          >
            <Crosshair size={17} />
          </button>
        )}

        {/* Subtle restore pill when user taps map for full-screen mode */}
        {hideChrome && (
          <button
            className="fullscreen-restore-pill"
            onClick={() => setHudHidden(false)}
            aria-label="Show map controls"
          >
            <Eye size={14} />
            <span>Controls</span>
          </button>
        )}

        {/* Slim Mobile Thumb-Zone Bottom Dock */}
        {!quizMode && !selectedFeature && (
          <nav
            className={`mobile-bottom-dock ${hideChrome ? 'dock-hidden' : ''}`}
            aria-label="Primary map controls"
          >
            <button
              className={`dock-item ${drawerOpen && drawerTab === 'views' ? 'active' : ''}`}
              onClick={() =>
                drawerOpen && drawerTab === 'views'
                  ? setDrawerOpen(false)
                  : openDrawer('views')
              }
            >
              <LayoutGrid size={18} />
              <span>Views</span>
            </button>

            <div className="dock-dropup-wrap">
              {scopeMenuOpen && (
                <div className="dock-dropup-menu" role="menu" aria-label="Select region view">
                  {SCOPE_OPTIONS.map((opt) => {
                    const active = scope === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={active}
                        className={`dock-dropup-item ${active ? 'active' : ''}`}
                        onClick={() => {
                          handleScopeChange(opt.id);
                          setScopeMenuOpen(false);
                        }}
                      >
                        <span>{opt.label}</span>
                        {active && <Check size={14} />}
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                className={`dock-item ${scopeMenuOpen ? 'active' : ''}`}
                onClick={() => {
                  setDrawerOpen(false);
                  setSearchOpen(false);
                  setScopeMenuOpen((o) => !o);
                }}
                aria-haspopup="menu"
                aria-expanded={scopeMenuOpen}
              >
                <span className="dock-scope-icon">
                  <Compass size={18} />
                  <ChevronUp
                    size={11}
                    className={`dock-caret ${scopeMenuOpen ? 'open' : ''}`}
                  />
                </span>
                <span>{SCOPE_LABELS[scope]}</span>
              </button>
            </div>

            <button
              className={`dock-item ${drawerOpen && drawerTab === 'map' ? 'active' : ''}`}
              onClick={() =>
                drawerOpen && drawerTab === 'map'
                  ? setDrawerOpen(false)
                  : openDrawer('map')
              }
            >
              <Layers size={18} />
              <span>Map</span>
            </button>

            <button
              className="dock-item dock-quiz"
              onClick={startQuiz}
              disabled={filteredCurated.length === 0}
            >
              <GraduationCap size={18} />
              <span>Quiz</span>
            </button>
          </nav>
        )}
      </main>
    </div>
  );
}
