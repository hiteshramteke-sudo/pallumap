import { useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  MapPin,
  X,
} from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import CategoryIcon from './CategoryIcon';

export default function DetailPanel({
  feature,
  currentIndex,
  totalCount,
  onPrev,
  onNext,
  onClose,
}) {
  const [dragY, setDragY] = useState(0);
  const [dragX, setDragX] = useState(0);
  const touchStartRef = useRef(null);

  if (!feature) return null;

  const cat = CATEGORY_MAP[feature.category];
  const color = feature.color || cat?.color || '#2563eb';
  const categoryLabel =
    cat?.label || (feature.isLiveOsm ? 'Live OpenStreetMap Feature' : feature.category);

  const handleTouchStart = (e) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY, axis: null };
  };

  const handleTouchMove = (e) => {
    if (!touchStartRef.current) return;
    const t = e.touches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;

    if (!touchStartRef.current.axis) {
      if (Math.abs(dy) > 10 || Math.abs(dx) > 10) {
        touchStartRef.current.axis = Math.abs(dy) >= Math.abs(dx) ? 'y' : 'x';
      }
    }

    if (touchStartRef.current.axis === 'y' && dy > 0) {
      setDragY(Math.min(dy, 180));
    } else if (touchStartRef.current.axis === 'x' && totalCount > 1) {
      setDragX(Math.max(-90, Math.min(90, dx * 0.45)));
    }
  };

  const handleTouchEnd = () => {
    if (dragY > 65) {
      setDragY(0);
      setDragX(0);
      touchStartRef.current = null;
      onClose();
      return;
    }
    if (dragX < -32 && onNext) {
      onNext();
    } else if (dragX > 32 && onPrev) {
      onPrev();
    }
    setDragY(0);
    setDragX(0);
    touchStartRef.current = null;
  };

  const swipeStyle =
    dragY || dragX
      ? {
          transform: `translate3d(${dragX}px, ${dragY}px, 0)`,
          transition: 'none',
        }
      : undefined;

  return (
    <div
      className="detail-card"
      style={swipeStyle}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="detail-handle" />

      <div className="detail-header">
        <div>
          <span className="cat-badge-pill" style={{ background: color }}>
            <CategoryIcon categoryId={feature.category} size={13} />
            <span>{categoryLabel}</span>
          </span>
          <h2 className="detail-title">{feature.name}</h2>
        </div>
        <button className="icon-btn" onClick={onClose} title="Close details">
          <X size={18} />
        </button>
      </div>

      <div className="detail-meta">
        <div className="detail-meta-row">
          <MapPin size={14} className="muted-icon" />
          <span>{feature.stateOrCountry}</span>
        </div>
        {feature.subInfo && (
          <div className="detail-meta-row">
            <Compass size={14} className="muted-icon" />
            <span>{feature.subInfo}</span>
          </div>
        )}
      </div>

      {feature.examFacts && (
        <div className="detail-facts">
          <div className="detail-facts-label">Exam Key Fact</div>
          <div>{feature.examFacts}</div>
        </div>
      )}

      <div className="detail-links">
        {feature.wikipedia && (
          <a
            href={`https://en.wikipedia.org/wiki/${feature.wikipedia}`}
            target="_blank"
            rel="noreferrer"
          >
            <BookOpen size={14} />
            Wikipedia
            <ExternalLink size={12} />
          </a>
        )}
        <a
          href={
            feature.osmUrl ||
            `https://www.openstreetmap.org/?mlat=${feature.lat}&mlon=${feature.lng}#map=10/${feature.lat}/${feature.lng}`
          }
          target="_blank"
          rel="noreferrer"
        >
          <MapPin size={14} />
          OpenStreetMap
          <ExternalLink size={12} />
        </a>
      </div>

      {totalCount > 1 && (
        <div className="detail-carousel-bar">
          <button
            className="carousel-btn"
            onClick={onPrev}
            title="Previous place"
            aria-label="Previous place"
          >
            <ChevronLeft size={16} />
            <span>Prev</span>
          </button>
          <span className="carousel-counter">
            {currentIndex + 1} / {totalCount} • Swipe card
          </span>
          <button
            className="carousel-btn"
            onClick={onNext}
            title="Next place"
            aria-label="Next place"
          >
            <span>Next</span>
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
