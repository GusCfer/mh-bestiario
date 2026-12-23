import { useState, useMemo, useRef } from 'react';
import {
  Map as MapIcon,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Compass,
  Layers,
  Tent,
  Footprints,
} from 'lucide-react';
import MonsterImage from './MonsterImage';
import { GAME_LIST, GAMES_META } from '../utils/mhConstants';

const MIN_SCALE = 1;
const MAX_SCALE = 4;

export default function MapsModule({
  maps,
  monsters,
  lang = 'pt',
  isMobile,
  onTriggerFlip,
  flipKey,
  flipDirection,
  onOpenMonster,
  onOpenLightbox,
}) {
  const isEn = lang === 'en';
  const [gameFilter, setGameFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(
    maps.find((m) => m.id === 'world-ancient-forest')?.id || maps[0]?.id || ''
  );
  const [showUnderground, setShowUnderground] = useState(false);
  const [mobileView, setMobileView] = useState('index'); // 'index' | 'detail'

  // Interactive zoom & pan state
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const dragRef = useRef(null);
  const pinchRef = useRef(null);

  const monsterById = useMemo(
    () => new Map(monsters.map((m) => [m.id, m])),
    [monsters]
  );

  const filteredMaps = useMemo(() => {
    if (gameFilter === 'all') return maps;
    return maps.filter((m) => m.game === gameFilter);
  }, [maps, gameFilter]);

  const currentIdx = Math.max(
    0,
    filteredMaps.findIndex((m) => m.id === selectedId)
  );
  const activeMap =
    filteredMaps[currentIdx] ||
    maps.find((m) => m.id === selectedId) ||
    filteredMaps[0] ||
    null;

  const resetView = () => {
    setScale(1);
    setPos({ x: 0, y: 0 });
  };

  const handleSelectMap = (id) => {
    setSelectedId(id);
    setShowUnderground(false);
    resetView();
    onTriggerFlip('next');
    if (isMobile) setMobileView('detail');
  };

  const handlePrev = () => {
    if (filteredMaps.length <= 1) return;
    const prevIdx = (currentIdx - 1 + filteredMaps.length) % filteredMaps.length;
    setSelectedId(filteredMaps[prevIdx].id);
    setShowUnderground(false);
    resetView();
    onTriggerFlip('prev');
  };

  const handleNext = () => {
    if (filteredMaps.length <= 1) return;
    const nextIdx = (currentIdx + 1) % filteredMaps.length;
    setSelectedId(filteredMaps[nextIdx].id);
    setShowUnderground(false);
    resetView();
    onTriggerFlip('next');
  };

  const zoomBy = (delta) => {
    setScale((prev) => {
      const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, +(prev + delta).toFixed(2)));
      if (next <= 1) setPos({ x: 0, y: 0 });
      return next;
    });
  };

  const handleWheel = (e) => {
    e.preventDefault();
    zoomBy(e.deltaY < 0 ? 0.35 : -0.35);
  };

  // Mouse pan
  const handleMouseDown = (e) => {
    if (scale <= 1) return;
    e.preventDefault();
    dragRef.current = {
      startX: e.clientX - pos.x,
      startY: e.clientY - pos.y,
    };
  };

  const handleMouseMove = (e) => {
    if (!dragRef.current) return;
    setPos({
      x: e.clientX - dragRef.current.startX,
      y: e.clientY - dragRef.current.startY,
    });
  };

  const handleMouseUp = () => {
    dragRef.current = null;
  };

  // Touch pan & 2-finger pinch zoom
  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = {
        dist: Math.hypot(dx, dy),
        startScale: scale,
      };
      dragRef.current = null;
    } else if (e.touches.length === 1 && scale > 1) {
      dragRef.current = {
        startX: e.touches[0].clientX - pos.x,
        startY: e.touches[0].clientY - pos.y,
      };
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const ratio = dist / (pinchRef.current.dist || 1);
      const next = Math.min(
        MAX_SCALE,
        Math.max(MIN_SCALE, +(pinchRef.current.startScale * ratio).toFixed(2))
      );
      setScale(next);
      if (next <= 1) setPos({ x: 0, y: 0 });
    } else if (e.touches.length === 1 && dragRef.current && scale > 1) {
      setPos({
        x: e.touches[0].clientX - dragRef.current.startX,
        y: e.touches[0].clientY - dragRef.current.startY,
      });
    }
  };

  const handleTouchEnd = () => {
    dragRef.current = null;
    pinchRef.current = null;
  };

  const animClass =
    flipKey > 0
      ? flipDirection === 'prev'
        ? 'page-turn-backward'
        : 'page-turn-forward'
      : '';

  const showIndex = isMobile ? mobileView === 'index' : true;
  const showDetail = isMobile ? mobileView === 'detail' : true;

  const currentMapImage =
    showUnderground && activeMap?.subLayerUrl
      ? activeMap.subLayerUrl
      : activeMap?.imageUrl;

  const residentMonsters = useMemo(() => {
    if (!activeMap?.monsterIds?.length) return [];
    return activeMap.monsterIds
      .map((id) => monsterById.get(id))
      .filter(Boolean);
  }, [activeMap, monsterById]);

  const formatMapName = (m) =>
    isEn ? m.nameEn : m.namePt === m.nameEn ? m.namePt : `${m.namePt} (${m.nameEn})`;

  return (
    <div className="tome-pages-stack">
      {showIndex && (
        <section
          key={isMobile ? `map-idx-${flipKey}` : 'map-idx-desktop'}
          className={`parchment-page parchment-page--left ${isMobile ? animClass : ''}`}
          aria-label={isEn ? 'Hunting Grounds Atlas' : 'Atlas de Mapas'}
        >
          <div className="page-content">
            <div className="page-header">
              <h2 className="page-title">
                <MapIcon size={17} />
                {isEn ? 'Hunting Atlas' : 'Atlas de Caçada'}
              </h2>
              <span className="page-counter">
                {filteredMaps.length} / {maps.length}
              </span>
            </div>

            <div className="index-controls">
              <select
                className="parchment-select"
                value={gameFilter}
                onChange={(e) => setGameFilter(e.target.value)}
                aria-label={isEn ? 'Filter maps by game' : 'Filtrar mapas por jogo'}
              >
                <option value="all">
                  {isEn ? 'All Mainline Games (40 maps)' : 'Todos os Jogos (40 mapas)'}
                </option>
                {GAME_LIST.map((g) => (
                  <option key={g} value={g}>
                    {GAMES_META[g]?.short || g}
                  </option>
                ))}
              </select>
            </div>

            <div className="monster-index-list" role="listbox">
              {filteredMaps.map((m) => {
                const isSelected = !isMobile && m.id === activeMap?.id;
                const gameMeta = GAMES_META[m.game];
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`monster-row map-index-row ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelectMap(m.id)}
                  >
                    <div className="monster-row-icon-box map-thumb-box">
                      <MonsterImage
                        src={m.imageUrl}
                        alt={m.nameEn}
                        className="map-thumb-img"
                      />
                    </div>

                    <div>
                      <div className="monster-row-name">
                        {isEn ? m.nameEn : m.namePt}
                      </div>
                      <div className="monster-row-meta">
                        <span
                          className="map-game-dot"
                          style={{ background: gameMeta?.color || '#6b4226' }}
                        />
                        <span>{gameMeta?.short || m.game}</span>
                        <span>
                          • {m.zones} {isEn ? 'zones' : 'áreas'}
                        </span>
                      </div>
                    </div>

                    <div className="monster-row-badges">
                      {m.subLayerUrl && (
                        <span className="hz-tag" title="Camada subterrânea">
                          2F
                        </span>
                      )}
                      {isMobile && <ChevronRight size={14} color="#6e553b" />}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="page-footer">
              <span>
                {isEn
                  ? 'Select a region to explore with zoom'
                  : 'Selecione uma região para explorar com zoom'}
              </span>
              <span>Tomo III</span>
            </div>
          </div>
        </section>
      )}

      {showDetail && activeMap && (
        <section
          key={`map-detail-${activeMap.id}-${flipKey}`}
          className={`parchment-page parchment-page--right ${animClass}`}
          aria-label={activeMap.nameEn}
        >
          {flipKey > 0 && (
            <div
              className={`page-turn-overlay ${
                flipDirection === 'prev' ? 'reverse' : ''
              }`}
              aria-hidden="true"
            />
          )}

          <div className="page-content">
            <div className="page-header">
              {isMobile ? (
                <button
                  type="button"
                  className="page-nav-btn page-nav-btn--primary"
                  onClick={() => {
                    onTriggerFlip('prev');
                    setMobileView('index');
                  }}
                >
                  <ArrowLeft size={13} />
                  {isEn ? 'All Maps' : 'Voltar aos Mapas'}
                </button>
              ) : (
                <h2 className="page-title">
                  <Compass size={17} />
                  {formatMapName(activeMap)}
                </h2>
              )}
              <span
                className="game-year-seal"
                style={{
                  background: GAMES_META[activeMap.game]?.color || '#6b4226',
                }}
              >
                {GAMES_META[activeMap.game]?.short || activeMap.game}
              </span>
            </div>

            {isMobile && (
              <div style={{ marginBottom: 6 }}>
                <strong
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.96rem',
                    color: '#24140a',
                  }}
                >
                  {formatMapName(activeMap)}
                </strong>
              </div>
            )}

            {/* INTERACTIVE ZOOM & PAN MAP VIEWPORT */}
            <div className="interactive-map-frame">
              <div className="map-toolbar">
                <button
                  type="button"
                  className="map-tool-btn"
                  onClick={() => zoomBy(0.5)}
                  disabled={scale >= MAX_SCALE}
                  title="Zoom +"
                >
                  <ZoomIn size={14} />
                </button>
                <span className="map-zoom-readout">
                  {Math.round(scale * 100)}%
                </span>
                <button
                  type="button"
                  className="map-tool-btn"
                  onClick={() => zoomBy(-0.5)}
                  disabled={scale <= MIN_SCALE}
                  title="Zoom −"
                >
                  <ZoomOut size={14} />
                </button>
                <button
                  type="button"
                  className="map-tool-btn"
                  onClick={resetView}
                  title={isEn ? 'Reset zoom' : 'Resetar zoom'}
                >
                  <RotateCcw size={13} />
                </button>
                {activeMap.subLayerUrl && (
                  <button
                    type="button"
                    className={`map-tool-btn map-tool-btn--layer ${
                      showUnderground ? 'active' : ''
                    }`}
                    onClick={() => {
                      setShowUnderground((v) => !v);
                      resetView();
                    }}
                  >
                    <Layers size={13} />
                    <span>
                      {showUnderground
                        ? isEn
                          ? 'Subfloor'
                          : 'Subsolo'
                        : isEn
                          ? 'Surface'
                          : 'Superfície'}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  className="map-tool-btn"
                  onClick={() =>
                    onOpenLightbox({
                      name: formatMapName(activeMap),
                      titlePt: GAMES_META[activeMap.game]?.short,
                      renderUrl: currentMapImage,
                      originalRenderUrl:
                        showUnderground && activeMap.subLayerUrl
                          ? activeMap.subLayerUrl
                          : activeMap.originalImageUrl,
                    })
                  }
                  title={isEn ? 'Fullscreen map' : 'Mapa em tela cheia'}
                >
                  <Maximize2 size={13} />
                </button>
              </div>

              <div
                className={`interactive-map-canvas ${scale > 1 ? 'is-zoomed' : ''}`}
                onWheel={handleWheel}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
                <div
                  className="interactive-map-transform"
                  style={{
                    transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${scale})`,
                  }}
                >
                  <MonsterImage
                    src={currentMapImage}
                    alt={activeMap.nameEn}
                    className="interactive-map-img"
                    loading="eager"
                  />
                </div>
              </div>

              <span className="map-hint-badge">
                {scale > 1
                  ? isEn
                    ? 'Drag to pan • Pinch or scroll to zoom'
                    : 'Arraste para mover • Pinça ou scroll para zoom'
                  : isEn
                    ? 'Scroll, pinch or use + / − to zoom map'
                    : 'Use + / −, pinça ou roda do mouse para dar zoom'}
              </span>
            </div>

            {/* MAP METADATA, CAMPS & RESIDENT MONSTERS */}
            <div className="notes-scroll-area" style={{ marginTop: 8 }}>
              <div className="map-meta-strip">
                <span className="stat-seal">
                  🗺️ {activeMap.zones} {isEn ? 'Zones' : 'Áreas'}
                </span>
                <span className="stat-seal">
                  🌤️ {isEn ? activeMap.climateEn : activeMap.climatePt}
                </span>
              </div>

              <p className="journal-paragraph" style={{ marginTop: 6, marginBottom: 10 }}>
                {isEn ? activeMap.descEn : activeMap.descPt}
              </p>

              {activeMap.camps?.length > 0 && (
                <div className="journal-section">
                  <h3 className="journal-section-title">
                    <Tent size={13} />
                    {isEn ? 'Pop-up Camps' : 'Acampamentos Temporários'}
                  </h3>
                  <div className="tag-cloud">
                    {activeMap.camps.map((c, idx) => (
                      <span key={idx} className="parchment-tag">
                        ⛺ {isEn ? c.nameEn : c.namePt}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {residentMonsters.length > 0 && (
                <div className="journal-section" style={{ marginBottom: 0 }}>
                  <h3 className="journal-section-title">
                    <Footprints size={13} />
                    {isEn
                      ? `Monsters Found Here (${residentMonsters.length})`
                      : `Monstros Encontrados Aqui (${residentMonsters.length})`}
                  </h3>
                  <div className="related-monsters-grid">
                    {residentMonsters.map((mon) => (
                      <button
                        key={mon.id}
                        type="button"
                        className="related-monster-chip"
                        onClick={() => onOpenMonster(mon.id)}
                        title={mon.name}
                      >
                        <span className="related-chip-icon-wrap">
                          <MonsterImage
                            src={mon.iconUrl}
                            fallbackSrc={mon.renderUrl}
                            alt={mon.name}
                            className="related-chip-icon"
                          />
                        </span>
                        <span className="related-chip-name">{mon.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="page-footer">
              <button
                type="button"
                className="page-nav-btn"
                onClick={handlePrev}
                disabled={filteredMaps.length <= 1}
              >
                <ChevronLeft size={13} />
                {isEn ? 'Prev' : 'Anterior'}
              </button>
              <span>
                {currentIdx + 1} / {filteredMaps.length}
              </span>
              <button
                type="button"
                className="page-nav-btn"
                onClick={handleNext}
                disabled={filteredMaps.length <= 1}
              >
                {isEn ? 'Next' : 'Próximo'}
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
