import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Crosshair,
  GraduationCap,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, PRESETS } from './data/categories';
import { MAP_FEATURES } from './data/mapData';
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

const SCOPE_ORDER = ['india', 'maharashtra', 'world', 'all'];
const SCOPE_LABELS = {
  india: 'India',
  maharashtra: 'MH (MPSC)',
  world: 'World',
  all: 'All',
};

export default function App() {
  const [drawerOpen, setDrawerOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [search, setSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [scope, setScope] = useState('india');
  const [recenterSignal, setRecenterSignal] = useState(0);
  const [showStates, setShowStates] = useState(true);
  const [showDistricts, setShowDistricts] = useState(true);
  const [showRivers, setShowRivers] = useState(true);
  const [showCities, setShowCities] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedCategories, setSelectedCategories] = useState(() =>
    CATEGORIES.map((c) => c.id)
  );
  const [baseMapId, setBaseMapId] = useState('clean_atlas');
  const [selectedFeature, setSelectedFeature] = useState(null);

  // Live OpenStreetMap Overpass state
  const [liveFeatures, setLiveFeatures] = useState([]);
  const [loadingLiveId, setLoadingLiveId] = useState(null);
  const [liveError, setLiveError] = useState('');
  const leafletMapRef = useRef(null);

  // Quiz mode state
  const [quizMode, setQuizMode] = useState(false);
  const [quizTarget, setQuizTarget] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAttempts, setQuizAttempts] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState(null);

  const handleMapReady = useCallback((map) => {
    leafletMapRef.current = map;
  }, []);

  const categoryCounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const counts = {};
    MAP_FEATURES.forEach((f) => {
      if (!matchesScope(f, scope)) return;
      if (
        q &&
        !`${f.name} ${f.stateOrCountry} ${f.subInfo || ''} ${f.examFacts || ''}`
          .toLowerCase()
          .includes(q)
      ) {
        return;
      }
      counts[f.category] = (counts[f.category] || 0) + 1;
    });
    return counts;
  }, [scope, search]);

  const filteredCurated = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MAP_FEATURES.filter((f) => {
      if (!matchesScope(f, scope)) return false;
      if (!selectedCategories.includes(f.category)) return false;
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
  }, [scope, selectedCategories, search]);

  const searchSuggestions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q || !searchFocused) return [];
    return MAP_FEATURES.filter((f) =>
      `${f.name} ${f.stateOrCountry} ${f.subInfo || ''}`.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [search, searchFocused]);

  const displayedFeatures = useMemo(() => {
    if (quizMode) return filteredCurated;
    return [...filteredCurated, ...liveFeatures];
  }, [filteredCurated, liveFeatures, quizMode]);

  const handleToggleCategory = (catId) => {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const isAllSelected = selectedCategories.length === CATEGORIES.length;

  const isPresetActive = (cats) =>
    cats.length === selectedCategories.length &&
    cats.every((c) => selectedCategories.includes(c));

  const handleClearSelection = useCallback(() => {
    setSelectedFeature(null);
    setSearchFocused(false);
  }, []);

  const handleSelectSuggestion = (feature) => {
    if (!matchesScope(feature, scope)) {
      setScope(feature.scope === 'maharashtra' ? 'maharashtra' : feature.scope);
    }
    if (!selectedCategories.includes(feature.category)) {
      setSelectedCategories((prev) => [...prev, feature.category]);
    }
    setSelectedFeature(feature);
    setSearch('');
    setSearchFocused(false);
  };

  const cycleScope = () => {
    setScope((curr) => {
      const idx = SCOPE_ORDER.indexOf(curr);
      return SCOPE_ORDER[(idx + 1) % SCOPE_ORDER.length];
    });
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
    setSearchFocused(false);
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
      setSearchFocused(false);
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
    setSelectedCategories(CATEGORIES.map((c) => c.id));
  };

  const isFiltered = !isAllSelected || Boolean(search.trim());

  return (
    <div className={`app-shell ${baseMapId === 'dark' ? 'theme-dark' : ''}`}>
      <Sidebar
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        scope={scope}
        onScopeChange={setScope}
        showStates={showStates}
        onToggleStates={() => setShowStates((s) => !s)}
        showDistricts={showDistricts}
        onToggleDistricts={() => setShowDistricts((d) => !d)}
        showRivers={showRivers}
        onToggleRivers={() => setShowRivers((r) => !r)}
        showCities={showCities}
        onToggleCities={() => setShowCities((c) => !c)}
        selectedCategories={selectedCategories}
        onToggleCategory={handleToggleCategory}
        onSetCategories={setSelectedCategories}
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
        <div className="top-hud">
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
          ) : (
            <>
              <div className="hud-row">
                {/* Desktop-only Layers trigger (Mobile uses bottom dock) */}
                <button
                  className="floating-pill-btn desktop-only"
                  onClick={() => setDrawerOpen((o) => !o)}
                  title="Open filters & map layers"
                >
                  <SlidersHorizontal size={16} />
                  <span>Layers</span>
                  <span className="hud-badge">{displayedFeatures.length}</span>
                </button>

                {/* Full-width mobile search bar with instant dropdown */}
                <div className="search-wrap">
                  <div className="hud-search-pill">
                    <Search size={18} color="#64748b" />
                    <input
                      type="text"
                      placeholder="Search dams, manganese, parks, peaks..."
                      value={search}
                      onFocus={() => setSearchFocused(true)}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setSearchFocused(true);
                      }}
                    />
                    {search && (
                      <button
                        className="icon-btn"
                        onClick={() => {
                          setSearch('');
                          setSearchFocused(false);
                        }}
                        title="Clear search"
                      >
                        <X size={16} />
                      </button>
                    )}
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
                              <CategoryIcon categoryId={item.category} size={14} />
                            </span>
                            <span className="search-result-text">
                              <strong>{item.name}</strong>
                              <span>{item.stateOrCountry}</span>
                            </span>
                            <MapPin size={15} color="#94a3b8" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Desktop-only Quiz trigger (Mobile uses bottom dock) */}
                <button
                  className="floating-pill-btn quiz-btn-trigger desktop-only"
                  onClick={startQuiz}
                  disabled={filteredCurated.length === 0}
                  title="Blind Map Quiz"
                >
                  <GraduationCap size={16} />
                  <span>Quiz</span>
                </button>
              </div>

              {/* Horizontally scrollable quick-filter chips */}
              <div className="quick-strip">
                <button
                  className={`quick-chip ${scope === 'maharashtra' ? 'active' : ''}`}
                  onClick={() =>
                    setScope((s) => (s === 'maharashtra' ? 'india' : 'maharashtra'))
                  }
                >
                  <span
                    className="quick-chip-dot"
                    style={{ background: '#ea580c' }}
                  />
                  <span>Maharashtra (MPSC)</span>
                </button>
                <button
                  className={`quick-chip ${showStates ? 'active' : ''}`}
                  onClick={() => setShowStates((s) => !s)}
                >
                  States
                </button>
                <button
                  className={`quick-chip ${showDistricts ? 'active' : ''}`}
                  onClick={() => setShowDistricts((d) => !d)}
                >
                  Districts
                </button>
                <button
                  className={`quick-chip ${showRivers ? 'active' : ''}`}
                  onClick={() => setShowRivers((r) => !r)}
                >
                  Rivers
                </button>
                <button
                  className={`quick-chip ${showCities ? 'active' : ''}`}
                  onClick={() => setShowCities((c) => !c)}
                >
                  Cities
                </button>
                <button
                  className={`quick-chip ${showLabels ? 'active' : ''}`}
                  onClick={() => setShowLabels((l) => !l)}
                >
                  Labels
                </button>
                <button
                  className={`quick-chip ${isAllSelected ? 'active' : ''}`}
                  onClick={() => setSelectedCategories(CATEGORIES.map((c) => c.id))}
                >
                  All ({MAP_FEATURES.filter((f) => matchesScope(f, scope)).length})
                </button>

                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    className={`quick-chip ${isPresetActive(p.categories) ? 'active' : ''}`}
                    onClick={() => setSelectedCategories(p.categories)}
                  >
                    {p.label}
                  </button>
                ))}

                {CATEGORIES.slice(0, 4).map((cat) => {
                  const singleActive =
                    selectedCategories.length === 1 && selectedCategories[0] === cat.id;
                  return (
                    <button
                      key={cat.id}
                      className={`quick-chip ${singleActive ? 'active' : ''}`}
                      onClick={() => setSelectedCategories([cat.id])}
                    >
                      <span
                        className="quick-chip-dot"
                        style={{ background: cat.color }}
                      />
                      <CategoryIcon categoryId={cat.id} size={13} />
                      <span>{cat.label.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <MapView
          features={displayedFeatures}
          baseMapId={baseMapId}
          scope={scope}
          recenterSignal={recenterSignal}
          showStates={showStates}
          showDistricts={showDistricts}
          showRivers={showRivers}
          showCities={showCities}
          showLabels={showLabels}
          selectedFeature={selectedFeature}
          onSelectFeature={handleSelectFeature}
          onClearSelection={handleClearSelection}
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
            <strong>No places match your current filters</strong>
            <span>
              Try resetting categories or switching region from {SCOPE_LABELS[scope]}.
            </span>
            <button className="empty-reset-btn" onClick={handleResetFilters}>
              Reset Filters
            </button>
          </div>
        )}

        {/* Subtle Active Filter Status Pill */}
        {!quizMode && !selectedFeature && isFiltered && displayedFeatures.length > 0 && (
          <div className="active-filter-pill">
            <span>
              {SCOPE_LABELS[scope]} • {displayedFeatures.length} places
            </span>
            <button onClick={handleResetFilters}>Reset</button>
          </div>
        )}

        {/* Mobile-First Thumb-Zone Bottom Dock (hidden on desktop and while detail card is open) */}
        {!quizMode && !selectedFeature && (
          <nav className="mobile-bottom-dock" aria-label="Primary map controls">
            <button
              className={`dock-item ${drawerOpen ? 'active' : ''}`}
              onClick={() => setDrawerOpen((o) => !o)}
            >
              <span className="dock-icon-wrap">
                <SlidersHorizontal size={20} />
                <span className="dock-badge">{displayedFeatures.length}</span>
              </span>
              <span>Layers</span>
            </button>

            <button className="dock-item" onClick={cycleScope}>
              <Compass size={20} />
              <span>{SCOPE_LABELS[scope]}</span>
            </button>

            <button
              className="dock-item"
              onClick={() => setRecenterSignal((n) => n + 1)}
            >
              <Crosshair size={20} />
              <span>Recenter</span>
            </button>

            <button
              className="dock-item dock-quiz"
              onClick={startQuiz}
              disabled={filteredCurated.length === 0}
            >
              <GraduationCap size={20} />
              <span>Quiz</span>
            </button>
          </nav>
        )}
      </main>
    </div>
  );
}
